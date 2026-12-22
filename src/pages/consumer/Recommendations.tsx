import { useState } from 'react';
import type { Report } from './AccountDashboard';

export type Advice = {
  ranking: 'rules' | 'fallback' | 'local_model';
  comparableCount: number;
  actions: { key: string; title: string; reason: string }[];
};
export type LoadAdvice = (id: string, local: boolean) => Promise<Advice>;

export function Recommendations({report, load}: {report: Report; load: LoadAdvice}) {
  const [response, setResponse] = useState<{source: Report; data: Advice}>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  // A new report object after refresh, restoration or a cost edit invalidates old advice.
  const advice = response?.source === report ? response.data : undefined;

  async function request(local = false) {
    setBusy(true);
    setFailed(false);
    try {
      setResponse({source: report, data: await load(report.id, local)});
    } catch {
      setFailed(true);
    } finally { setBusy(false); }
  }

  return <section className="w-full text-sm mt-2">
    <button type="button" disabled={busy} aria-expanded={!!advice}
      className="font-semibold text-teal-800 underline disabled:opacity-60"
      onClick={() => advice ? setResponse(undefined) : request()}>
      {advice ? 'Hide recommendations' : 'Show recommendations'}
    </button>
    {busy && <span className="ml-2" role="status">Checking this report...</span>}
    {failed && <p role="alert" className="text-red-800">Could not load recommendations. Refresh or sign in again.</p>}
    {advice && <div className="rounded-xl border border-slate-200 p-4 space-y-3 mt-2">
      <div className="flex flex-wrap justify-between gap-2">
        <h4 className="font-semibold text-base">Suggested next steps</h4>
        <span className="text-xs rounded-md bg-slate-100 px-2 py-1">
          {advice.ranking === 'local_model' ? 'Ranked by local AI' : 'Rule-based order'}
        </span>
      </div>
      <ol className="list-decimal pl-5 space-y-3">
        {advice.actions.map(item => <li key={item.key}>
          <strong>{item.title}</strong>
          <p className="text-slate-600">{item.reason}</p>
        </li>)}
      </ol>
      {report.restorationTime && (report.durationMinutes ?? 0) > 0 && <p className="text-slate-600 text-xs">
        {advice.comparableCount === 3 ? 'Nearest-neighbour comparison.' :
          'History comparison needs three similar reports. Found ' + advice.comparableCount + '.'}
        {' '}Uses earlier completed outages with saved estimates on this connection, of the same type and between half and twice this duration. Checks up to 100 recent matches.
      </p>}
      {advice.actions.length > 1 && <div className="border-t pt-3 space-y-1">
        {advice.ranking === 'fallback' && <p role="status" className="text-amber-900">
          Local AI unavailable or returned an invalid ranking. The original suggestions are shown.
        </p>}
        <button type="button" disabled={busy} className="font-semibold text-teal-800"
          onClick={() => request(advice.ranking !== 'local_model')}>
          {advice.ranking === 'local_model' ? 'Use original order' : 'Rank with local AI'}
        </button>
        <p className="text-xs text-slate-600">Optional. Sends only task labels and codes to LM Studio on this computer.</p>
      </div>}
    </div>}
  </section>;
}
