import React from 'react';
import { Shield, Clock, AlertTriangle, FileText, CheckCircle2, ChevronRight, Scale, ExternalLink } from 'lucide-react';
import { InsurancePolicy } from '../../types';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

interface InsurancePolicyCardProps {
  policy: InsurancePolicy;
  onViewDetails: (policy: InsurancePolicy) => void;
  onSelectForCompare?: (policy: InsurancePolicy) => void;
  isSelectedForCompare?: boolean;
}

export const InsurancePolicyCard: React.FC<InsurancePolicyCardProps> = ({
  policy,
  onViewDetails,
  onSelectForCompare,
  isSelectedForCompare = false
}) => {
  const isInternational = policy.country !== 'India';

  return (
    <div className={`p-6 bg-white dark:bg-slate-900 border rounded-2xl shadow-2xs space-y-4 transition-all hover:shadow-md ${
      isSelectedForCompare 
        ? 'border-sky-500 ring-2 ring-sky-500/20' 
        : 'border-slate-200/90 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700'
    }`}>
      {/* Top Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold font-mono text-sky-600 dark:text-sky-400">
              {policy.insurer}
            </span>
            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
              isInternational 
                ? 'bg-purple-50 text-purple-700 border border-purple-200 dark:bg-purple-950/40 dark:text-purple-300' 
                : 'bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800 dark:text-slate-300'
            }`}>
              {policy.country === 'India' ? 'Indian Standard' : 'US / International Reference'}
            </span>
            {policy.verificationStatus === 'user_verified' && (
              <span className="flex items-center gap-1 text-[10px] font-medium text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 px-2 py-0.5 rounded border border-teal-200 dark:border-teal-800">
                <CheckCircle2 className="w-3 h-3" />
                Verified
              </span>
            )}
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
            {policy.policyName}
          </h3>
        </div>

        {onSelectForCompare && (
          <label className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-900 cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={isSelectedForCompare}
              onChange={() => onSelectForCompare(policy)}
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            <span className="hidden sm:inline">Compare</span>
          </label>
        )}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
        {policy.summary}
      </p>

      {/* Coverage Capabilities Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
          policy.electricSupplyInterruptionCovered
            ? 'bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/50 dark:border-sky-800 dark:text-sky-300 font-semibold'
            : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800/40 dark:border-slate-700/60 line-through opacity-70'
        }`}>
          Electric Supply Interruption
        </span>
        <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
          policy.businessInterruptionCovered
            ? 'bg-teal-50 border-teal-200 text-teal-800 dark:bg-teal-950/50 dark:border-teal-800 dark:text-teal-300 font-semibold'
            : 'bg-slate-50 border-slate-200 text-slate-500 line-through'
        }`}>
          Business Interruption
        </span>
        <span className={`px-2.5 py-1 rounded-md text-[11px] font-medium border ${
          policy.machineryLossCovered
            ? 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-300 font-semibold'
            : 'bg-slate-50 border-slate-200 text-slate-400 dark:bg-slate-800/40 dark:border-slate-700/40 opacity-70'
        }`}>
          Machinery Breakdown (MLOP)
        </span>
      </div>

      {/* Critical Policy Parameters Grid */}
      <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800 text-xs font-mono">
        <div>
          <span className="text-[10px] uppercase text-slate-400 font-semibold block">Waiting Period</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">
            {policy.waitingPeriodHours > 0 ? `${policy.waitingPeriodHours} Hours` : 'None / 0h'}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase text-slate-400 font-semibold block">Deductible</span>
          <span className="font-bold text-slate-900 dark:text-slate-100">
            ₹{policy.deductibleInr.toLocaleString('en-IN')}
          </span>
        </div>
        <div>
          <span className="text-[10px] uppercase text-slate-400 font-semibold block">Coverage Limit</span>
          <span className="font-bold text-sky-600 dark:text-sky-400">
            ₹{(policy.coverageLimitInr / 100000).toFixed(1)} Lakhs
          </span>
        </div>
      </div>

      {/* Footer & Action */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span className="text-[11px] text-slate-400 font-mono truncate max-w-[200px]" title={policy.sourceDocument}>
          {policy.sourcePage.slice(0, 32)}...
        </span>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => onViewDetails(policy)}
          icon={<ChevronRight className="w-3.5 h-3.5" />}
        >
          View Coverage
        </Button>
      </div>
    </div>
  );
};
