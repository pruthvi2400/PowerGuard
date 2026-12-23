import { useState } from 'react';
import type { Report } from './AccountDashboard';
import { monthly, monthOf, rupees } from './monthly.js';

const metrics = ['count', 'minutes', 'loss', 'recovery'] as const;
type Metric = typeof metrics[number];
type Bucket = ReturnType<typeof monthly>['total'];
const titles = {count: 'Outages', minutes: 'Restored time', loss: 'Estimated loss', recovery: 'Potential recovery'};

function label(month: number) {
  return new Date(Math.floor(month / 12), month % 12, 1)
    .toLocaleDateString('en-IN', {month: 'short', year: 'numeric'});
}

function display(row: Bucket, metric: Metric) {
  switch (metric) {
    case 'count': return String(row.count);
    case 'minutes': return row.timed ? Math.floor(row.minutes / 60) + 'h ' + row.minutes % 60 + 'm' : '—';
    case 'loss': return row.estimates ? rupees(row.loss) : '—';
    case 'recovery': return row.assessed ? rupees(row.recovery) : '—';
  }
}

export function MonthlyTrends({reports}: {reports: Report[]}) {
  const [metric, choose] = useState<Metric>('count');
  const [length, setLength] = useState(6);
  const [offset, setOffset] = useState(0);
  const current = monthOf(new Date().toISOString());
  const first = reports.reduce((min, r) => Math.min(min, monthOf(r.startTime)), current);
  const lastPage = Math.floor((current - first) / length);
  const page = Math.min(offset, lastPage);
  const {rows, total} = monthly(reports, current - page * length, length);
  const max = Math.max(1, ...rows.map(row => Number(row[metric])));
  if (!reports.length) return null;

  return <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4" aria-label="Monthly trends">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold">Monthly trends</h2>
        <p className="text-sm text-slate-600">{label(rows[0].month)} – {label(total.month)}{page === 0 && ' · Current month in progress'}</p>
      </div>
      <div className="flex items-center gap-3 text-sm font-semibold text-teal-800">
        <button disabled={page >= lastPage} className="disabled:text-slate-400" onClick={() => setOffset(page + 1)}>Earlier</button>
        <select aria-label="Trend period" className="rounded-lg border p-2" value={length}
          onChange={e => {setLength(Number(e.target.value)); setOffset(0);}}>
          <option value={6}>6 months</option><option value={12}>12 months</option>
        </select>
        <button disabled={!page} className="disabled:text-slate-400" onClick={() => setOffset(page - 1)}>Later</button>
      </div>
    </div>
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {metrics.map(key => <button key={key} aria-pressed={key === metric} onClick={() => choose(key)}
        className="rounded-xl p-3 text-left bg-slate-50 aria-pressed:bg-teal-800 aria-pressed:text-white">
        <span className="text-sm">{titles[key]}</span>
        <strong className="block text-lg tabular-nums break-all">{display(total, key)}</strong>
      </button>)}
    </div>
    <figure aria-live="polite">
      <figcaption className="font-semibold mb-3">{titles[metric]} by start month</figcaption>
      {rows.map(row => <div key={row.month} className="flex gap-3 items-center py-1 text-sm tabular-nums">
        <span className="w-20 shrink-0">{label(row.month)}</span>
        <div className="flex-1 bg-slate-100 rounded-full h-3" aria-hidden="true">
          <div className="bg-teal-600 rounded-full h-full" style={{width: 100 * Number(row[metric]) / max + '%'}}/>
        </div>
        <span className="w-28 sm:w-48 break-all text-right">{display(row, metric)}</span>
      </div>)}
    </figure>
    <p className="text-xs leading-5 text-slate-600">
      {total.timed} of {total.restored} restored reports have durations. {total.estimates} have loss estimates
      and {total.assessed} have recovery estimates. Overlapping outages count separately.
      A dash means no saved value. Recovery is an estimate, not an approved payment.
    </p>
  </section>;
}
