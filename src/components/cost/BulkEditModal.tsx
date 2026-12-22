import React, { useState } from 'react';
import { 
  X, 
  Layers, 
  Check, 
  Trash2, 
  ArrowRight, 
  AlertCircle, 
  Percent, 
  DollarSign, 
  ShieldCheck 
} from 'lucide-react';
import { Button } from '../common/Button';
import { Input, Select } from '../common/FormFields';
import { CostItem, LabourRateConfig, VerificationStatus } from '../../types/costConfiguration';

export type BulkActionType = 'percentage' | 'fixed_value' | 'status' | 'delete';

interface BulkEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItems: (CostItem | LabourRateConfig)[];
  itemType: 'cost_master' | 'labour';
  onApplyBulk: (action: BulkActionType, params: { percentageChange?: number; fixedValue?: number; status?: VerificationStatus }) => void;
}

export const BulkEditModal: React.FC<BulkEditModalProps> = ({
  isOpen,
  onClose,
  selectedItems,
  itemType,
  onApplyBulk
}) => {
  const [actionType, setActionType] = useState<BulkActionType>('percentage');
  const [percentageChange, setPercentageChange] = useState<number>(5);
  const [fixedValue, setFixedValue] = useState<number>(300);
  const [targetStatus, setTargetStatus] = useState<VerificationStatus>('company_defined');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || selectedItems.length === 0) return null;

  const getItemValue = (item: CostItem | LabourRateConfig): number => {
    return 'value' in item ? item.value : item.hourlyRateInr;
  };

  const getItemName = (item: CostItem | LabourRateConfig): string => {
    return 'name' in item ? item.name : item.roleName;
  };

  const getItemUnit = (item: CostItem | LabourRateConfig): string => {
    return 'unit' in item ? item.unit : '₹/hour';
  };

  const computeNewValue = (current: number): number => {
    if (actionType === 'percentage') {
      return Math.round(current * (1 + percentageChange / 100));
    }
    if (actionType === 'fixed_value') {
      return fixedValue;
    }
    return current;
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (actionType === 'delete') {
      if (!window.confirm(`Are you sure you want to delete ${selectedItems.length} selected financial items? This cannot be undone.`)) {
        return;
      }
    }

    onApplyBulk(actionType, {
      percentageChange: actionType === 'percentage' ? percentageChange : undefined,
      fixedValue: actionType === 'fixed_value' ? fixedValue : undefined,
      status: actionType === 'status' ? targetStatus : undefined
    });
    onClose();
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
              Bulk Parameter Editor
            </span>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 mt-0.5">
              <Layers className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              Edit {selectedItems.length} Selected {itemType === 'labour' ? 'Labour Roles' : 'Financial Items'}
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
        <form onSubmit={handleApply} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: 'percentage', label: 'Percent Adjust', icon: Percent },
              { id: 'fixed_value', label: 'Set Fixed Value', icon: DollarSign },
              { id: 'status', label: 'Update Status', icon: ShieldCheck },
              { id: 'delete', label: 'Bulk Delete', icon: Trash2 }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = actionType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActionType(tab.id as BulkActionType)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? tab.id === 'delete'
                        ? 'border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 ring-2 ring-rose-500/20'
                        : 'border-sky-500 bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 ring-2 ring-sky-500/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Action Parameters */}
          {actionType === 'percentage' && (
            <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
              <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
                Percentage Cost Adjustment (e.g. +5% Inflation, -3% Rebate)
              </span>
              <div className="flex items-center gap-3">
                <Input
                  label="Adjustment Percentage (%)"
                  type="number"
                  step="0.1"
                  value={percentageChange}
                  onChange={e => setPercentageChange(parseFloat(e.target.value) || 0)}
                  placeholder="e.g. 5 for +5%, -3 for -3%"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 italic">
                Will calculate: New Rate = Current Rate × (1 + {percentageChange}%) across all {selectedItems.length} items.
              </p>
            </div>
          )}

          {actionType === 'fixed_value' && (
            <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
              <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
                Set Uniform Value
              </span>
              <Input
                label="New Value (INR ₹)"
                type="number"
                step="any"
                value={fixedValue}
                onChange={e => setFixedValue(parseFloat(e.target.value) || 0)}
                required
              />
            </div>
          )}

          {actionType === 'status' && (
            <div className="p-4 bg-sky-50/40 dark:bg-slate-950 border border-sky-200/80 dark:border-slate-800 rounded-xl space-y-3">
              <span className="text-xs font-mono uppercase text-sky-700 dark:text-sky-400 font-bold block">
                Set Verification Status
              </span>
              <Select
                label="New Verification Status"
                value={targetStatus}
                onChange={e => setTargetStatus(e.target.value as VerificationStatus)}
                options={[
                  { value: 'company_defined', label: 'Company Defined (User Configured)' },
                  { value: 'verified', label: 'Verified by Organization' },
                  { value: 'evidence_supported', label: 'Evidence Supported' },
                  { value: 'user_declared', label: 'User Declared' },
                  { value: 'manual_estimate', label: 'Manual Estimate' }
                ]}
              />
            </div>
          )}

          {actionType === 'delete' && (
            <div className="p-4 bg-rose-50/50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-xl space-y-2 text-xs text-rose-800 dark:text-rose-200">
              <span className="font-bold block uppercase tracking-wider font-mono">
                Permanent Bulk Deletion
              </span>
              <p>
                You are about to delete <strong>{selectedItems.length}</strong> items. These rates will be removed from your active cost configurations.
              </p>
            </div>
          )}

          {/* Change Preview Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
            <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono text-[10px] uppercase font-bold text-slate-400">
              Impact Preview ({selectedItems.length} Items)
            </div>
            <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800">
              {selectedItems.map(item => {
                const currentVal = getItemValue(item);
                const newVal = computeNewValue(currentVal);
                return (
                  <div key={item.id} className="p-2.5 flex items-center justify-between hover:bg-slate-50/50">
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[220px]">
                      {getItemName(item)}
                    </span>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-slate-400 line-through">
                        ₹{currentVal}
                      </span>
                      {actionType !== 'delete' ? (
                        <>
                          <ArrowRight className="w-3 h-3 text-slate-400" />
                          <span className="font-bold text-sky-700 dark:text-sky-400">
                            ₹{newVal} {getItemUnit(item)}
                          </span>
                        </>
                      ) : (
                        <span className="text-rose-600 font-bold">Will Delete</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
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
              variant={actionType === 'delete' ? 'danger' : 'primary'}
              size="sm"
              icon={actionType === 'delete' ? <Trash2 className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            >
              {actionType === 'delete' ? `Delete ${selectedItems.length} Items` : 'Apply Bulk Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
