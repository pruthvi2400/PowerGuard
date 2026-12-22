import React, { useState, useEffect } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  Check, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  TrendingUp,
  Percent
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { ProductionRateConfig, VerificationStatus } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditProductionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productionRate: ProductionRateConfig | null;
  onSaveSuccess: (updated: ProductionRateConfig) => void;
  onDelete?: (id: string) => void;
}

export const EditProductionModal: React.FC<EditProductionModalProps> = ({
  isOpen,
  onClose,
  productionRate,
  onSaveSuccess,
  onDelete
}) => {
  const [productName, setProductName] = useState('');
  const [productionLineId, setProductionLineId] = useState('');
  const [unitsPerHour, setUnitsPerHour] = useState<number>(0);
  const [unitsPerShift, setUnitsPerShift] = useState<number>(0);
  const [workingDaysPerMonth, setWorkingDaysPerMonth] = useState<number>(26);
  const [sellingPricePerUnitInr, setSellingPricePerUnitInr] = useState<number>(0);
  const [variableProductionCostPerUnitInr, setVariableProductionCostPerUnitInr] = useState<number>(0);
  const [normalScrapRatePercent, setNormalScrapRatePercent] = useState<number>(2.0);
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [validFrom, setValidFrom] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (productionRate) {
      setProductName(productionRate.productName);
      setProductionLineId(productionRate.productionLineId);
      setUnitsPerHour(productionRate.unitsPerHour);
      setUnitsPerShift(productionRate.unitsPerShift || productionRate.unitsPerHour * 8);
      setWorkingDaysPerMonth(productionRate.workingDaysPerMonth || 26);
      setSellingPricePerUnitInr(productionRate.sellingPricePerUnitInr);
      setVariableProductionCostPerUnitInr(productionRate.variableProductionCostPerUnitInr);
      setNormalScrapRatePercent(productionRate.normalScrapRatePercent || 2.0);
      setStatus(productionRate.status || 'company_defined');
      setValidFrom(productionRate.validFrom || new Date().toISOString().slice(0, 10));
      setSelectedEvidenceId(productionRate.evidenceDocumentIds[0] || '');
      setNotes(productionRate.notes || '');
      setError(null);
    }
  }, [productionRate]);

  if (!isOpen || !productionRate) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  // Dynamic contribution margin
  const computedMarginInr = Math.max(0, Math.round((sellingPricePerUnitInr - variableProductionCostPerUnitInr) * 100) / 100);
  const computedMarginPct = sellingPricePerUnitInr > 0 ? Math.round((computedMarginInr / sellingPricePerUnitInr) * 10000) / 100 : 0;

  const handleUnitsPerHourChange = (val: number) => {
    setUnitsPerHour(val);
    setUnitsPerShift(Math.round(val * 8));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) {
      setError('Please provide a product or production line name.');
      return;
    }
    if (unitsPerHour <= 0) {
      setError('Units per hour must be greater than zero.');
      return;
    }
    if (sellingPricePerUnitInr <= 0) {
      setError('Selling price per unit must be greater than zero.');
      return;
    }

    const updated = costConfigStorage.updateProductionRate(
      productionRate.id,
      {
        productName: productName.trim(),
        productionLineId: productionLineId.trim() || productionRate.productionLineId,
        unitsPerHour,
        unitsPerShift,
        workingDaysPerMonth,
        sellingPricePerUnitInr,
        variableProductionCostPerUnitInr,
        contributionMarginPerUnitInr: computedMarginInr,
        contributionMarginPercent: computedMarginPct,
        normalScrapRatePercent,
        status,
        validFrom,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        isManualOverride: true,
        notes: notes.trim()
      },
      `Adjusted contribution margin to ₹${computedMarginInr}/unit (${computedMarginPct}%)`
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
              Production Economics & Contribution Margins
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <FileSpreadsheet className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {productionRate.productName}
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

          {/* Line Identification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <Input
                label="Product / Line Name"
                value={productName}
                onChange={e => setProductName(e.target.value)}
                placeholder="e.g. Automotive Connector Clip Production Line"
                required
              />
            </div>

            <Input
              label="Line / Cell ID"
              value={productionLineId}
              onChange={e => setProductionLineId(e.target.value)}
              placeholder="e.g. LINE-PLAST-01"
              required
            />
          </div>

          {/* Output Rates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Output Rate (Units / Hour)"
              type="number"
              value={unitsPerHour}
              onChange={e => handleUnitsPerHourChange(parseFloat(e.target.value) || 0)}
              required
            />

            <Input
              label="Shift Capacity (Units / 8-hr Shift)"
              type="number"
              value={unitsPerShift}
              onChange={e => setUnitsPerShift(parseFloat(e.target.value) || 0)}
            />

            <Input
              label="Working Days / Month"
              type="number"
              value={workingDaysPerMonth}
              onChange={e => setWorkingDaysPerMonth(parseInt(e.target.value) || 26)}
            />
          </div>

          {/* Economics & Contribution Margin Grid */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Unit Economics & Contribution Margin
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Product Selling Price (₹ / unit)"
                type="number"
                step="0.01"
                value={sellingPricePerUnitInr}
                onChange={e => setSellingPricePerUnitInr(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Variable Production Cost (₹ / unit)"
                type="number"
                step="0.01"
                value={variableProductionCostPerUnitInr}
                onChange={e => setVariableProductionCostPerUnitInr(parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            {/* Contribution Margin Result Card */}
            <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <span className="text-[10px] uppercase text-emerald-800 dark:text-emerald-300 font-bold block">
                    Verified Contribution Margin (Lost Profit Rate)
                  </span>
                  <span className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                    ₹{computedMarginInr.toFixed(2)} per unit
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase text-emerald-800 dark:text-emerald-300 font-bold block">
                  Margin Percentage
                </span>
                <span className="text-sm font-bold text-emerald-900 dark:text-emerald-100">
                  {computedMarginPct.toFixed(1)}%
                </span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 italic">
              Insurance surveyors require claim calculations to be based on Contribution Margin (Selling Price minus Variable Cost), preventing fraudulent top-line revenue claims.
            </p>
          </div>

          {/* Normal Scrap Baseline & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Normal Expected Baseline Scrap (%)"
              type="number"
              step="0.1"
              value={normalScrapRatePercent}
              onChange={e => setNormalScrapRatePercent(parseFloat(e.target.value) || 0)}
            />

            <Select
              label="Verification Status"
              value={status}
              onChange={e => setStatus(e.target.value as VerificationStatus)}
              options={[
                { value: 'company_defined', label: 'Company Defined (User Configured)' },
                { value: 'evidence_supported', label: 'Evidence Supported' },
                { value: 'verified', label: 'Verified by Accounts / BOM' },
                { value: 'user_declared', label: 'User Declared' }
              ]}
            />
          </div>

          {/* Evidence Attachment (Optional) */}
          <div className="space-y-1">
            <Select
              label="Attach BOM / Cost Sheet (Optional)"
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
              Evidence is optional. You can enter or adjust your production rates and margins without uploading BOMs.
            </span>
          </div>

          <Textarea
            label="Economics Notes"
            placeholder="Key customers, masterbatch cost inclusions, fixed cost allocation policy..."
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
                    if (window.confirm(`Are you sure you want to delete "${productionRate.productName}"?`)) {
                      onDelete(productionRate.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Line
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
