import React, { useState } from 'react';
import { 
  Building2, 
  Factory, 
  Zap, 
  DollarSign, 
  Users, 
  Wrench, 
  ShieldCheck, 
  CheckCircle2, 
  Plus, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  X,
  Info,
  Scale
} from 'lucide-react';
import { OrganizationBusinessProfile, IndustryProfile } from '../../types/industry';
import { INDUSTRY_PROFILES, getIndustryProfileById } from '../../data/industryProfiles';
import { storage } from '../../services/storage';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface BusinessProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export const BusinessProfileModal: React.FC<BusinessProfileModalProps> = ({
  isOpen,
  onClose,
  onSaved
}) => {
  const [profile, setProfile] = useState<OrganizationBusinessProfile>(() => storage.getBusinessProfile());
  const [activeStep, setActiveStep] = useState<number>(1);
  const [isAdvancedMode, setIsAdvancedMode] = useState<boolean>(false);
  const [showCustomIndustryDialog, setShowCustomIndustryDialog] = useState<boolean>(false);
  const [customIndustryName, setCustomIndustryName] = useState<string>('');

  const currentIndustry = getIndustryProfileById(profile.sectionA.industry);

  const handleSelectIndustry = (indId: string) => {
    const selected = getIndustryProfileById(indId);
    setProfile(prev => ({
      ...prev,
      sectionA: {
        ...prev.sectionA,
        industry: indId,
        subIndustry: selected.name
      },
      sectionF: {
        ...prev.sectionF,
        averageRestartHours: selected.defaultRestartHours,
        scrapPercentage: selected.defaultScrapRatePercent
      }
    }));
  };

  const handleSave = () => {
    storage.saveBusinessProfile({
      ...profile,
      updatedAt: new Date().toISOString()
    });
    // Add audit log
    storage.addAuditLog({
      userId: profile.userId,
      action: 'ORGANIZATION_PROFILE_UPDATED',
      entityType: 'user',
      entityId: profile.id,
      metadata: { industry: profile.sectionA.industry, organization: profile.sectionA.organizationName }
    });
    onSaved();
    onClose();
  };

  const handleAddCustomIndustry = () => {
    if (!customIndustryName.trim()) return;
    const customId = `custom_${customIndustryName.toLowerCase().replace(/\s+/g, '_')}`;
    const newInd: IndustryProfile = {
      id: customId,
      name: customIndustryName,
      code: 'IND-CUST',
      category: 'heavy_manufacturing',
      description: 'Custom user-defined industrial manufacturing facility',
      iconName: 'Factory',
      processes: ['Custom Process Step 1', 'Assembly', 'Quality Inspection'],
      criticalEquipment: ['Primary Industrial Machine', 'Compressor'],
      equipmentSpecs: [],
      dependencies: {
        electricity: 'critical',
        cooling: 'moderate',
        heating: 'moderate',
        water: 'moderate',
        compressedAir: 'moderate',
        hvac: 'moderate',
        refrigeration: 'none',
        environmentalControl: 'none'
      },
      riskFactors: [
        { id: `rf-${customId}-1`, name: 'Line Stoppage & Scrap', category: 'operational', severity: 'high', description: 'Production interruption resulting in unrecoverable work-in-progress.' }
      ],
      restartRequirements: 'Standard machine purging and alignment calibration.',
      cleaningRequirements: 'Routine mechanical wash.',
      scrapRisk: 'medium',
      spoilageRisk: 'none',
      equipmentDamageRisk: 'medium',
      slaExposure: true,
      typicalInsuranceExposures: ['Machinery Breakdown', 'Business Interruption'],
      recommendedEvidence: ['Shift Stoppage Sheet', 'DISCOM Fault Docket'],
      defaultDowntimeCostPerHour: 55000,
      defaultRestartHours: 2.0,
      defaultScrapRatePercent: 5.0,
      isCustom: true
    };
    storage.addCustomIndustry(newInd);
    handleSelectIndustry(customId);
    setShowCustomIndustryDialog(false);
    setCustomIndustryName('');
  };

  const customIndustries = storage.getCustomIndustries();
  const allAvailableIndustries = [...INDUSTRY_PROFILES, ...customIndustries];

  const steps = [
    { number: 1, title: 'Business Info', desc: 'Identity & Scale' },
    { number: 2, title: 'Industry Model', desc: 'Select from 20 Industries' },
    { number: 3, title: 'Electricity', desc: 'Tariffs & Backup Gens' },
    { number: 4, title: 'Production', desc: 'Output & Margins' },
    { number: 5, title: 'Labour', desc: 'Wages & Idle Rates' },
    { number: 6, title: 'Equipment', desc: 'Critical Machines' },
    { number: 7, title: 'Operational', desc: 'Restart & Scrap %' },
    { number: 8, title: 'Fixed Costs', desc: 'Monthly Overheads' },
    { number: 9, title: 'Review', desc: 'Industry Profile Card' }
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configure Multi-Industry Business Profile"
      subtitle="40+ Operational & Financial parameters driving dynamic outage calculations and insurance assessments"
      maxWidth="2xl"
    >
      <div className="space-y-6">
        
        {/* Top Controls: Quick vs Advanced mode toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 dark:text-slate-200">Configuration Depth:</span>
            <button
              onClick={() => setIsAdvancedMode(false)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                !isAdvancedMode 
                  ? 'bg-sky-600 text-white font-bold shadow-2xs' 
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Quick Setup (Essential)
            </button>
            <button
              onClick={() => setIsAdvancedMode(true)}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                isAdvancedMode 
                  ? 'bg-sky-600 text-white font-bold shadow-2xs' 
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'
              }`}
            >
              Advanced (All 40+ Factors)
            </button>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">
            Active: <strong className="text-sky-700 dark:text-sky-400">{currentIndustry.name}</strong>
          </span>
        </div>

        {/* Stepper Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-800">
          {steps.map(s => (
            <button
              key={s.number}
              onClick={() => setActiveStep(s.number)}
              className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors flex items-center gap-2 ${
                activeStep === s.number
                  ? 'bg-sky-50 dark:bg-sky-950/70 text-sky-700 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                activeStep === s.number ? 'bg-sky-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}>
                {s.number}
              </span>
              <span>{s.title}</span>
            </button>
          ))}
        </div>

        {/* STEP 1: BUSINESS INFO (SECTION A) */}
        {activeStep === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  1. Organization Legal Name
                </label>
                <input
                  type="text"
                  value={profile.sectionA.organizationName}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, organizationName: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  2. Sub-Industry / Process Division
                </label>
                <input
                  type="text"
                  value={profile.sectionA.subIndustry}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, subIndustry: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  3. Total Registered Facilities
                </label>
                <input
                  type="number"
                  value={profile.sectionA.facilityCount}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, facilityCount: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  4. Total Workforce (Employees + Contract)
                </label>
                <input
                  type="number"
                  value={profile.sectionA.employeeCount}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, employeeCount: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  5. Daily Operating Shifts
                </label>
                <select
                  value={profile.sectionA.shiftCount}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, shiftCount: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  <option value={1}>1 Shift (8 Hours)</option>
                  <option value={2}>2 Shifts (16 Hours)</option>
                  <option value={3}>3 Continuous Shifts (24 Hours 24/7)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  6. Monthly Operating Days
                </label>
                <input
                  type="number"
                  value={profile.sectionA.workingDaysPerMonth}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionA: { ...profile.sectionA, workingDaysPerMonth: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SELECT FROM 20 INDUSTRIES */}
        {activeStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase font-mono">
                Select from 20 Pre-Configured Industry Profiles or Add Custom
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowCustomIndustryDialog(true)}
                icon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Custom Industry
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {allAvailableIndustries.map((ind) => {
                const isSelected = profile.sectionA.industry === ind.id;

                return (
                  <div
                    key={ind.id}
                    onClick={() => handleSelectIndustry(ind.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1.5 ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/40 ring-2 ring-sky-500/20'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold uppercase text-sky-700 dark:text-sky-400">
                        {ind.code}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-bold text-sky-600 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Selected
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-xs text-slate-900 dark:text-slate-100">
                      {ind.name}
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-tight">
                      {ind.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: ELECTRICITY & TARIFFS (SECTION B) */}
        {activeStep === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Primary Electricity Provider / DISCOM
                </label>
                <input
                  type="text"
                  value={profile.sectionB.electricityProvider}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, electricityProvider: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Grid Connection Type
                </label>
                <select
                  value={profile.sectionB.connectionType}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, connectionType: e.target.value as any }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                >
                  <option value="HT_Industrial">HT Industrial (11kV / 33kV)</option>
                  <option value="LT_Industrial">LT Industrial (415V 3-Phase)</option>
                  <option value="Commercial">Commercial (415V / 230V)</option>
                  <option value="Dedicated_Feeder">Dedicated Express Feeder (66kV)</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Sanctioned Load (kW)
                </label>
                <input
                  type="number"
                  value={profile.sectionB.sanctionedLoadKw}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, sanctionedLoadKw: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Contract Demand (kVA)
                </label>
                <input
                  type="number"
                  value={profile.sectionB.contractDemandKva}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, contractDemandKva: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Generator Fuel Rate (₹/hr diesel burn)
                </label>
                <input
                  type="number"
                  value={profile.sectionB.generatorFuelCostPerHour}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, generatorFuelCostPerHour: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  UPS Battery Reserve (Minutes)
                </label>
                <input
                  type="number"
                  value={profile.sectionB.backupDurationMinutes}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionB: { ...profile.sectionB, backupDurationMinutes: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: PRODUCTION & MARGINS (SECTION C) */}
        {activeStep === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Primary Product / Commodity Output
                </label>
                <input
                  type="text"
                  value={profile.sectionC.primaryProductName}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionC: { ...profile.sectionC, primaryProductName: e.target.value }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Average Output Speed (Units / Hour)
                </label>
                <input
                  type="number"
                  value={profile.sectionC.unitsPerHour}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionC: { ...profile.sectionC, unitsPerHour: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Finished Product Selling Price (₹/unit)
                </label>
                <input
                  type="number"
                  value={profile.sectionC.productSellingPriceInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionC: { ...profile.sectionC, productSellingPriceInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Contribution Margin (%)
                </label>
                <input
                  type="number"
                  value={profile.sectionC.contributionMarginPercent}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionC: { ...profile.sectionC, contributionMarginPercent: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: LABOUR (SECTION D) */}
        {activeStep === 5 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Average Hourly Worker Wage (₹/hr)
                </label>
                <input
                  type="number"
                  value={profile.sectionD.avgHourlyWageInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionD: { ...profile.sectionD, avgHourlyWageInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Cumulative Idled Labour Cost (₹/hr downtime)
                </label>
                <input
                  type="number"
                  value={profile.sectionD.idleLabourCostPerHourInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionD: { ...profile.sectionD, idleLabourCostPerHourInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Overtime Premium Multiplier (e.g. 1.5x)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={profile.sectionD.overtimeRateMultiplier}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionD: { ...profile.sectionD, overtimeRateMultiplier: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: EQUIPMENT (SECTION E) */}
        {activeStep === 6 && (
          <div className="space-y-4">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase font-mono block">
              Configured Critical Machinery & Value
            </span>
            <div className="space-y-2">
              {profile.sectionE.equipmentList.map((eq, idx) => (
                <div key={eq.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs flex justify-between items-center">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">{eq.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Restart: {eq.averageRestartHours}h · Criticality: {eq.criticality} · Value: ₹{eq.replacementCostInr.toLocaleString('en-IN')}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                    Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 7: OPERATIONAL RECOVERY & SCRAP (SECTION F) */}
        {activeStep === 7 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Average Equipment Restart Time (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={profile.sectionF.averageRestartHours}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionF: { ...profile.sectionF, averageRestartHours: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Machine / Mould Cleaning Time (Hours)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={profile.sectionF.averageCleaningHours}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionF: { ...profile.sectionF, averageCleaningHours: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  WIP / Batch Scrap Risk Percentage (%)
                </label>
                <input
                  type="number"
                  value={profile.sectionF.scrapPercentage}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionF: { ...profile.sectionF, scrapPercentage: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Alternative / Emergency Recovery Rate (₹/hr)
                </label>
                <input
                  type="number"
                  value={profile.sectionF.emergencyOperatingCostPerHour}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionF: { ...profile.sectionF, emergencyOperatingCostPerHour: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: BUSINESS FIXED COSTS (SECTION G) */}
        {activeStep === 8 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Facility Rent (₹)
                </label>
                <input
                  type="number"
                  value={profile.sectionG.monthlyRentInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionG: { ...profile.sectionG, monthlyRentInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Salaries & Standing Payroll (₹)
                </label>
                <input
                  type="number"
                  value={profile.sectionG.monthlySalariesInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionG: { ...profile.sectionG, monthlySalariesInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Cleaning & Facility Maintenance Cost (₹/mo)
                </label>
                <input
                  type="number"
                  value={profile.sectionG.cleaningAndFacilityMaintenanceInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionG: { ...profile.sectionG, cleaningAndFacilityMaintenanceInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Monthly Insurance Premium (₹/mo)
                </label>
                <input
                  type="number"
                  value={profile.sectionG.insurancePremiumMonthlyInr}
                  onChange={(e) => setProfile({
                    ...profile,
                    sectionG: { ...profile.sectionG, insurancePremiumMonthlyInr: Number(e.target.value) }
                  })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 9: INDUSTRY PROFILE CARD (SECTION 43) */}
        {activeStep === 9 && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-gradient-to-br from-sky-50 via-white to-teal-50 dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/40 border border-sky-200 dark:border-slate-800 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase font-bold text-sky-700 dark:text-sky-400">
                    Active Industry Profile Card (Section 43)
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {currentIndustry.name}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200">
                  {currentIndustry.code}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 font-mono">
                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Primary Risk Factor</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentIndustry.riskFactors[0]?.name || 'Production Interruption'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Critical Dependencies</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Electricity, Cooling ({currentIndustry.dependencies.cooling}), Heating ({currentIndustry.dependencies.heating})
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Major Outage Consequence</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentIndustry.restartRequirements}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <span className="text-[10px] text-slate-400 font-sans block uppercase font-bold">Primary Insurance Exposures</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {currentIndustry.typicalInsuranceExposures.slice(0, 2).join(', ')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Footer Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800 text-xs">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setActiveStep(prev => Math.max(1, prev - 1))}
            disabled={activeStep === 1}
            icon={<ChevronLeft className="w-4 h-4" />}
          >
            Previous
          </Button>

          <div className="flex items-center gap-2">
            {activeStep < 9 ? (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setActiveStep(prev => Math.min(9, prev + 1))}
                icon={<ChevronRight className="w-4 h-4" />}
              >
                Next Step
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={handleSave}
                icon={<CheckCircle2 className="w-4 h-4" />}
              >
                Save & Apply Profile
              </Button>
            )}
          </div>
        </div>

      </div>

      {/* Custom Industry Creation Modal */}
      {showCustomIndustryDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl text-xs">
            <div className="flex justify-between items-center">
              <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Define Custom Industry Profile
              </h4>
              <button onClick={() => setShowCustomIndustryDialog(false)} className="text-slate-400 hover:text-slate-700">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-500">
              Create a custom sector configuration. The engine will generate tailored calculation rules and risk profiles.
            </p>
            <div>
              <label className="font-semibold block mb-1">Industry Name</label>
              <input
                type="text"
                placeholder="e.g. Specialty Aerospace Composites, Solar Cell Assembly"
                value={customIndustryName}
                onChange={(e) => setCustomIndustryName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="outline" onClick={() => setShowCustomIndustryDialog(false)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={handleAddCustomIndustry}>
                Register Industry
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
