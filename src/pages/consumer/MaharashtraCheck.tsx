import { useState } from 'react';
import type { Report } from './AccountDashboard';
import { faults, screenDelay } from './maharashtra.js';

const choices = {
  area: {urban: 'Urban', rural: 'Rural'},
  fault: Object.fromEntries(Object.entries(faults).map(([key, f]) => [key, f.label])),
  tariff: {residential: 'LT residential', lt: 'Other LT', ht: 'HT', hp: 'LT billed per HP per month'},
  billing: {current: 'All paid on time, no arrears', late: 'Late fees and bills paid, no arrears', due: 'Unpaid arrears'},
  meter: {remote: 'Smart or remote-readable', ordinary: 'No remote reading'},
  monthly: {standard: 'Within the threshold', over: 'Above the threshold'},
  review: {clear: 'Standard rules, one billing month, no known exemption', special: 'Special circumstances or multiple months'},
};
const money = new Intl.NumberFormat('en-IN', {style: 'currency', currency: 'INR'});
const field = 'block w-full rounded-lg border p-2 bg-white mt-1';

export function MaharashtraCheck({report, elapsed, expanded}: {report: Report; elapsed: number; expanded?: boolean}) {
  const [values, set] = useState<Record<string, string>>({});
  const [confirmed, confirm] = useState(false);
  function update(key: string, value: string) {
    set(prev => ({...prev, ...(key === 'area' && {monthly: ''}), [key]: value}));
  }
  function select(key: keyof typeof choices, title: string) {
    return <label className="min-w-0">{title}
      <select className={field} value={values[key] ?? ''} onChange={e => update(key, e.target.value)}>
        <option value="">Unknown / check with provider</option>
        {Object.entries(choices[key]).map(([k, label]) => <option value={k} key={k}>{label}</option>)}
      </select>
    </label>;
  }
  const {area, fault, tariff, billing, monthly, fixed, credited, meter} = values;
  const check = confirmed && screenDelay(elapsed, area, fault, tariff, billing,
    values.review === 'clear' ? monthly : '', fixed, credited);
  return <details open={expanded} className="w-full rounded-xl border border-teal-200 p-4 text-sm">
    <summary className="cursor-pointer font-semibold text-teal-900">Maharashtra · Check provider compensation</summary>
    <p className="my-3">Preliminary restoration check for Maharashtra electricity connections. This is separate
      from insurance. Entries are temporary. No claim is filed.</p>
    {!report.restorationTime ? <p>Record restoration first. Keep the provider’s complaint number and timestamps.</p>
      : report.outageType !== 'unscheduled' ? <p>This check covers unscheduled faults only. Ask the provider to review other interruptions.</p>
      : <>
        <label className="block"><input type="checkbox" checked={confirmed} onChange={e => confirm(e.target.checked)}/>
          {' '}This connection is in Maharashtra and the recorded start and restoration times match the provider’s service record.</label>
        {confirmed && <div className="my-3 grid gap-3 sm:grid-cols-2">
          {select('area', 'Provider area classification')}
          {select('fault', 'Provider-confirmed fault')}
          {select('tariff', 'Tariff on the bill')}
          {select('meter', 'Meter type')}
          {select('billing', 'Payment history over the last year or since supply began if shorter')}
          {select('review', 'Local standards, exemptions and billing period')}
          {area && select('monthly', 'Total interruptions including this event this month (threshold ' +
            (area === 'urban' ? 36 : 96) + ' hours)')}
          {['fixed', 'credited'].map(key => <label key={key}>{key === 'fixed' ? 'Monthly fixed charges (₹)' :
            'Other restoration compensation this month (₹, enter 0 if none)'}
            <input type="number" min="0" step="0.01" className={field} value={values[key] ?? ''}
              onChange={e => update(key, e.target.value)}/></label>)}
        </div>}
        <div aria-live="polite" className="my-3 rounded-lg bg-teal-50 p-3 space-y-2">
          {!check ? <p>Confirm the location, timing, area and fault to compare the restoration period.</p> : <>
            <strong>Restoration standard · {check.limit} hours</strong>
            {!check.hours ? <p>The recorded outage falls within this time limit.</p> : <>
              <p>Possible delay · {check.hours} hours after rounding up partial hours.</p>
              {'amount' in check && typeof check.amount === 'number' ?
                <p><strong>Estimated provider compensation {money.format(check.amount)}</strong> at ₹{check.rate} per delay hour,
                  capped at ten hours{billing === 'late' && ', reduced by half for late payment'}, then limited by the remaining monthly allowance.</p>
                : <p>Amount needs review. Check the tariff, exemptions, payment history, monthly totals and charges.
                  Above the interruption threshold, different caps may apply. Ask the provider to review outages crossing months.</p>}
              {billing === 'due' ? <p>Outstanding dues may prevent payment. Verify your balance with the provider.</p>
                : billing === 'late' || meter === 'ordinary' ?
                  <p>Manual route · Contact the distributor within 60 days of the service failure. Keep proof of submission.</p>
                  : meter === 'remote' && billing === 'current' ?
                    <p>Automatic route · Check for a bill credit. If missing, raise a complaint within 60 days of the date compensation was due.</p>
                    : <p>Confirm the payment route promptly. A manual claim can have a 60-day window from the service failure.</p>}
            </>}
          </>}
        </div>
      </>}
    <p>Ask the distributor to verify local standards, billing periods and exemptions such as severe weather
      or transmission failures. Keep your bills and complaint record. Payment is subject to review.</p>
    <a className="underline text-teal-800" target="_blank" rel="noreferrer"
      href="https://merc.gov.in/wp-content/uploads/2022/07/Supply-Code-Regulations-2021-English.pdf#page=67">
      MERC Supply Code · Regulations 24–26 and Annexure II, item 2</a>
  </details>;
}
