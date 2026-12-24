import type { Trend } from './DashboardLayout';
import { BarChart } from '../../components/charts/BarChart';
import { AreaChart } from '../../components/charts/AreaChart';
import { DonutChart } from '../../components/charts/DonutChart';
import { monthly, monthOf, paise, rupees } from './monthly.js';
import type { Report } from './AccountDashboard';

const costs = [
  ['production', 'Production loss', '#0284c7'],
  ['generator', 'Generator fuel', '#f59e0b'],
  ['labour', 'Idle labour', '#0d9488'],
  ['equipment', 'Equipment repairs', '#8b5cf6'],
] as const;
const card = 'rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs min-w-0';
const eyebrow = 'text-[10px] uppercase tracking-wider text-sky-700 font-bold font-mono';

export function CostBreakdown({reports, wide}: {reports: Report[]; wide: boolean}) {
  const saved = reports.flatMap(r => r.restorationTime && r.lossEstimate ? [r.lossEstimate] : []);
  const amounts = costs.map(([key]) => saved.reduce((sum, loss) => sum + paise(loss[key]), 0n));
  const total = amounts.reduce((a,b) => a+b, 0n);
  const share = (i: number) => total ? Number(amounts[i]) / Number(total) * 100 : 0;
  return <section className={card + ' space-y-5'}>
    <div className="flex flex-wrap justify-between gap-3">
      <div><p className={eyebrow}>Economic impact &amp; loss quantification</p>
        <h2 className="mt-1 font-bold text-lg">Production loss &amp; operational downtime</h2></div>
      <div className="sm:text-right"><p className="text-xs text-slate-500">Estimated total loss · All dates</p>
        <strong className="font-mono text-xl break-all">{saved.length ? rupees(total) : '—'}</strong></div>
    </div>
    <div className="flex h-3 rounded-full overflow-hidden bg-slate-100" aria-hidden="true">
      {costs.map(([key,,color],i) => <div key={key} style={{background:color,width:share(i)+'%'}}/>)}
    </div>
    <div className={'grid grid-cols-2 gap-3 ' + (wide ? 'xl:grid-cols-4' : '')}>
      {costs.map(([key,label,color],i) => <div key={key} className="border border-slate-200 bg-slate-50 p-3 rounded-xl">
        <div className="flex items-center justify-between text-xs font-medium text-slate-600">{label}
          <span className="rounded-full w-2 h-2" style={{background:color}}/></div>
        <p className="font-bold mt-2 font-mono break-all">{saved.length ? rupees(amounts[i]) : '—'}</p>
        <p className="text-[11px] text-sky-700 mt-1 font-mono">{total ? share(i).toFixed(1) + '% of total' : 'No share'}</p>
      </div>)}
    </div>
    <p className="bg-sky-50 text-sky-900 rounded-xl px-4 py-3 text-xs">
      {saved.length ? `Based on ${saved.length} saved loss estimates. Outages without an estimate are excluded.`
        : 'Save an estimate under Financial impact to see your costs by category.'}
    </p>
  </section>;
}

export function OverviewCharts({reports, wide, trend, changeTrend}: {
  reports: Report[]; wide: boolean; trend: Trend; changeTrend: (change: Partial<Trend>) => void;
}) {
  const period = trend.months;
  const restored = trend.metric === 'Restorations';
  const end = monthOf(new Date().toISOString());
  const {rows, total} = monthly(reports, end, period);
  const current = reports.filter(r => {
    const month = monthOf(r.startTime);
    return month <= end && month > end - period;
  });
  const scheduled = current.filter(r => r.outageType === 'scheduled').length;
  const unscheduled = current.filter(r => r.outageType === 'unscheduled').length;
  const data = rows.map(r => ({
    label: new Date(Math.floor(r.month / 12), r.month % 12, 1).toLocaleDateString('en-IN',{month:'short'}),
    value: restored ? r.restored : r.count,
  }));
  return <div className={'grid gap-5 ' + (wide ? 'xl:grid-cols-2' : '')}>
    <section className={card + ' space-y-5'}>
      <div className="flex justify-between flex-wrap items-center gap-3">
        <div><p className={eyebrow}>Connection trends</p><h2 className="font-bold mt-1">{restored ? 'Restored outages by start month' : 'Monthly outage reports'}</h2></div>
        <div className="flex p-1 rounded-lg bg-slate-100">{[3,6,12].map(n =>
          <button key={n} aria-pressed={period===n} onClick={()=>changeTrend({months:n})}
            className="text-xs rounded-md font-mono px-3 py-1 aria-pressed:bg-white aria-pressed:shadow-xs aria-pressed:text-sky-700">{n===12?'1Y':n+'M'}</button>)}</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[['Reports',total.count],['Restored',total.restored],['Open',total.count-total.restored]].map(([label,num]) =>
          <div key={label} className="bg-slate-50 rounded-xl p-3 border border-slate-100"><p className="text-xs text-slate-500">{label}</p>
            <strong className="font-mono text-sky-700">{num}</strong></div>)}
      </div>
      {trend.style === 'Area' ? <AreaChart data={data} height={236}/> :
        <BarChart data={data} height={236} primaryLabel={trend.metric} horizontal={false}/>}
      <p className="text-xs text-slate-500">Last {period} months including this month. Counts reflect your reported outages.</p>
    </section>
    <div className="space-y-4 min-w-0">
      <section className={card}><DonutChart title="Outages by type" size={134} donutThickness={22}
        centerLabel="Reports" centerValue={total.count} data={[
          {label:'Unscheduled', value:unscheduled,color:'#0284c7'},
          {label:'Scheduled', value:scheduled,color:'#0d9488'},
          {label:'Other', value:current.length-unscheduled-scheduled,color:'#94a3b8'},
        ].filter(d=>d.value)} emptyMessage="No reports in this period"/></section>
      <section className={card}><DonutChart title="Outage resolution status" size={134} donutThickness={22}
        centerLabel="Reports" centerValue={total.count} data={[
          {label:'Restored',value:total.restored,color:'#0d9488'},
          {label:'Open',value:total.count-total.restored,color:'#f59e0b'},
        ].filter(d=>d.value)} emptyMessage="No restoration records in this period"/></section>
    </div>
  </div>;
}
