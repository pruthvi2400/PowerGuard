import { useState } from 'react';
import { CheckCircle2, Circle, UploadCloud } from 'lucide-react';
import type { Report } from './AccountDashboard';
import type { Evidence } from '../../services/outageReport';

export type ExportReport = (id: string, evidence?: Evidence[]) => void;

export function ClaimPacket({report, download, expanded}: {report: Report; download: ExportReport; expanded?: boolean}) {
  const [files, setFiles] = useState<Evidence[]>([]);
  const [error, setError] = useState('');
  const loss = report.lossEstimate;
  const suggested = ['Outage record', 'Policy terms'];
  if (loss) {
    if (Number(loss.production)) suggested.push('Production log');
    if (Number(loss.labour)) suggested.push('Labour records');
    if (Number(loss.equipment)) suggested.push('Repair invoice');
    if (Number(loss.generator)) suggested.push('Fuel receipt');
  }
  const missing = suggested.filter(category => !files.some(f => f.category === category));
  const categories = [...new Set([...suggested, ...files.map(f => f.category), 'Other'])];

  return <details open={expanded} className="w-full rounded-xl bg-slate-50 p-4 text-sm">
    <summary className="cursor-pointer font-semibold text-teal-900">Prepare claim documents ({files.length} files)</summary>
    <p className="my-3 text-slate-600">Files stay in this browser. Download before switching outages, leaving this view or reloading.</p>
    {!loss && <p className="mb-2">No loss estimate saved. The PDF will omit cost calculations.</p>}
    {loss && !loss.insurance && <p className="mb-2">No insurance assessment saved.</p>}
    <p className="font-medium flex justify-between">Suggested records <span>{suggested.length - missing.length} / {suggested.length}</span></p>
    <ul className="grid sm:grid-cols-2 gap-2 my-3">{suggested.map(c =>
      <li key={c} className="flex items-center gap-2 rounded-lg bg-white p-2 border border-slate-200">
        {missing.includes(c) ? <Circle aria-label="Missing" size={16} className="text-slate-400"/> :
          <CheckCircle2 aria-label="Attached" size={16} className="text-teal-700"/>}{c}
      </li>)}</ul>
    <label className="block text-center cursor-pointer bg-white rounded-xl p-5 border border-dashed border-teal-500 focus-within:ring-2">
      <UploadCloud className="mx-auto mb-1 text-teal-700"/>
      <strong className="text-teal-800">Choose supporting files</strong>
      <span className="block text-xs text-slate-600 mt-1">PDF, JPEG or PNG · Up to 10 files and 20 MB total</span>
      <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" className="sr-only"
        onChange={event => {
          const selected = Array.from(event.target.files ?? []);
          event.target.value = '';
          const next = [...files, ...selected.map(file => ({file, category: 'Other'}))];
          if (next.length > 10 || next.reduce((n, item) => n + item.file.size, 0) > 20_000_000) {
            setError('This selection exceeds the file count or size limit. Add fewer files.');
          } else if (selected.some(file => !file.size || !/\.(pdf|jpe?g|png)$/i.test(file.name))) {
            setError('Choose non-empty PDFs, JPEGs or PNGs.');
          } else {
            setFiles(next);
            setError('');
          }
        }}/>
    </label>
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {files.map(({file, category}, i) => <div key={i} className="flex flex-wrap items-center gap-2 border-t py-2">
      <span className="break-all flex-auto">{i + 1}. {file.name}</span>
      <select aria-label={'Category for ' + file.name} className="rounded border p-2" value={category}
        onChange={e => setFiles(files.map((item, j) => i === j ? {...item, category: e.target.value} : item))}>
        {categories.map(c => <option key={c}>{c}</option>)}
      </select>
      <button type="button" className="underline" aria-label={'Remove ' + file.name}
        onClick={() => {setFiles(files.filter((_, j) => i !== j)); setError('');}}>Remove</button>
    </div>)}
    <p className="my-3 text-xs text-slate-600">Use trusted, unlocked, flattened PDFs. Review sensitive details and filenames before sharing. No claim is submitted.</p>
    <button type="button" className="rounded-lg bg-teal-700 px-3 py-2 font-semibold text-white disabled:opacity-50"
      disabled={!files.length} onClick={() => download(report.id, files)}>Download claim packet</button>
  </details>;
}
