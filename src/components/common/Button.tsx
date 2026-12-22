import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'teal' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  let sizeStyles = 'py-2 px-4 text-sm';
  if (size === 'sm') sizeStyles = 'py-1.5 px-3 text-xs';
  if (size === 'lg') sizeStyles = 'py-2.5 px-5 text-base';

  let variantStyles = '';
  switch (variant) {
    case 'primary':
      variantStyles = 'bg-sky-600 hover:bg-sky-700 text-white font-medium shadow-sm shadow-sky-600/20 active:translate-y-px border border-sky-500/20';
      break;
    case 'secondary':
      variantStyles = 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-medium shadow-2xs active:translate-y-px';
      break;
    case 'teal':
      variantStyles = 'bg-teal-600 hover:bg-teal-700 text-white font-medium shadow-sm shadow-teal-600/20 active:translate-y-px';
      break;
    case 'amber':
      variantStyles = 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold shadow-sm shadow-amber-500/20 active:translate-y-px';
      break;
    case 'outline':
      variantStyles = 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 font-medium';
      break;
    case 'danger':
      variantStyles = 'bg-rose-600 hover:bg-rose-700 text-white font-medium shadow-sm active:translate-y-px';
      break;
    case 'ghost':
      variantStyles = 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 font-medium';
      break;
  }

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/50 ${sizeStyles} ${variantStyles} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
};
