import { MonthlyTrends } from './MonthlyTrends';
import { Recommendations, type LoadAdvice } from './Recommendations';
import { LossCalculator, type LossEstimate, type SaveLoss } from './LossCalculator';
import { useEffect, useState } from 'react';
import { Activity, CheckCircle2, Clock, PlugZap } from 'lucide-react';

export type Connection = { id: string; consumerNumber: string; discom: string };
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

type Props = {
  connections: Connection[];
  reports: Report[];
  openLog: () => void;
  saveLoss: SaveLoss;
  loadAdvice: LoadAdvice;
  exportReport: (id: string) => void;
  restore: (id: string) => void;
};

export function AccountDashboard({connections, reports, openLog, restore, saveLoss, loadAdvice, exportReport}: Props) {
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

  const stats = [
    {title: 'Total outages', value: visible.length, Icon: PlugZap},
    {title: 'Active outages', value: active.length, Icon: Activity},
    {title: 'Restored outages', value: restored.length, Icon: CheckCircle2},
    {title: 'Restored outage time', value: timed.length === restored.length ? duration(minutes) : 'Incomplete', Icon: Clock},
  ];
  return <div className="space-y-6">
    <section className="bg-slate-900 text-white rounded-2xl p-6">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <h2 className="font-semibold text-lg">Outage overview</h2>
        <select aria-label="Filter by connection" value={filter} onChange={e => setSelected(e.target.value)}
          className="max-w-full rounded-lg bg-white text-slate-900 px-3 py-2">
          <option value="">All connections</option>
          {connections.map(c => <option key={c.id} value={c.id}>{names.get(c.id)}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6">
        {stats.map(({title, value, Icon}) => <div key={title}>
          <Icon className="text-teal-300 mb-2" size={20}/>
          <div className="text-sm text-slate-300">{title}</div>
          <strong className="text-2xl tabular-nums">{value}</strong>
        </div>)}
      </div>
      <p className="text-xs text-slate-300">All dates. Restored time adds each completed outage separately, including overlapping reports.</p>
    </section>
    <MonthlyTrends reports={visible}/>
    <div className="grid md:grid-cols-3 gap-5 items-start">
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
        <button className="font-semibold text-teal-800" onClick={openLog}>Add a connection</button>
      </section>
      <section className="md:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <h2 className="font-bold text-lg">Active and recently restored</h2>
          <button className="font-semibold text-teal-800" onClick={openLog}>Open outage log</button>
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
            {r.restorationTime && <LossCalculator report={r} save={saveLoss}/>}
            <button type="button" className="text-sm font-semibold text-teal-800 underline"
              onClick={() => exportReport(r.id)}>Download PDF</button>
            <Recommendations report={r} load={loadAdvice}/>
          </article>)}
      </section>
    </div>
  </div>;
}
