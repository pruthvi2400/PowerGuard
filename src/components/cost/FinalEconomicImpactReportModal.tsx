import React from 'react';
import { 
  X, 
  Printer, 
  FileText, 
  CheckCircle2, 
  Building2, 
  Calendar, 
  Clock, 
  DollarSign, 
  Scale, 
  ShieldCheck, 
  AlertTriangle,
  Factory,
  Layers,
  ArrowRight
} from 'lucide-react';
import { Button } from '../common/Button';
import { CostStatusBadge } from './CostStatusBadge';
import { NetEconomicImpactSummary } from '../../types/costConfiguration';
import { OutageReport, Facility } from '../../types';

interface FinalEconomicImpactReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  impactSummary: NetEconomicImpactSummary;
  facility?: Facility;
  outage?: OutageReport;
}

export const FinalEconomicImpactReportModal: React.FC<FinalEconomicImpactReportModalProps> = ({
  isOpen,
  onClose,
  impactSummary,
  facility,
  outage
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto print:p-0 print:bg-white">
      <div 
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95 duration-150 print:border-none print:shadow-none print:my-0"
        role="dialog"
        aria-modal="true"
      >
        {/* Header - Screen Only */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950 print:hidden">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <span className="font-bold text-sm text-slate-900 dark:text-slate-100">
              Statutory Economic Impact & Insurance Dossier
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              icon={<Printer className="w-4 h-4" />}
            >
              Print / Save PDF
            </Button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close report"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Formal Statement Body */}
        <div className="p-8 space-y-8 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible text-slate-900 dark:text-slate-100 font-sans">
          
          {/* Document Masthead */}
          <div className="border-b-2 border-slate-900 dark:border-slate-100 pb-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-sky-700 dark:text-sky-400 font-bold block">
                PowerGuard India · Forensic Loss Quantification
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                Final Economic Impact & Outage Valuation Report
              </h1>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Report Ref: PG-EIR-{impactSummary.incidentId}-{new Date().getFullYear()} · Standard ISO/IS 15000 Forensic Accounting
              </p>
            </div>

            <div className="text-left sm:text-right font-mono text-xs space-y-0.5">
              <span className="text-slate-400 block uppercase text-[10px]">Date of Assessment</span>
              <span className="font-bold text-slate-800 dark:text-slate-200">
                {new Date(impactSummary.calculatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              </span>
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-bold">
                [AUDIT EVIDENCE ATTACHED]
              </span>
            </div>
          </div>

          {/* Section 1: Incident & Facility Context */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Incident Identifier</span>
              <span className="font-bold font-mono text-slate-900 dark:text-slate-100">{impactSummary.incidentId}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Manufacturing Plant</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{facility?.name || 'Nashik Precision Injection Works'}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Industrial Category</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Plastic Injection Moulding</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Outage Interruption Window</span>
              <span className="font-bold font-mono text-sky-700 dark:text-sky-400">{impactSummary.outageDurationHours} Hours Downtime</span>
            </div>
          </div>

          {/* Section 2: Executive Economic Impact Statement */}
          <div className="space-y-3">
            <h2 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
              Executive Valuation Balance Sheet (Section 27 & 40)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Gross Economic Damage</span>
                <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                  ₹{impactSummary.grossEconomicImpactInr.toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-slate-500">Documented factory downtime loss</span>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-1">
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">Avoided Variable Cost</span>
                <div className="text-2xl font-bold font-mono text-rose-700 dark:text-rose-400 tabular-nums">
                  -₹{impactSummary.avoidedVariableCostsInr.toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-slate-500">Grid electricity not billed</span>
              </div>

              <div className="p-4 rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/30 space-y-1">
                <span className="text-[10px] uppercase font-mono text-sky-700 dark:text-sky-400 font-bold block">Net Documented Economic Loss</span>
                <div className="text-2xl font-bold font-mono text-sky-900 dark:text-sky-200 tabular-nums">
                  ₹{(impactSummary.grossEconomicImpactInr - impactSummary.avoidedVariableCostsInr).toLocaleString('en-IN')}
                </div>
                <span className="text-[10px] text-sky-600 dark:text-sky-400 font-semibold">{impactSummary.evidenceCoveragePercent}% Evidence-Supported</span>
              </div>
            </div>
          </div>

          {/* Section 3: Itemized Quantified Categories */}
          <div className="space-y-3">
            <h2 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
              Granular Impact Categories & Forensic Substantiation
            </h2>

            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              {impactSummary.traceItems.map((item, idx) => (
                <div key={idx} className="p-3.5 flex items-start justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.label}
                      </span>
                      <CostStatusBadge status={item.status} sourceDoc={item.sourceDocumentName} />
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                      Factor: {item.quantityOrFactor} · Rate: ₹{item.unitPriceOrRate} {item.unit}
                    </div>
                    {item.sourceDocumentName && (
                      <div className="text-[11px] text-sky-700 dark:text-sky-400 font-mono flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        <span>Proof: {item.sourceDocumentName} ({item.supplierOrVendor || 'Internal Record'})</span>
                      </div>
                    )}
                  </div>

                  <div className="text-right font-mono font-bold tabular-nums text-sm">
                    {item.isSubtraction ? '-' : '+'}₹{item.totalInr.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Insurance Recovery Assessment & Reconciliation */}
          <div className="space-y-3">
            <h2 className="text-xs uppercase font-mono font-bold tracking-wider text-slate-400">
              Insurance Policy Response & Loss Reconciliation
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Underwriting Policy</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">ICICI Lombard IAR-2026</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Potentially Eligible Loss</span>
                <span className="font-bold text-sky-700 dark:text-sky-400">₹{impactSummary.potentialInsuranceRecoveryInr.toLocaleString('en-IN')}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Actual Insurer Settlement</span>
                <span className="font-semibold text-slate-600 dark:text-slate-400">Pending Review</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Self-Borne Unrecovered Loss</span>
                <span className="font-bold text-red-700 dark:text-red-400">
                  ₹{(impactSummary.grossEconomicImpactInr - impactSummary.avoidedVariableCostsInr - impactSummary.actualSettledInr).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>

          {/* Section 5: Legal & Regulatory Disclaimer Signature Block */}
          <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4 text-xs">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-500 leading-relaxed">
              <strong>Statutory Certification:</strong> All financial entries in this dossier reflect 
              authenticated company payroll registers, supplier procurement invoices, machine repair bills, 
              and tariff orders stored inside the PowerGuard Evidence Vault. Quantified amounts are prepared 
              for submission under Section 43/57 of the Electricity Act 2003 and private commercial business interruption insurance claims.
            </div>

            <div className="grid grid-cols-2 gap-8 pt-4">
              <div className="border-t border-slate-400 pt-2 text-[11px] font-mono">
                <span className="font-bold block text-slate-800 dark:text-slate-200">Prepared & Authenticated By:</span>
                <span className="text-slate-500">Rajesh Varma, Chief Financial Officer</span>
                <span className="text-slate-400 block text-[10px]">Apex Precision Engineering Ltd</span>
              </div>

              <div className="border-t border-slate-400 pt-2 text-[11px] font-mono">
                <span className="font-bold block text-slate-800 dark:text-slate-200">Plant Operations Head:</span>
                <span className="text-slate-500">Kavita Nair, Senior Operations Director</span>
                <span className="text-slate-400 block text-[10px]">Verified against SCADA Downtime Logs</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
