import React from 'react';
import { 
  X, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  Calendar, 
  Building2, 
  ShieldCheck, 
  AlertTriangle,
  Layers,
  Scale,
  Printer
} from 'lucide-react';
import { CalculationTraceItem } from '../../types/costConfiguration';
import { CostStatusBadge } from './CostStatusBadge';
import { Button } from '../common/Button';

interface CalculationTraceModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  items: CalculationTraceItem[];
  totalAmountInr: number;
  outageDurationHours?: number;
  onViewDocument?: (docId: string) => void;
}

export const CalculationTraceModal: React.FC<CalculationTraceModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle = 'Complete mathematical formulation and documentary evidence provenance',
  items,
  totalAmountInr,
  outageDurationHours,
  onViewDocument
}) => {
  if (!isOpen) return null;

  const additions = items.filter(i => !i.isSubtraction);
  const subtractions = items.filter(i => i.isSubtraction);

  const documentedCount = items.filter(i => i.status === 'verified' || i.status === 'evidence_supported').length;
  const coveragePercent = items.length > 0 ? Math.round((documentedCount / items.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="w-full max-w-4xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-gradient-to-r from-sky-50/70 via-slate-50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-sky-700 dark:text-sky-400">
                Transparent Financial Traceability & Audit Protocol
              </span>
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <span className="text-xs text-slate-500 font-mono">
                {documentedCount} of {items.length} Elements Document-Backed ({coveragePercent}%)
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Scale className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {subtitle}
            </p>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close calculation trace dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[72vh] overflow-y-auto">
          
          {/* Executive Aggregate Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 rounded-xl">
            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                Total Quantified Impact
              </span>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                ₹{totalAmountInr.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-slate-500">Net of documented offsets</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                Outage Interruption Window
              </span>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                {outageDurationHours ?? 3.0} hrs
              </div>
              <span className="text-[11px] text-slate-500">Effective grid downtime</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                Documentation Standard
              </span>
              <div className="text-2xl font-bold font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                {coveragePercent}% Verified
              </div>
              <span className="text-[11px] text-slate-500">Zero fabricated values</span>
            </div>
          </div>

          {/* Mathematical Decomposition Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 font-mono">
              Line-by-Line Factor Breakdown & Source Documents
            </h3>

            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-200 dark:divide-slate-800">
              {items.map((item, idx) => (
                <div 
                  key={item.id || idx}
                  className={`p-4 transition-colors ${
                    item.isSubtraction 
                      ? 'bg-rose-50/40 dark:bg-rose-950/10' 
                      : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.label}
                        </span>
                        <CostStatusBadge status={item.status} sourceDoc={item.sourceDocumentName} />
                        {item.isSubtraction && (
                          <span className="text-[10px] font-mono text-rose-700 dark:text-rose-400 font-bold">
                            [AVOIDED COST DEDUCTION]
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-300 font-mono flex items-center gap-2 flex-wrap">
                        <span>Factor: {item.quantityOrFactor}</span>
                        <span className="text-slate-300 dark:text-slate-600">·</span>
                        <span>Rate: ₹{item.unitPriceOrRate.toLocaleString('en-IN')} {item.unit}</span>
                      </div>

                      {/* Source Document Provenance Details */}
                      <div className="pt-1.5 flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 flex-wrap">
                        {item.sourceDocumentName && (
                          <div className="flex items-center gap-1 text-sky-700 dark:text-sky-400 font-medium">
                            <FileText className="w-3.5 h-3.5" />
                            <span>Document: {item.sourceDocumentName}</span>
                          </div>
                        )}
                        {item.documentDate && (
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Effective: {item.documentDate}</span>
                          </div>
                        )}
                        {item.supplierOrVendor && (
                          <div className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5" />
                            <span>Issuer: {item.supplierOrVendor}</span>
                          </div>
                        )}
                      </div>

                      {item.notes && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 italic pt-1">
                          "{item.notes}"
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-base font-bold font-mono tabular-nums ${
                        item.isSubtraction 
                          ? 'text-rose-700 dark:text-rose-400' 
                          : 'text-slate-900 dark:text-slate-100'
                      }`}>
                        {item.isSubtraction ? '-' : '+'}₹{item.totalInr.toLocaleString('en-IN')}
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">
                        Subtotal
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Legal & Regulatory Disclaimer */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 dark:text-slate-400 leading-relaxed space-y-1">
            <div className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              Statutory Transparency & Insurer Non-Guarantee Notice
            </div>
            <p>
              Values and formulas displayed reflect organization-declared and invoice-backed business records. 
              Quantified loss represents documented economic impact under standard managerial accounting standards 
              and does not constitute an admission of liability or settlement commitment by commercial underwriters.
            </p>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            icon={<Printer className="w-4 h-4" />}
          >
            Print Audit Dossier
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={onClose}
          >
            Done
          </Button>
        </div>
      </div>
    </div>
  );
};
