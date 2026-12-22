import React from 'react';
import { InfoTooltip } from './Tooltip';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  infoTooltip?: string | React.ReactNode;
  infoTitle?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  infoTooltip,
  infoTitle,
  id,
  className = '',
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center">
          <label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label} {props.required && <span className="text-sky-600 dark:text-sky-400">*</span>}
          </label>
          {infoTooltip && (
            <InfoTooltip
              content={infoTooltip}
              title={infoTitle || label}
              size="xs"
            />
          )}
        </div>
      )}
      <input
        id={inputId}
        className={`w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-colors shadow-2xs disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-950 ${
          error ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}
      {helperText && !error && <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>}
    </div>
  );
};

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  infoTooltip?: string | React.ReactNode;
  infoTitle?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  helperText,
  infoTooltip,
  infoTitle,
  options,
  id,
  className = '',
  ...props
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center">
          <label htmlFor={selectId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label} {props.required && <span className="text-sky-600 dark:text-sky-400">*</span>}
          </label>
          {infoTooltip && (
            <InfoTooltip
              content={infoTooltip}
              title={infoTitle || label}
              size="xs"
            />
          )}
        </div>
      )}
      <select
        id={selectId}
        className={`w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-colors shadow-2xs disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-950 ${
          error ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
        } ${className}`}
        {...props}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}
      {helperText && !error && <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>}
    </div>
  );
};

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  infoTooltip?: string | React.ReactNode;
  infoTitle?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  helperText,
  infoTooltip,
  infoTitle,
  id,
  className = '',
  rows = 3,
  ...props
}) => {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center">
          <label htmlFor={textareaId} className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {label} {props.required && <span className="text-sky-600 dark:text-sky-400">*</span>}
          </label>
          {infoTooltip && (
            <InfoTooltip
              content={infoTooltip}
              title={infoTitle || label}
              size="xs"
            />
          )}
        </div>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={`w-full px-3.5 py-2 text-sm bg-white dark:bg-slate-900 border rounded-lg text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-600 transition-colors shadow-2xs disabled:opacity-50 disabled:bg-slate-50 dark:disabled:bg-slate-950 ${
          error ? 'border-rose-500' : 'border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600'
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">{error}</p>}
      {helperText && !error && <p className="text-xs text-slate-500 dark:text-slate-400">{helperText}</p>}
    </div>
  );
};
