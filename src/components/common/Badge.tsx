import React from 'react';
import { OutageStatus, ConnectionStatus, VerificationStatus } from '../../types';

interface BadgeProps {
  status: OutageStatus | ConnectionStatus | VerificationStatus | 'warning' | 'info' | 'nominal' | 'alert' | 'operational' | 'policy_active' | string;
  label?: string;
  className?: string;
  showDot?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ status, label, className = '', showDot = true }) => {
  const displayLabel = label || status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  let dotColor = 'bg-slate-400';
  let textColor = 'text-slate-700 dark:text-slate-300';
  let bgTint = 'bg-slate-100 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/60';

  switch (status) {
    case 'restored':
    case 'active':
    case 'verified':
    case 'nominal':
    case 'compliant':
    case 'operational':
    case 'policy_active':
      dotColor = 'bg-emerald-500';
      textColor = 'text-emerald-700 dark:text-emerald-300';
      bgTint = 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/50';
      break;

    case 'in_progress':
    case 'under_verification':
    case 'pending':
    case 'warning':
      dotColor = 'bg-amber-500 animate-pulse';
      textColor = 'text-amber-800 dark:text-amber-300';
      bgTint = 'bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-800/50';
      break;

    case 'info':
    case 'analyzed':
    case 'electricity':
      dotColor = 'bg-sky-500';
      textColor = 'text-sky-700 dark:text-sky-300';
      bgTint = 'bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-800/50';
      break;

    case 'reported':
    case 'confirmed':
    case 'alert':
    case 'breached':
      dotColor = 'bg-rose-500 animate-pulse';
      textColor = 'text-rose-700 dark:text-rose-300';
      bgTint = 'bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-800/50';
      break;

    case 'closed':
    case 'inactive':
      dotColor = 'bg-slate-400';
      textColor = 'text-slate-600 dark:text-slate-400';
      bgTint = 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700';
      break;

    case 'disputed':
    case 'flagged':
      dotColor = 'bg-purple-500';
      textColor = 'text-purple-700 dark:text-purple-300';
      bgTint = 'bg-purple-50 border-purple-200 dark:bg-purple-950/40 dark:border-purple-800/50';
      break;
  }

  return (
    <span 
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium border rounded-md ${bgTint} ${textColor} ${className}`}
    >
      {showDot && (
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} aria-hidden="true" />
      )}
      <span className="truncate">{displayLabel}</span>
    </span>
  );
};
