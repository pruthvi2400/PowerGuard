import { ClipboardList, FileText, Landmark, ShieldCheck, IndianRupee } from 'lucide-react';
import { timestamp, type Report } from './AccountDashboard';
import { ClaimPacket, type ExportReport } from './ClaimPacket';
import { InsuranceAssessment, inr } from './InsuranceAssessment';
import { LossCalculator, type SaveLoss } from './LossCalculator';
import { MaharashtraCheck } from './MaharashtraCheck';
import { MonthlyTrends } from './MonthlyTrends';

const screens = {
  'Financial impact': [IndianRupee, 'Estimate business losses', 'Record production, labour, repairs and fuel costs for a restored outage.'],
  Insurance: [ShieldCheck, 'Policy coverage', 'Compare your saved loss with the terms of your insurance policy.'],
  Compensation: [Landmark, 'Maharashtra electricity provider', 'Check the restoration time against MERC service standards. No insurance policy is needed.'],
  'Claim documents': [FileText, 'Build a claim packet', 'Add evidence and download an indexed PDF for your own review.'],
} as const;
export type Task = keyof typeof screens;
export type OpenTask = (task: Task, id: string) => void;
const panel = 'min-w-0 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs';
const action = 'text-sm font-semibold text-sky-800 hover:underline';

export function Protection({view, reports, meters, selected, open, save, download, log}: {
  view: Task; reports: Report[]; meters: Map<string, string>; selected: string;
  open: OpenTask; save: SaveLoss; download: ExportReport; log: () => void;
}) {
  const [Icon, title, description] = screens[view];
  const r = reports.find(item => item.id === selected) ?? reports.find(item => item.lossEstimate)
    ?? reports.find(item => item.restorationTime) ?? reports[0];
  const loss = r?.lossEstimate;
  const policy = loss?.insurance;
  const color = {
    Insurance: 'from-indigo-50 border-indigo-200 text-indigo-800',
    Compensation: 'from-amber-50 border-amber-200 text-amber-900',
    'Claim documents': 'from-teal-50 border-teal-200 text-teal-800',
    'Financial impact': 'from-sky-50 border-sky-200 text-sky-800',
  }[view];
  return <div className="space-y-5">
    <section className={'flex items-center gap-4 rounded-2xl p-5 border bg-gradient-to-r to-white ' + color}>
      <Icon className="shrink-0" size={28}/>
      <div><h2 className="font-bold text-lg">{title}</h2><p className="text-sm text-slate-700">{description}</p></div>
    </section>
    {view === 'Financial impact' && <MonthlyTrends reports={reports}/>}
    {!r ? <div className={panel}>No reports yet. <button className={action} onClick={log}>Record an outage</button></div> :
      <div className="grid items-start gap-5 xl:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className={panel + ' space-y-4 text-sm break-words'}>
          <label className="block font-semibold">Selected outage
            <select className="block w-full border border-slate-300 rounded-lg p-2 mt-2 bg-white" value={r.id}
              onChange={e => open(view, e.target.value)}>
              {reports.map((item,i) => <option value={item.id} key={item.id}>
                #{i+1} · {new Date(timestamp(item.startTime)).toLocaleString()} · {meters.get(item.connectionId)} · {item.description.slice(0,50)}
              </option>)}
            </select>
          </label>
          <div><strong>{meters.get(r.connectionId) ?? 'Former connection'}</strong>
            <p className="text-slate-600">{r.description}</p></div>
          <div className="border-t border-slate-100 pt-3">
            {view === 'Compensation' ? <>
              <p className="capitalize">{r.outageType.replaceAll('_',' ')}</p>
              <strong>{r.restorationTime ? (r.durationMinutes == null ? 'Duration unavailable' : r.durationMinutes + ' minutes') : 'Still open'}</strong>
              <p className="mt-2 text-slate-600">Have your complaint record, meter details and latest bill ready.</p>
            </> : view === 'Claim documents' ? <>
              <h3 className="flex items-center gap-2 font-semibold"><ClipboardList size={16}/>Report contents</h3>
              <p className="mt-2">{r.restorationTime ? 'Restored outage' : 'Interim outage report'}</p>
              <p>{loss ? 'Loss estimate included' : 'No loss estimate'}</p>
              <p>{policy ? 'Assessment included' : 'No assessment'}</p>
              <button className={action + ' mt-3'} onClick={() => download(r.id)}>Download report only</button>
            </> : <>
              <p className="text-slate-500">Estimated loss</p>
              <strong className="text-lg tabular-nums">{loss ? inr(loss.total) : 'Not recorded'}</strong>
              {view === 'Insurance' && loss && <button className={action + ' block mt-2'} onClick={() => open('Financial impact', r.id)}>Review costs</button>}
            </>}
          </div>
        </aside>
        <section key={view + r.id} className={panel + ' space-y-4'}>
          {view === 'Claim documents' ? <ClaimPacket report={r} download={download} expanded/> :
            view === 'Compensation' ? <MaharashtraCheck report={r} elapsed={timestamp(r.restorationTime ?? '') - timestamp(r.startTime)} expanded/> :
            !r.restorationTime || r.durationMinutes == null ? <>
              <p>Record the restoration time before calculating costs or insurance recovery.</p>
              <button className={action} onClick={log}>Open outage log</button>
            </> : view === 'Insurance' ? loss ? <>
              <InsuranceAssessment id={r.id} minutes={r.durationMinutes} result={policy} save={save}/>
              {policy && <button className={action} onClick={() => open('Claim documents',r.id)}>Prepare supporting documents →</button>}
            </> : <>
              <h3 className="font-bold">Start with a loss estimate</h3>
              <p>Insurance calculations use the saved costs for this outage.</p>
              <button className={action} onClick={() => open('Financial impact',r.id)}>Calculate loss →</button>
            </> : <>
              <LossCalculator report={r} save={save}/>
              {loss && <button className={action} onClick={() => open('Insurance',r.id)}>Check insurance coverage →</button>}
            </>}
        </section>
      </div>}
  </div>;
}
