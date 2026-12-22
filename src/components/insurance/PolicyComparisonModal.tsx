import React from 'react';
import { Check, X, Scale, AlertTriangle, ShieldCheck, ChevronRight } from 'lucide-react';
import { InsurancePolicy } from '../../types';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface PolicyComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  policies: InsurancePolicy[];
  onSelectPolicy?: (policy: InsurancePolicy) => void;
}

export const PolicyComparisonModal: React.FC<PolicyComparisonModalProps> = ({
  isOpen,
  onClose,
  policies,
  onSelectPolicy
}) => {
  if (policies.length === 0) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Multi-Policy Comparative Analysis"
      subtitle="Analytical matrix comparing commercial power interruption, waiting periods, and deductibles"
      maxWidth="2xl"
    >
      <div className="space-y-6">
        
        {/* Notice on Objective Comparison */}
        <div className="p-3.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/50 text-xs text-sky-800 dark:text-sky-300">
          <strong>Analytical Comparison Note:</strong> Different policies serve different risk objectives (e.g. general business interruption vs. specific machinery breakdown vs. prolonged utility service loss). No single policy is universally superior.
        </div>

        {/* Comparison Table */}
        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-2xs">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 font-mono text-[11px] uppercase">
              <tr>
                <th className="p-4 text-slate-500 w-1/4">Policy Parameter</th>
                {policies.map(p => (
                  <th key={p.id} className="p-4 font-bold text-slate-900 dark:text-slate-100">
                    <div className="text-sky-600 dark:text-sky-400 font-mono text-[10px]">{p.insurer}</div>
                    <div className="font-sans text-xs mt-0.5">{p.policyName}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
              
              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Country / Jurisdiction</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 font-mono text-slate-600 dark:text-slate-400">
                    {p.country}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Electric Supply Interruption</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4">
                    {p.electricSupplyInterruptionCovered ? (
                      <span className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400">
                        <Check className="w-4 h-4" /> Covered
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <X className="w-4 h-4" /> Conditional / Fire Only
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Physical Damage Required</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4">
                    {p.physicalDamageRequired ? (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="w-4 h-4" /> Strict Damage Required
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-600 dark:text-teal-400">
                        <Check className="w-4 h-4" /> Service Interruption Time Element
                      </span>
                    )}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Waiting Period Threshold</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                    {p.waitingPeriodHours > 0 ? `${p.waitingPeriodHours} Hours` : 'None (0h)'}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Policy Deductible</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 font-mono font-bold text-slate-900 dark:text-slate-100">
                    ₹{p.deductibleInr.toLocaleString('en-IN')}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Coverage Limit</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 font-mono font-bold text-sky-600 dark:text-sky-400">
                    ₹{(p.coverageLimitInr / 100000).toFixed(1)} Lakhs
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Indemnity Period</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 font-mono text-slate-600 dark:text-slate-400">
                    {p.indemnityPeriodDays} Days
                  </td>
                ))}
              </tr>

              <tr>
                <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Primary Evidentiary Proof</td>
                {policies.map(p => (
                  <td key={p.id} className="p-4 text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                    {p.evidenceRequirements[0]}
                  </td>
                ))}
              </tr>

              {onSelectPolicy && (
                <tr>
                  <td className="p-4 font-semibold text-slate-700 dark:text-slate-300">Select For Claim</td>
                  {policies.map(p => (
                    <td key={p.id} className="p-4">
                      <Button size="sm" onClick={() => onSelectPolicy(p)}>
                        Select Policy
                      </Button>
                    </td>
                  ))}
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose}>
            Close Comparison
          </Button>
        </div>

      </div>
    </Modal>
  );
};
