import React, { useState, useEffect } from 'react';
import { 
  X, 
  Edit3, 
  Check, 
  DollarSign, 
  Calendar, 
  Building2, 
  FileText, 
  History, 
  RotateCcw, 
  AlertCircle,
  HelpCircle,
  ShieldCheck,
  Trash2,
  Sparkles
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { CostItem, CostCategory, VerificationStatus, ValueHistoryEntry } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditCostItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  costItem: CostItem | null;
  onSaveSuccess: (updated: CostItem) => void;
  onDelete?: (id: string) => void;
}

export const EditCostItemModal: React.FC<EditCostItemModalProps> = ({
  isOpen,
  onClose,
  costItem,
  onSaveSuccess,
  onDelete
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CostCategory>('labour');
  const [value, setValue] = useState<number>(0);
  const [unit, setUnit] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [sourceType, setSourceType] = useState('company_defined');
  const [supplierOrVendor, setSupplierOrVendor] = useState('');
  const [invoiceOrPoNumber, setInvoiceOrPoNumber] = useState('');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [changeReason, setChangeReason] = useState('');
  const [notes, setNotes] = useState('');
  const [historyEntries, setHistoryEntries] = useState<ValueHistoryEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (costItem) {
      setName(costItem.name);
      setCategory(costItem.category);
      setValue(costItem.value);
      setUnit(costItem.unit);
      setStatus(costItem.status || 'company_defined');
      setSourceType(costItem.sourceType || 'company_defined');
      setSupplierOrVendor(costItem.supplierOrVendor || '');
      setInvoiceOrPoNumber(costItem.invoiceOrPoNumber || '');
      setValidFrom(costItem.validFrom || new Date().toISOString().slice(0, 10));
      setValidUntil(costItem.validUntil || '');
      setSelectedEvidenceId(costItem.evidenceDocumentIds[0] || '');
      setNotes(costItem.notes || '');
      setChangeReason('');
      setError(null);

      // Load item history
      const history = costConfigStorage.getValueHistory(costItem.id);
      setHistoryEntries(history);
    }
  }, [costItem]);

  if (!isOpen || !costItem) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a metric or item name.');
      return;
    }
    if (value <= 0) {
      setError('Value must be a positive number.');
      return;
    }

    const selectedDoc = existingDocs.find(d => d.id === selectedEvidenceId);

    const updated = costConfigStorage.updateCostItem(
      costItem.id,
      {
        name: name.trim(),
        category,
        value,
        unit,
        status,
        sourceType,
        supplierOrVendor: supplierOrVendor.trim() || selectedDoc?.vendorOrIssuer,
        invoiceOrPoNumber: invoiceOrPoNumber.trim() || selectedDoc?.documentNumber,
        validFrom,
        validUntil: validUntil || null,
        sourceDocumentName: selectedDoc?.fileName || costItem.sourceDocumentName,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        notes: notes.trim()
      },
      changeReason || `Updated value to ₹${value} ${unit}`,
      'Authorized User'
    );

    if (updated) {
      onSaveSuccess(updated);
      onClose();
    }
  };

  const handleRestore = (entry: ValueHistoryEntry) => {
    setValue(entry.previousValue);
    setChangeReason(`Restoring previous value of ₹${entry.previousValue} from ${entry.recordedAt.slice(0, 10)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-sky-50/80 to-white dark:from-slate-900 dark:to-slate-900">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-sky-700 dark:text-sky-400">
              Manual Cost Parameter Editor · Zero Lockouts
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Edit3 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {costItem.name}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Value & Unit Highlight Grid */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Core Economic Value
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Rate / Value (INR ₹)"
                type="number"
                step="any"
                value={value}
                onChange={e => setValue(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Unit of Measurement"
                value={unit}
                onChange={e => setUnit(e.target.value)}
                placeholder="e.g. ₹/hour, ₹/kg, ₹/unit, ₹/job"
                required
              />
            </div>

            {costItem.templateSuggestedValue !== undefined && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs mt-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Industry Benchmark: ₹{costItem.templateSuggestedValue.toLocaleString('en-IN')} {unit}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {value !== costItem.templateSuggestedValue ? 'Your organization has manually overridden this benchmark.' : 'Currently matching benchmark.'}
                    </span>
                  </div>
                </div>
                {value !== costItem.templateSuggestedValue && (
                  <button
                    type="button"
                    onClick={() => {
                      setValue(costItem.templateSuggestedValue!);
                      setChangeReason('Reset to industry benchmark suggestion');
                    }}
                    className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Reset to Suggested
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Basic Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Metric Name"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />

            <Select
              label="Cost Category"
              value={category}
              onChange={e => setCategory(e.target.value as CostCategory)}
              options={[
                { value: 'labour', label: 'Labour' },
                { value: 'materials', label: 'Materials' },
                { value: 'equipment', label: 'Equipment' },
                { value: 'tooling', label: 'Tooling & Moulds' },
                { value: 'utilities', label: 'Utilities' },
                { value: 'operations', label: 'Operations & Repair' },
                { value: 'custom', label: 'Custom Industrial Metric' }
              ]}
            />
          </div>

          {/* Status & Provenance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Verification Status"
              value={status}
              onChange={e => setStatus(e.target.value as VerificationStatus)}
              options={[
                { value: 'company_defined', label: 'Company Defined (User Configured)' },
                { value: 'manual_estimate', label: 'Manual Estimate' },
                { value: 'evidence_supported', label: 'Evidence Supported' },
                { value: 'verified', label: 'Verified by Organization' },
                { value: 'imported', label: 'Imported from ERP / MES' },
                { value: 'template_suggested', label: 'Template Suggested' },
                { value: 'requires_review', label: 'Requires Review' }
              ]}
            />

            <Select
              label="Source Origin"
              value={sourceType}
              onChange={e => setSourceType(e.target.value)}
              options={[
                { value: 'company_defined', label: 'Company Defined' },
                { value: 'payroll', label: 'Payroll Record' },
                { value: 'invoice', label: 'Supplier / Vendor Invoice' },
                { value: 'vendor_quote', label: 'Vendor Quotation' },
                { value: 'contract', label: 'Contract / Rate Card' },
                { value: 'manual_estimate', label: 'Manual Estimate' },
                { value: 'other', label: 'Other Document' }
              ]}
            />
          </div>

          {/* Supplier & Document References */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Supplier / Vendor / Issuer"
              placeholder="e.g. Apex Internal Payroll, ABC Polymers"
              value={supplierOrVendor}
              onChange={e => setSupplierOrVendor(e.target.value)}
            />

            <Input
              label="Invoice / PO / Reference Number"
              placeholder="e.g. INV-8821, PAY-2026-AUG"
              value={invoiceOrPoNumber}
              onChange={e => setInvoiceOrPoNumber(e.target.value)}
            />
          </div>

          {/* Effective Window */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Effective From (Valid From)"
              type="date"
              value={validFrom}
              onChange={e => setValidFrom(e.target.value)}
              required
            />

            <Input
              label="Effective Until (Optional)"
              type="date"
              value={validUntil}
              onChange={e => setValidUntil(e.target.value)}
            />
          </div>

          {/* Evidence Attachment (Optional) */}
          <div className="space-y-1">
            <Select
              label="Supporting Evidence Document (Optional)"
              value={selectedEvidenceId}
              onChange={e => setSelectedEvidenceId(e.target.value)}
              options={[
                { value: '', label: 'None (Evidence is optional and secondary)' },
                ...existingDocs.map(d => ({
                  value: d.id,
                  label: `${d.fileName} (${d.vendorOrIssuer})`
                }))
              ]}
            />
            <span className="text-[11px] text-slate-400 italic block">
              Evidence is optional. You can save and calculate with your organization's numbers without attaching documents.
            </span>
          </div>

          {/* Reason for Change / Audit Note */}
          <Input
            label="Reason for Revision / Change Note"
            placeholder="e.g. Annual DA adjustment, new vendor quotation, revised rate card"
            value={changeReason}
            onChange={e => setChangeReason(e.target.value)}
          />

          <Textarea
            label="Operational Notes"
            placeholder="Additional context, formula assumptions, or machine notes..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
          />

          {/* Version History & Undo Section (Section 16 & 17) */}
          {historyEntries.length > 0 && (
            <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <span className="text-xs font-mono uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                Previous Version History & Rollback
              </span>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 text-xs">
                {historyEntries.map(entry => (
                  <div key={entry.id} className="py-2 flex items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                        ₹{entry.previousValue} {entry.unit}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        Recorded on {entry.recordedAt.slice(0, 10)}: "{entry.changeReason}"
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRestore(entry)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-sky-700 hover:text-sky-800 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/70 border border-sky-200 dark:border-sky-800 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Restore ₹{entry.previousValue}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Modal Actions */}
          <div className="pt-3 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 gap-2 flex-wrap">
            <div>
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to delete "${costItem.name}"? This item will be removed from your active cost master.`)) {
                      onDelete(costItem.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Item
                </Button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                icon={<Check className="w-4 h-4" />}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
