import { useState } from 'react';
import type { SaveLoss } from './LossCalculator';

const categories = {
  production: 'Lost production contribution',
  labour: 'Idle labour',
  equipment: 'Equipment repairs',
  generator: 'Generator fuel',
};

export type Terms = {
  policyLabel: string;
  validFrom: string;
  validUntil: string;
  trigger: 'confirmed' | 'excluded' | 'unknown';
  damage: 'not_required' | 'confirmed' | 'absent' | 'unknown';
  waitingMinutes: number;
  categories: (keyof typeof categories)[];
  deductible: string;
  limit: string;
};

export type Assessment = {
  terms: Terms;
  eventDate: string;
  status: 'review' | 'blocked' | 'estimated';
  reasons: string[];
  selectedLoss: string;
  deductibleApplied: string | null;
  aboveLimit: string | null;
  recovery: string | null;
  remaining: string | null;
};

export function inr(amount: string) {
  const [whole, fraction = ''] = amount.split('.');
  return 'INR ' + BigInt(whole).toLocaleString('en-IN') + '.' + fraction.padEnd(2, '0');
}

const field = 'block w-full p-2 mt-1 border border-slate-300 rounded-lg bg-white';
type Props = { id: string; minutes: number; result?: Assessment | null; save: SaveLoss };

export function InsuranceAssessment({id, minutes, result, save}: Props) {
  const [editing, setEditing] = useState(!result);
  const [error, setError] = useState('');
  const terms = result?.terms;
  return <section className="text-sm border-t mt-1 pt-3 space-y-3">
    {result && <div className="bg-slate-100 rounded-xl p-4 space-y-2">
      <h4 className="font-semibold">{result.terms.policyLabel} / {result.eventDate} IST</h4>
      <p className="text-lg font-bold">
        {result.recovery === null ? 'Coverage needs review' : 'Estimated recovery ' + inr(result.recovery)}
      </p>
      {result.reasons.map(reason => <p key={reason}>{reason}</p>)}
      <p>Selected costs: {result.terms.categories.map(key => categories[key]).join(', ') || 'None'}</p>
      <dl>
        {Object.entries({
          'Selected loss': result.selectedLoss,
          'Deductible applied': result.deductibleApplied,
          'Amount above limit': result.aboveLimit,
          'Loss remaining': result.remaining,
        }).map(([name, value]) => value !== null && <div key={name} className="flex justify-between gap-2 flex-wrap">
          <dt>{name}</dt><dd className="tabular-nums">{inr(value)}</dd>
        </div>)}
      </dl>
      <p className="text-xs">Based on your entries. Only your insurer can confirm coverage and payment. No claim has been submitted.</p>
    </div>}
    {!editing ? <button type="button" className="font-semibold underline text-teal-800"
      onClick={() => setEditing(true)}>{result ? 'Edit insurance terms' : 'Assess insurance'}</button> :
      <form className="rounded-xl border p-4 space-y-4" onSubmit={async event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const inputs = {
          ...Object.fromEntries(data),
          categories: data.getAll('categories'),
          waitingMinutes: Number(data.get('waitingMinutes')),
        } as Terms;
        setError('');
        try {
          await save(id, inputs);
          setEditing(false);
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Unable to save assessment.');
        }
      }}>
        <h4 className="font-semibold text-lg">Insurance assessment</h4>
        <p>Enter the terms for this outage only. Use a nickname instead of a policy number. Saving replaces this report's previous assessment.</p>
        <label className="block">Policy nickname<input required className={field} name="policyLabel" maxLength={100} defaultValue={terms?.policyLabel}/></label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label>Start date (IST)<input type="date" required className={field} name="validFrom" defaultValue={terms?.validFrom}/></label>
          <label>End date (IST)<input type="date" required className={field} name="validUntil" defaultValue={terms?.validUntil}/></label>
          <label>Is the outage cause covered?
            <select name="trigger" className={field} defaultValue={terms?.trigger ?? 'unknown'}>
              <option value="unknown">Needs review</option>
              <option value="confirmed">Yes, no exclusion applies</option>
              <option value="excluded">No</option>
            </select>
          </label>
          <label>Physical damage condition
            <select name="damage" className={field} defaultValue={terms?.damage ?? 'unknown'}>
              <option value="unknown">Needs review</option>
              <option value="not_required">No damage required</option>
              <option value="confirmed">Required and present</option>
              <option value="absent">Required but absent</option>
            </select>
          </label>
        </div>
        <fieldset className="grid sm:grid-cols-2 gap-2">
          <legend className="font-semibold mb-2">Which costs does the policy cover?</legend>
          {Object.entries(categories).map(([key, label]) => <label key={key}>
            <input className="mr-2" type="checkbox" name="categories" value={key}
              defaultChecked={terms?.categories.some(category => category === key)}/>{label}
          </label>)}
        </fieldset>
        <label className="block">Minimum duration (minutes)
          <input className={field} type="number" min="0" max="525600" name="waitingMinutes" required defaultValue={terms?.waitingMinutes}/>
        </label>
        <div className="grid sm:grid-cols-2 gap-3">
          <label>Deductible (INR)<input className={field} type="number" min="0" max="1000000000000" step="0.01" name="deductible" required defaultValue={terms?.deductible}/></label>
          <label>Available payout limit (INR)<input className={field} type="number" min="0" max="1000000000000" step="0.01" name="limit" required defaultValue={terms?.limit}/></label>
        </div>
        <p className="text-slate-600">This outage lasted {minutes} minutes. The model checks the start date against both inclusive dates. Meeting the duration threshold includes the full selected loss. It subtracts one deductible, then caps recovery at the available limit. It does not prorate waiting time or model separate category limits.</p>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <button className="rounded-lg px-3 py-2 bg-teal-700 text-white mr-4">Calculate recovery</button>
        <button type="button" onClick={() => {setEditing(false); setError('');}}>Cancel</button>
      </form>}
  </section>;
}
