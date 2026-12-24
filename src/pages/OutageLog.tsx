import type { Evidence, OutageExport } from '../services/outageReport';
import { Protection, type OpenTask } from './consumer/Protection';
import { Sidebar } from '../components/layout/Sidebar';
import { Moon, Sun, X } from 'lucide-react';
import { Bot, FileText, IndianRupee, Landmark, LayoutDashboard, LogOut, PlugZap, RefreshCw, Shield, Zap, Activity } from 'lucide-react';
import { Recommendations, type LoadAdvice, type Advice } from './consumer/Recommendations';
import type { SaveLoss, LossEstimate } from './consumer/LossCalculator';
import { useState, type FormEvent } from 'react';

import { AccountDashboard, timestamp, type Connection, type Facility, type Report } from './consumer/AccountDashboard';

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
const primary = 'rounded-lg bg-sky-700 px-4 py-2.5 text-white font-semibold hover:bg-sky-800 disabled:opacity-50';

type Reply = { answer: string; topic: string; source: 'rules' | 'local_model' };

function OutageAssistant({reports, session, expanded}: {reports: Report[]; session: Session; expanded: boolean}) {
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

  return <details className={card} open={expanded}>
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

const sections = [
  ['Overview', LayoutDashboard], ['Connections', PlugZap], ['Outage log', Activity],
  ['Financial impact', IndianRupee], ['Insurance', Shield], ['Compensation', Landmark],
  ['Claim documents', FileText], ['Assistant', Bot],
] as const;
type View = typeof sections[number][0];

function ThemeSwitch() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  return <button type="button" title={label} aria-label={label}
    className="rounded-lg p-2 text-slate-600 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-sky-500"
    onClick={() => {
      const next = !dark;
      document.documentElement.classList.toggle('dark', next);
      setDark(next);
      try { localStorage.setItem('powerguard_theme', next ? 'dark' : 'light'); }
      catch { /* Keep the selected theme for this page when storage is blocked. */ }
    }}>
    {dark ? <Sun size={18}/> : <Moon size={18}/>}
  </button>;
}

export function OutageLog() {
  const [view, setView] = useState<View>(() =>
    new URLSearchParams(location.search).has('outage-log') ? 'Outage log' : 'Overview');
  const log = view === 'Outage log';
  const overview = view === 'Overview';
  const [chat, setChat] = useState(false);
  const [selected, select] = useState('');
  const open: OpenTask = (task, id) => {
    select(id);
    navigate(task);
  };
  function navigate(next: View) {
    setChat(false);
    setView(next);
    setError('');
    window.history.replaceState(null, '', next === 'Outage log' ? '?outage-log' : location.pathname);
    window.scrollTo(0, 0);
  }
  function startReport() {
    navigate('Outage log');
    requestAnimationFrame(() => document.getElementById(connections.length ? 'new-outage' : 'new-connection')?.focus());
  }
  const [session, setSession] = useState<Session>();
  const [register, setRegister] = useState(false);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [sitesAvailable, setSitesAvailable] = useState(false);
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
    const [meters, history, sites] = await Promise.all([
      list<Connection>('connections', account), list<Report>('outages', account),
      api<Facility[]>('facilities', account).catch(() => null),
    ]);
    setFacilities(Array.isArray(sites) ? sites : []);
    setSitesAvailable(Array.isArray(sites));
    setConnections(meters);
    setReports(history);
    setSession(account);
  }

  function exportReport(id: string, evidence?: Evidence[]) {
    void run(async () => {
      const [snapshot, pdf] = await Promise.all([
        api<OutageExport>('outages/' + encodeURIComponent(id) + '/report', session),
        import('../services/outageReport'),
      ]);
      await pdf.downloadReport(snapshot, evidence);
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
  const active = reports.filter(r => !r.restorationTime).length;
  return <div className="min-h-screen bg-slate-50 text-slate-900">
    <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200 backdrop-blur-md">
      <div className="max-w-screen-2xl mx-auto flex items-center justify-between gap-2 h-16 px-4 sm:px-6">
        <div className="flex items-center gap-2 font-bold tracking-tight">
          <span className="rounded-lg border border-sky-200 bg-sky-50 p-2 text-sky-600"><Zap size={18}/></span>
          PowerGuard <span className="hidden sm:inline text-xs font-mono text-sky-600">INDIA</span>
        </div>
        {session && <nav aria-label="Shortcuts" className="hidden xl:flex items-center gap-1 text-xs font-semibold text-slate-600">
          {(['Overview','Outage log','Financial impact','Insurance','Compensation','Claim documents'] as const).map(name =>
            <button disabled={busy} key={name} aria-label={'Go to ' + name} aria-current={view===name?'page':undefined}
              className="px-3 py-2 rounded-lg hover:bg-slate-50 aria-[current=page]:bg-sky-50 aria-[current=page]:text-sky-700"
              onClick={()=>navigate(name)}>{name}</button>)}
        </nav>}
        {!session && <ThemeSwitch/>}
        {session && <div className="flex gap-1 sm:gap-2 items-center text-xs font-semibold">
          <ThemeSwitch/>
          <button disabled={busy} className="hidden lg:flex items-center gap-1 bg-sky-600 rounded-lg text-white px-3 py-2" onClick={startReport}><Zap size={14}/>Report outage</button>
          <span className="hidden sm:block max-w-36 truncate border border-slate-200 px-3 py-2 rounded-lg before:inline-block before:w-2 before:h-2 before:bg-emerald-500 before:rounded-full before:mr-2" title={session.user.email}>{session.user.fullName}</span>
          <button aria-label="Refresh" disabled={busy} className="p-2 rounded-lg hover:bg-sky-50" onClick={() => run(() => load(session))}><RefreshCw size={16}/></button>
          <button disabled={busy} className="flex gap-2 items-center text-slate-600" onClick={() => {
            setSession(undefined);
            select('');
            setConnections([]);
            setFacilities([]);
            setReports([]);
            setError('');
            navigate('Overview');
          }} aria-label="Sign out" title="Sign out"><LogOut size={16}/><span className="hidden sm:inline">Sign out</span></button>
        </div>}
      </div>
    </header>
    <div className="max-w-screen-2xl mx-auto md:flex">
      {session && <>
        <div className="hidden md:block sticky top-16 self-start">
          <Sidebar currentView={view} disabled={busy} onNavigate={name=>navigate(name as View)}
            groups={[{id:'powerguard',heading:'PowerGuard',items:sections.map(([name,icon])=>({
              id:name, label:name, icon, count:name==='Outage log'?active:undefined,
              tag:name==='Claim documents'?'PDF':name==='Compensation'?'MERC':undefined,
            }))}]}/>
        </div>
        <nav aria-label="Account" className="md:hidden flex p-2 gap-1 overflow-x-auto bg-white border-b border-slate-200">
          {sections.map(([name,Icon])=><button key={name} disabled={busy} aria-current={view===name?'page':undefined}
            className="flex gap-2 items-center text-xs font-semibold whitespace-nowrap p-3 rounded-xl aria-[current=page]:bg-sky-50 aria-[current=page]:text-sky-700"
            onClick={()=>navigate(name)}><Icon size={16}/>{name}</button>)}
        </nav>
      </>}
      <main className={session ? 'flex-1 min-w-0 p-4 sm:p-6 space-y-5' : 'mx-auto w-full max-w-md px-4 py-12 space-y-5'}>
      {!session && <div className="text-center space-y-2">
        <Zap className="mx-auto rounded-xl p-3 bg-sky-50 text-sky-600 border border-sky-200" size={50}/>
        <h1 className="text-2xl font-bold">{register ? 'Create your PowerGuard account' : 'Sign in to PowerGuard'}</h1>
        <p className="text-sm text-slate-600">Track outages, assess losses and prepare your claims.</p>
      </div>}
      {session && !overview && <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight">{overview ? 'Dashboard' : view}</h1>
        {!log && <button disabled={busy} onClick={startReport}
          className="lg:hidden flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white"><Zap size={16}/>Report outage</button>}
      </div>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-800">{error}</p>}
      <fieldset disabled={busy} className="min-w-0 space-y-6">
        {session && view === 'Assistant' && reports.length > 0 &&
          <OutageAssistant key={session.user.id} reports={reports} session={session} expanded={!overview}/>}
        {!session ? <form className={card + ' max-w-md'} onSubmit={submit(async values => {
          const { email, password } = values;
          if (register) {
            await api('auth/register', undefined, values);
            setRegister(false);
          }
          await load(await api<Session>('auth/login', undefined, {email, password}));
        })}>
          <p className="text-sm text-slate-600">Sign in again after reloading to access your records.</p>
          {register && <label className="block">Full name<input required name="fullName" autoComplete="name" className={field}/></label>}
          <label className="block">Email<input required name="email" type="email" autoComplete="username" className={field}/></label>
          <label className="block">Password<input required name="password" type="password" minLength={8} maxLength={128}
            autoComplete={register ? 'new-password' : 'current-password'} className={field}/></label>
          <p className="text-sm">Use at least 8 characters.</p>
          <button className={primary}>{register ? 'Register and sign in' : 'Sign in'}</button>
          <button type="button" className="block text-teal-800 underline" onClick={() => {setRegister(!register); setError('');}}>
            {register ? 'Use an existing account' : 'Create account'}
          </button>
        </form> : overview ? <AccountDashboard key={session.user.id} accountId={session.user.id} facilities={facilities} connections={connections} reports={reports}
          refresh={()=>run(()=>load(session))} addConnection={()=>navigate('Connections')}
          openLog={() => navigate('Outage log')} restore={restore} open={open} loadAdvice={loadAdvice} exportReport={exportReport}/> :
          view === 'Assistant' ? (!reports.length && <p>Report an outage to ask about its costs and recovery options.</p>) :
          view !== 'Outage log' && view !== 'Connections' ?
            <Protection view={view} reports={reports} meters={meters} selected={selected} open={open}
              save={saveLoss} download={exportReport} log={() => navigate('Outage log')}/> : <>
          {(log || view === 'Connections') && <div className="grid gap-5 lg:grid-cols-2">
            <form className={card} onSubmit={submit(async values => {
              const meter = await api<Connection>('connections', session, values);
              setConnections([meter, ...connections]);
            })}>
              <h2 className="font-bold text-xl">Add electricity connection</h2>
              <label className="block">Electricity provider<input id="new-connection" required name="discom" maxLength={100} className={field}/></label>
              <label className="block">Consumer number<input required name="consumerNumber" maxLength={100} className={field}/></label>
              <button className={primary}>Add connection</button>
            </form>
            {view === 'Connections' ? <section className={card}>
              <h2 className="font-bold text-xl">Your connections ({connections.length})</h2>
              {connections.map(c => <div className="break-all border-t pt-3" key={c.id}>
                <strong>{meters.get(c.id)}</strong>
                {!!facilities.length && <form className="flex flex-wrap gap-2 items-end" onSubmit={submit(async values=>{
                  if (!values.facilityId || values.facilityId === c.facilityId) return;
                  const updated = await api<Connection>('connections/'+encodeURIComponent(c.id), session, values, 'PUT');
                  setConnections(previous=>previous.map(item=>item.id===updated.id?updated:item));
                })}>
                  <label className="text-sm flex-1 min-w-0">Facility
                    <select className={field} key={c.facilityId ?? ''} name="facilityId" required defaultValue={c.facilityId ?? ''}>
                      <option value="" disabled>Choose a facility</option>
                      {facilities.map(f=><option key={f.id} value={f.id}>{f.name} · {f.city}</option>)}
                    </select>
                  </label>
                  <button className={primary}>Link facility</button>
                </form>}
              </div>)}
              {!connections.length && <p>Add your first electricity connection.</p>}
            </section> : <form className={card} onSubmit={submit(async values => {
              const start = new Date(values.startTime);
              if (start.getTime() > Date.now()) throw new Error('Choose a start time in the past.');
              const report = await api<Report>('outages', session, {
                ...values, startTime: start.toISOString(), reportedBy: session.user.id,
              });
              setReports([report, ...reports]);
            })}>
              <h2 className="font-bold text-xl">Report an outage</h2>
              {!connections.length ? <p>Add your first connection to start reporting.</p> : <>
                <label className="block">Connection<select id="new-outage" key={connections.length} name="connectionId" className={field}>
                  {connections.map(c => <option key={c.id} value={c.id}>{meters.get(c.id)}</option>)}
                </select></label>
                <label className="block">Type<select name="outageType" className={field}>
                  <option value="unscheduled">Unscheduled</option><option value="scheduled">Scheduled</option>
                </select></label>
                <label className="block">Start time (local)<input required type="datetime-local" name="startTime" className={field}/></label>
                <label className="block">Description<textarea required name="description" className={field}/></label>
                <button className={primary}>Save outage</button>
              </>}
            </form>}
          </div>}
          {view === 'Connections' && <section className={card}>
            <h2 className="text-xl font-bold">Business &amp; industrial facilities</h2>
            {!sitesAvailable ? <p role="alert">Facility profiles could not be loaded. Use Refresh to retry.</p> : <>
              <p className="text-sm text-slate-600">Create a profile, then link its electricity connection above. Choose that connection on Overview to see the site.</p>
              <div className="grid sm:grid-cols-2 gap-3">{facilities.map(f=>
                <div key={f.id} className="rounded-xl border border-slate-200 p-4 break-words">
                  <strong>{f.name}</strong>
                  <p className="text-sm capitalize">{[f.type,f.city,f.state].filter(Boolean).join(' · ')}</p>
                  <p className="text-xs text-slate-600 mt-2">{connections.filter(c=>c.facilityId===f.id).length} linked connections</p>
                </div>)}</div>
              <form className="grid sm:grid-cols-2 gap-4" onSubmit={submit(async values=>{
                if (!values.name.trim()) throw new Error('Enter a facility name.');
                const site = await api<Facility>('facilities',session,{...values,name:values.name.trim()});
                setFacilities(previous=>[site,...previous]);
              })}>
                <label>Facility name<input className={field} name="name" maxLength={255} required/></label>
                <label>Business type<select name="type" className={field}>
                  <option value="industrial">Industrial</option><option value="commercial">Commercial</option>
                </select></label>
                <label>City<input name="city" className={field} maxLength={100} required/></label>
                <label>State<input name="state" className={field} maxLength={100} required/></label>
                <button className={primary}>Create facility</button>
              </form>
            </>}
          </section>}
          {view !== 'Connections' && <section className={card}>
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
              <div className="w-full flex flex-wrap gap-4 text-sm font-semibold text-sky-800">
              {(['Financial impact','Insurance','Compensation','Claim documents'] as const).map(task =>
                <button key={task} onClick={() => open(task,report.id)}>{task}</button>)}
              <button type="button" className="text-sm font-semibold text-teal-800 underline"
                onClick={() => exportReport(report.id)}>Download PDF</button>
              </div>
              {log && <Recommendations report={report} load={loadAdvice}/>}
            </article>)}
          </section>}
        </>}
      </fieldset>
      {busy && <p role="status">Contacting PowerGuard...</p>}
      </main>
      {session && view !== 'Assistant' && <>
        {chat && <aside aria-label="PowerGuard assistant" className="fixed z-40 right-4 bottom-24 max-h-[70vh] overflow-auto w-[min(26rem,calc(100vw-2rem))] bg-white shadow-xl rounded-2xl border border-sky-200">
          {reports.length ? <OutageAssistant reports={reports} session={session} expanded/> :
            <p className="p-5 text-sm">Report an outage first to ask about its costs and recovery.</p>}
        </aside>}
        <button aria-label={chat?'Close assistant':'Ask PowerGuard'} aria-expanded={chat}
          className="fixed z-40 bottom-6 right-6 bg-sky-600 text-white shadow-lg p-4 rounded-full hover:bg-sky-700"
          onClick={()=>setChat(!chat)}>{chat?<X/>:<Bot/>}</button>
      </>}
    </div>
  </div>;
}
