import React, { useState, useRef, useEffect } from 'react';
import { Info, Calculator, X } from 'lucide-react';

export interface TooltipProps {
  content: React.ReactNode;
  title?: string;
  calculationDetails?: string;
  onViewCalculation?: () => void;
  children?: React.ReactNode;
  position?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
  maxWidth?: string;
}

export const Tooltip: React.FC<TooltipProps> = ({
  content,
  title,
  calculationDetails,
  onViewCalculation,
  children,
  position = 'top',
  className = '',
  maxWidth = 'max-w-xs'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; placement: 'top' | 'bottom' }>({ top: 0, left: 0, placement: 'top' });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const closeTimeout = useRef<any>(null);

  const calculatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const tooltipWidth = 280;
    const tooltipHeight = 120;
    const padding = 12;

    let placement: 'top' | 'bottom' = position === 'bottom' ? 'bottom' : 'top';
    
    // Auto flip if top overflows viewport
    if (rect.top - tooltipHeight < padding) {
      placement = 'bottom';
    } else if (rect.bottom + tooltipHeight > window.innerHeight - padding && position === 'bottom') {
      placement = 'top';
    }

    let left = rect.left + rect.width / 2 - tooltipWidth / 2;
    // Prevent horizontal overflow
    if (left < padding) left = padding;
    if (left + tooltipWidth > window.innerWidth - padding) {
      left = window.innerWidth - tooltipWidth - padding;
    }

    let top = placement === 'top' 
      ? rect.top - 8 // with translate-y-full in CSS
      : rect.bottom + 8;

    setCoords({ top, left, placement });
  };

  const handleMouseEnter = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    calculatePosition();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimeout.current = setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    calculatePosition();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        triggerRef.current && 
        !triggerRef.current.contains(e.target as Node) &&
        tooltipRef.current && 
        !tooltipRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleKeyDown);
      window.addEventListener('scroll', calculatePosition, true);
      window.addEventListener('resize', calculatePosition);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', calculatePosition, true);
      window.removeEventListener('resize', calculatePosition);
      if (closeTimeout.current) clearTimeout(closeTimeout.current);
    };
  }, [isOpen]);

  return (
    <div 
      ref={triggerRef}
      className={`inline-flex items-center align-middle relative ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {children}

      {isOpen && (
        <div
          ref={tooltipRef}
          role="tooltip"
          className={`fixed z-[9999] pointer-events-auto w-[280px] sm:w-[320px] p-3 text-xs rounded-xl shadow-xl border bg-slate-900 text-slate-100 border-slate-700/80 dark:bg-slate-950 dark:text-slate-100 dark:border-slate-800 animate-in fade-in duration-150 ${
            coords.placement === 'top' ? '-translate-y-full' : ''
          }`}
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
          onMouseEnter={() => {
            if (closeTimeout.current) clearTimeout(closeTimeout.current);
          }}
          onMouseLeave={handleMouseLeave}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-2 pb-1.5 border-b border-slate-800/80 mb-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-[11px] text-sky-400 font-sans">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>{title || 'Information'}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsOpen(false);
              }}
              className="text-slate-400 hover:text-white p-0.5 rounded transition-colors"
              aria-label="Dismiss tooltip"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Body */}
          <div className="text-slate-300 dark:text-slate-300 leading-relaxed font-sans text-[11px]">
            {content}
          </div>

          {/* Calculation details / Methodology link if applicable */}
          {(calculationDetails || onViewCalculation) && (
            <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              {calculationDetails && (
                <span className="truncate pr-1 text-slate-400">
                  Formula: {calculationDetails}
                </span>
              )}
              {onViewCalculation && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOpen(false);
                    onViewCalculation();
                  }}
                  className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-semibold cursor-pointer shrink-0 ml-auto"
                >
                  <Calculator className="w-3 h-3" />
                  <span>How is this calculated?</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export interface InfoTooltipProps {
  content: React.ReactNode;
  title?: string;
  calculationDetails?: string;
  onViewCalculation?: () => void;
  size?: 'xs' | 'sm' | 'md';
  className?: string;
  ariaLabel?: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({
  content,
  title,
  calculationDetails,
  onViewCalculation,
  size = 'sm',
  className = '',
  ariaLabel = 'More information'
}) => {
  let iconSize = 'w-3.5 h-3.5';
  if (size === 'xs') iconSize = 'w-3 h-3';
  if (size === 'md') iconSize = 'w-4 h-4';

  return (
    <Tooltip
      content={content}
      title={title}
      calculationDetails={calculationDetails}
      onViewCalculation={onViewCalculation}
      className={`ml-1 cursor-help inline-flex text-slate-400 hover:text-sky-500 dark:text-slate-500 dark:hover:text-sky-400 transition-colors focus:outline-none ${className}`}
    >
      <button
        type="button"
        className="p-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus:ring-1 focus:ring-sky-500 cursor-pointer"
        aria-label={ariaLabel}
        onClick={(e) => e.preventDefault()}
      >
        <Info className={iconSize} />
      </button>
    </Tooltip>
  );
};
