import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { dispatchMail, sendMail } from '../api/mail.mjs';

const example = {
  id: 'bcb7738c-eed8-4efa-aefb-635c0d018a6b', created_at: '2026-12-31T20:00:00Z',
  name: 'Example', email: 'visitor@example.com', subject: 'My project',
  topic: 'New project', message: 'Please help with my project.',
};
const owner = 'yshjain19@gmail.com';

test('private independent recipients and reply addresses with stable distinct keys', async () => {
  const sends = [];
  async function mock(url, options) {
    assert.equal(url, 'https://api.urbackend.in/api/mail/send');
    assert.equal(options.headers['x-api-key'], 'fake');
    sends.push({ ...JSON.parse(options.body), key: options.headers['Idempotency-Key'] });
    return Response.json({ data: { id: 34 }, success: true });
  }
  for (const kind of ['owner','visitor','owner']) {
    const result = await sendMail({ ...example, kind }, 'fake', mock);
    assert.deepEqual(result, { state: 'accepted', providerId: '34' });
  }
  assert.equal(sends[0].to, owner);
  assert.equal(sends[1].to, example.email);
  assert.equal(sends[0].replyTo, example.email);
  assert.equal(sends[1].replyTo, owner);
  assert.notEqual(sends[0].key, sends[1].key);
  assert.equal(sends[0].key, sends[2].key);
  assert.ok(!sends[1].text.includes(example.message));
});

test('distinguish retryable rejection, failed credentials and unknown acceptance', async () => {
  const check = async fn => (await sendMail({ ...example, kind: 'visitor' }, 'fake', fn)).state;
  assert.equal(await check(() => new Response(null, { status: 429 })), 'queued');
  assert.equal(await check(() => new Response(null, { status: 503 })), 'queued');
  assert.equal(await check(() => new Response(null, { status: 401 })), 'failed');
  assert.equal(await check(() => Response.json({ success:false })), 'failed');
  assert.equal(await check(() => { throw new Error('timeout'); }), 'uncertain');
  assert.equal(await check(() => new Response('unexpected')), 'uncertain');
});

test('real PostgreSQL trigger queues only new inserts, claims once, retries the missing role only', async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const schema = await readFile(new URL('../api/schema.sql', import.meta.url),'utf8');
  await db.exec(schema);
  const insert = id => db.query(`INSERT INTO inbox.enquiries(id,name,email,subject,topic,message)
    VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET id=excluded.id`,
  [id,example.name,example.email,example.subject,example.topic,example.message]);
  const id = example.id;
  await insert(id);
  await db.exec(schema);
  await insert(id);
  const sent = [];
  const send = async job => {
    sent.push(job.kind);
    return { state: job.kind === 'visitor' && job.attempts === 1 ? 'queued' : 'accepted' };
  };
  await Promise.all([dispatchMail(db,id,send),dispatchMail(db,id,send),dispatchMail(db,null,send)]);
  assert.deepEqual(sent.sort(), ['owner','visitor']);
  await db.exec('UPDATE inbox.mail_queue SET next_attempt=now()');
  await dispatchMail(db,null,send);
  assert.deepEqual(sent, ['owner','visitor','visitor']);
  await insert(id);
  assert.equal(await dispatchMail(db,id,send), 0);
  await db.exec('DELETE FROM inbox.enquiries');
  assert.equal((await db.query('SELECT * FROM inbox.mail_queue')).rows.length,0);
});
