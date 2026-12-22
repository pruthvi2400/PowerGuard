import React, { useState, useEffect } from 'react';
import { 
  X, 
  Boxes, 
  Check, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  Plus,
  Building2,
  FileText
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { MaterialPriceConfig, SupplierQuoteItem, VerificationStatus } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditMaterialModalProps {
  isOpen: boolean;
  onClose: () => void;
  materialPrice: MaterialPriceConfig | null;
  onSaveSuccess: (updated: MaterialPriceConfig) => void;
  onDelete?: (id: string) => void;
}

export const EditMaterialModal: React.FC<EditMaterialModalProps> = ({
  isOpen,
  onClose,
  materialPrice,
  onSaveSuccess,
  onDelete
}) => {
  const [materialName, setMaterialName] = useState('');
  const [category, setCategory] = useState<MaterialPriceConfig['category']>('raw_resin');
  const [currentPricePerUnitInr, setCurrentPricePerUnitInr] = useState<number>(0);
  const [unit, setUnit] = useState('kg');
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [suppliers, setSuppliers] = useState<SupplierQuoteItem[]>([]);
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  // New supplier quote inline state
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierPrice, setNewSupplierPrice] = useState<number>(0);

  useEffect(() => {
    if (materialPrice) {
      setMaterialName(materialPrice.materialName);
      setCategory(materialPrice.category);
      setCurrentPricePerUnitInr(materialPrice.currentPricePerUnitInr);
      setUnit(materialPrice.unit || 'kg');
      setValidFrom(materialPrice.validFrom || new Date().toISOString().slice(0, 10));
      setValidUntil(materialPrice.validUntil || '');
      setStatus(materialPrice.status || 'company_defined');
      setSuppliers(materialPrice.suppliers || []);
      setSelectedEvidenceId(materialPrice.evidenceDocumentIds[0] || '');
      setNotes(materialPrice.notes || '');
      setError(null);
    }
  }, [materialPrice]);

  if (!isOpen || !materialPrice) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleAddSupplier = () => {
    if (!newSupplierName.trim()) return;
    const newQuote: SupplierQuoteItem = {
      id: `sq-${Date.now().toString(36)}`,
      supplierName: newSupplierName.trim(),
      price: newSupplierPrice || currentPricePerUnitInr,
      unit: `₹/${unit}`,
      quoteDate: new Date().toISOString().slice(0, 10),
      isDefault: suppliers.length === 0
    };
    setSuppliers([...suppliers, newQuote]);
    setNewSupplierName('');
    setNewSupplierPrice(0);
  };

  const handleSetDefaultSupplier = (id: string) => {
    setSuppliers(suppliers.map(s => {
      const isDef = s.id === id;
      if (isDef) {
        setCurrentPricePerUnitInr(s.price);
      }
      return { ...s, isDefault: isDef };
    }));
  };

  const handleRemoveSupplier = (id: string) => {
    setSuppliers(suppliers.filter(s => s.id !== id));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialName.trim()) {
      setError('Please provide a material name.');
      return;
    }
    if (currentPricePerUnitInr <= 0) {
      setError('Material price must be greater than zero.');
      return;
    }

    const updated = costConfigStorage.updateMaterialPrice(
      materialPrice.id,
      {
        materialName: materialName.trim(),
        category,
        currentPricePerUnitInr,
        unit: unit.trim(),
        validFrom,
        validUntil: validUntil || null,
        suppliers,
        status,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        isManualOverride: true,
        notes: notes.trim()
      },
      `Updated landed raw material cost to ₹${currentPricePerUnitInr}/${unit}`
    );

    if (updated) {
      onSaveSuccess(updated);
      onClose();
    }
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
              Raw Materials & Supply Pricing
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Boxes className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {materialPrice.materialName}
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

          {/* Pricing Highlight */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Active Landed Material Price
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Current Price Per Unit (INR ₹)"
                type="number"
                step="any"
                value={currentPricePerUnitInr}
                onChange={e => setCurrentPricePerUnitInr(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Unit of Measurement"
                value={unit}
                onChange={e => setUnit(e.target.value)}
                placeholder="e.g. kg, ton, litre"
                required
              />
            </div>

            {materialPrice.templateSuggestedValue !== undefined && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs mt-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Industry Benchmark: ₹{materialPrice.templateSuggestedValue} / {unit}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {currentPricePerUnitInr !== materialPrice.templateSuggestedValue 
                        ? 'Company defined landed cost active.' 
                        : 'Matching standard benchmark.'}
                    </span>
                  </div>
                </div>
                {currentPricePerUnitInr !== materialPrice.templateSuggestedValue && (
                  <button
                    type="button"
                    onClick={() => setCurrentPricePerUnitInr(materialPrice.templateSuggestedValue!)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Reset to ₹{materialPrice.templateSuggestedValue}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Material Name & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Material Name & Grade"
              value={materialName}
              onChange={e => setMaterialName(e.target.value)}
              placeholder="e.g. Polypropylene (PP) Homopolymer H110MA"
              required
            />

            <Select
              label="Material Category"
              value={category}
              onChange={e => setCategory(e.target.value as any)}
              options={[
                { value: 'raw_resin', label: 'Raw Polymer Resin' },
                { value: 'masterbatch', label: 'Color Masterbatch' },
                { value: 'additive', label: 'Processing Additives' },
                { value: 'packaging', label: 'Packaging Materials' },
                { value: 'lubricant', label: 'Hydraulic Oils & Lubricants' },
                { value: 'chemical', label: 'Industrial Solvents & Chemicals' }
              ]}
            />
          </div>

          {/* Supplier Quotes Matrix */}
          <div className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase font-bold text-slate-500 dark:text-slate-400">
                Supplier Quotations & Preferred Vendors
              </span>
              <span className="text-[11px] text-slate-400">
                Select default vendor to drive outage scrap valuation
              </span>
            </div>

            <div className="space-y-2">
              {suppliers.map(sq => (
                <div key={sq.id} className="p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-slate-400" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{sq.supplierName}</span>
                    {sq.isDefault && (
                      <span className="text-[10px] font-mono font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded">
                        ACTIVE DEFAULT
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                      ₹{sq.price} /{unit}
                    </span>
                    {!sq.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefaultSupplier(sq.id)}
                        className="text-[11px] text-sky-600 hover:underline cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveSupplier(sq.id)}
                      className="text-slate-400 hover:text-rose-500 cursor-pointer p-1"
                      title="Remove quotation"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add supplier inline */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="New Supplier Name..."
                  value={newSupplierName}
                  onChange={e => setNewSupplierName(e.target.value)}
                  className="flex-1 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
                <input
                  type="number"
                  placeholder="Price (₹)"
                  value={newSupplierPrice || ''}
                  onChange={e => setNewSupplierPrice(parseFloat(e.target.value) || 0)}
                  className="w-24 text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddSupplier}
                  icon={<Plus className="w-3.5 h-3.5" />}
                >
                  Add Quote
                </Button>
              </div>
            </div>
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
                { value: '', label: 'None (Evidence is optional)' },
                ...existingDocs.map(d => ({
                  value: d.id,
                  label: `${d.fileName} (${d.vendorOrIssuer})`
                }))
              ]}
            />
            <span className="text-[11px] text-slate-400 italic block">
              Evidence is optional. You can enter or update your raw material costs without attaching supplier invoices.
            </span>
          </div>

          <Textarea
            label="Procurement Notes"
            placeholder="Minimum order quantities, delivery lead time, grade technical specifications..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
          />

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-between border-t border-slate-200 dark:border-slate-800 gap-2 flex-wrap">
            <div>
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (window.confirm(`Are you sure you want to delete "${materialPrice.materialName}"?`)) {
                      onDelete(materialPrice.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Material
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
