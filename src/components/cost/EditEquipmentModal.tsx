import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cpu, 
  Check, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  Building2,
  FileText
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { EquipmentAsset, VerificationStatus } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  equipmentAsset: EquipmentAsset | null;
  onSaveSuccess: (updated: EquipmentAsset) => void;
  onDelete?: (id: string) => void;
}

export const EditEquipmentModal: React.FC<EditEquipmentModalProps> = ({
  isOpen,
  onClose,
  equipmentAsset,
  onSaveSuccess,
  onDelete
}) => {
  const [assetTag, setAssetTag] = useState('');
  const [name, setName] = useState('');
  const [equipmentType, setEquipmentType] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [purchaseCostInr, setPurchaseCostInr] = useState<number>(0);
  const [currentReplacementCostInr, setCurrentReplacementCostInr] = useState<number>(0);
  const [bookValueInr, setBookValueInr] = useState<number>(0);
  const [insuredValueInr, setInsuredValueInr] = useState<number>(0);
  const [typicalRepairCostInr, setTypicalRepairCostInr] = useState<number>(0);
  const [maintenanceCostInr, setMaintenanceCostInr] = useState<number>(0);
  const [downtimeCostPerHourInr, setDowntimeCostPerHourInr] = useState<number>(0);
  const [rentalCostPerDayInr, setRentalCostPerDayInr] = useState<number>(0);
  const [depreciationPercentPerYear, setDepreciationPercentPerYear] = useState<number>(10);
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [sourceDocument, setSourceDocument] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (equipmentAsset) {
      setAssetTag(equipmentAsset.assetTag);
      setName(equipmentAsset.name);
      setEquipmentType(equipmentAsset.equipmentType);
      setManufacturer(equipmentAsset.manufacturer);
      setModel(equipmentAsset.model || '');
      setPurchaseCostInr(equipmentAsset.purchaseCostInr);
      setCurrentReplacementCostInr(equipmentAsset.currentReplacementCostInr);
      setBookValueInr(equipmentAsset.bookValueInr);
      setInsuredValueInr(equipmentAsset.insuredValueInr);
      setTypicalRepairCostInr(equipmentAsset.typicalRepairCostInr);
      setMaintenanceCostInr(equipmentAsset.maintenanceCostInr);
      setDowntimeCostPerHourInr(equipmentAsset.downtimeCostPerHourInr);
      setRentalCostPerDayInr(equipmentAsset.rentalCostPerDayInr || 0);
      setDepreciationPercentPerYear(equipmentAsset.depreciationPercentPerYear || 10);
      setStatus(equipmentAsset.status || 'company_defined');
      setSourceDocument(equipmentAsset.sourceDocument || '');
      setSelectedEvidenceId(equipmentAsset.evidenceDocumentIds[0] || '');
      setNotes(equipmentAsset.notes || '');
      setError(null);
    }
  }, [equipmentAsset]);

  if (!isOpen || !equipmentAsset) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please provide an equipment asset name.');
      return;
    }
    if (purchaseCostInr <= 0) {
      setError('Purchase cost must be a positive number.');
      return;
    }

    const selectedDoc = existingDocs.find(d => d.id === selectedEvidenceId);

    const updated = costConfigStorage.updateEquipmentAsset(
      equipmentAsset.id,
      {
        assetTag: assetTag.trim() || equipmentAsset.assetTag,
        name: name.trim(),
        equipmentType: equipmentType.trim() || 'Machinery',
        manufacturer: manufacturer.trim(),
        model: model.trim() || undefined,
        purchaseCostInr,
        currentReplacementCostInr: currentReplacementCostInr || purchaseCostInr,
        bookValueInr,
        insuredValueInr: insuredValueInr || purchaseCostInr,
        typicalRepairCostInr,
        maintenanceCostInr,
        downtimeCostPerHourInr,
        rentalCostPerDayInr: rentalCostPerDayInr || undefined,
        depreciationPercentPerYear,
        status,
        sourceDocument: selectedDoc?.fileName || sourceDocument.trim() || undefined,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        isManualOverride: true,
        notes: notes.trim()
      },
      `Adjusted equipment purchase valuation to ₹${purchaseCostInr.toLocaleString('en-IN')}`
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
              Equipment Asset & Valuations Editor
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Cpu className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {equipmentAsset.name}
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
              label="Asset Tag / Code"
              value={assetTag}
              onChange={e => setAssetTag(e.target.value)}
              placeholder="e.g. IMM-250T-01"
              required
            />

            <div className="sm:col-span-2">
              <Input
                label="Equipment Name"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. L&T 250-Ton Servo Injection Moulding Machine"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Equipment Type"
              value={equipmentType}
              onChange={e => setEquipmentType(e.target.value)}
              placeholder="e.g. Injection Moulding Machine"
            />

            <Input
              label="Manufacturer / OEM"
              value={manufacturer}
              onChange={e => setManufacturer(e.target.value)}
              placeholder="e.g. L&T, Godrej, Blue Star"
            />

            <Input
              label="Model Number"
              value={model}
              onChange={e => setModel(e.target.value)}
              placeholder="e.g. CLF-250T"
            />
          </div>

          {/* Capital Valuations Grid */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Capital & Replacement Valuations
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Original Purchase Cost (INR ₹)"
                type="number"
                value={purchaseCostInr}
                onChange={e => setPurchaseCostInr(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Current Replacement Cost (INR ₹)"
                type="number"
                value={currentReplacementCostInr}
                onChange={e => setCurrentReplacementCostInr(parseFloat(e.target.value) || 0)}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Current Book Value (INR ₹)"
                type="number"
                value={bookValueInr}
                onChange={e => setBookValueInr(parseFloat(e.target.value) || 0)}
              />

              <Input
                label="Insured Declared Value (IDV ₹)"
                type="number"
                value={insuredValueInr}
                onChange={e => setInsuredValueInr(parseFloat(e.target.value) || 0)}
              />
            </div>

            {equipmentAsset.templateSuggestedValue !== undefined && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs mt-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Industry Suggested Cost: ₹{equipmentAsset.templateSuggestedValue.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {purchaseCostInr !== equipmentAsset.templateSuggestedValue 
                        ? 'Company defined valuation active.' 
                        : 'Matching standard benchmark.'}
                    </span>
                  </div>
                </div>
                {purchaseCostInr !== equipmentAsset.templateSuggestedValue && (
                  <button
                    type="button"
                    onClick={() => setPurchaseCostInr(equipmentAsset.templateSuggestedValue!)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Reset to ₹{equipmentAsset.templateSuggestedValue.toLocaleString('en-IN')}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Operational, Repair & Downtime Costs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input
              label="Typical Outage Repair Cost (₹)"
              type="number"
              value={typicalRepairCostInr}
              onChange={e => setTypicalRepairCostInr(parseFloat(e.target.value) || 0)}
            />

            <Input
              label="Routine Maintenance Cost (₹/yr)"
              type="number"
              value={maintenanceCostInr}
              onChange={e => setMaintenanceCostInr(parseFloat(e.target.value) || 0)}
            />

            <Input
              label="Machine Downtime Cost (₹/hour)"
              type="number"
              value={downtimeCostPerHourInr}
              onChange={e => setDowntimeCostPerHourInr(parseFloat(e.target.value) || 0)}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Temporary Rental Cost (₹/day)"
              type="number"
              value={rentalCostPerDayInr}
              onChange={e => setRentalCostPerDayInr(parseFloat(e.target.value) || 0)}
              placeholder="e.g. 18000"
            />

            <Select
              label="Verification Status"
              value={status}
              onChange={e => setStatus(e.target.value as VerificationStatus)}
              options={[
                { value: 'company_defined', label: 'Company Defined (User Configured)' },
                { value: 'evidence_supported', label: 'Evidence Supported' },
                { value: 'verified', label: 'Verified by Asset Auditor' },
                { value: 'user_declared', label: 'User Declared' }
              ]}
            />
          </div>

          {/* Evidence Attachment (Optional) */}
          <div className="space-y-1">
            <Select
              label="Attach Asset Invoice / PO (Optional)"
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
              Evidence is optional. You can enter your equipment costs without uploading purchase invoices.
            </span>
          </div>

          <Textarea
            label="Maintenance & Technical Notes"
            placeholder="Special hydraulic requirements, OEM warranty status, emergency contact..."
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
                    if (window.confirm(`Are you sure you want to delete "${equipmentAsset.name}"?`)) {
                      onDelete(equipmentAsset.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Asset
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
