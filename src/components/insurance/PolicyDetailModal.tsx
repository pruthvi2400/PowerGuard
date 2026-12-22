import React, { useState } from 'react';
import { 
  Shield, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Clock, 
  DollarSign, 
  Scale, 
  BookOpen, 
  Check, 
  X,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { InsurancePolicy } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { policiesApi } from '../../services/api';
import { DocumentPreviewModal } from '../common/DocumentPreviewModal';
import { downloadDocument } from '../../services/documentRegistry';

interface PolicyDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  policy: InsurancePolicy | null;
  onPolicyUpdated?: () => void;
}

export const PolicyDetailModal: React.FC<PolicyDetailModalProps> = ({
  isOpen,
  onClose,
  policy,
  onPolicyUpdated
}) => {
  const [expandedSection, setExpandedSection] = useState<'triggers' | 'exclusions' | 'evidence' | 'workflow' | 'none'>('triggers');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isPreviewDocOpen, setIsPreviewDocOpen] = useState(false);

  if (!policy) return null;

  const handleVerify = async () => {
    setIsVerifying(true);
    await policiesApi.verifyClause(policy.id, 'User Compliance Officer');
    setIsVerifying(false);
    if (onPolicyUpdated) onPolicyUpdated();
  };

  const toggleSection = (section: 'triggers' | 'exclusions' | 'evidence' | 'workflow') => {
    setExpandedSection(prev => prev === section ? 'none' : section);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={policy.policyName}
      subtitle={`${policy.insurer} · ${policy.country} · Version ${policy.version}`}
      maxWidth="xl"
    >
      <div className="space-y-6">
        
        {/* Verification Status Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
              policy.verificationStatus === 'user_verified'
                ? 'bg-teal-500/10 text-teal-600 border border-teal-500/20'
                : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
            }`}>
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <span>{policy.verificationStatus === 'user_verified' ? 'Verified by Risk Auditor' : 'AI Extracted Policy Model'}</span>
                <span className="text-[10px] font-mono text-slate-400">· Effective: {policy.effectiveDate}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {policy.verifiedBy ? `Audited by ${policy.verifiedBy}` : 'Parsed from official underwriter policy schedule'}
              </p>
            </div>
          </div>

          {policy.verificationStatus !== 'user_verified' && (
            <Button size="sm" variant="secondary" onClick={handleVerify} isLoading={isVerifying} icon={<Check className="w-3.5 h-3.5" />}>
              Verify Clause Integrity
            </Button>
          )}
        </div>

        {/* Executive Summary */}
        <div className="space-y-1.5">
          <h4 className="text-xs uppercase font-mono font-bold text-slate-400">Overview</h4>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {policy.summary}
          </p>
        </div>

        {/* 4 Quantitative Pillars */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-[10px] uppercase text-slate-400 font-semibold block">Waiting Period</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
              {policy.waitingPeriodHours} Hours
            </span>
            <span className="text-[10px] text-slate-500 font-sans block leading-tight">
              Continuous duration before admissibility
            </span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-[10px] uppercase text-slate-400 font-semibold block">Deductible</span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100 block">
              ₹{policy.deductibleInr.toLocaleString('en-IN')}
            </span>
            <span className="text-[10px] text-slate-500 font-sans block leading-tight">
              Self-insured retention per event
            </span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-[10px] uppercase text-slate-400 font-semibold block">Coverage Limit</span>
            <span className="text-sm font-bold text-sky-600 dark:text-sky-400 block">
              ₹{(policy.coverageLimitInr / 100000).toFixed(1)} Lakhs
            </span>
            <span className="text-[10px] text-slate-500 font-sans block leading-tight">
              Maximum aggregate claim liability
            </span>
          </div>

          <div className="p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1 shadow-2xs">
            <span className="text-[10px] uppercase text-slate-400 font-semibold block">Indemnity Window</span>
            <span className="text-sm font-bold text-teal-600 dark:text-teal-400 block">
              {policy.indemnityPeriodDays} Days
            </span>
            <span className="text-[10px] text-slate-500 font-sans block leading-tight">
              Restoration period of loss
            </span>
          </div>
        </div>

        {/* Calculation Formula & Method */}
        <div className="p-4 bg-sky-50/70 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/50 rounded-xl space-y-1.5">
          <div className="text-xs font-bold text-sky-800 dark:text-sky-300 font-mono flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5" />
            <span>Calculation Methodology</span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-sans">
            {policy.calculationMethod}
          </p>
        </div>

        {/* Expandable Policy Sections */}
        <div className="space-y-3">
          
          {/* Covered Events / Triggers */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <button
              onClick={() => toggleSection('triggers')}
              className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Covered Triggers ({policy.triggers.length})</span>
              </span>
              {expandedSection === 'triggers' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {expandedSection === 'triggers' && (
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {policy.triggers.map((t, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Exclusions */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <button
              onClick={() => toggleSection('exclusions')}
              className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Policy Exclusions ({policy.exclusions.length})</span>
              </span>
              {expandedSection === 'exclusions' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {expandedSection === 'exclusions' && (
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {policy.exclusions.map((e, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{e}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Required Evidence */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <button
              onClick={() => toggleSection('evidence')}
              className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-500" />
                <span>Mandatory Evidence Checklist ({policy.evidenceRequirements.length})</span>
              </span>
              {expandedSection === 'evidence' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {expandedSection === 'evidence' && (
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
                  {policy.evidenceRequirements.map((ev, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-1.5 shrink-0" />
                      <span>{ev}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Claim Workflow */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <button
              onClick={() => toggleSection('workflow')}
              className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left"
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-500" />
                <span>Claim Escalation & Assessment Workflow ({policy.claimWorkflowSteps.length} Steps)</span>
              </span>
              {expandedSection === 'workflow' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {expandedSection === 'workflow' && (
              <div className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800">
                <ol className="space-y-2 text-xs text-slate-600 dark:text-slate-400 list-decimal list-inside">
                  {policy.claimWorkflowSteps.map((step, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

        </div>

        {/* Source Reference Transparency Box */}
        <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-mono space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Statutory / Policy Source Reference</span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Document Available</span>
          </div>
          <div className="text-slate-800 dark:text-slate-200 font-semibold">{policy.sourceDocument}</div>
          <div className="text-sky-600 dark:text-sky-400 text-[11px]">{policy.sourcePage}</div>

          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsPreviewDocOpen(true)}
              icon={<FileText className="w-3.5 h-3.5" />}
            >
              Inspect Source Policy PDF
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                const docName = policy.id === 'pol-icici-service-interruption' 
                  ? 'icici_lombard_iar_policy_schedule_2025_26.pdf'
                  : policy.id === 'pol-tata-aig-sookshma'
                  ? 'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf'
                  : policy.id === 'pol-nia-flop'
                  ? 'New_India_Assurance_FLOP_Policy_Schedule.pdf'
                  : 'IRDAI_Standard_Fire_Special_Perils_Policy.pdf';
                downloadDocument(docName);
              }}
              icon={<ExternalLink className="w-3.5 h-3.5" />}
            >
              Download File
            </Button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close Detail
          </Button>
        </div>

        {/* Embedded Policy Document Preview */}
        {isPreviewDocOpen && (
          <DocumentPreviewModal
            isOpen={isPreviewDocOpen}
            onClose={() => setIsPreviewDocOpen(false)}
            fileNameOrId={
              policy.id === 'pol-icici-service-interruption' 
                ? 'icici_lombard_iar_policy_schedule_2025_26.pdf'
                : policy.id === 'pol-tata-aig-sookshma'
                ? 'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf'
                : policy.id === 'pol-nia-flop'
                ? 'New_India_Assurance_FLOP_Policy_Schedule.pdf'
                : 'IRDAI_Standard_Fire_Special_Perils_Policy.pdf'
            }
            customTitle={`${policy.insurer} — ${policy.policyName}`}
            metadata={{
              issuerOrVendor: policy.insurer,
              effectiveDate: policy.effectiveDate,
              summary: policy.summary
            }}
          />
        )}

      </div>
    </Modal>
  );
};
