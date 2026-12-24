import { useDashboardLayout } from './DashboardLayout';
import { Reliability } from './Reliability';
import { CostBreakdown, OverviewCharts } from './OverviewCharts';
import { Building2, SlidersHorizontal, RefreshCw, Zap } from 'lucide-react';
import type { ExportReport } from './ClaimPacket';
import type { OpenTask } from './Protection';
import { StatCard } from '../../components/common/StatCard';
import { monthly, monthOf, rupees } from './monthly.js';
import { Recommendations, type LoadAdvice } from './Recommendations';
import type { LossEstimate } from './LossCalculator';
import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, PlugZap, IndianRupee, ShieldCheck } from 'lucide-react';

export type Connection = { facilityId?: string | null; id: string; consumerNumber: string; discom: string };
export type Report = {
  id: string; connectionId: string; description: string; outageType: string;
  lossEstimate?: LossEstimate | null;
  startTime: string; durationMinutes: number | null; restorationTime: string | null;
};

export function timestamp(value: string) {
  // SQLite returns the API's UTC timestamps without an offset.
  return Date.parse(/Z|[+-]\d\d:\d\d$/.test(value) ? value : value + 'Z');
}

function duration(minutes: number) {
  return minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + 'h ' + minutes % 60 + 'm';
}

export type Facility = {id: string; name: string; type: string; city?: string; state?: string};
type Props = {
  accountId: string;
  facilities: Facility[];
  connections: Connection[];
  reports: Report[];
  openLog: () => void;
  refresh: () => void;
  addConnection: () => void;
  open: OpenTask;
  loadAdvice: LoadAdvice;
  exportReport: ExportReport;
  restore: (id: string) => void;
};

export function AccountDashboard({accountId, facilities, connections, reports, openLog, refresh, addConnection, restore, open, loadAdvice, exportReport}: Props) {
  const [selected, setSelected] = useState('');
  const [now, setNow] = useState(Date.now);
  const filter = connections.some(c => c.id === selected) ? selected : '';
  const visible = filter ? reports.filter(r => r.connectionId === filter) : reports;
  const active = visible.filter(r => !r.restorationTime);
  const restored = visible.filter(r => r.restorationTime);
  const timed = restored.filter(r => r.durationMinutes != null);
  const minutes = timed.reduce((total, r) => total + r.durationMinutes!, 0);
  const names = new Map(connections.map(c => [c.id, c.discom + ' / ' + c.consumerNumber]));
  const counts = new Map<string, number>();
  for (const r of reports) counts.set(r.connectionId, (counts.get(r.connectionId) ?? 0) + 1);

  useEffect(() => {
    if (!active.length) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, [active.length]);

  const {total} = monthly(visible, monthOf(new Date(now).toISOString()), 1);
  const {layout, editor, error, changeTrend, customize, editing} = useDashboardLayout(accountId);
  const site = facilities.find(f=>f.id===connections.find(c=>c.id===filter)?.facilityId);
  const latest = visible.reduce<Report | undefined>((last,r) =>
    !last || timestamp(r.startTime)>timestamp(last.startTime) ? r : last, undefined);
  const focus = active[0];
  const assessed = restored.filter(r => r.lossEstimate?.insurance);
  const estimated = assessed.filter(r => r.lossEstimate?.insurance?.status === 'estimated');
  const review = assessed.find(r => r.lossEstimate?.insurance?.status !== 'estimated');
  const target = review ?? restored.find(r => r.lossEstimate && !r.lossEstimate.insurance) ?? restored[0];
  const action = 'flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold bg-white hover:border-sky-400';
  const details = [
    ['Provider', filter ? connections.find(c=>c.id===filter)?.discom : [...new Set(connections.map(c=>c.discom))].join(', ') || '—'],
    ['Latest interruption', latest ? new Date(timestamp(latest.startTime)).toLocaleString() : '—'],
    ['Saved estimates', visible.filter(r=>r.lossEstimate).length],
    ['Policy assessments', visible.filter(r=>r.lossEstimate?.insurance).length],
  ];
  function widget(name: typeof layout.widgets[number]['name'], wide: boolean) {
    switch(name) {
      case 'Summary': return <div className={(wide?'lg:grid-cols-3 xl:grid-cols-6 ':'')+'grid grid-cols-2 gap-3 [&_span]:break-words [&_span]:min-w-0 [&_.text-2xl]:text-xl [&_.truncate]:whitespace-normal [&_.truncate]:text-[10px] [&_.p-5]:p-3'}>
      <StatCard label="Monthly outages" value={total.count} icon={<PlugZap size={16}/>} subtext="By start date"/>
      <StatCard label="Estimated loss" value={total.estimates ? rupees(total.loss) : '—'} accentColor="purple"
        icon={<IndianRupee size={16}/>} subtext={total.estimates + ' saved estimates this month'}/>
      <StatCard label="Potential recovery" value={total.assessed ? rupees(total.recovery) : '—'} accentColor="teal"
        icon={<ShieldCheck size={16}/>} subtext="This month"/>
      <StatCard label="Active outages" value={active.length} accentColor="amber" icon={<Activity size={16}/>} subtext="All open reports"/>
      <StatCard label="Restored outages" value={restored.length} accentColor="emerald" icon={<CheckCircle2 size={16}/>}
        progress={visible.length ? restored.length * 100 / visible.length : undefined} subtext="All dates"/>
      <StatCard label="Total downtime" value={timed.length === restored.length ? duration(minutes) : 'Incomplete'}
        icon={<Clock size={16}/>} subtext="All dates incl. overlaps"/>
    </div>;
      case 'Costs': return <CostBreakdown reports={visible} wide={wide}/>;
      case 'Charts': return <OverviewCharts reports={visible} wide={wide} trend={layout.trend} changeTrend={changeTrend}/>;
      case 'Insurance': return <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <h2 className="flex items-center gap-2 font-bold"><ShieldCheck size={18} className="text-sky-600"/>Insurance overview</h2>
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>Restored reports assessed</span><strong>{assessed.length} / {restored.length}</strong>
        </div>
        <div className="bg-slate-100 rounded-full h-2"><div className="h-full rounded-full bg-sky-600"
          style={{width: (restored.length ? assessed.length / restored.length * 100 : 0) + '%'}}/></div>
        <p className="text-xs text-slate-600">{estimated.length} recovery estimates · {assessed.length - estimated.length} blocked or awaiting review</p>
        {target && <button className={action} onClick={()=>open('Insurance',target.id)}>Review coverage →</button>}
      </section>;
      case 'Claims': return <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
        <h2 className="flex items-center gap-2 font-bold"><CheckCircle2 size={18} className="text-teal-600"/>Claim preparation</h2>
        <p className="text-sm text-slate-600">{assessed.length
          ? 'Your assessment can be included with the outage timeline and saved costs.'
          : 'Add supporting records to an outage report. Insurance assessments are optional.'}</p>
        <p className="text-xs text-slate-500">Files stay on this device. Downloading a packet does not submit a claim.</p>
        {visible.length > 0 && <button className={action} onClick={()=>open('Claim documents',(assessed[0] ?? latest!).id)}>Build claim packet →</button>}
      </section>;
    }
  }
  return <div className="space-y-7">
    <div className="flex flex-wrap gap-4 justify-between items-center">
      <div><h1 className="text-2xl font-bold tracking-tight">Energy Situational Overview</h1>
        <p className="text-xs text-slate-500 mt-1">Power interruptions, financial impact and insurance recovery</p></div>
      <div className="flex flex-wrap items-center gap-2">
        <a className={action} href="#msedcl"><Activity size={14}/>MSEDCL reliability</a>
        <button className={action} aria-expanded={editing} disabled={editing} onClick={customize}><SlidersHorizontal size={14}/>Customize dashboard</button>
        <button className={action} onClick={refresh}><RefreshCw size={14}/>Refresh</button>
        <button className="bg-sky-600 hover:bg-sky-700 text-white px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2" onClick={openLog}><Zap size={14}/>Open outage log</button>
      </div>
    </div>
    {editor}
    {error && <p role="alert">{error}</p>}
    <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-teal-50 border border-sky-200 shadow-xs space-y-5">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="min-w-0">
          <p className="flex gap-2 items-center uppercase font-mono text-[11px] tracking-wider text-sky-700 font-bold"><Building2 size={16}/>Active connection profile</p>
          <h2 className="font-bold text-lg mt-1 break-words">{filter ? names.get(filter) : 'All electricity connections'}</h2>
          {site && <p className="text-sm text-slate-600 break-words">{[site.name,site.type,site.city,site.state].filter(Boolean).join(' · ')}</p>}
          <select aria-label="Filter by connection" value={filter} onChange={e=>setSelected(e.target.value)}
            className="w-full max-w-full sm:w-96 border rounded-lg border-slate-200 p-2 text-xs mt-2 bg-white">
            <option value="">All connections ({connections.length})</option>
            {connections.map(c=><option key={c.id} value={c.id}>{names.get(c.id)}</option>)}
          </select>
        </div>
        <button onClick={addConnection} className={action}><PlugZap size={15}/>Manage connections</button>
      </div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">{details.map(([label,value]) =>
        <div key={label} className="p-3 bg-white rounded-xl border border-slate-200">
          <p className="uppercase text-[10px] text-slate-500 font-semibold">{label}</p>
          <p className="font-mono text-xs font-semibold mt-1 break-words">{value}</p>
        </div>)}</div>
      <div className="bg-white border border-sky-100 rounded-xl p-4 text-xs">
        <p className="flex items-center gap-2 font-bold mb-3"><Activity size={15} className="text-sky-600"/>Connection activity · All dates</p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-[11px]">
          <span>Connections · {filter ? 1 : connections.length}</span>
          <span>Reports · {visible.length}</span>
          <span>Awaiting cost entry · {restored.filter(r=>!r.lossEstimate).length}</span>
          <span>Assessment reviews · {assessed.length-estimated.length}</span>
        </div>
      </div>
    </section>
    {focus ? <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
      <div className="flex flex-wrap gap-4 items-center">
        <Activity className="text-amber-600" size={26}/>
        <div className="flex-1 min-w-40"><p className="uppercase text-amber-800 font-bold font-mono text-xs">Active interruption · {active.length} open</p>
          <h2 className="font-bold break-words">{focus.description || focus.outageType}</h2></div>
        <div><p className="text-xs text-amber-800">Downtime</p><strong className="text-xl font-mono text-amber-800">{duration(Math.max(0,Math.floor((now-timestamp(focus.startTime))/60000)))}</strong></div>
        <button className="font-semibold text-sm rounded-lg px-4 py-2 text-white bg-sky-600" onClick={()=>restore(focus.id)}>Mark power restored</button>
      </div>
      <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs font-mono border-t border-amber-200 pt-3 mt-4">
        <span className="break-all">{names.get(focus.connectionId)}</span><span>Started {new Date(timestamp(focus.startTime)).toLocaleString()}</span>
        <button className="text-sky-800 underline" onClick={openLog}>View all outages</button>
      </div>
    </section> : <section className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200 rounded-2xl p-5 flex gap-4 items-center">
      <CheckCircle2 size={26} className="text-emerald-700"/>
      <div><p className="text-xs uppercase text-emerald-700 font-mono font-bold">Outage overview</p>
        <h2 className="font-bold">{visible.length ? 'All reported outages restored' : 'No outage reports yet'}</h2>
        <p className="text-xs text-slate-600">Based on your records · {visible.length} reports across all dates</p></div>
    </section>}
    <div className="grid xl:grid-cols-2 gap-5">
      {layout.widgets.filter(w=>w.show).map(({name,wide}) =>
        <div key={name} data-widget={name} className={wide?'min-w-0 xl:col-span-2':'min-w-0'}>
          {widget(name,wide)}
        </div>)}
    </div>
      <div id="msedcl" tabIndex={-1} className="scroll-mt-20"><Reliability/></div>
      <div className="grid lg:grid-cols-3 gap-5 items-start">
      <section className="rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <h2 className="font-bold text-lg">Connections ({connections.length})</h2>
        {!connections.length && <p>Add your electricity connection to start reporting.</p>}
        {connections.map(c => <button key={c.id} aria-pressed={filter === c.id}
          className="block text-left w-full rounded-lg p-3 bg-slate-50 hover:bg-teal-50 aria-pressed:bg-teal-100 break-words"
          onClick={() => setSelected(filter === c.id ? '' : c.id)}>
          <strong>{c.discom}</strong>
          <span className="block text-sm">Consumer {c.consumerNumber}</span>
          <span className="text-sm text-slate-600">Reports: {counts.get(c.id) ?? 0}</span>
        </button>)}
        <button className="font-semibold text-teal-800" onClick={addConnection}>Add a connection</button>
      </section>
      <section className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <h2 className="font-bold text-lg">Active and recently restored</h2>
          <button className="text-xs font-semibold text-sky-700" onClick={openLog}>View history →</button>
        </div>
        {!visible.length && <p>No reports for this selection.</p>}
        {[...active, ...restored.sort((a,b) => timestamp(b.restorationTime!) - timestamp(a.restorationTime!)).slice(0,5)].map(r =>
          <article key={r.id} className="border-t pt-4 space-y-1 break-words">
            <h3 className="font-semibold">{names.get(r.connectionId) ?? 'Former connection'}</h3>
            <p>{r.description}</p>
            <p className="text-sm text-slate-600">Started {new Date(timestamp(r.startTime)).toLocaleString()}</p>
            {r.restorationTime ?
              <p className="text-teal-800">Restored {new Date(timestamp(r.restorationTime)).toLocaleString()}
                {r.durationMinutes != null && ' (' + duration(r.durationMinutes) + ')'}</p> :
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-amber-800">Active for {duration(Math.max(0, Math.floor((now - timestamp(r.startTime)) / 60000)))}</strong>
                <button className="rounded-lg px-3 py-2 text-white bg-teal-700" onClick={() => restore(r.id)}>Mark restored</button>
              </div>}
            <div className="flex flex-wrap gap-3 text-sm font-semibold text-sky-800">
            {r.restorationTime && <button onClick={() => open('Financial impact',r.id)}>Review costs</button>}
            <button onClick={() => open('Claim documents',r.id)}>Prepare claim documents</button>
            <button type="button" className="text-sm font-semibold text-teal-800 underline"
              onClick={() => exportReport(r.id)}>Download PDF</button>
            </div>
            <Recommendations report={r} load={loadAdvice}/>
          </article>)}
      </section>
    </div>
  </div>;
}
