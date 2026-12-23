import type { OutageExport } from '../services/outageReport';
import { Recommendations, type LoadAdvice, type Advice } from './consumer/Recommendations';
import { LossCalculator, type SaveLoss, type LossEstimate } from './consumer/LossCalculator';
import { useState, type FormEvent } from 'react';

import { AccountDashboard, timestamp, type Connection, type Report } from './consumer/AccountDashboard';

type Session = { accessToken: string; user: { id: string; email: string; fullName: string } };

async function api<T>(path: string, session?: Session, body?: object, method = body ? 'POST' : 'GET'): Promise<T> {
  const response = await fetch('/api/v1/' + path, {
    method,
    headers: {
      ...(session && { Authorization: 'Bearer ' + session.accessToken }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
    cache: 'no-store',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail :
      data.detail?.[0]?.msg || 'Request failed. Check your details and try again.');
  }
  return data;
}

async function list<T>(path: string, session: Session) {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const result = await api<{items: T[]; totalPages: number}>(
      path + '?page_size=100&page=' + page, session);
    rows.push(...result.items);
    if (page >= result.totalPages) return rows;
  }
}

function displayTime(value: string) {
  return new Date(timestamp(value)).toLocaleString();
}

const card = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4';
const field = 'block w-full rounded-lg border border-slate-300 bg-white p-2.5 mt-1';
const primary = 'rounded-lg bg-teal-700 px-4 py-2.5 text-white font-semibold hover:bg-teal-800 disabled:opacity-50';

type Reply = { answer: string; topic: string; source: 'rules' | 'local_model' };

function OutageAssistant({reports, session}: {reports: Report[]; session: Session}) {
  const [id, setId] = useState(reports[0].id);
  const [question, setQuestion] = useState('');
  const [result, setReply] = useState<(Reply & {report: Report})>();
  const report = reports.find(r => r.id === id) ?? reports[0];
  const reply = result?.report === report ? result : undefined;
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function ask(text: string) {
    if (pending || !text.trim()) return;
    setQuestion(text);
    setPending(true);
    setError('');
    setReply(undefined);
    try {
      const data = await api<Reply>(`outages/${report.id}/assistant`, session, {question: text.trim()});
      setReply({...data, report});
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Try again.');
    } finally {
      setPending(false);
    }
  }

  return <details className={card}>
    <summary className="cursor-pointer font-semibold text-teal-800">Ask PowerGuard about an outage</summary>
    <label className="block">Outage
      <select className={field} disabled={pending} value={report.id} onChange={e => {
        setId(e.target.value); setReply(undefined); setError('');
      }}>
        {reports.map((r, i) => <option key={r.id} value={r.id}>
          #{i + 1} · {displayTime(r.startTime)} · {r.restorationTime ? 'Restored' : 'Open'} · {r.description.slice(0, 60)}
        </option>)}
      </select>
    </label>
    <div className="flex flex-wrap gap-2">
      {['Outage status', 'Estimated loss', 'Insurance recovery', 'Next steps'].map(q =>
        <button key={q} disabled={pending} className="rounded-full bg-teal-50 px-3 py-2 text-sm text-teal-900"
          onClick={() => ask(q)}>{q}</button>)}
    </div>
    <form className="flex gap-2" onSubmit={e => {e.preventDefault(); ask(question);}}>
      <input className={field + ' min-w-0'} aria-label="Outage question" maxLength={400} disabled={pending}
        placeholder="How long was this outage?" value={question}
        onChange={e => {setQuestion(e.target.value); setReply(undefined);}}/>
      <button disabled={pending || !question.trim()} className={primary}>{pending ? 'Checking…' : 'Ask'}</button>
    </form>
    <div aria-live="polite">
      {error && <p className="text-red-700">{error}</p>}
      {reply && <><p className="whitespace-pre-line">{reply.answer}</p>
        <p className="mt-2 text-xs text-slate-600">
          {reply.source === 'local_model' ? 'Local AI' : 'Built-in rules'} · {reply.topic} · Based on your saved report
        </p></>}
    </div>
  </details>;
}

export function OutageLog() {
  const [log, setLog] = useState(() => new URLSearchParams(location.search).has('outage-log'));
  const [session, setSession] = useState<Session>();
  const [register, setRegister] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to contact PowerGuard.'); }
    finally { setBusy(false); }
  }

  function submit(action: (values: Record<string, string>) => Promise<void>) {
    return (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      const values = Object.fromEntries(new FormData(form)) as Record<string, string>;
      void run(async () => { await action(values); form.reset(); });
    };
  }

  async function load(account: Session) {
    const [meters, history] = await Promise.all([
      list<Connection>('connections', account), list<Report>('outages', account),
    ]);
    setConnections(meters);
    setReports(history);
    setSession(account);
  }

  function exportReport(id: string) {
    void run(async () => {
      const [snapshot, pdf] = await Promise.all([
        api<OutageExport>('outages/' + encodeURIComponent(id) + '/report', session),
        import('../services/outageReport'),
      ]);
      await pdf.downloadReport(snapshot);
    });
  }

  const loadAdvice: LoadAdvice = (id, local) =>
    api<Advice>('outages/' + id + '/recommendations?local_model=' + local, session);

  const saveLoss: SaveLoss = async (id, inputs) => {
    if (!session) throw new Error('Sign in to save.');
    setBusy(true);
    try {
      const action = 'policyLabel' in inputs ? 'insurance-assessment' : 'loss-estimate';
      const lossEstimate = await api<LossEstimate>('outages/' + id + '/' + action, session, inputs, 'PUT');
      setReports(previous => previous.map(r => r.id === id ? {...r, lossEstimate} : r));
      return lossEstimate;
    } finally { setBusy(false); }
  };

  function restore(id: string) {
    if (!session) return;
    void run(async () => {
      const updated = await api<Report>('outages/' + id + '/restore', session, {});
      setReports(previous => previous.map(r => r.id === updated.id ? updated : r));
    });
  }

  const meters = new Map(connections.map(c => [c.id, c.discom + ' / ' + c.consumerNumber]));
  return <main className="min-h-screen bg-slate-50 text-slate-900 px-4 py-10">
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex justify-between gap-3 items-center">
        <span className="font-bold text-teal-800">PowerGuard India</span>
        <a className="text-sm underline" href="?demo">Explore sample dashboard</a>
      </div>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{log ? 'Outage log' : 'Dashboard'}</h1>
        {session && <div className="flex flex-wrap gap-4 items-center">
          <span className="break-all">{session.user.fullName} / {session.user.email}</span>
          <button disabled={busy} onClick={() => run(() => load(session))}>Refresh</button>
          <button disabled={busy} className="underline" onClick={() => {
            setSession(undefined);
            setConnections([]);
            setReports([]);
            setError('');
            setLog(false);
            window.history.replaceState(null, '', '/');
          }}>Sign out</button>
        </div>}
      </header>
      {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
      <fieldset disabled={busy} className="min-w-0 space-y-6">
        {session && <nav className="flex gap-2" aria-label="Account">
          {[false, true].map(value => <button key={String(value)} aria-pressed={log === value}
            className="rounded-lg px-4 py-2 font-semibold aria-pressed:bg-teal-700 aria-pressed:text-white"
            onClick={() => setLog(value)}>{value ? 'Outage log' : 'Overview'}</button>)}
        </nav>}
        {session && !log && reports.length > 0 &&
          <OutageAssistant key={session.user.id} reports={reports} session={session}/>}
        {!session ? <form className={card + ' max-w-md'} onSubmit={submit(async values => {
          const { email, password } = values;
          if (register) {
            await api('auth/register', undefined, values);
            setRegister(false);
          }
          await load(await api<Session>('auth/login', undefined, {email, password}));
        })}>
          <h2 className="text-xl font-bold">{register ? 'Create account' : 'Sign in'}</h2>
          <p className="text-sm text-slate-600">Reports stay in the PowerGuard database. Demo accounts are separate. Sign in again after reloading.</p>
          {register && <label className="block">Full name<input required name="fullName" autoComplete="name" className={field}/></label>}
          <label className="block">Email<input required name="email" type="email" autoComplete="username" className={field}/></label>
          <label className="block">Password<input required name="password" type="password" minLength={8} maxLength={128}
            autoComplete={register ? 'new-password' : 'current-password'} className={field}/></label>
          <p className="text-sm">Use at least 8 characters.</p>
          <button className={primary}>{register ? 'Register and sign in' : 'Sign in'}</button>
          <button type="button" className="block text-teal-800 underline" onClick={() => {setRegister(!register); setError('');}}>
            {register ? 'Use an existing account' : 'Create account'}
          </button>
        </form> : !log ? <AccountDashboard connections={connections} reports={reports}
          openLog={() => setLog(true)} restore={restore} saveLoss={saveLoss} loadAdvice={loadAdvice} exportReport={exportReport}/> : <>
          <div className="grid gap-5 md:grid-cols-2">
            <form className={card} onSubmit={submit(async values => {
              const meter = await api<Connection>('connections', session, values);
              setConnections([meter, ...connections]);
            })}>
              <h2 className="font-bold text-xl">Add electricity connection</h2>
              <label className="block">Electricity provider<input required name="discom" maxLength={100} className={field}/></label>
              <label className="block">Consumer number<input required name="consumerNumber" maxLength={100} className={field}/></label>
              <button className={primary}>Add connection</button>
            </form>
            <form className={card} onSubmit={submit(async values => {
              const start = new Date(values.startTime);
              if (start.getTime() > Date.now()) throw new Error('Choose a start time in the past.');
              const report = await api<Report>('outages', session, {
                ...values, startTime: start.toISOString(), reportedBy: session.user.id,
              });
              setReports([report, ...reports]);
            })}>
              <h2 className="font-bold text-xl">Report an outage</h2>
              {!connections.length ? <p>Add your first connection to start reporting.</p> : <>
                <label className="block">Connection<select key={connections.length} name="connectionId" className={field}>
                  {connections.map(c => <option key={c.id} value={c.id}>{meters.get(c.id)}</option>)}
                </select></label>
                <label className="block">Type<select name="outageType" className={field}>
                  <option value="unscheduled">Unscheduled</option><option value="scheduled">Scheduled</option>
                </select></label>
                <label className="block">Start time (local)<input required type="datetime-local" name="startTime" className={field}/></label>
                <label className="block">Description<textarea required name="description" className={field}/></label>
                <button className={primary}>Save outage</button>
              </>}
            </form>
          </div>
          <section className={card}>
            <h2 className="text-xl font-bold">Outage history ({reports.length})</h2>
            {!reports.length && <p>No outages recorded yet.</p>}
            {reports.map(report => <article key={report.id} className="border-t pt-4 flex flex-wrap justify-between gap-4">
              <div className="min-w-0 break-words">
                <h3 className="font-semibold">{meters.get(report.connectionId)} / {report.outageType}</h3>
                <p>{report.description}</p>
                <p className="text-sm text-slate-600">Started {displayTime(report.startTime)}</p>
              </div>
              {report.restorationTime ? <p>Restored {displayTime(report.restorationTime)} ({report.durationMinutes} min)</p> :
                <button className={primary} onClick={() => restore(report.id)}>Mark restored</button>}
              {report.restorationTime && <LossCalculator report={report} save={saveLoss}/>}
              <button type="button" className="text-sm font-semibold text-teal-800 underline"
                onClick={() => exportReport(report.id)}>Download PDF</button>
              <Recommendations report={report} load={loadAdvice}/>
            </article>)}
          </section>
        </>}
      </fieldset>
      {busy && <p role="status">Contacting PowerGuard...</p>}
    </div>
  </main>;
}
