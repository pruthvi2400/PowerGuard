import React, { useState, useEffect } from 'react';
import { 
  X, 
  Wrench, 
  Check, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  Building2,
  FileText
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { ToolingAsset, VerificationStatus } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditToolingModalProps {
  isOpen: boolean;
  onClose: () => void;
  toolingAsset: ToolingAsset | null;
  onSaveSuccess: (updated: ToolingAsset) => void;
  onDelete?: (id: string) => void;
}

export const EditToolingModal: React.FC<EditToolingModalProps> = ({
  isOpen,
  onClose,
  toolingAsset,
  onSaveSuccess,
  onDelete
}) => {
  const [toolId, setToolId] = useState('');
  const [name, setName] = useState('');
  const [toolType, setToolType] = useState<ToolingAsset['toolType']>('injection_mould');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [material, setMaterial] = useState('');
  const [cavityCount, setCavityCount] = useState<number>(1);
  const [purchaseCostInr, setPurchaseCostInr] = useState<number>(0);
  const [currentReplacementCostInr, setCurrentReplacementCostInr] = useState<number>(0);
  const [repairCostEstimateInr, setRepairCostEstimateInr] = useState<number>(0);
  const [maintenanceCostInr, setMaintenanceCostInr] = useState<number>(0);
  const [cleaningCostInr, setCleaningCostInr] = useState<number>(0);
  const [cleaningLabourHours, setCleaningLabourHours] = useState<number>(0);
  const [restartPurgeCostInr, setRestartPurgeCostInr] = useState<number>(0);
  const [supplier, setSupplier] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (toolingAsset) {
      setToolId(toolingAsset.toolId);
      setName(toolingAsset.name);
      setToolType(toolingAsset.toolType);
      setManufacturer(toolingAsset.manufacturer);
      setModel(toolingAsset.model || '');
      setMaterial(toolingAsset.material);
      setCavityCount(toolingAsset.cavityCount);
      setPurchaseCostInr(toolingAsset.purchaseCostInr);
      setCurrentReplacementCostInr(toolingAsset.currentReplacementCostInr);
      setRepairCostEstimateInr(toolingAsset.repairCostEstimateInr);
      setMaintenanceCostInr(toolingAsset.maintenanceCostInr);
      setCleaningCostInr(toolingAsset.cleaningCostInr);
      setCleaningLabourHours(toolingAsset.cleaningLabourHours);
      setRestartPurgeCostInr(toolingAsset.restartPurgeCostInr);
      setSupplier(toolingAsset.supplier);
      setPurchaseDate(toolingAsset.purchaseDate);
      setStatus(toolingAsset.status || 'company_defined');
      setSelectedEvidenceId(toolingAsset.evidenceDocumentIds[0] || '');
      setNotes(toolingAsset.notes || '');
      setError(null);
    }
  }, [toolingAsset]);

  if (!isOpen || !toolingAsset) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide a tooling or mould name.');
      return;
    }
    if (purchaseCostInr <= 0) {
      setError('Purchase cost must be a positive number.');
      return;
    }

    const updated = costConfigStorage.updateToolingAsset(
      toolingAsset.id,
      {
        toolId: toolId.trim() || toolingAsset.toolId,
        name: name.trim(),
        toolType,
        manufacturer: manufacturer.trim(),
        model: model.trim() || undefined,
        material: material.trim(),
        cavityCount,
        purchaseCostInr,
        currentReplacementCostInr,
        repairCostEstimateInr,
        maintenanceCostInr,
        cleaningCostInr,
        cleaningLabourHours,
        restartPurgeCostInr,
        supplier: supplier.trim(),
        purchaseDate,
        status,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        isManualOverride: true,
        notes: notes.trim()
      },
      `Adjusted mould purchase valuation to ₹${purchaseCostInr.toLocaleString('en-IN')}`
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
              Tooling & Mould Specification Editor
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Wrench className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {toolingAsset.name}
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

          {/* Basic Identification */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Tool / Mould Code"
              value={toolId}
              onChange={e => setToolId(e.target.value)}
              placeholder="e.g. MLD-PP-4CAV-08"
              required
            />

            <div className="sm:col-span-2">
              <Input
                label="Tool / Mould Description"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Automotive Connector Clip Mould"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Tooling Type"
              value={toolType}
              onChange={e => setToolType(e.target.value as any)}
              options={[
                { value: 'injection_mould', label: 'Injection Mould' },
                { value: 'stamping_die', label: 'Stamping Die' },
                { value: 'extrusion_die', label: 'Extrusion Die' },
                { value: 'jig_fixture', label: 'Jig / Fixture' },
                { value: 'blow_mould', label: 'Blow Mould' }
              ]}
            />

            <Input
              label="Tool Material / Steel"
              value={material}
              onChange={e => setMaterial(e.target.value)}
              placeholder="e.g. Hardened Tool Steel H13"
            />

            <Input
              label="Number of Cavities"
              type="number"
              value={cavityCount}
              onChange={e => setCavityCount(parseInt(e.target.value) || 1)}
            />
          </div>

          {/* Capital Valuations Grid */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Mould Asset Valuations (INR ₹)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                label="Original Purchase Cost (₹)"
                type="number"
                value={purchaseCostInr}
                onChange={e => setPurchaseCostInr(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Replacement Cost (₹)"
                type="number"
                value={currentReplacementCostInr}
                onChange={e => setCurrentReplacementCostInr(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Estimated Repair Cost (₹)"
                type="number"
                value={repairCostEstimateInr}
                onChange={e => setRepairCostEstimateInr(parseFloat(e.target.value) || 0)}
              />
            </div>

            {toolingAsset.templateSuggestedValue !== undefined && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs mt-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Industry Suggested Mould Cost: ₹{toolingAsset.templateSuggestedValue.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {purchaseCostInr !== toolingAsset.templateSuggestedValue 
                        ? 'Company defined mould value active.' 
                        : 'Matching standard benchmark.'}
                    </span>
                  </div>
                </div>
                {purchaseCostInr !== toolingAsset.templateSuggestedValue && (
                  <button
                    type="button"
                    onClick={() => setPurchaseCostInr(toolingAsset.templateSuggestedValue!)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Reset to ₹{toolingAsset.templateSuggestedValue.toLocaleString('en-IN')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Operational Cleaning & Purge Costs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Ultrasonic Cleaning Cost (₹)"
              type="number"
              value={cleaningCostInr}
              onChange={e => setCleaningCostInr(parseFloat(e.target.value) || 0)}
            />

            <Input
              label="Cleaning Labour (Hours)"
              type="number"
              step="0.5"
              value={cleaningLabourHours}
              onChange={e => setCleaningLabourHours(parseFloat(e.target.value) || 0)}
            />

            <Input
              label="Restart Purge Cost (₹)"
              type="number"
              value={restartPurgeCostInr}
              onChange={e => setRestartPurgeCostInr(parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Tooling Manufacturer / Supplier"
              value={supplier}
              onChange={e => setSupplier(e.target.value)}
              placeholder="e.g. XYZ Precision Tooling"
            />

            <Input
              label="Purchase Date"
              type="date"
              value={purchaseDate}
              onChange={e => setPurchaseDate(e.target.value)}
            />

            <Select
              label="Verification Status"
              value={status}
              onChange={e => setStatus(e.target.value as VerificationStatus)}
              options={[
                { value: 'company_defined', label: 'Company Defined (User Configured)' },
                { value: 'evidence_supported', label: 'Evidence Supported' },
                { value: 'verified', label: 'Verified by Toolroom' },
                { value: 'user_declared', label: 'User Declared' }
              ]}
            />
          </div>

          {/* Evidence Attachment (Optional) */}
          <div className="space-y-1">
            <Select
              label="Attach Mould Invoice / Quote (Optional)"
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
              Evidence is optional. You can enter or update your mould costs without uploading supplier invoices.
            </span>
          </div>

          <Textarea
            label="Toolroom Notes"
            placeholder="Runner type (hot/cold), cycle time baseline, preventative maintenance schedule..."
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
                    if (window.confirm(`Are you sure you want to delete "${toolingAsset.name}"?`)) {
                      onDelete(toolingAsset.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Tool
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
