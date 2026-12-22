import { InsuranceAssessment, inr, type Assessment, type Terms } from './InsuranceAssessment';
import { useState } from 'react';

const fields = [
  ['lostUnitsPerHour', 'Lost units per hour', 1000000],
  ['contributionPerUnit', 'Contribution per unit (INR)', 10000000],
  ['idleLabourPerHour', 'Idle labour per hour (INR)', 100000000],
  ['equipmentCost', 'Equipment repair cost (INR)', 10000000000],
  ['fuelLitres', 'Generator fuel used (litres)', 1000000],
  ['pricePerLitre', 'Fuel price per litre (INR)', 100000],
] as const;

export type LossInputs = Record<typeof fields[number][0], string>;
export type LossEstimate = {
  insurance?: Assessment | null;
  inputs: LossInputs;
  production: string;
  labour: string;
  equipment: string;
  generator: string;
  total: string;
};

export type SaveLoss = (id: string, inputs: LossInputs | Terms) => Promise<LossEstimate>;

interface Props {
  report: {id: string; durationMinutes: number | null; lossEstimate?: LossEstimate | null};
  save: SaveLoss;
}

export function LossCalculator({report, save}: Props) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const estimate = report.lossEstimate;
  const minutes = report.durationMinutes;
  if (minutes == null || minutes < 0) return <p>Duration unavailable for this estimate.</p>;

  return <div className="w-full pt-3">
    {estimate && <details className="rounded-lg bg-teal-50 p-3 text-sm">
      <summary className="cursor-pointer font-bold text-teal-900">Estimated loss {inr(estimate.total)}</summary>
      <dl className="mt-3 space-y-1">
        {Object.entries({
          'Lost production contribution': estimate.production,
          'Idle labour': estimate.labour,
          'Equipment repairs': estimate.equipment,
          'Generator fuel': estimate.generator,
        }).map(([name, amount]) => <div className="flex flex-wrap justify-between gap-2" key={name}>
          <dt>{name}</dt><dd className="tabular-nums">{inr(amount)}</dd>
        </div>)}
      </dl>
    </details>}
    {!editing ? <button type="button" className="py-2 text-sm font-semibold text-teal-800 underline"
      onClick={() => setEditing(true)}>{estimate ? 'Edit estimate' : 'Estimate loss'}</button> :
      <form className="mt-3 rounded-xl border border-slate-200 p-4 space-y-4" onSubmit={async event => {
        event.preventDefault();
        const inputs = Object.fromEntries(new FormData(event.currentTarget)) as LossInputs;
        setPending(true);
        setError('');
        try {
          await save(report.id, inputs);
          setEditing(false);
        } catch (e) {
          setError(e instanceof Error ? e.message : 'Unable to save estimate.');
        } finally { setPending(false); }
      }}>
        <h4 className="font-semibold">Loss estimate for {minutes} minutes</h4>
        <p className="text-sm text-slate-600">Use lost output after backup production. Contribution is selling price minus avoided costs per unit. Include idle wages only if not already counted. Enter 0 for costs that do not apply.</p>
        <fieldset disabled={pending} className="grid gap-3 sm:grid-cols-2">
          {fields.map(([key, label, max]) => <label key={key} className="text-sm font-medium">{label}
            <input className="block mt-1 border border-slate-300 p-2 rounded-lg w-full" name={key}
              required type="number" min="0" step="0.01" max={max} defaultValue={estimate?.inputs[key]}/>
          </label>)}
        </fieldset>
        <p className="text-xs text-slate-600">Total = (lost units per hour x unit contribution + hourly labour) x hours + repairs + litres x fuel price. Each cost is rounded to paise.</p>
        {error && <p role="alert" className="text-red-800">{error}</p>}
        <div className="flex gap-4">
          <button disabled={pending} className="rounded-lg bg-teal-700 text-white px-3 py-2">{pending ? 'Saving...' : 'Calculate and save'}</button>
          <button disabled={pending} type="button" onClick={() => {setEditing(false); setError('');}}>Cancel</button>
        </div>
      </form>}
    {estimate && !editing && <InsuranceAssessment id={report.id} minutes={minutes}
      result={estimate.insurance} save={save}/>}
  </div>;
}
