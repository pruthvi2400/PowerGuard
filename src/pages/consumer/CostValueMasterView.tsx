import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Search, 
  Filter, 
  Plus, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Calendar, 
  Building2, 
  ArrowRight, 
  ExternalLink, 
  Layers, 
  Clock, 
  AlertTriangle, 
  Users, 
  Wrench, 
  Boxes, 
  Zap, 
  FileSpreadsheet, 
  History, 
  Scale, 
  Check, 
  Edit3, 
  Edit,
  Sparkles, 
  Printer,
  Trash2,
  RotateCcw,
  Cpu,
  Calculator,
  CheckSquare,
  Square,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { User } from '../../types';
import { 
  CostItem, 
  CostCategory, 
  VerificationStatus, 
  EvidenceDocument, 
  LabourRateConfig, 
  ToolingAsset, 
  EquipmentAsset,
  MaterialPriceConfig, 
  ProductionRateConfig, 
  ValueHistoryEntry,
  NetEconomicImpactSummary
} from '../../types/costConfiguration';
import { costConfigStorage } from '../../services/costConfigurationStorage';
import { CostStatusBadge } from '../../components/cost/CostStatusBadge';
import { DocumentToValueModal } from '../../components/cost/DocumentToValueModal';
import { AddCustomCostModal } from '../../components/cost/AddCustomCostModal';
import { CalculationTraceModal } from '../../components/cost/CalculationTraceModal';
import { EditCostItemModal } from '../../components/cost/EditCostItemModal';
import { EditLabourModal } from '../../components/cost/EditLabourModal';
import { EditEquipmentModal } from '../../components/cost/EditEquipmentModal';
import { EditMaterialModal } from '../../components/cost/EditMaterialModal';
import { EditToolingModal } from '../../components/cost/EditToolingModal';
import { EditProductionModal } from '../../components/cost/EditProductionModal';
import { BulkEditModal, BulkActionType } from '../../components/cost/BulkEditModal';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { InfoTooltip } from '../../components/common/Tooltip';
import { DocumentLink } from '../../components/common/DocumentLink';
import { DocumentPreviewModal } from '../../components/common/DocumentPreviewModal';
import { downloadDocument } from '../../services/documentRegistry';
import { IndustryContextSelector } from '../../components/common/IndustryContextSelector';
import { ProductionCostCalculatorModal } from '../../components/cost/ProductionCostCalculatorModal';
import { facilityContextService } from '../../services/facilityContextService';

interface CostValueMasterViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
  initialTab?: string;
}

export const CostValueMasterView: React.FC<CostValueMasterViewProps> = ({
  currentUser,
  onNavigate,
  initialTab = 'cost_master'
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');
  
  // Data states
  const [costItems, setCostItems] = useState<CostItem[]>([]);
  const [evidenceDocs, setEvidenceDocs] = useState<EvidenceDocument[]>([]);
  const [labourRates, setLabourRates] = useState<LabourRateConfig[]>([]);
  const [equipmentAssets, setEquipmentAssets] = useState<EquipmentAsset[]>([]);
  const [toolingAssets, setToolingAssets] = useState<ToolingAsset[]>([]);
  const [materialPrices, setMaterialPrices] = useState<MaterialPriceConfig[]>([]);
  const [productionRates, setProductionRates] = useState<ProductionRateConfig[]>([]);
  const [valueHistory, setValueHistory] = useState<ValueHistoryEntry[]>([]);

  // Selection & Bulk Editing
  const [selectedCostIds, setSelectedCostIds] = useState<string[]>([]);
  const [selectedLabourIds, setSelectedLabourIds] = useState<string[]>([]);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState<boolean>(false);
  const [bulkItemType, setBulkItemType] = useState<'cost_master' | 'labour'>('cost_master');

  // Inline Quick-Edit State
  const [isInlineEditMode, setIsInlineEditMode] = useState<boolean>(false);
  const [inlineEditingCostId, setInlineEditingCostId] = useState<string | null>(null);
  const [inlineEditValue, setInlineEditValue] = useState<number>(0);

  // Active Item for Specific Editor Modals
  const [editingCostItem, setEditingCostItem] = useState<CostItem | null>(null);
  const [editingLabourRate, setEditingLabourRate] = useState<LabourRateConfig | null>(null);
  const [editingEquipmentAsset, setEditingEquipmentAsset] = useState<EquipmentAsset | null>(null);
  const [editingMaterialPrice, setEditingMaterialPrice] = useState<MaterialPriceConfig | null>(null);
  const [editingToolingAsset, setEditingToolingAsset] = useState<ToolingAsset | null>(null);
  const [editingProductionRate, setEditingProductionRate] = useState<ProductionRateConfig | null>(null);

  // General Modals
  const [isDocModalOpen, setIsDocModalOpen] = useState<boolean>(false);
  const [isAddCostModalOpen, setIsAddCostModalOpen] = useState<boolean>(false);
  const [isTraceModalOpen, setIsTraceModalOpen] = useState<boolean>(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState<boolean>(false);
  const [traceAuditData, setTraceAuditData] = useState<NetEconomicImpactSummary | null>(null);
  const [previewDocFileName, setPreviewDocFileName] = useState<string | null>(null);
  const [activeFacilityId, setActiveFacilityId] = useState<string>(() => facilityContextService.getContext().facility.id);

  const loadAllData = (facId?: string) => {
    const targetId = facId || activeFacilityId || facilityContextService.getContext().facility.id;
    setCostItems(costConfigStorage.getCostItems(undefined, targetId));
    setEvidenceDocs(costConfigStorage.getEvidenceDocs(targetId));
    setLabourRates(costConfigStorage.getLabourRates(targetId));
    setEquipmentAssets(costConfigStorage.getEquipmentAssets(targetId));
    setToolingAssets(costConfigStorage.getToolingAssets(targetId));
    setMaterialPrices(costConfigStorage.getMaterialPrices(targetId));
    setProductionRates(costConfigStorage.getProductionRates(targetId));
    setValueHistory(costConfigStorage.getValueHistory(undefined, targetId));
  };

  useEffect(() => {
    loadAllData(activeFacilityId);
    const unsubscribe = facilityContextService.subscribe((ctx) => {
      setActiveFacilityId(ctx.facility.id);
      loadAllData(ctx.facility.id);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Handle Verify Action (CFO / Manager confirmation)
  const handleVerifyItem = (itemId: string) => {
    const item = costConfigStorage.getCostItemById(itemId);
    if (!item) return;

    const updated: CostItem = {
      ...item,
      status: 'verified',
      verifiedBy: `${currentUser.name} (${currentUser.role.replace('_', ' ')})`,
      verifiedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    costConfigStorage.saveCostItem(updated);
    loadAllData();
  };

  // Launch live calculation trace audit
  const handleLaunchCalculationAudit = () => {
    const audit = costConfigStorage.calculateTraceableImpact({
      incidentId: `INC-${Date.now().toString(36).toUpperCase()}`,
      facilityId: activeFacilityId || 'fac-nashik-plast',
      durationHours: 3.0,
      workersAffected: 18,
      overtimeHours: 4,
      incrementalScrapKg: 45,
      repairRequired: true,
      cleaningRequired: true
    });
    setTraceAuditData(audit);
    setIsTraceModalOpen(true);
  };

  // Delete Handlers
  const handleDeleteCostItem = (id: string) => {
    costConfigStorage.deleteCostItem(id);
    setSelectedCostIds(prev => prev.filter(i => i !== id));
    loadAllData();
  };

  const handleDeleteLabourRate = (id: string) => {
    costConfigStorage.deleteLabourRate(id);
    setSelectedLabourIds(prev => prev.filter(i => i !== id));
    loadAllData();
  };

  const handleDeleteEquipment = (id: string) => {
    costConfigStorage.deleteEquipmentAsset(id);
    loadAllData();
  };

  const handleDeleteMaterial = (id: string) => {
    costConfigStorage.deleteMaterialPrice(id);
    loadAllData();
  };

  const handleDeleteTooling = (id: string) => {
    costConfigStorage.deleteToolingAsset(id);
    loadAllData();
  };

  const handleDeleteProduction = (id: string) => {
    costConfigStorage.deleteProductionRate(id);
    loadAllData();
  };

  // Reset to Benchmark Handlers
  const handleResetCostItem = (item: CostItem) => {
    if (item.templateSuggestedValue !== undefined) {
      costConfigStorage.updateCostItem(
        item.id,
        {
          value: item.templateSuggestedValue,
          isManualOverride: false
        },
        `Reset to industry benchmark of ₹${item.templateSuggestedValue}`
      );
      loadAllData();
    }
  };

  const handleResetAllToDefaults = () => {
    if (window.confirm('Reset all financial parameters, equipment assets, and labour rates back to default industry templates? Your custom additions will be restored to baseline.')) {
      costConfigStorage.resetAllToDefaults();
      setSelectedCostIds([]);
      setSelectedLabourIds([]);
      loadAllData();
    }
  };

  // Restore Previous Value Handler (Undo)
  const handleRestoreHistoryValue = (vh: ValueHistoryEntry) => {
    if (window.confirm(`Restore previous value of ₹${vh.previousValue} ${vh.unit} for "${vh.costItemName}"? This will revert the rate in the calculation engine.`)) {
      costConfigStorage.restorePreviousValue(vh.id);
      loadAllData();
    }
  };

  // Inline Edit Save
  const handleSaveInlineCost = (item: CostItem) => {
    if (inlineEditValue > 0 && inlineEditValue !== item.value) {
      costConfigStorage.updateCostItem(
        item.id,
        {
          value: inlineEditValue,
          isManualOverride: true
        },
        `Quick inline edit from ₹${item.value} to ₹${inlineEditValue}`
      );
      loadAllData();
    }
    setInlineEditingCostId(null);
  };

  // Bulk Apply Handler
  const handleApplyBulk = (
    action: BulkActionType, 
    params: { percentageChange?: number; fixedValue?: number; status?: VerificationStatus }
  ) => {
    if (bulkItemType === 'cost_master') {
      if (action === 'delete') {
        costConfigStorage.bulkDeleteCostItems(selectedCostIds);
      } else {
        costConfigStorage.bulkUpdateCostItems(selectedCostIds, params);
      }
      setSelectedCostIds([]);
    } else {
      if (action === 'delete') {
        costConfigStorage.bulkDeleteLabourRates(selectedLabourIds);
      } else {
        costConfigStorage.bulkUpdateLabourRates(selectedLabourIds, params);
      }
      setSelectedLabourIds([]);
    }
    loadAllData();
  };

  // Multi-select helpers
  const handleToggleSelectCost = (id: string) => {
    setSelectedCostIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSelectAllCost = (filtered: CostItem[]) => {
    if (selectedCostIds.length === filtered.length) {
      setSelectedCostIds([]);
    } else {
      setSelectedCostIds(filtered.map(i => i.id));
    }
  };

  // Filtering for Cost Master items
  const filteredCostItems = costItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.supplierOrVendor && item.supplierOrVendor.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.sourceDocumentName && item.sourceDocumentName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategoryFilter === 'all' || item.category === selectedCategoryFilter;
    const matchesStatus = selectedStatusFilter === 'all' || item.status === selectedStatusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Calculate metrics
  const verifiedCount = costItems.filter(c => c.status === 'verified').length;
  const evidenceSupportedCount = costItems.filter(c => c.status === 'evidence_supported').length;
  const userDeclaredCount = costItems.filter(c => c.status === 'user_declared' || c.status === 'company_defined').length;
  const totalItems = costItems.length;
  const overallEvidenceCoverage = totalItems > 0 ? Math.round(((verifiedCount + evidenceSupportedCount) / totalItems) * 100) : 0;

  return (
    <div className="space-y-6 pb-16">
      
      {/* Organization, Facility & Industry Context Switcher */}
      <IndustryContextSelector
        onContextChange={(ctx) => {
          setActiveFacilityId(ctx.facility.id);
          loadAllData(ctx.facility.id);
        }}
      />

      {/* Page Header Banner */}
      <div className="p-6 bg-gradient-to-r from-sky-50 via-teal-50/40 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400 shrink-0">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold">
                  Evidence-Based Valuation Architecture
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                  100% Fully Editable
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                Financial Configuration & Cost Master
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsCalculatorOpen(true)}
              icon={<Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
              title="Launch the guided 7-Step Production Cost & Downtime Calculator"
            >
              Cost Calculator
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleResetAllToDefaults}
              icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              title="Reset all organization values back to default industry template benchmarks"
            >
              Reset to Defaults
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLaunchCalculationAudit}
              icon={<Scale className="w-4 h-4 text-sky-600 dark:text-sky-400" />}
            >
              Live Calculation Audit
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsDocModalOpen(true)}
              icon={<UploadCloud className="w-4 h-4" />}
            >
              Upload Document
            </Button>

            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsAddCostModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              + Add Custom Value
            </Button>
          </div>
        </div>

        {/* Industry Template & Dynamic Facility Context Banner */}
        <div className="p-3 bg-white/90 dark:bg-slate-900/90 rounded-xl border border-sky-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <div>
              <span className="font-bold text-slate-900 dark:text-slate-100">Active Sector Baseline: </span>
              <span className="font-semibold text-sky-700 dark:text-sky-300">{facilityContextService.getContext().industry.name} </span>
              <span className="text-slate-500">({facilityContextService.getContext().facility.name} • {facilityContextService.getContext().organization.name}). All wages, tooling assets, and material rates below are fully scoped to this facility.</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setIsInlineEditMode(!isInlineEditMode)}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                isInlineEditMode 
                  ? 'bg-sky-600 text-white shadow-xs' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isInlineEditMode ? 'Exit Quick Edit' : 'Quick Inline Edit'}</span>
            </button>
          </div>
        </div>

        {/* Evidence Strength Meter Strip */}
        <div className="pt-2 border-t border-sky-200/60 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center">
              Evidence Documentation
              <InfoTooltip content="Percentage of active financial cost items linked to an uploaded proof document (e.g. wage register or purchase order)." size="xs" />
            </span>
            <div className="text-base font-bold font-mono text-sky-700 dark:text-sky-400 tabular-nums">
              {overallEvidenceCoverage}% Supported
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center">
              Verified by Organization
              <InfoTooltip content="Rates explicitly audited, signed-off, and confirmed by authorized company officers." size="xs" />
            </span>
            <div className="text-base font-bold font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">
              {verifiedCount} Rates
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center">
              Evidence Supported
              <InfoTooltip content="Items corroborated with uploaded GST invoices, utility bills, or vendor contracts." size="xs" />
            </span>
            <div className="text-base font-bold font-mono text-sky-700 dark:text-sky-400 tabular-nums">
              {evidenceSupportedCount} Invoices / Bills
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase font-bold flex items-center">
              User Configured / Declared
              <InfoTooltip content="Custom figures directly provided by plant management pending external documentary attachment." size="xs" />
            </span>
            <div className="text-base font-bold font-mono text-amber-700 dark:text-amber-400 tabular-nums">
              {userDeclaredCount} Items
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'cost_master', label: 'Cost & Value Master', icon: Layers, count: costItems.length },
          { id: 'labour_rates', label: 'Labour Rates', icon: Users, count: labourRates.length },
          { id: 'equipment_assets', label: 'Equipment Assets', icon: Cpu, count: equipmentAssets.length },
          { id: 'material_prices', label: 'Material Prices', icon: Boxes, count: materialPrices.length },
          { id: 'tooling_assets', label: 'Tooling & Moulds', icon: Wrench, count: toolingAssets.length },
          { id: 'production_rates', label: 'Production Rates', icon: FileSpreadsheet, count: productionRates.length },
          { id: 'evidence_library', label: 'Evidence Library', icon: FileText, count: evidenceDocs.length },
          { id: 'value_history', label: 'Value History', icon: History, count: valueHistory.length },
          { id: 'calculation_audit', label: 'Calculation Audit', icon: Scale }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                onNavigate(tab.id);
              }}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive 
                  ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* FLOATING / STICKY BULK ACTIONS BAR */}
      {selectedCostIds.length > 0 && activeTab === 'cost_master' && (
        <div className="p-3.5 bg-sky-900 text-white rounded-xl shadow-lg flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center font-bold text-white text-[10px]">
              {selectedCostIds.length}
            </span>
            <span className="font-semibold">{selectedCostIds.length} financial items selected</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setBulkItemType('cost_master');
                setIsBulkModalOpen(true);
              }}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20"
              icon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            >
              Bulk Edit Selected
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                costConfigStorage.bulkUpdateCostItems(selectedCostIds, { status: 'verified' });
                setSelectedCostIds([]);
                loadAllData();
              }}
              className="bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border-emerald-400/30"
              icon={<Check className="w-3.5 h-3.5" />}
            >
              Mark Verified
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (window.confirm(`Delete ${selectedCostIds.length} selected financial items?`)) {
                  costConfigStorage.bulkDeleteCostItems(selectedCostIds);
                  setSelectedCostIds([]);
                  loadAllData();
                }
              }}
              className="text-rose-300 hover:text-white hover:bg-rose-600/40"
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete
            </Button>

            <button
              onClick={() => setSelectedCostIds([])}
              className="p-1 rounded text-sky-200 hover:text-white cursor-pointer ml-1"
              title="Clear selection"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 1: COST & VALUE MASTER */}
      {activeTab === 'cost_master' && (
        <div className="space-y-4">
          
          {/* Search, Filter, and Action Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search rate name, supplier, or invoice file..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={selectedCategoryFilter}
                onChange={e => setSelectedCategoryFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Categories</option>
                <option value="labour">Labour</option>
                <option value="materials">Materials</option>
                <option value="equipment">Equipment</option>
                <option value="tooling">Tooling & Moulds</option>
                <option value="utilities">Utilities</option>
                <option value="operations">Operations & Repair</option>
                <option value="custom">Custom</option>
              </select>

              <select
                value={selectedStatusFilter}
                onChange={e => setSelectedStatusFilter(e.target.value)}
                className="text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
              >
                <option value="all">All Verification Statuses</option>
                <option value="company_defined">Company Defined</option>
                <option value="verified">Verified Only</option>
                <option value="evidence_supported">Evidence Supported</option>
                <option value="user_declared">User Declared</option>
                <option value="manual_estimate">Manual Estimate</option>
              </select>

              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddCostModalOpen(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Add Value
              </Button>
            </div>
          </div>

          {/* Master Table with Direct Inline Editing & Clear Action Buttons */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 font-mono text-[10px] uppercase">
                  <tr>
                    <th className="px-3 py-3 w-8 text-center">
                      <input
                        type="checkbox"
                        checked={filteredCostItems.length > 0 && selectedCostIds.length === filteredCostItems.length}
                        onChange={() => handleSelectAllCost(filteredCostItems)}
                        className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                        aria-label="Select all rows"
                      />
                    </th>
                    <th className="px-4 py-3 font-bold">Category & Item</th>
                    <th className="px-4 py-3 font-bold">Configured Value</th>
                    <th className="px-4 py-3 font-bold">Source & Document</th>
                    <th className="px-4 py-3 font-bold">Effective Date</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filteredCostItems.map(item => {
                    const isSelected = selectedCostIds.includes(item.id);
                    const isEditingThis = inlineEditingCostId === item.id;
                    const hasOverride = item.isManualOverride || (item.templateSuggestedValue && item.value !== item.templateSuggestedValue);

                    return (
                      <tr 
                        key={item.id} 
                        className={`transition-colors ${
                          isSelected ? 'bg-sky-50/60 dark:bg-sky-950/40' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        {/* Checkbox */}
                        <td className="px-3 py-3.5 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelectCost(item.id)}
                            className="rounded border-slate-300 text-sky-600 focus:ring-sky-500 cursor-pointer"
                            aria-label={`Select ${item.name}`}
                          />
                        </td>

                        {/* Item Details */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                                {item.category}
                              </span>
                              {hasOverride && (
                                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 font-semibold">
                                  Manual Override
                                </span>
                              )}
                            </div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100 text-xs block">
                              {item.name}
                            </span>
                            {item.description && (
                              <span className="text-[11px] text-slate-500 line-clamp-1">
                                {item.description}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* Configured Value (Supports Quick Inline Edit) */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {isEditingThis ? (
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                autoFocus
                                value={inlineEditValue}
                                onChange={e => setInlineEditValue(parseFloat(e.target.value) || 0)}
                                onKeyDown={e => {
                                  if (e.key === 'Enter') handleSaveInlineCost(item);
                                  if (e.key === 'Escape') setInlineEditingCostId(null);
                                }}
                                className="w-24 text-xs font-mono font-bold px-2 py-1 border border-sky-500 rounded bg-white dark:bg-slate-900"
                              />
                              <button
                                onClick={() => handleSaveInlineCost(item)}
                                className="p-1 rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                                title="Save changes"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setInlineEditingCostId(null)}
                                className="p-1 rounded bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
                                title="Cancel"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div 
                              onClick={() => {
                                if (isInlineEditMode) {
                                  setInlineEditingCostId(item.id);
                                  setInlineEditValue(item.value);
                                }
                              }}
                              className={`group ${isInlineEditMode ? 'cursor-pointer hover:text-sky-600' : ''}`}
                            >
                              <div className="flex items-center gap-1">
                                <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums">
                                  ₹{item.value.toLocaleString('en-IN')}
                                </span>
                                {isInlineEditMode && (
                                  <Edit3 className="w-3 h-3 text-slate-400 group-hover:text-sky-600" />
                                )}
                              </div>
                              <span className="text-[11px] text-slate-500 font-mono block">
                                {item.unit}
                              </span>
                            </div>
                          )}
                        </td>

                        {/* Source Document */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-0.5">
                            <span className="font-medium text-slate-800 dark:text-slate-200 block">
                              {item.supplierOrVendor || 'Company Defined'}
                            </span>
                            {item.sourceDocumentName ? (
                              <DocumentLink fileNameOrId={item.sourceDocumentName} />
                            ) : (
                              <span className="text-[11px] text-slate-400 italic">No document attached</span>
                            )}
                          </div>
                        </td>

                        {/* Effective Date */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-mono text-slate-700 dark:text-slate-300">
                            {item.validFrom}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {item.validUntil ? `Until ${item.validUntil}` : 'Active Rate'}
                          </span>
                        </td>

                        {/* Verification Status */}
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <CostStatusBadge status={item.status} sourceDoc={item.sourceDocumentName} />
                        </td>

                        {/* EXPLICIT, PROMINENT ACTIONS (SECTION 1 & 8) */}
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* ✏ EDIT BUTTON */}
                            <button
                              onClick={() => setEditingCostItem(item)}
                              className="px-2.5 py-1 text-xs font-semibold text-sky-700 hover:text-sky-900 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/60 hover:bg-sky-100 rounded-lg border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer flex items-center gap-1"
                              title="Edit this financial value"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>

                            {/* ↻ RESET BUTTON (if overridden) */}
                            {hasOverride && (
                              <button
                                onClick={() => handleResetCostItem(item)}
                                className="px-2 py-1 text-xs font-semibold text-amber-700 hover:text-amber-900 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 rounded-lg border border-amber-200 dark:border-amber-800 transition-colors cursor-pointer"
                                title="Reset to industry benchmark suggestion"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </button>
                            )}

                            {/* 🗑 DELETE BUTTON */}
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete "${item.name}" from your active cost master?`)) {
                                  handleDeleteCostItem(item.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                              title="Delete item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredCostItems.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-12 text-center text-slate-400 text-xs">
                        No financial items matching your search criteria. Click "+ Add Custom Value" to configure a new metric.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LABOUR RATES (SECTION 5 & 6) */}
      {activeTab === 'labour_rates' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Organization Labour Wage Matrix
              </h2>
              <p className="text-xs text-slate-500">
                Configure unlimited role-specific wage rates. Every wage is 100% manually editable. Evidence is optional.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  costConfigStorage.resetLabourRatesToDefaults();
                  loadAllData();
                }}
                icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              >
                Reset Labour Rates
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const newRole: LabourRateConfig = {
                    id: `lr-${Date.now().toString(36)}`,
                    roleName: 'New Labour Designation',
                    employmentType: 'permanent',
                    hourlyRateInr: 300,
                    overtimeMultiplier: 1.5,
                    overtimeHourlyRateInr: 450,
                    shiftHours: 8,
                    status: 'company_defined',
                    evidenceDocumentIds: [],
                    validFrom: new Date().toISOString().slice(0, 10),
                    notes: 'Company defined wage rate'
                  };
                  costConfigStorage.saveLabourRate(newRole);
                  loadAllData();
                  setEditingLabourRate(newRole);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                + Add Labour Role
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {labourRates.map(lr => (
              <div 
                key={lr.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-slate-400 font-bold block">
                      {lr.employmentType} Role
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {lr.roleName}
                    </h3>
                  </div>
                  <CostStatusBadge status={lr.status} sourceDoc={lr.sourceDocument} />
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg font-mono text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Standard Rate</span>
                    <span className="text-base font-bold text-slate-900 dark:text-slate-100">
                      ₹{lr.hourlyRateInr}/hr
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Overtime ({lr.overtimeMultiplier}x)</span>
                    <span className="text-base font-bold text-sky-700 dark:text-sky-400">
                      ₹{lr.overtimeHourlyRateInr}/hr
                    </span>
                  </div>
                </div>

                {lr.sourceDocument ? (
                  <div className="text-[11px] text-slate-500">
                    <DocumentLink fileNameOrId={lr.sourceDocument} />
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 italic">
                    Evidence: Company Defined (Not Required)
                  </div>
                )}

                {/* Explicit Action Buttons for Labour Cards */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400">
                    Shift: {lr.shiftHours} hrs
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingLabourRate(lr)}
                      icon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${lr.roleName}"?`)) {
                          handleDeleteLabourRate(lr.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Delete role"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EQUIPMENT ASSETS (FIRST CLASS) */}
      {activeTab === 'equipment_assets' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Equipment Assets & Capital Valuations
              </h2>
              <p className="text-xs text-slate-500">
                Purchase costs, replacement valuations, repair costs, and machine downtime hourly loss rates. 100% editable.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  costConfigStorage.resetEquipmentAssetsToDefaults();
                  loadAllData();
                }}
                icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              >
                Reset Equipment
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const newEq: EquipmentAsset = {
                    id: `eq-${Date.now().toString(36)}`,
                    assetTag: `EQ-${equipmentAssets.length + 1}`,
                    name: 'New Equipment Asset',
                    equipmentType: 'Production Machine',
                    manufacturer: 'OEM Manufacturer',
                    purchaseCostInr: 2000000,
                    currentReplacementCostInr: 2400000,
                    bookValueInr: 1500000,
                    insuredValueInr: 2200000,
                    typicalRepairCostInr: 150000,
                    maintenanceCostInr: 50000,
                    downtimeCostPerHourInr: 2500,
                    status: 'company_defined',
                    evidenceDocumentIds: [],
                    notes: 'Company defined equipment asset'
                  };
                  costConfigStorage.saveEquipmentAsset(newEq);
                  loadAllData();
                  setEditingEquipmentAsset(newEq);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                + Register Equipment Asset
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipmentAssets.map(eq => (
              <div 
                key={eq.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-sky-700 dark:text-sky-400 block">
                      {eq.assetTag} · {eq.equipmentType}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {eq.name}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      {eq.manufacturer} {eq.model ? `· ${eq.model}` : ''}
                    </span>
                  </div>
                  <CostStatusBadge status={eq.status} />
                </div>

                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Purchase Cost</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      ₹{eq.purchaseCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Replacement Cost</span>
                    <span className="font-bold text-sky-700 dark:text-sky-400">
                      ₹{eq.currentReplacementCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Typical Repair Cost</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">
                      ₹{eq.typicalRepairCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Downtime Loss / Hr</span>
                    <span className="font-bold text-rose-700 dark:text-rose-400">
                      ₹{eq.downtimeCostPerHourInr.toLocaleString('en-IN')}/hr
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    Book Value: ₹{eq.bookValueInr.toLocaleString('en-IN')}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingEquipmentAsset(eq)}
                      icon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${eq.name}"?`)) {
                          handleDeleteEquipment(eq.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Delete equipment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MATERIAL PRICES & SUPPLIERS (SECTION 12 & 23) */}
      {activeTab === 'material_prices' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Raw Materials & Multi-Supplier Pricing
              </h2>
              <p className="text-xs text-slate-500">
                Track active procurement invoices across multiple suppliers. Choose preferred vendors and edit landed rates anytime.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  costConfigStorage.resetMaterialPricesToDefaults();
                  loadAllData();
                }}
                icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              >
                Reset Materials
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const newMat: MaterialPriceConfig = {
                    id: `mat-${Date.now().toString(36)}`,
                    materialName: 'New Raw Material Grade',
                    category: 'raw_resin',
                    currentPricePerUnitInr: 120,
                    unit: 'kg',
                    suppliers: [
                      {
                        id: `sq-init-${Date.now()}`,
                        supplierName: 'Primary Vendor',
                        price: 120,
                        unit: '₹/kg',
                        quoteDate: new Date().toISOString().slice(0, 10),
                        isDefault: true
                      }
                    ],
                    status: 'company_defined',
                    evidenceDocumentIds: [],
                    validFrom: new Date().toISOString().slice(0, 10),
                    notes: 'Company defined material price'
                  };
                  costConfigStorage.saveMaterialPrice(newMat);
                  loadAllData();
                  setEditingMaterialPrice(newMat);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                + Add Material Price
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {materialPrices.map(mat => (
              <div 
                key={mat.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {mat.materialName}
                      </h3>
                      <CostStatusBadge status={mat.status} />
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      Category: {mat.category} · Valid from: {mat.validFrom}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                        Active Landed Cost
                      </span>
                      <span className="text-xl font-bold font-mono text-slate-900 dark:text-slate-100">
                        ₹{mat.currentPricePerUnitInr} / {mat.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingMaterialPrice(mat)}
                        icon={<Edit3 className="w-3.5 h-3.5" />}
                      >
                        Edit
                      </Button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${mat.materialName}"?`)) {
                            handleDeleteMaterial(mat.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Delete material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Multi-Supplier Quotes Table */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden text-xs">
                  <div className="px-3 py-2 bg-slate-50 dark:bg-slate-950 font-mono font-bold text-[10px] text-slate-400 uppercase flex items-center justify-between">
                    <span>Documented Supplier Quotations & Invoices</span>
                    <span>Click Edit to add vendors or change default</span>
                  </div>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800">
                    {mat.suppliers.map(sq => (
                      <div key={sq.id} className="p-3 flex items-center justify-between hover:bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-4 h-4 text-slate-400" />
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {sq.supplierName}
                          </span>
                          {sq.isDefault && (
                            <span className="text-[10px] font-mono font-bold text-sky-700 bg-sky-50 dark:bg-sky-950 px-2 py-0.5 rounded">
                              ACTIVE DEFAULT
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-4 font-mono">
                          <span className="text-slate-400 text-[11px]">{sq.quoteDate}</span>
                          <span className="font-bold text-slate-900 dark:text-slate-100">
                            ₹{sq.price} {sq.unit}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: TOOLING & MOULDS (SECTION 10 & 11) */}
      {activeTab === 'tooling_assets' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Tooling Master & Mould Damage/Cleaning Registers
              </h2>
              <p className="text-xs text-slate-500">
                Cavity counts, replacement valuations, repair costs, and ultrasonic decontamination rate cards.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  costConfigStorage.resetToolingAssetsToDefaults();
                  loadAllData();
                }}
                icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              >
                Reset Tooling
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const newTool: ToolingAsset = {
                    id: `tool-${Date.now().toString(36)}`,
                    toolId: `MLD-${toolingAssets.length + 1}`,
                    name: 'New Custom Mould / Tool',
                    toolType: 'injection_mould',
                    manufacturer: 'Toolmaker Pvt Ltd',
                    material: 'H13 Tool Steel',
                    cavityCount: 2,
                    purchaseCostInr: 450000,
                    currentReplacementCostInr: 520000,
                    repairCostEstimateInr: 60000,
                    maintenanceCostInr: 12000,
                    cleaningCostInr: 15000,
                    cleaningLabourHours: 5.0,
                    restartPurgeCostInr: 10000,
                    supplier: 'XYZ Tooling',
                    purchaseDate: new Date().toISOString().slice(0, 10),
                    status: 'company_defined',
                    evidenceDocumentIds: [],
                    notes: 'Company defined mould asset'
                  };
                  costConfigStorage.saveToolingAsset(newTool);
                  loadAllData();
                  setEditingToolingAsset(newTool);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                + Register Tool / Mould
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {toolingAssets.map(t => (
              <div 
                key={t.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase font-bold text-sky-700 dark:text-sky-400 block">
                      {t.toolId} · {t.cavityCount} Cavities
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {t.name}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">
                      Material: {t.material}
                    </span>
                  </div>
                  <CostStatusBadge status={t.status} />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Purchase Cost</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      ₹{t.purchaseCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Replacement Cost</span>
                    <span className="font-bold text-sky-700 dark:text-sky-400">
                      ₹{t.currentReplacementCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Est. Repair Cost</span>
                    <span className="font-bold text-amber-700 dark:text-amber-400">
                      ₹{t.repairCostEstimateInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Cleaning Cost</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      ₹{t.cleaningCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Cleaning Hours</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {t.cleaningLabourHours} hrs
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Purge Scrap Cost</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      ₹{t.restartPurgeCostInr.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                  <span>Supplier: {t.supplier}</span>
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingToolingAsset(t)}
                      icon={<Edit3 className="w-3.5 h-3.5" />}
                    >
                      Edit
                    </Button>
                    <button
                      onClick={() => {
                        if (window.confirm(`Delete "${t.name}"?`)) {
                          handleDeleteTooling(t.id);
                        }
                      }}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                      title="Delete mould"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: PRODUCTION RATES & ECONOMICS (SECTION 13, 14, 15) */}
      {activeTab === 'production_rates' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Production Rates & Contribution Margins
              </h2>
              <p className="text-xs text-slate-500">
                Economic loss calculations utilize verified contribution margin (Selling Price - Variable Cost), avoiding inflated revenue claims.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  costConfigStorage.resetProductionRatesToDefaults();
                  loadAllData();
                }}
                icon={<RotateCcw className="w-4 h-4 text-slate-500" />}
              >
                Reset Rates
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const newProd: ProductionRateConfig = {
                    id: `prod-${Date.now().toString(36)}`,
                    productName: 'New Component Line',
                    productionLineId: `LINE-${productionRates.length + 1}`,
                    facilityId: 'fac-nashik-plast',
                    unitsPerHour: 1000,
                    unitsPerShift: 8000,
                    workingDaysPerMonth: 26,
                    sellingPricePerUnitInr: 10.0,
                    variableProductionCostPerUnitInr: 6.5,
                    contributionMarginPerUnitInr: 3.5,
                    contributionMarginPercent: 35.0,
                    normalScrapRatePercent: 2.0,
                    status: 'company_defined',
                    evidenceDocumentIds: [],
                    validFrom: new Date().toISOString().slice(0, 10),
                    notes: 'Company defined production economics'
                  };
                  costConfigStorage.saveProductionRate(newProd);
                  loadAllData();
                  setEditingProductionRate(newProd);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                + Add Product Line
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {productionRates.map(pr => (
              <div 
                key={pr.id}
                className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {pr.productName}
                      </h3>
                      <CostStatusBadge status={pr.status} />
                    </div>
                    <span className="text-xs text-slate-500 font-mono">
                      Line: {pr.productionLineId} · Output: {pr.unitsPerHour} units/hr ({pr.unitsPerShift} units/shift)
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block">
                        Contribution Margin
                      </span>
                      <span className="text-xl font-bold font-mono text-emerald-700 dark:text-emerald-400">
                        ₹{pr.contributionMarginPerUnitInr} / unit ({pr.contributionMarginPercent}%)
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingProductionRate(pr)}
                        icon={<Edit3 className="w-3.5 h-3.5" />}
                      >
                        Edit
                      </Button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${pr.productName}"?`)) {
                            handleDeleteProduction(pr.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                        title="Delete line"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Product Selling Price</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      ₹{pr.sellingPricePerUnitInr.toFixed(2)} / unit
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Variable Production Cost</span>
                    <span className="font-bold text-slate-900 dark:text-slate-100">
                      ₹{pr.variableProductionCostPerUnitInr.toFixed(2)} / unit
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Normal Expected Scrap</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {pr.normalScrapRatePercent}% (Baseline)
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block uppercase">Outage Scrap Valuation</span>
                    <span className="font-bold text-sky-700 dark:text-sky-400">
                      Incremental Only
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: EVIDENCE LIBRARY (SECTION 17) */}
      {activeTab === 'evidence_library' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Documentary Evidence Vault
              </h2>
              <p className="text-xs text-slate-500">
                Uploaded PDFs, scanned invoices, vendor quotes, and auditor payroll registers supporting configured costs.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsDocModalOpen(true)}
              icon={<UploadCloud className="w-4 h-4" />}
            >
              Upload New Document
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evidenceDocs.map(doc => (
              <div 
                key={doc.id}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs space-y-3 hover:border-sky-300 dark:hover:border-sky-800 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setPreviewDocFileName(doc.fileName)}
                        className="text-xs font-bold text-slate-900 dark:text-slate-100 hover:text-sky-600 dark:hover:text-sky-400 hover:underline line-clamp-1 text-left cursor-pointer"
                        title="Click to preview document"
                      >
                        {doc.fileName}
                      </button>
                      <span className="text-[11px] text-slate-500 font-mono block truncate">
                        {doc.vendorOrIssuer}
                      </span>
                    </div>
                  </div>
                  <CostStatusBadge status={doc.verificationStatus} />
                </div>

                <div className="p-2.5 bg-slate-50 dark:bg-slate-950 rounded-lg text-xs space-y-1 font-mono">
                  <div className="flex justify-between text-slate-500">
                    <span>Document Date:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{doc.documentDate}</span>
                  </div>
                  {doc.documentNumber && (
                    <div className="flex justify-between text-slate-500">
                      <span>Doc / Invoice #:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{doc.documentNumber}</span>
                    </div>
                  )}
                  {doc.ocrExtractedData && (
                    <div className="flex justify-between text-sky-700 dark:text-sky-400 pt-0.5 border-t border-slate-200/50">
                      <span>Extracted Rate:</span>
                      <span className="font-bold">₹{doc.ocrExtractedData.amountDetected} {doc.ocrExtractedData.unitDetected}</span>
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-slate-400 italic line-clamp-2">
                  "{doc.notes}"
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                  <span>Uploaded by: {doc.uploadedBy}</span>
                  <span>{doc.fileSizeKb} KB</span>
                </div>

                {/* Explicit Action Buttons */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => setPreviewDocFileName(doc.fileName)}
                    icon={<FileText className="w-3.5 h-3.5" />}
                    className="text-xs"
                  >
                    Inspect Document
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadDocument(doc.fileName)}
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                    className="text-xs"
                  >
                    Download
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 8: VALUE HISTORY (SECTION 21 & 22) */}
      {activeTab === 'value_history' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Historical Value Audit Trail & Effective Dates
            </h2>
            <p className="text-xs text-slate-500">
              Every manual change and restore action is permanently recorded with timestamps, user provenance, and reasons.
            </p>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900">
            <table className="w-full text-left text-xs divide-y divide-slate-200 dark:divide-slate-800">
              <thead className="bg-slate-50 dark:bg-slate-950 text-slate-400 font-mono text-[10px] uppercase">
                <tr>
                  <th className="px-4 py-3">Cost Item</th>
                  <th className="px-4 py-3">Previous Value</th>
                  <th className="px-4 py-3">Revised Value</th>
                  <th className="px-4 py-3">Effective Window</th>
                  <th className="px-4 py-3">Reason & Document</th>
                  <th className="px-4 py-3">Changed By</th>
                  <th className="px-4 py-3 text-right">Undo / Revert</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 font-mono">
                {valueHistory.map(vh => (
                  <tr key={vh.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-sans font-semibold text-slate-900 dark:text-slate-100">
                      {vh.costItemName}
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      ₹{vh.previousValue} {vh.unit}
                    </td>
                    <td className="px-4 py-3 text-sky-700 dark:text-sky-400 font-bold">
                      ₹{vh.newValue} {vh.unit}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-[11px]">
                      {vh.validFrom} → {vh.validUntil}
                    </td>
                    <td className="px-4 py-3 font-sans text-slate-600 dark:text-slate-300">
                      <div>{vh.changeReason}</div>
                      {vh.sourceDocument && (
                        <div className="mt-1">
                          <DocumentLink fileNameOrId={vh.sourceDocument} />
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-[11px]">
                      {vh.changedBy}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleRestoreHistoryValue(vh)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:hover:bg-sky-900 dark:text-sky-300 border border-sky-200 dark:border-sky-800 transition-colors cursor-pointer"
                        title={`Revert current rate back to ₹${vh.previousValue}`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Restore ₹{vh.previousValue}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 9: CALCULATION AUDIT (SECTION 29 & 30) */}
      {activeTab === 'calculation_audit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Transparent Mathematical Impact Audit
              </h2>
              <p className="text-xs text-slate-500">
                Test and inspect how the system aggregates actual production, labour, scrap, and repair proof into an audit-ready loss statement.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={handleLaunchCalculationAudit}
              icon={<Scale className="w-4 h-4" />}
            >
              Open Full Audit Modal
            </Button>
          </div>

          <div className="p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Standard Economic Loss Quantification Protocol
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-mono">
              Net Economic Impact = (Affected Output × Verified Contribution Margin) + (Workers × Documented Hourly Wage × Hours) + (Incremental Scrap kg × Documented Raw Material Cost/kg) + Documented Repair Invoices + Documented Mould Decontamination - Avoided Utility Electricity Bill.
            </p>
            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLaunchCalculationAudit}
              >
                Inspect Sample 3-Hour Outage Dossier
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ALL MODAL EDITORS (SECTION 1, 2, 8, 10, 11) */}

      {/* Edit Cost Item Modal */}
      {editingCostItem && (
        <EditCostItemModal
          isOpen={Boolean(editingCostItem)}
          onClose={() => setEditingCostItem(null)}
          costItem={editingCostItem}
          onSaveSuccess={() => {
            loadAllData();
            setEditingCostItem(null);
          }}
          onDelete={id => handleDeleteCostItem(id)}
        />
      )}

      {/* Edit Labour Modal */}
      {editingLabourRate && (
        <EditLabourModal
          isOpen={Boolean(editingLabourRate)}
          onClose={() => setEditingLabourRate(null)}
          labourRate={editingLabourRate}
          onSaveSuccess={() => {
            loadAllData();
            setEditingLabourRate(null);
          }}
          onDelete={id => handleDeleteLabourRate(id)}
        />
      )}

      {/* Edit Equipment Modal */}
      {editingEquipmentAsset && (
        <EditEquipmentModal
          isOpen={Boolean(editingEquipmentAsset)}
          onClose={() => setEditingEquipmentAsset(null)}
          equipmentAsset={editingEquipmentAsset}
          onSaveSuccess={() => {
            loadAllData();
            setEditingEquipmentAsset(null);
          }}
          onDelete={id => handleDeleteEquipment(id)}
        />
      )}

      {/* Edit Material Modal */}
      {editingMaterialPrice && (
        <EditMaterialModal
          isOpen={Boolean(editingMaterialPrice)}
          onClose={() => setEditingMaterialPrice(null)}
          materialPrice={editingMaterialPrice}
          onSaveSuccess={() => {
            loadAllData();
            setEditingMaterialPrice(null);
          }}
          onDelete={id => handleDeleteMaterial(id)}
        />
      )}

      {/* Edit Tooling Modal */}
      {editingToolingAsset && (
        <EditToolingModal
          isOpen={Boolean(editingToolingAsset)}
          onClose={() => setEditingToolingAsset(null)}
          toolingAsset={editingToolingAsset}
          onSaveSuccess={() => {
            loadAllData();
            setEditingToolingAsset(null);
          }}
          onDelete={id => handleDeleteTooling(id)}
        />
      )}

      {/* Edit Production Rate Modal */}
      {editingProductionRate && (
        <EditProductionModal
          isOpen={Boolean(editingProductionRate)}
          onClose={() => setEditingProductionRate(null)}
          productionRate={editingProductionRate}
          onSaveSuccess={() => {
            loadAllData();
            setEditingProductionRate(null);
          }}
          onDelete={id => handleDeleteProduction(id)}
        />
      )}

      {/* Bulk Edit Modal */}
      {isBulkModalOpen && (
        <BulkEditModal
          isOpen={isBulkModalOpen}
          onClose={() => setIsBulkModalOpen(false)}
          selectedItems={
            bulkItemType === 'cost_master'
              ? costItems.filter(i => selectedCostIds.includes(i.id))
              : labourRates.filter(r => selectedLabourIds.includes(r.id))
          }
          itemType={bulkItemType}
          onApplyBulk={handleApplyBulk}
        />
      )}

      {/* Add Custom Cost Modal */}
      <AddCustomCostModal
        isOpen={isAddCostModalOpen}
        onClose={() => setIsAddCostModalOpen(false)}
        onCostAdded={() => {
          loadAllData();
        }}
      />

      {/* Document to Value Upload Modal */}
      <DocumentToValueModal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        onExtractionConfirmed={() => {
          loadAllData();
        }}
      />

      {/* Calculation Trace Audit Modal */}
      {traceAuditData && (
        <CalculationTraceModal
          isOpen={isTraceModalOpen}
          onClose={() => setIsTraceModalOpen(false)}
          title="Outage Net Economic Loss Calculation Audit"
          subtitle="Strictly backed by organization payroll registers, tooling invoices, and raw material contracts"
          items={traceAuditData.traceItems}
          totalAmountInr={traceAuditData.grossEconomicImpactInr - traceAuditData.avoidedVariableCostsInr}
          outageDurationHours={traceAuditData.outageDurationHours}
        />
      )}

      {/* Document Preview & Inspection Modal */}
      {previewDocFileName && (
        <DocumentPreviewModal
          isOpen={!!previewDocFileName}
          onClose={() => setPreviewDocFileName(null)}
          fileNameOrId={previewDocFileName}
        />
      )}

      {/* 7-Step Production Cost & Downtime Calculator Modal */}
      <ProductionCostCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        initialFacilityId={activeFacilityId}
        onApplyCalculation={() => loadAllData(activeFacilityId)}
      />

    </div>
  );
};
