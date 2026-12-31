import { buildMail } from './mail-templates.mjs';

const owner = 'yshjain19@gmail.com';
const from = 'Yash Jain <noreply@svvvnotes.bitbros.in>';
const maxAttempts = 5;

export async function sendMail(job, apiKey, request = fetch) {
  if (!apiKey) return { state: 'failed' };
  const mail = buildMail(job, job.kind);
  // Only a self-addressed test can opt into a test subject.
  if (job.email === owner && job.subject === 'Portfolio email test') {
    mail.subject = '[Test] ' + mail.subject;
  }
  const payload = { ...mail, from, to: job.kind === 'owner' ? owner : job.email };
  let response;
  try {
    response = await request('https://api.urbackend.in/api/mail/send', {
      method: 'POST',
      redirect: 'error',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'Idempotency-Key': `portfolio-${job.id}-${job.kind}`,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
  } catch (error) {
    // Connection failures can be retried safely. With a lost response the
    // provider might already have accepted the mail, so don't blindly resend.
    const beforeSend = ['ENOTFOUND','EAI_AGAIN','ECONNREFUSED','UND_ERR_CONNECT_TIMEOUT'].includes(error.cause?.code);
    return { state: beforeSend ? 'queued' : 'uncertain' };
  }
  if (response.status === 429 || response.status >= 500) return { state: 'queued' };
  if (!response.ok) return { state: 'failed' };
  const body = await response.json().catch(() => null);
  const result = body?.data ?? body;
  if (body?.success === false || result?.error) return { state: 'failed' };
  if (!result?.id && !result?.provider && body?.success !== true) return { state: 'uncertain' };
  return { state: 'accepted', providerId: result?.id == null ? null : String(result.id) };
}

export async function dispatchMail(pool, id = null, send = sendMail) {
  if (!id) {
    // A stopped worker may have sent mail already. Flag it for review.
    await pool.query(`UPDATE inbox.mail_queue SET state='uncertain'
      WHERE state='sending' AND last_attempt < now() - interval '10 minutes'`);
  }
  const { rows } = await pool.query(`
    WITH due AS (
      SELECT enquiry_id,kind FROM inbox.mail_queue
      WHERE state='queued' AND next_attempt<=now() AND ($1::uuid IS NULL OR enquiry_id=$1)
      ORDER BY next_attempt,kind LIMIT 12 FOR UPDATE SKIP LOCKED
    ), claimed AS (
      UPDATE inbox.mail_queue m SET state='sending', attempts=m.attempts+1, last_attempt=now()
      FROM due WHERE (m.enquiry_id,m.kind)=(due.enquiry_id,due.kind)
      RETURNING m.enquiry_id,m.kind,m.attempts
    )
    SELECT e.id,e.name,e.email,e.subject,e.message,e.topic,e.created_at,c.kind,c.attempts
    FROM claimed c JOIN inbox.enquiries e ON e.id=c.enquiry_id`, [id]);

  const results = await Promise.allSettled(rows.map(async job => {
    const result = await send(job, process.env.PORTFOLIO_MAIL_KEY);
    const state = result.state === 'queued' && job.attempts >= maxAttempts ? 'failed' : result.state;
    await pool.query(`
      UPDATE inbox.mail_queue SET state=$3, provider_id=$4,
        accepted_at = CASE WHEN $3='accepted' THEN now() END,
        next_attempt = now() + interval '5 minutes' * attempts
      WHERE enquiry_id=$1 AND kind=$2 AND state='sending' AND attempts=$5`,
    [job.id,job.kind,state,result.providerId ?? null,job.attempts]);
    if (state !== 'accepted') console.warn('Portfolio mail', job.kind, state);
  }));
  if (results.some(result => result.status === 'rejected')) throw new Error('Mail worker error');
  return rows.length;
}
