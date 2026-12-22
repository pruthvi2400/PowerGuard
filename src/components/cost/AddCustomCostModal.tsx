import React, { useState } from 'react';
import { 
  X, 
  Plus, 
  DollarSign, 
  FileText, 
  Calendar, 
  Building2, 
  ShieldCheck, 
  AlertCircle 
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { CostCategory, CostItem, EvidenceDocument, DocumentType } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface AddCustomCostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCostAdded: (newCost: CostItem) => void;
  defaultCategory?: CostCategory;
}

export const AddCustomCostModal: React.FC<AddCustomCostModalProps> = ({
  isOpen,
  onClose,
  onCostAdded,
  defaultCategory = 'operations'
}) => {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CostCategory>(defaultCategory);
  const [value, setValue] = useState<number>(0);
  const [unit, setUnit] = useState('₹/hour');
  const [validFrom, setValidFrom] = useState(new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState('');
  const [sourceType, setSourceType] = useState<string>('vendor_quotation');
  const [supplierOrVendor, setSupplierOrVendor] = useState('');
  const [invoiceOrPoNumber, setInvoiceOrPoNumber] = useState('');
  const [documentDate, setDocumentDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a cost or financial metric name.');
      return;
    }
    if (value <= 0) {
      setError('Please provide a positive financial value or rate.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const hasEvidence = Boolean(selectedEvidenceId);
    const selectedDoc = existingDocs.find(d => d.id === selectedEvidenceId);

    const newCost: CostItem = {
      id: `cost-${category}-${Date.now().toString(36)}`,
      organizationId: 'org-apex-01',
      category,
      name: name.trim(),
      description: notes || `Custom configured ${category} rate`,
      value,
      currency: 'INR',
      unit,
      validFrom,
      validUntil: validUntil || null,
      sourceType: (sourceType as any) || 'user_estimate',
      sourceDocumentName: selectedDoc?.fileName,
      invoiceOrPoNumber: invoiceOrPoNumber || selectedDoc?.documentNumber,
      documentDate: documentDate || selectedDoc?.documentDate,
      supplierOrVendor: supplierOrVendor || selectedDoc?.vendorOrIssuer,
      evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
      evidenceStrengthScore: hasEvidence ? 90 : 35,
      status: hasEvidence ? 'evidence_supported' : 'user_declared',
      enteredBy: 'Current User',
      isCustom: true,
      notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    costConfigStorage.saveCostItem(newCost);
    onCostAdded(newCost);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-gradient-to-r from-sky-50/80 to-white dark:from-slate-900 dark:to-slate-900">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-sky-700 dark:text-sky-400">
              Evidence-Backed Cost Configuration
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Plus className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Add Organization-Specific Cost or Value
            </h2>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Cost / Metric Name"
              placeholder="e.g. Ultrasonic Mould Cleaning, CNC Tooling"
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
                { value: 'operations', label: 'Operations & Cleaning' },
                { value: 'custom', label: 'Custom Industrial Metric' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Financial Value / Rate (INR ₹)"
              type="number"
              placeholder="e.g. 1800"
              value={value || ''}
              onChange={e => setValue(parseFloat(e.target.value) || 0)}
              required
            />

            <Select
              label="Unit of Measurement"
              value={unit}
              onChange={e => setUnit(e.target.value)}
              options={[
                { value: '₹/hour', label: '₹/hour' },
                { value: '₹/kg', label: '₹/kg' },
                { value: '₹/unit', label: '₹/unit' },
                { value: '₹/mould', label: '₹/mould' },
                { value: '₹/job', label: '₹/job (incident)' },
                { value: '₹/kWh', label: '₹/kWh' },
                { value: '₹/litre', label: '₹/litre' },
                { value: '₹/month', label: '₹/month' }
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Effective Date (Valid From)"
              type="date"
              value={validFrom}
              onChange={e => setValidFrom(e.target.value)}
              required
            />

            <Input
              label="Valid Until (Optional)"
              type="date"
              value={validUntil}
              onChange={e => setValidUntil(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Source Record Type"
              value={sourceType}
              onChange={e => setSourceType(e.target.value)}
              options={[
                { value: 'payroll_record', label: 'Payroll Record' },
                { value: 'supplier_invoice', label: 'Supplier Invoice' },
                { value: 'vendor_quotation', label: 'Vendor Quotation' },
                { value: 'purchase_order', label: 'Purchase Order (PO)' },
                { value: 'repair_invoice', label: 'Repair Invoice / Bill' },
                { value: 'maintenance_contract', label: 'Maintenance Contract' },
                { value: 'asset_register', label: 'Asset Register' },
                { value: 'user_estimate', label: 'User Declared Estimate' }
              ]}
            />

            <Input
              label="Invoice / PO / Reference #"
              placeholder="e.g. INV-8821, PO-2026-09"
              value={invoiceOrPoNumber}
              onChange={e => setInvoiceOrPoNumber(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Supplier / Vendor / Issuer"
              placeholder="e.g. XYZ Precision Tooling"
              value={supplierOrVendor}
              onChange={e => setSupplierOrVendor(e.target.value)}
            />

            <Select
              label="Attach Evidence Document"
              value={selectedEvidenceId}
              onChange={e => setSelectedEvidenceId(e.target.value)}
              options={[
                { value: '', label: 'None (Marks as [USER DECLARED])' },
                ...existingDocs.map(d => ({
                  value: d.id,
                  label: `${d.fileName} (${d.vendorOrIssuer})`
                }))
              ]}
            />
          </div>

          <Textarea
            label="Notes / Calculation Logic"
            placeholder="Describe origin, audit notes, or specific application criteria..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
          />

          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-500 space-y-1">
            <div className="font-semibold text-slate-700 dark:text-slate-300">
              Audit Status Preview:
            </div>
            <p>
              {selectedEvidenceId ? (
                <span className="text-sky-700 dark:text-sky-400 font-medium">
                  Document attached. Will be saved with <strong>[EVIDENCE SUPPORTED]</strong> status and valid from {validFrom}.
                </span>
              ) : (
                <span className="text-amber-700 dark:text-amber-400 font-medium">
                  No document attached. Will be saved with <strong>[USER DECLARED]</strong> status until verified.
                </span>
              )}
            </p>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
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
              disabled={isSubmitting}
            >
              Save Configuration
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
