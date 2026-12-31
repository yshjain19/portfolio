import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import pg from 'pg';
import { attachDatabasePool, waitUntil } from '@neon/functions';
import { parseTriggerDelivery } from '@neon/functions/triggers';
import { dispatchMail } from './mail.mjs';
import { parseEnquiry, statuses } from '../src/data/enquiry.js';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 4, connectionTimeoutMillis: 12000 });
attachDatabasePool(pool);
const origin = 'https://yashjain.urbackend.in';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
};
const json = (data, status = 200) => Response.json(data, { status, headers });
const fail = (error, status = 400) => json({ error }, status);
const hash = input => createHash('sha256').update(input).digest('hex');
const validId = id => typeof id === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id);

async function allow(bucket, limit) {
  const result = await pool.query(`
    INSERT INTO inbox.limits AS l VALUES ($1, 1, now() + interval '15 minutes')
    ON CONFLICT (bucket) DO UPDATE SET
      hits = CASE WHEN l.expires_at <= now() THEN 1 ELSE l.hits+1 END,
      expires_at = CASE WHEN l.expires_at <= now() THEN excluded.expires_at ELSE l.expires_at END
    RETURNING hits`, [bucket]);
  return result.rows[0].hits <= limit;
}

async function submit(data) {
  if (data.website || !validId(data.id)) return fail('Please check the form and try again.');
  const item = parseEnquiry(data);
  if (item.error) return fail(item.error);
  if (!await allow('total', 80) || !await allow(hash(item.email), 4)) {
    return fail('Too many requests. Please wait 15 minutes or email me directly.', 429);
  }
  await pool.query('DELETE FROM inbox.limits WHERE expires_at < now()');
  const result = await pool.query(`
    INSERT INTO inbox.enquiries AS e (id,name,email,topic,subject,message)
    VALUES ($1,$2,$3,$4,$5,$6)
    ON CONFLICT (id) DO UPDATE SET id = e.id
    WHERE (e.name,e.email,e.topic,e.subject,e.message) =
          (excluded.name,excluded.email,excluded.topic,excluded.subject,excluded.message)
    RETURNING id`, [data.id,item.name,item.email,item.topic,item.subject,item.message]);
  if (!result.rowCount) return fail('Please start a new enquiry.', 409);
  const id = result.rows[0].id;
  waitUntil(dispatchMail(pool, id).catch(() => console.error('Inbox mail dispatch failed')));
  return json({ received: true, reference: 'YJ-' + id.slice(0,8).toUpperCase() }, 201);
}

async function admin(request, data) {
  const secret = process.env.ADMIN_KEY_HASH;
  if (!secret || !/^[a-f0-9]{64}$/.test(secret)) return fail('Inbox unavailable.', 503);
  const unauthorized = () => fail('Check your owner key or sign in again.', 401);
  if (data.action === 'login') {
    if (typeof data.key !== 'string' || !timingSafeEqual(Buffer.from(hash(data.key)), Buffer.from(secret))) {
      return unauthorized();
    }
    const token = randomBytes(32).toString('base64url');
    await pool.query('DELETE FROM inbox.sessions WHERE expires_at <= now()');
    await pool.query("INSERT INTO inbox.sessions VALUES ($1,now() + interval '8 hours')", [hash(secret + token)]);
    return json({ token });
  }
  const bearer = request.headers.get('authorization')?.match(/^Bearer ([\w-]{43})$/);
  if (!bearer) return unauthorized();
  const session = hash(secret + bearer[1]);
  const check = await pool.query('SELECT 1 FROM inbox.sessions WHERE digest=$1 AND expires_at>now()', [session]);
  if (!check.rowCount) return unauthorized();
  if (data.action === 'logout') {
    await pool.query('DELETE FROM inbox.sessions WHERE digest=$1', [session]);
    return json({ ok: true });
  }
  if (data.action === 'list') {
    const filter = statuses.includes(data.status) ? data.status : '';
    const q = typeof data.search === 'string' ? data.search.trim().slice(0,120) : '';
    const offset = Number.isSafeInteger(data.offset) && data.offset > 0 ? data.offset : 0;
    const items = await pool.query(`
      SELECT id,name,email,topic,subject,message,status,created_at,
        (SELECT json_object_agg(kind,state) FROM inbox.mail_queue WHERE enquiry_id=e.id) AS mail
      FROM inbox.enquiries e
      WHERE ($1='' OR status=$1) AND
        strpos(lower(concat_ws(' ', name,email,topic,subject,message,'YJ-' || left(id::text,8),id::text)),lower($2))>0
      ORDER BY created_at DESC, id DESC LIMIT 21 OFFSET $3`, [filter,q,offset]);
    const totals = await pool.query('SELECT status, count(*)::int AS n FROM inbox.enquiries GROUP BY status');
    return json({ items: items.rows.slice(0,20), more: items.rows.length > 20,
      totals: Object.fromEntries(totals.rows.map(row => [row.status, row.n])) });
  }
  if (!validId(data.id)) return fail('Invalid enquiry.');
  if (data.action === 'update' && statuses.includes(data.status)) {
    const updated = await pool.query('UPDATE inbox.enquiries SET status=$1 WHERE id=$2', [data.status, data.id]);
    return updated.rowCount ? json({ ok: true }) : fail('Enquiry not found.', 404);
  }
  if (data.action === 'delete') {
    await pool.query('DELETE FROM inbox.enquiries WHERE id=$1', [data.id]);
    return json({ ok: true });
  }
  return fail('Unknown request.');
}

async function handle(request) {
  if (new URL(request.url).pathname === '/retry' && request.method === 'POST') {
    const event = await parseTriggerDelivery(request);
    if (!event.ok || event.invocation.type !== 'schedule' || event.invocation.trigger.name !== 'portfolio-mail') {
      return fail('Forbidden.', 403);
    }
    await dispatchMail(pool);
    return json({ ok: true });
  }
  if (request.headers.get('origin') !== origin) return fail('Forbidden.', 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return fail('Method not allowed.', 405);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return fail('JSON required.', 415);
  if (Number(request.headers.get('content-length')) > 24000) return fail('Message too large.', 413);
  const text = await request.text();
  if (text.length > 24000) return fail('Message too large.', 413);
  let data;
  try { data = JSON.parse(text); } catch { return fail('Invalid JSON.'); }
  if (!data || typeof data !== 'object') return fail('Invalid request.');
  try {
    return data.action === 'submit' ? await submit(data) : await admin(request, data);
  } catch (error) {
    console.error('Inbox request failed', error.code || error.name);
    return fail('The inbox is temporarily unavailable. Please try again.', 503);
  }
}
export default { fetch: handle };
