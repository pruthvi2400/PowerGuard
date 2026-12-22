import React from 'react';
import { 
  CheckCircle2, 
  FileCheck2, 
  UserCheck, 
  HelpCircle, 
  Clock, 
  AlertCircle,
  Building2,
  Calculator,
  Download,
  Sparkles
} from 'lucide-react';
import { VerificationStatus } from '../../types/costConfiguration';

interface CostStatusBadgeProps {
  status: VerificationStatus;
  showIcon?: boolean;
  className?: string;
  sourceDoc?: string;
}

export const CostStatusBadge: React.FC<CostStatusBadgeProps> = ({
  status,
  showIcon = true,
  className = '',
  sourceDoc
}) => {
  switch (status) {
    case 'company_defined':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-800 dark:text-teal-300 font-mono ${className}`}
          title={sourceDoc ? `Company rate defined by organization. Source: ${sourceDoc}` : 'Organization defined rate'}
        >
          {showIcon && <Building2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />}
          <span>[COMPANY DEFINED]</span>
        </span>
      );

    case 'manual_estimate':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300 font-mono ${className}`}
          title="Manual estimate entered by organization"
        >
          {showIcon && <Calculator className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />}
          <span>[MANUAL ESTIMATE]</span>
        </span>
      );

    case 'imported':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-800 dark:text-indigo-300 font-mono ${className}`}
          title="Imported from ERP or MES system"
        >
          {showIcon && <Download className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
          <span>[IMPORTED]</span>
        </span>
      );

    case 'template_suggested':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300 font-mono ${className}`}
          title="Industry baseline suggestion (Editable by organization)"
        >
          {showIcon && <Sparkles className="w-3.5 h-3.5 text-slate-500 shrink-0" />}
          <span>[TEMPLATE SUGGESTED]</span>
        </span>
      );

    case 'verified':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 font-mono ${className}`}
          title={sourceDoc ? `Auditor verified with: ${sourceDoc}` : 'Organization verified and confirmed'}
        >
          {showIcon && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
          <span>[VERIFIED]</span>
        </span>
      );

    case 'evidence_supported':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-800 dark:text-sky-300 font-mono ${className}`}
          title={sourceDoc ? `Supported by: ${sourceDoc}` : 'Supported by uploaded documentary record'}
        >
          {showIcon && <FileCheck2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />}
          <span>[EVIDENCE SUPPORTED]</span>
        </span>
      );

    case 'user_declared':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300 font-mono ${className}`}
          title="Manually declared by user; supporting document optional"
        >
          {showIcon && <UserCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />}
          <span>[USER DECLARED]</span>
        </span>
      );

    case 'estimated':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-purple-800 dark:text-purple-300 font-mono ${className}`}
          title="System estimated based on baseline assumptions"
        >
          {showIcon && <HelpCircle className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />}
          <span>[ESTIMATED]</span>
        </span>
      );

    case 'expired':
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-800 dark:text-rose-300 font-mono ${className}`}
          title="Document quotation or rate card has passed expiry date"
        >
          {showIcon && <Clock className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />}
          <span>[EXPIRED]</span>
        </span>
      );

    case 'requires_review':
    default:
      return (
        <span 
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 dark:text-amber-400 font-mono ${className}`}
          title="Flagged for annual review or verification"
        >
          {showIcon && <AlertCircle className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
          <span>[REQUIRES REVIEW]</span>
        </span>
      );
  }
};
