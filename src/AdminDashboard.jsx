import { useEffect, useState } from 'react';

import {
  ArrowLeft, ArrowRight, ArrowUpRight, CheckCheck, ChevronLeft, ChevronRight, CircleDot,
  Inbox, KeyRound, LockKeyhole, LogOut, Mail, MailCheck, RefreshCw, Search, Trash2,
} from 'lucide-react';
import { inboxRequest } from './utils/inbox';
import { statuses } from './data/enquiry';
import './index.css';
import './components/Contact.css';
import './admin.css';

const sessionName = 'portfolio-inbox-session';
const mailLabels = { queued:'Queued', sending:'Sending', accepted:'Accepted', uncertain:'Unconfirmed', failed:'Failed' };
const filters = ['All', ...statuses];
const icons = [Inbox, CircleDot, MailCheck, CheckCheck];
const dates = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

function SignIn({ onLogin, notice }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function signIn(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    const key = event.currentTarget.elements.ownerKey.value.trim();
    try {
      const { token } = await inboxRequest({ action: 'login', key });
      onLogin(token);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <main className="gate">
      <form className="letter key-form" onSubmit={signIn}>
        <div className="key-orbit"><span className="stamp"><LockKeyhole size={26}/></span></div>
        <h1>Private inbox</h1>
        <p>Sign in to manage messages from your portfolio.</p>
        <label><KeyRound size={15}/> Owner access key
          <input type="password" name="ownerKey" autoComplete="current-password" required maxLength={128} placeholder="Enter your private key" />
        </label>
        {(error || notice) && <p className="inbox-error" role="alert">{error || notice}</p>}
        <button className="action primary" disabled={busy}>{busy ? 'Signing in…' : 'Open inbox'} <ArrowRight size={17}/></button>
      </form>
    </main>
  );
}

function Message({ item, onAction, saving, back }) {
  const compose = new URL('https://mail.google.com/mail/');
  compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: item.email, su: 'Re: ' + item.subject });
  return (
    <article className="reader" aria-label="Message details">
      <div className="read-head">
        <button type="button" onClick={back} className="back"><ChevronLeft size={17}/> All messages</button>
        <span className="topic-name">{item.topic} · YJ-{item.id.slice(0,8).toUpperCase()}</span>
        <button type="button" disabled={saving} className="remove" aria-label="Delete enquiry" onClick={() => {
          if (window.confirm('Permanently delete this enquiry from your inbox?')) onAction({ action:'delete', id:item.id });
        }}><Trash2 size={17}/></button>
      </div>
      <h2>{item.subject}</h2>
      <div className="sender">
        <span className="initial">{Array.from(item.name)[0]}</span>
        <div><strong>{item.name}</strong><a href={`mailto:${encodeURIComponent(item.email).replace('%40','@')}`}>{item.email}</a></div>
      </div>
      <time dateTime={item.created_at}>{dates.format(new Date(item.created_at))} IST</time>
      <p className="letter-body">{item.message}</p>
      {item.mail && (
        <div className="mail-state" title="Accepted means the email service accepted the message. Inbox delivery is not confirmed.">
          <span><Mail size={14}/> Your notification · {mailLabels[item.mail.owner]}</span>
          <span>Visitor receipt · {mailLabels[item.mail.visitor]}</span>
        </div>
      )}
      <div className="tray">
        <label>Status
          <select value={item.status} disabled={saving} onChange={event => onAction({ action:'update', id:item.id, status:event.target.value })}>
            {statuses.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>
        <a className="action primary" href={compose.href} target="_blank" rel="noreferrer">Reply in Gmail <ArrowUpRight size={17}/></a>
      </div>
    </article>
  );
}

function Dashboard({ token, signOut }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState('');
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const result = await inboxRequest({ action:'list', search:query, status:filter, offset }, token, signal);
        if (signal.aborted) return;
        if (!result.items.length && offset) {
          setOffset(offset - 20);
          return;
        }
        setData(result);
        setError('');
      } catch (err) {
        if (signal.aborted) return;
        if (err.status === 401) signOut('Your session expired. Sign in again.');
        else setError(err.message);
      }
    }, query ? 260 : 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, filter, token, offset, revision, signOut]);

  function reset(next = 0) {
    setSelected('');
    setOffset(next);
    setNote('');
    setError('');
  }

  async function change(action) {
    if (saving) return;
    setSaving(true);
    setError('');
    setNote('');
    try {
      await inboxRequest(action, token);
      if (action.action === 'delete' || filter !== 'All') setSelected('');
      setNote(action.action === 'delete' ? 'Enquiry deleted.' : 'Marked as ' + action.status + '.');
      setRevision(v => v + 1);
    } catch (err) {
      if (err.status === 401) signOut('Your session expired. Sign in again.');
      else setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const items = data?.items || [];
  const current = items.find(i => i.id === selected);
  const totals = data?.totals || {};
  const count = Object.values(totals).reduce((sum,n) => sum+n,0);

  return (
    <main className="workspace">
      <div className="desk-head">
        <div><p className="section__label">Portfolio / Admin</p><h1>Inbox</h1></div>
        <button className="action" onClick={() => {setNote(''); setRevision(v=>v+1);}}><RefreshCw size={16}/>Refresh</button>
      </div>
      <div className="counters" role="group" aria-label="Filter by status">
        {filters.map((title,i) => {
          const Icon = icons[i];
          return <button key={title} aria-pressed={filter===title} onClick={() => {reset();setFilter(title);}}>
            <span><Icon size={17}/>{title}</span><strong>{data ? (i ? totals[title] || 0 : count) : '—'}</strong>
          </button>;
        })}
      </div>
      {error && <p role="alert" className="inbox-error">{error}</p>}
      <div className="desk-feedback" role="status">{note}</div>
      <div className={`mailbox ${current ? 'reading' : ''}`}>
        <div className="messages">
          <label className="find"><Search size={17}/><input aria-label="Search inbox" type="search" maxLength={120}
            placeholder="Search messages" value={query} onChange={e=>{reset();setQuery(e.target.value);}}/></label>
          {!items.length && <p className="empty-copy">{!data ? error || 'Checking inbox…' : query || filter !== 'All' ? 'No matching messages.' : 'No enquiries yet.'}</p>}
          {items.map(item => (
            <button key={item.id} className="message-row" aria-pressed={item.id===selected} onClick={() => { setSelected(item.id); setNote(''); }}>
              <span><strong>{item.name}</strong><small>{item.status}</small></span>
              <b>{item.subject}</b>
              <time dateTime={item.created_at}>{dates.format(new Date(item.created_at))} IST</time>
            </button>
          ))}
          {(offset>0 || data?.more) && <div className="pages">
            <button aria-label="Previous page" disabled={!offset} onClick={()=>reset(offset-20)}><ChevronLeft size={18}/></button>
            Page {offset/20+1}
            <button aria-label="Next page" disabled={!data?.more} onClick={()=>reset(offset+20)}><ChevronRight size={18}/></button>
          </div>}
        </div>
        {current ? <Message item={current} onAction={change} back={()=>setSelected('')} saving={saving}/> :
          <div className="empty-state">
            <div className="key-orbit"><span className="stamp"><Mail size={26}/></span></div>
            <h2>{count ? 'Choose a message' : 'Your inbox is ready'}</h2>
            <p>{count ? 'Read the details, update the status or reply in Gmail.' : 'New messages from the portfolio form will appear here.'}</p>
          </div>}
      </div>
    </main>
  );
}

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(sessionName));
  const [notice, setNotice] = useState('');
  function signOut(text) {
    sessionStorage.removeItem(sessionName);
    setToken(null);
    setNotice(text);
  }
  useEffect(() => {
    // Do not restore a previously unlocked inbox from the back-forward cache.
    const checkSession = event => {
      if (event.persisted) window.location.reload();
    };
    window.addEventListener('pageshow', checkSession);
    return () => window.removeEventListener('pageshow', checkSession);
  }, []);
  async function logout() {
    signOut('');
    try { await inboxRequest({ action:'logout' }, token); }
    catch { setNotice('Signed out on this device. Server sign-out could not be confirmed.'); }
  }
  return (
    <div className="container desk">
      <header className="mast">
        <a className="signature" href="/"><b>YJ</b> Yash Jain</a>
        <a href="/" className="home"><ArrowLeft size={15}/> Portfolio</a>
        {token && <button className="action" onClick={logout}><LogOut size={16}/>Sign out</button>}
      </header>
      {token ? <Dashboard token={token} signOut={signOut}/> : <SignIn notice={notice} onLogin={value=>{
        sessionStorage.setItem(sessionName, value);
        setToken(value);
        setNotice('');
      }}/>}
    </div>
  );
}
