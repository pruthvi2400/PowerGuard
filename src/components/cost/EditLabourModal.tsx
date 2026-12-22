import React, { useState, useEffect } from 'react';
import { 
  X, 
  Users, 
  Check, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  FileText,
  Clock
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select, Textarea } from '../common/FormFields';
import { LabourRateConfig, VerificationStatus } from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';

interface EditLabourModalProps {
  isOpen: boolean;
  onClose: () => void;
  labourRate: LabourRateConfig | null;
  onSaveSuccess: (updated: LabourRateConfig) => void;
  onDelete?: (id: string) => void;
}

export const EditLabourModal: React.FC<EditLabourModalProps> = ({
  isOpen,
  onClose,
  labourRate,
  onSaveSuccess,
  onDelete
}) => {
  const [roleName, setRoleName] = useState('');
  const [employmentType, setEmploymentType] = useState<LabourRateConfig['employmentType']>('permanent');
  const [hourlyRateInr, setHourlyRateInr] = useState<number>(0);
  const [overtimeMultiplier, setOvertimeMultiplier] = useState<number>(1.5);
  const [overtimeHourlyRateInr, setOvertimeHourlyRateInr] = useState<number>(0);
  const [shiftHours, setShiftHours] = useState<number>(8);
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [status, setStatus] = useState<VerificationStatus>('company_defined');
  const [sourceDocument, setSourceDocument] = useState('');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (labourRate) {
      setRoleName(labourRate.roleName);
      setEmploymentType(labourRate.employmentType);
      setHourlyRateInr(labourRate.hourlyRateInr);
      setOvertimeMultiplier(labourRate.overtimeMultiplier || 1.5);
      setOvertimeHourlyRateInr(labourRate.overtimeHourlyRateInr || Math.round(labourRate.hourlyRateInr * 1.5 * 10) / 10);
      setShiftHours(labourRate.shiftHours || 8);
      setValidFrom(labourRate.validFrom || new Date().toISOString().slice(0, 10));
      setValidUntil(labourRate.validUntil || '');
      setStatus(labourRate.status || 'company_defined');
      setSourceDocument(labourRate.sourceDocument || '');
      setSelectedEvidenceId(labourRate.evidenceDocumentIds[0] || '');
      setNotes(labourRate.notes || '');
      setError(null);
    }
  }, [labourRate]);

  // Auto-calculate overtime rate when standard rate or multiplier changes
  const handleHourlyChange = (newVal: number) => {
    setHourlyRateInr(newVal);
    setOvertimeHourlyRateInr(Math.round(newVal * overtimeMultiplier * 10) / 10);
  };

  const handleMultiplierChange = (newMult: number) => {
    setOvertimeMultiplier(newMult);
    setOvertimeHourlyRateInr(Math.round(hourlyRateInr * newMult * 10) / 10);
  };

  if (!isOpen || !labourRate) return null;

  const existingDocs = costConfigStorage.getEvidenceDocs();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      setError('Please provide a job / role title.');
      return;
    }
    if (hourlyRateInr <= 0) {
      setError('Hourly wage rate must be greater than zero.');
      return;
    }

    const selectedDoc = existingDocs.find(d => d.id === selectedEvidenceId);

    const updated = costConfigStorage.updateLabourRate(
      labourRate.id,
      {
        roleName: roleName.trim(),
        employmentType,
        hourlyRateInr,
        overtimeMultiplier,
        overtimeHourlyRateInr,
        shiftHours,
        validFrom,
        validUntil: validUntil || null,
        status,
        sourceDocument: selectedDoc?.fileName || sourceDocument.trim() || undefined,
        evidenceDocumentIds: selectedEvidenceId ? [selectedEvidenceId] : [],
        isManualOverride: true,
        notes: notes.trim()
      },
      `Adjusted wage rate to ₹${hourlyRateInr}/hr (Overtime: ₹${overtimeHourlyRateInr}/hr)`
    );

    if (updated) {
      onSaveSuccess(updated);
      onClose();
    }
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
              Labour Wage Matrix Editor
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Users className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {labourRate.roleName}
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

          {/* Wage Rate Card Grid */}
          <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
            <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
              Wage & Overtime Structure
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Standard Hourly Wage Rate (₹/hour)"
                type="number"
                step="any"
                value={hourlyRateInr}
                onChange={e => handleHourlyChange(parseFloat(e.target.value) || 0)}
                required
              />

              <Input
                label="Overtime Multiplier (e.g. 1.5x, 2.0x)"
                type="number"
                step="0.05"
                value={overtimeMultiplier}
                onChange={e => handleMultiplierChange(parseFloat(e.target.value) || 1)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-sky-200/60 dark:border-slate-800 font-mono text-xs">
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Computed Overtime Wage</span>
                <span className="text-base font-bold text-sky-700 dark:text-sky-400">
                  ₹{overtimeHourlyRateInr.toFixed(1)} / hr
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase block">Full 8-Hour Shift Cost</span>
                <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                  ₹{(hourlyRateInr * shiftHours).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Template Benchmark comparison */}
            {labourRate.templateSuggestedValue !== undefined && (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs mt-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      Industry Suggested Rate: ₹{labourRate.templateSuggestedValue} / hr
                    </span>
                    <span className="text-[11px] text-slate-500 block">
                      {hourlyRateInr !== labourRate.templateSuggestedValue 
                        ? "Your organization's rate is active." 
                        : "Using standard industry rate."}
                    </span>
                  </div>
                </div>
                {hourlyRateInr !== labourRate.templateSuggestedValue && (
                  <button
                    type="button"
                    onClick={() => handleHourlyChange(labourRate.templateSuggestedValue!)}
                    className="px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 hover:bg-amber-200 dark:bg-amber-900/60 rounded-md transition-colors cursor-pointer shrink-0"
                  >
                    Reset to ₹{labourRate.templateSuggestedValue}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Role & Category Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Role / Designation Title"
              value={roleName}
              onChange={e => setRoleName(e.target.value)}
              placeholder="e.g. Production Machine Operator"
              required
            />

            <Select
              label="Employment Category"
              value={employmentType}
              onChange={e => setEmploymentType(e.target.value as any)}
              options={[
                { value: 'permanent', label: 'Permanent Employee' },
                { value: 'contract', label: 'Contract Worker / Agency' },
                { value: 'technician', label: 'Machine Technician' },
                { value: 'supervisor', label: 'Production Supervisor' },
                { value: 'engineer', label: 'Maintenance Engineer' },
                { value: 'emergency', label: 'Emergency On-Call Support' }
              ]}
            />
          </div>

          {/* Verification Status & Provenance */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Verification Status"
              value={status}
              onChange={e => setStatus(e.target.value as VerificationStatus)}
              options={[
                { value: 'company_defined', label: 'Company Defined (User Configured)' },
                { value: 'evidence_supported', label: 'Evidence Supported' },
                { value: 'verified', label: 'Verified by HR / Management' },
                { value: 'user_declared', label: 'User Declared' },
                { value: 'template_suggested', label: 'Template Suggested' }
              ]}
            />

            <Input
              label="Shift Duration (Hours)"
              type="number"
              value={shiftHours}
              onChange={e => setShiftHours(parseFloat(e.target.value) || 8)}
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
              label="Attach Supporting Evidence (Optional)"
              value={selectedEvidenceId}
              onChange={e => setSelectedEvidenceId(e.target.value)}
              options={[
                { value: '', label: 'None (Evidence is secondary & optional)' },
                ...existingDocs.map(d => ({
                  value: d.id,
                  label: `${d.fileName} (${d.vendorOrIssuer})`
                }))
              ]}
            />
            <span className="text-[11px] text-slate-400 italic block">
              Evidence is completely optional. You can enter or adjust your wage rates without uploading any payroll slips.
            </span>
          </div>

          <Textarea
            label="Internal Notes"
            placeholder="Grade details, DA components, shift allowances, or overtime policy notes..."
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
                    if (window.confirm(`Are you sure you want to delete "${labourRate.roleName}"? This role will be removed from future calculations.`)) {
                      onDelete(labourRate.id);
                      onClose();
                    }
                  }}
                  className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  icon={<Trash2 className="w-4 h-4" />}
                >
                  Delete Role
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
