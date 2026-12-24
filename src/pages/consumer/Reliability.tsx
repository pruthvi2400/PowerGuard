import { useEffect, useState } from 'react';

type History = Record<string, Record<string, [number, number]>>;

export function Reliability() {
  const [data, setData] = useState<History | null>(null);
  const [circle, setCircle] = useState('');
  const [metric, setMetric] = useState(1);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/assets/msedcl.json', {signal: controller.signal})
      .then(r => r.ok ? r.json() : {})
      .then(setData).catch(() => { if (!controller.signal.aborted) setData({}); });
    return () => controller.abort();
  }, []);

  if (!data) return <p>Loading MSEDCL reliability data…</p>;
  const names = Object.keys(data);
  if (!names.length) return <p className="rounded-xl bg-white p-5 text-sm">
    Reliability data is unavailable on this site.{' '}
    <a className="text-sky-700 underline" href="https://www.mahadiscom.in/en/consumer/reliability-indices/">View MSEDCL reports</a>
  </p>;
  const history = data[circle || names[0]];
  const dates = Object.keys(history).sort();
  const months = [];
  for (let month = dates[0]; month <= dates[dates.length - 1];) {
    const date = new Date(month + '-01T00:00:00Z');
    months.push({month, value: history[month]?.[metric],
      label: date.toLocaleString('en-GB', {month:'short', year:'2-digit', timeZone:'UTC'})});
    date.setUTCMonth(date.getUTCMonth() + 1);
    month = date.toISOString().slice(0, 7);
  }
  const peak = Math.max(1, ...months.map(m => m.value ?? 0));
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-sky-700 font-bold font-mono">Maharashtra · MSEDCL</p>
        <h2 className="mt-1 font-bold text-lg">Supply reliability by circle</h2>
      </div>
      <select aria-label="Distribution circle" value={circle || names[0]} onChange={e => setCircle(e.target.value)}
        className="max-w-full rounded-xl border border-slate-200 p-2 text-sm">
        {names.map(name => <option key={name}>{name}</option>)}
      </select>
    </div>
    <div className="flex flex-wrap gap-2">
      {['Interruptions', 'Minutes without power'].map((label, i) =>
        <button key={label} type="button" aria-pressed={metric === i} onClick={() => setMetric(i)}
          className={'rounded-lg px-3 py-2 text-xs font-semibold ' + (metric === i ? 'bg-sky-700 text-white' : 'bg-slate-100 text-slate-700')}>{label}</button>)}
    </div>
    <p className="text-sm text-slate-600">Monthly average per consumer · {metric ? 'SAIDI (minutes)' : 'SAIFI (interruptions)'}</p>
    <div className="space-y-2 text-xs tabular-nums">
      {months.map(({month,label,value}) => <div key={month} className="flex items-center gap-3">
        <span className="w-12">{label}</span>
        <div className="flex-1 rounded-full bg-slate-100">
          {value == null ? <div className="border-t border-dashed border-slate-300"/> :
            <div className={'h-2.5 rounded-full ' + (metric ? 'bg-sky-600' : 'bg-teal-600')} style={{width: value / peak * 100 + '%'}}/>}
        </div>
        <span className="w-16 text-right">{value == null ? 'No data' : value.toFixed(2)}</span>
      </div>)}
    </div>
    <p className="text-xs text-slate-500">Provisional circle averages exclude agricultural feeders and are separate from your outage log.{' '}
      <a className="text-sky-700 underline" href="https://www.mahadiscom.in/en/consumer/reliability-indices/" target="_blank" rel="noreferrer">MSEDCL reports</a>
    </p>
  </section>;
}
