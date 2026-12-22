import React from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';

interface AlertProps {
  type?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
  children: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  children,
  onDismiss,
  className = ''
}) => {
  let styles = 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-950/40 dark:border-sky-800/50 dark:text-sky-200';
  let Icon = Info;
  let iconColor = 'text-sky-600 dark:text-sky-400';

  if (type === 'success') {
    styles = 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800/50 dark:text-emerald-200';
    Icon = CheckCircle2;
    iconColor = 'text-emerald-600 dark:text-emerald-400';
  } else if (type === 'warning') {
    styles = 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800/50 dark:text-amber-200';
    Icon = AlertTriangle;
    iconColor = 'text-amber-600 dark:text-amber-400';
  } else if (type === 'error') {
    styles = 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800/50 dark:text-rose-200';
    Icon = AlertCircle;
    iconColor = 'text-rose-600 dark:text-rose-400';
  }

  return (
    <div className={`flex items-start gap-3 p-4 border rounded-xl text-xs leading-relaxed shadow-2xs ${styles} ${className}`}>
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
      <div className="flex-1">
        {title && <div className="font-semibold mb-0.5 text-slate-900 dark:text-slate-100">{title}</div>}
        <div className="text-slate-700 dark:text-slate-300">{children}</div>
      </div>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          aria-label="Dismiss alert"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
