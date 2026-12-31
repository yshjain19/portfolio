import { useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Link, Mail, Send, ShieldCheck, LoaderCircle } from 'lucide-react';
import { PERSONAL } from '../data/config';
import { topics, parseEnquiry } from '../data/enquiry';
import { inboxRequest } from '../utils/inbox';
import './Contact.css';

function PaperPlane() {
  return (
    <svg className="paper-plane" viewBox="0 0 400 140" aria-hidden="true">
      <defs>
        <linearGradient id="foil" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#808289"/><stop offset=".47" stopColor="#fff"/><stop offset="1" stopColor="#9a9ca2"/>
        </linearGradient>
      </defs>
      <path className="flight" d="M3 94C70 34 145 146 182 76C218 5 72 55 158 103Q205 130 288 78"/>
      <circle cx="4" cy="94" r="3" fill="currentColor"/>
      <g className="fold">
        <path fill="url(#foil)" d="M247 54L385 8L293 76Z"/>
        <path fill="#55565c" d="M293 76L385 8L304 116Z"/>
        <path fill="#96989f" d="M304 116L312 82L337 94Z"/>
        <path fill="url(#foil)" d="M305 80L385 8L362 111Z"/>
        <path stroke="#fff" fill="none" d="M249 54L385 8L305 80"/>
      </g>
    </svg>
  );
}

function EnquiryForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [length, setLength] = useState(0);
  const [state, setState] = useState('ready');
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const attempt = useRef(null);
  const busy = state === 'sending';

  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const values = parseEnquiry(fields);
    if (values.error) return setError(values.error);
    const signature = JSON.stringify(values);
    if (attempt.current?.signature !== signature) {
      attempt.current = { id: crypto.randomUUID(), signature };
    }
    setError('');
    setState('sending');
    try {
      const result = await inboxRequest({ ...values, action: 'submit', website: fields.website, id: attempt.current.id });
      if (!result.received) throw new Error('Delivery was not confirmed. Please retry.');
      setReference(result.reference);
      attempt.current = null;
      setState('sent');
    } catch (err) {
      setError(err.message);
      setState('ready');
    }
  }

  if (state === 'sent') return (
    <div className="letter success-note" role="status">
      <span className="stamp"><Check size={29}/></span>
      <h3>Message received.</h3>
      <p>Thanks for sharing the details. Look for a confirmation in your email. I’ll follow up personally.</p>
      {reference && <code className="receipt">Reference · {reference}</code>}
      <button className="action" onClick={() => {
        setState('ready');
        setTopic(topics[0]);
        setLength(0);
      }}>Send another message</button>
    </div>
  );

  return (
    <form className="letter" onSubmit={send} aria-label="Contact Yash">
      <fieldset disabled={busy}>
        <legend>What do you need?</legend>
        <div className="topic-options">
          {topics.map(option => (
            <label key={option}>
              <input type="radio" name="topic" value={option} checked={topic === option} onChange={() => setTopic(option)} />
              <span>{option}</span>
            </label>
          ))}
        </div>
        <div className="reply-address">
          <label>Your name<input name="name" required autoComplete="name" maxLength={80} placeholder="Full name" /></label>
          <label>Email address<input type="email" name="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" /></label>
        </div>
        <label>Subject<input name="subject" required minLength={3} maxLength={120} placeholder="A short summary" /></label>
        <label>Details <small>{length.toLocaleString()} / 4,000</small>
          <textarea name="message" rows={5} required minLength={10} maxLength={4000} onChange={e=>setLength(e.target.value.length)}
            placeholder={topic === 'Bug or issue' ? 'Which site or page? What happened, and what did you expect?' : 'What are you trying to do? Tell me what you need and what’s getting in the way.'}/>
        </label>
        <input className="sr-only" aria-hidden="true" autoComplete="off" tabIndex="-1" name="website" />
      </fieldset>
      {error && <p className="inbox-error" role="alert">{error} <a href={`mailto:${PERSONAL.email}`}>Email me instead</a></p>}
      <div className="send-row">
        <p><ShieldCheck size={18}/>You’ll get a confirmation by email. Please leave out passwords and private keys.</p>
        <button className="action primary" type="submit" disabled={busy}>
          {busy ? <>Sending… <LoaderCircle size={17}/></> : <>Send message <Send size={16}/></>}
        </button>
      </div>
    </form>
  );
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(PERSONAL.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { window.location.href = `mailto:${PERSONAL.email}`; }
  }
  return (
    <section className="section" id="contact" aria-labelledby="contact-heading">
      <div className="container contact-layout">
        <div className="invitation">
          <p className="section__label">Get in touch</p>
          <h2 id="contact-heading" className="contact__heading">What can I <em>help you solve?</em></h2>
          <p>Have a project in mind or a bug you can’t pin down? Send me the details and I’ll reply by email.</p>
          <PaperPlane />
          <div className="direct">
            <div>
              <a href={`mailto:${PERSONAL.email}`}><Mail size={19}/>{PERSONAL.email}</a>
              <button type="button" onClick={copyEmail} aria-label={copied ? 'Email copied' : 'Copy email address'} title="Copy email">
                {copied ? <Check size={17}/> : <Copy size={17}/>}
              </button>
            </div>
            <a id="contact-github" href={PERSONAL.github} target="_blank" rel="noreferrer">
              <i className="github-mark"/>GitHub · {PERSONAL.username}<ArrowUpRight size={17}/>
            </a>
            <a id="contact-linkedin" href={PERSONAL.linkedin} target="_blank" rel="noreferrer">
              <Link size={19}/>LinkedIn · Yash Jain<ArrowUpRight size={17}/>
            </a>
          </div>
        </div>
        <EnquiryForm />
      </div>
    </section>
  );
}
