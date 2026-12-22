import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  Clock, 
  MapPin, 
  Camera, 
  Upload, 
  CheckCircle2, 
  Zap, 
  FileCheck2,
  ArrowRight,
  ArrowLeft,
  Info,
  Check,
  Factory,
  Building2,
  Snowflake,
  Server,
  Pill,
  Box,
  Layers,
  Sparkles,
  Edit3,
  Calculator,
  RotateCcw,
  DollarSign,
  Scale
} from 'lucide-react';
import { User, ElectricityConnection, OutageType, Facility, ProductionLine, FinancialImpact } from '../../types';
import { DynamicIndustryOutageData } from '../../types/industry';
import { connectionsApi, outagesApi, evidenceApi } from '../../services/api';
import { storage } from '../../services/storage';
import { costConfigStorage } from '../../services/costConfigurationStorage';
import { getIndustryProfileById } from '../../data/industryProfiles';
import { industryImpactEngine } from '../../services/industryImpactEngine';
import { Button } from '../../components/common/Button';
import { Input, Select, Textarea } from '../../components/common/FormFields';
import { Alert } from '../../components/common/Alert';
import { Card } from '../../components/common/Card';
import { InfoTooltip } from '../../components/common/Tooltip';

interface ReportOutageViewProps {
  currentUser: User;
  onNavigate: (view: string, id?: string) => void;
}

const OUTAGE_TYPES: Array<{ type: OutageType; title: string; desc: string }> = [
  {
    type: 'complete_blackout',
    title: 'Complete Grid Blackout',
    desc: 'Total power loss across all phases. No lights, motors, or machinery functioning.'
  },
  {
    type: 'partial_phase',
    title: 'Single Phase / Partial Drop',
    desc: 'One or two phases offline. Heavy industrial loads drop while light single-phase circuits remain.'
  },
  {
    type: 'voltage_fluctuation',
    title: 'Voltage Surge / Brownout',
    desc: 'Severe voltage sag (<180V) or dangerous spike (>260V) triggering MCB trips.'
  },
  {
    type: 'repeated_tripping',
    title: 'Repeated Interruption Loop',
    desc: 'Power cycles on and off repeatedly every 5–15 minutes due to substation breaker reclosers.'
  },
  {
    type: 'restoration_failure',
    title: 'Failed Utility Restoration',
    desc: 'Utility declared power restored via SMS helpline, but customer premise remains dark.'
  }
];

export const ReportOutageView: React.FC<ReportOutageViewProps> = ({ currentUser, onNavigate }) => {
  const [step, setStep] = useState<number>(1);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [connections, setConnections] = useState<ElectricityConnection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Core Selection
  const [selectedFacilityId, setSelectedFacilityId] = useState<string>('fac-nashik-plast');
  const [selectedIndustryId, setSelectedIndustryId] = useState<string>('plastic_injection');
  const [selectedConnectionId, setSelectedConnectionId] = useState<string>('');

  // Outage Telemetry
  const [outageType, setOutageType] = useState<OutageType>('complete_blackout');
  const [startTime, setStartTime] = useState<string>(new Date().toISOString().slice(0, 16));
  const [approximateTimeDesc, setApproximateTimeDesc] = useState<string>('Occurred 10 minutes ago');
  const [description, setDescription] = useState<string>('');
  const [latitude, setLatitude] = useState<number>(19.9975);
  const [longitude, setLongitude] = useState<number>(73.7898);

  // Industry-Specific Dynamic Consequential Inputs (Section 16)
  // Plastic
  const [plasticResinType, setPlasticResinType] = useState<string>('Polypropylene (Engineering Grade)');
  const [plasticResinCostKg, setPlasticResinCostKg] = useState<number>(220);
  const [plasticScrapKg, setPlasticScrapKg] = useState<number>(85);
  const [plasticMouldCount, setPlasticMouldCount] = useState<number>(2);
  const [plasticCleaningHours, setPlasticCleaningHours] = useState<number>(3.5);

  // Cold Storage
  const [coldInitialTemp, setColdInitialTemp] = useState<number>(-20);
  const [coldPeakTemp, setColdPeakTemp] = useState<number>(-8);
  const [coldInventoryValue, setColdInventoryValue] = useState<number>(8500000);
  const [coldSpoilagePercent, setColdSpoilagePercent] = useState<number>(12);

  // Data Centre
  const [dcItLoadKw, setDcItLoadKw] = useState<number>(750);
  const [dcUpsDurationMins, setDcUpsDurationMins] = useState<number>(15);
  const [dcServerDowntimeMins, setDcServerDowntimeMins] = useState<number>(45);
  const [dcSlaPenaltyPerMin, setDcSlaPenaltyPerMin] = useState<number>(2800);

  // Pharma
  const [pharmaBatchValue, setPharmaBatchValue] = useState<number>(3800000);
  const [pharmaExcursionMins, setPharmaExcursionMins] = useState<number>(120);
  const [pharmaBatchStatus, setPharmaBatchStatus] = useState<'quarantined' | 'reprocessing_required' | 'total_disposal'>('quarantined');

  // Automotive
  const [autoWipUnits, setAutoWipUnits] = useState<number>(12);
  const [autoWipUnitValue, setAutoWipUnitValue] = useState<number>(100000);
  const [autoToolingRestartHours, setAutoToolingRestartHours] = useState<number>(3.0);

  // Evidence
  const [hasEvidence, setHasEvidence] = useState<boolean>(false);
  const [evidenceFileName, setEvidenceFileName] = useState<string>('meter_display_zero_voltage.jpg');
  const [evidenceDescription, setEvidenceDescription] = useState<string>('Photograph of electronic meter showing dark LCD and zero line voltage');

  // Calculation Inputs state (Requirements 25 & 26)
  const [calcProductionRate, setCalcProductionRate] = useState<number>(24);
  const [calcProductionCost, setCalcProductionCost] = useState<number>(720);
  const [calcLabourRate, setCalcLabourRate] = useState<number>(320);
  const [calcMaterialCost, setCalcMaterialCost] = useState<number>(390);
  const [calcCleaningCost, setCalcCleaningCost] = useState<number>(18000);
  const [calcRepairCost, setCalcRepairCost] = useState<number>(325000);
  const [calcRestartCost, setCalcRestartCost] = useState<number>(25000);
  const [calcDurationHours, setCalcDurationHours] = useState<number>(3.0);
  const [calcWorkersAffected, setCalcWorkersAffected] = useState<number>(18);
  const [calcScrapQuantity, setCalcScrapQuantity] = useState<number>(85);

  useEffect(() => {
    const facs = storage.getFacilities();
    const conns = storage.getConnections(currentUser.id);
    setFacilities(facs);
    setConnections(conns);

    if (facs.length > 0) {
      setSelectedFacilityId(facs[0].id);
      setSelectedIndustryId(facs[0].industryId || 'automotive');
    }
    if (conns.length > 0) {
      setSelectedConnectionId(conns[0].id);
    }

    // Load initial calculation parameters from Cost Configuration Master
    const opItem = costConfigStorage.getCostItems('labour').find(c => c.id === 'cost-labour-op' || c.name.toLowerCase().includes('operator'));
    const prodConfig = costConfigStorage.getProductionRates()[0];
    const matItem = costConfigStorage.getCostItems('materials').find(c => c.id === 'cost-mat-pp-h110ma' || c.name.toLowerCase().includes('polypropylene'));
    const cleanItem = costConfigStorage.getCostItems('operations').find(c => c.name.toLowerCase().includes('clean'));
    const repairItem = costConfigStorage.getCostItems('operations').find(c => c.name.toLowerCase().includes('repair'));

    if (opItem) setCalcLabourRate(opItem.value);
    if (prodConfig) {
      setCalcProductionRate(prodConfig.unitsPerHour);
      setCalcProductionCost(prodConfig.variableProductionCostPerUnitInr);
    }
    if (matItem) setCalcMaterialCost(matItem.value);
    if (cleanItem) setCalcCleaningCost(cleanItem.value);
    if (repairItem) setCalcRepairCost(repairItem.value);

    setIsLoading(false);
  }, [currentUser.id]);

  const handleResetCalcInputsToMaster = () => {
    const opItem = costConfigStorage.getCostItems('labour').find(c => c.id === 'cost-labour-op' || c.name.toLowerCase().includes('operator'));
    const prodConfig = costConfigStorage.getProductionRates()[0];
    const matItem = costConfigStorage.getCostItems('materials').find(c => c.id === 'cost-mat-pp-h110ma');
    const cleanItem = costConfigStorage.getCostItems('operations').find(c => c.name.toLowerCase().includes('clean'));
    const repairItem = costConfigStorage.getCostItems('operations').find(c => c.name.toLowerCase().includes('repair'));

    setCalcLabourRate(opItem?.value || 320);
    setCalcProductionRate(prodConfig?.unitsPerHour || 24);
    setCalcProductionCost(prodConfig?.variableProductionCostPerUnitInr || 720);
    setCalcMaterialCost(matItem?.value || 390);
    setCalcCleaningCost(cleanItem?.value || 18000);
    setCalcRepairCost(repairItem?.value || 325000);
    setCalcRestartCost(25000);
    setCalcDurationHours(3.0);
    setCalcWorkersAffected(18);
    setCalcScrapQuantity(85);
  };

  // Preview Calculations
  const previewProductionImpact = Math.round(calcProductionRate * calcDurationHours * calcProductionCost);
  const previewLabourImpact = Math.round(calcWorkersAffected * calcLabourRate * calcDurationHours);
  const previewMaterialImpact = Math.round(calcScrapQuantity * calcMaterialCost);
  const previewCleaningImpact = calcCleaningCost;
  const previewRepairImpact = calcRepairCost;
  const previewRestartImpact = calcRestartCost;
  const previewTotalEconomicImpact = previewProductionImpact + previewLabourImpact + previewMaterialImpact + previewCleaningImpact + previewRepairImpact + previewRestartImpact;

  const handleFacilityChange = (facId: string) => {
    setSelectedFacilityId(facId);
    const fac = facilities.find(f => f.id === facId);
    if (fac && fac.industryId) {
      setSelectedIndustryId(fac.industryId);
    }
    if (fac && fac.connectionIds.length > 0) {
      setSelectedConnectionId(fac.connectionIds[0]);
    }
  };

  const currentIndustry = getIndustryProfileById(selectedIndustryId);
  const selectedFacility = facilities.find(f => f.id === selectedFacilityId);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const isoStartTime = new Date(startTime).toISOString();
      const res = await outagesApi.create({
        connectionId: selectedConnectionId || 'conn-peenya-01',
        facilityId: selectedFacilityId,
        outageType,
        startTime: isoStartTime,
        approximateTimeDesc,
        description: description || `Grid outage at ${selectedFacility?.name || 'plant'}: ${currentIndustry.name}`,
        latitude,
        longitude
      }, currentUser.id);

      if (!res.success || !res.data) {
        throw new Error(res.error || 'Failed to file outage report');
      }

      const createdOutage = res.data;

      // Pack dynamic inputs according to industry
      const dynamicData: DynamicIndustryOutageData = {
        industryId: selectedIndustryId,
        plastic: selectedIndustryId === 'plastic_injection' ? {
          resinType: plasticResinType,
          resinCostPerKgInr: plasticResinCostKg,
          moltenMaterialInMachineKg: 35,
          mouldCountAffected: plasticMouldCount,
          cleaningTimeHours: plasticCleaningHours,
          machinePurgeRestartHours: 2.5,
          scrapGeneratedKg: plasticScrapKg,
          reheatingEnergyKwh: 280
        } : undefined,
        coldStorage: selectedIndustryId === 'cold_storage' ? {
          chamberInitialTempCelsius: coldInitialTemp,
          chamberPeakTempCelsius: coldPeakTemp,
          acceptableExcursionThresholdHours: 3.5,
          productType: 'Dairy & Frozen Goods',
          inventoryQuantityTons: 60,
          inventoryTotalValueInr: coldInventoryValue,
          spoilageLossPercentage: coldSpoilagePercent,
          emergencyRefrigerationCostInr: 35000
        } : undefined,
        dataCentre: selectedIndustryId === 'data_centre' ? {
          itLoadKw: dcItLoadKw,
          upsDischargeDurationMinutes: dcUpsDurationMins,
          generatorTransferSuccess: true,
          coolingChillerInterruptionMinutes: 20,
          serverDowntimeMinutes: dcServerDowntimeMins,
          customerSlaBreachedCount: 12,
          slaPenaltyPerMinuteInr: dcSlaPenaltyPerMin,
          hourlyRevenueLossInr: 160000
        } : undefined,
        pharma: selectedIndustryId === 'pharmaceutical' ? {
          batchId: 'BATCH-2026-09-GMP',
          batchEstimatedValueInr: pharmaBatchValue,
          targetTempCelsius: 5.0,
          actualMaxTempCelsius: 15.0,
          excursionDurationMinutes: pharmaExcursionMins,
          cleanroomClass: 'Grade B Aseptic',
          batchStatus: pharmaBatchStatus,
          quarantineTestingCostInr: 95000,
          reprocessingCostInr: 280000,
          disposalCostInr: pharmaBatchValue
        } : undefined,
        automotive: selectedIndustryId === 'automotive' ? {
          wipUnitsAffected: autoWipUnits,
          wipUnitValueInr: autoWipUnitValue,
          cncToolingRestartHours: autoToolingRestartHours,
          rejectionInspectionRatePercent: 8.0,
          overtimeHoursScheduled: 6,
          delayedOrderPenaltyInr: 50000
        } : undefined
      };

      // Calculate comprehensive industry impact
      const compImpact = industryImpactEngine.calculate(
        createdOutage,
        currentIndustry,
        storage.getBusinessProfile(),
        dynamicData,
        null,
        selectedFacility
      );

      storage.saveComprehensiveImpact(compImpact);

      // Save direct financial impact using user-edited calculation inputs
      const newFinImpact: FinancialImpact = {
        id: `fi-${createdOutage.id}`,
        outageId: createdOutage.id,
        productionLineId: 'line-auto-01',
        durationHours: calcDurationHours,
        grossProductionUnitsLost: Math.round(calcProductionRate * calcDurationHours),
        grossProductionImpactInr: previewProductionImpact,
        estimatedRevenueImpactInr: previewProductionImpact,
        estimatedProfitImpactInr: Math.round(previewProductionImpact * 0.4),
        generatorFuelCostInr: Math.round(calcDurationHours * 3500),
        standingChargesInr: previewLabourImpact,
        spoilageLossInr: previewMaterialImpact,
        increasedCostOfWorkingInr: 0,
        restartCostInr: previewRestartImpact,
        totalEconomicImpactInr: previewTotalEconomicImpact,
        calculatedAt: new Date().toISOString()
      };
      storage.saveFinancialImpact(newFinImpact);

      // Upload evidence if provided
      if (hasEvidence) {
        await evidenceApi.upload({
          userId: currentUser.id,
          outageId: createdOutage.id,
          category: 'outage_evidence',
          evidenceType: 'meter_photo',
          fileName: evidenceFileName,
          fileSize: 1850000,
          fileType: 'image/jpeg',
          fileUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
          description: evidenceDescription
        });
      }

      // Navigate to detailed view
      onNavigate('outage_details', createdOutage.id);
    } catch (err: any) {
      setError(err.message || 'Error creating outage report');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16">
      
      {/* Header Banner */}
      <div className="p-6 bg-gradient-to-r from-sky-50 via-teal-50/50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/20 border border-sky-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-600/10 border border-sky-600/20 flex items-center justify-center text-sky-600 dark:text-sky-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs uppercase font-mono tracking-wider text-sky-700 dark:text-sky-400 font-bold flex items-center">
              Industry Incident Intake
              <InfoTooltip content="Structured wizard dynamically adapting consequential damage parameters to your sector's critical machinery." size="xs" />
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              Report Industrial Grid Interruption
            </h1>
          </div>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          This wizard dynamically adapts operational damage fields to your facility's specific manufacturing process and critical dependencies.
        </p>
      </div>

      {error && <Alert type="error" title="Submission Error">{error}</Alert>}

      {/* Stepper Header */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs font-semibold">
        {[
          { num: 1, title: 'Facility & Industry' },
          { num: 2, title: 'Outage Telemetry' },
          { num: 3, title: 'Industry Inputs' },
          { num: 4, title: 'Calculation Inputs & Preview' },
          { num: 5, title: 'Evidence & Submit' }
        ].map(s => (
          <div
            key={s.num}
            className={`p-3 rounded-xl border text-center transition-all ${
              step === s.num
                ? 'bg-sky-50 dark:bg-sky-950/70 border-sky-500 text-sky-800 dark:text-sky-300 font-bold'
                : step > s.num
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 text-emerald-800 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
            }`}
          >
            <div className="font-mono text-[10px] uppercase">Step {s.num}</div>
            <div className="truncate">{s.title}</div>
          </div>
        ))}
      </div>

      {/* STEP 1: FACILITY & INDUSTRY (SECTION 16) */}
      {step === 1 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              1. Select Facility & Operating Industry
            </h3>
            <p className="text-xs text-slate-500">
              Which facility experienced the power interruption? The system will configure industry-specific damage parameters.
            </p>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Target Facility
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {facilities.map(fac => {
                  const isSelected = fac.id === selectedFacilityId;
                  const facInd = getIndustryProfileById(fac.industryId || 'automotive');

                  return (
                    <div
                      key={fac.id}
                      onClick={() => handleFacilityChange(fac.id)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50/50 dark:bg-sky-950/40 ring-2 ring-sky-500/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 dark:text-slate-100">{fac.name}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-sky-600" />}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {fac.city}, {fac.state} · {fac.sanctionedLoadKw} kW
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200">
                        {facInd.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                Industry Profile Override (Optional)
              </label>
              <select
                value={selectedIndustryId}
                onChange={(e) => setSelectedIndustryId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              >
                <option value="plastic_injection">Plastic Injection Moulding (Resin / Mould Freeze)</option>
                <option value="automotive">Automotive Manufacturing (WIP / Tooling Restart)</option>
                <option value="cold_storage">Cold Storage & Warehousing (Temperature Rise / Spoilage)</option>
                <option value="data_centre">Data Centre & Cloud (UPS / Chiller / SLA Penalty)</option>
                <option value="pharmaceutical">Pharmaceutical Formulations (Cleanroom / Excursion)</option>
                <option value="food_processing">Food Processing & Bakeries</option>
                <option value="textile">Textile & Garment Mills</option>
                <option value="chemical">Chemical & Specialty Resins</option>
                <option value="electronics">Electronics & SMT Assembly</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button size="sm" variant="primary" onClick={() => setStep(2)} icon={<ArrowRight className="w-4 h-4" />}>
              Proceed to Telemetry
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: OUTAGE TELEMETRY */}
      {step === 2 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              2. Outage Topology & Timing
            </h3>
            <p className="text-xs text-slate-500">
              Classify the electrical interruption signature and exact trip timestamp.
            </p>
          </div>

          {/* Outage Types Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {OUTAGE_TYPES.map(t => {
              const isSelected = outageType === t.type;
              return (
                <div
                  key={t.type}
                  onClick={() => setOutageType(t.type)}
                  className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/60 dark:bg-sky-950/40 ring-2 ring-sky-500/20'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                    <span className="flex items-center">
                      {t.title}
                      <InfoTooltip content={t.desc} size="xs" />
                    </span>
                    {isSelected && <Check className="w-4 h-4 text-sky-600 shrink-0" />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold block mb-1">Trip Start Time</label>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Time Description</label>
              <input
                type="text"
                value={approximateTimeDesc}
                onChange={(e) => setApproximateTimeDesc(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
              />
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button size="sm" variant="outline" onClick={() => setStep(1)} icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
            <Button size="sm" variant="primary" onClick={() => setStep(3)} icon={<ArrowRight className="w-4 h-4" />}>
              Configure {currentIndustry.name} Consequential Losses
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: INDUSTRY DYNAMIC INPUTS (SECTION 16) */}
      {step === 3 && (
        <Card className="p-6 space-y-6">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                3. Industry Damage Inputs: {currentIndustry.name}
              </h3>
              <p className="text-xs text-slate-500">
                Specific operational parameters required by the Industry Impact Engine.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-200">
              {currentIndustry.code}
            </span>
          </div>

          {/* DYNAMIC FORM PER INDUSTRY (SECTION 16) */}
          {selectedIndustryId === 'plastic_injection' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-sky-50 dark:bg-slate-800/60 rounded-xl border border-sky-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                <strong>Plastic Injection Consequence:</strong> Interrupted injection cycles allow molten engineering resin to freeze inside the barrel and mould cavities, resulting in scrap and extensive tool room de-choking.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Thermoplastic Polymer / Resin Type</label>
                  <input
                    type="text"
                    value={plasticResinType}
                    onChange={(e) => setPlasticResinType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Polymer Resin Cost (₹/kg)</label>
                  <input
                    type="number"
                    value={plasticResinCostKg}
                    onChange={(e) => setPlasticResinCostKg(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Solidified Scrap Generated (kg)</label>
                  <input
                    type="number"
                    value={plasticScrapKg}
                    onChange={(e) => setPlasticScrapKg(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Mould Tool Room Cleaning Time (Hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={plasticCleaningHours}
                    onChange={(e) => setPlasticCleaningHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {selectedIndustryId === 'cold_storage' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-teal-50 dark:bg-slate-800/60 rounded-xl border border-teal-100 dark:border-slate-800 text-teal-800 dark:text-teal-300">
                <strong>Cold Storage Consequence:</strong> Evaluates chamber thermal inertia and compressor downtime against product spoilage thresholds.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Initial Chamber Temp (°C)</label>
                  <input
                    type="number"
                    value={coldInitialTemp}
                    onChange={(e) => setColdInitialTemp(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Peak Excursion Temp Reached (°C)</label>
                  <input
                    type="number"
                    value={coldPeakTemp}
                    onChange={(e) => setColdPeakTemp(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Total Stored Inventory Valuation (₹)</label>
                  <input
                    type="number"
                    value={coldInventoryValue}
                    onChange={(e) => setColdInventoryValue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Assessed Spoilage / Degradation (%)</label>
                  <input
                    type="number"
                    value={coldSpoilagePercent}
                    onChange={(e) => setColdSpoilagePercent(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {selectedIndustryId === 'data_centre' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-purple-50 dark:bg-slate-800/60 rounded-xl border border-purple-100 dark:border-slate-800 text-purple-800 dark:text-purple-300">
                <strong>Data Centre Consequence:</strong> Quantifies UPS battery discharge, chiller loop recovery, and contractual SLA penalties for customer compute downtime.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Critical IT Load (kW)</label>
                  <input
                    type="number"
                    value={dcItLoadKw}
                    onChange={(e) => setDcItLoadKw(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">UPS Battery Discharge Duration (Mins)</label>
                  <input
                    type="number"
                    value={dcUpsDurationMins}
                    onChange={(e) => setDcUpsDurationMins(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Total Server Aisle Downtime (Mins)</label>
                  <input
                    type="number"
                    value={dcServerDowntimeMins}
                    onChange={(e) => setDcServerDowntimeMins(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Contractual SLA Penalty Rate (₹/Min)</label>
                  <input
                    type="number"
                    value={dcSlaPenaltyPerMin}
                    onChange={(e) => setDcSlaPenaltyPerMin(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {selectedIndustryId === 'pharmaceutical' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-amber-50 dark:bg-slate-800/60 rounded-xl border border-amber-100 dark:border-slate-800 text-amber-800 dark:text-amber-300">
                <strong>Pharmaceutical Consequence:</strong> Monitors cleanroom differential pressure collapse and thermal excursion of active biological drug formulations.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Active Batch Value (₹)</label>
                  <input
                    type="number"
                    value={pharmaBatchValue}
                    onChange={(e) => setPharmaBatchValue(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Excursion Duration (Minutes)</label>
                  <input
                    type="number"
                    value={pharmaExcursionMins}
                    onChange={(e) => setPharmaExcursionMins(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">QA Regulatory Batch Disposition</label>
                  <select
                    value={pharmaBatchStatus}
                    onChange={(e) => setPharmaBatchStatus(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950"
                  >
                    <option value="quarantined">Quarantined for Assay Testing</option>
                    <option value="reprocessing_required">Reprocessing & Re-filtration Required</option>
                    <option value="total_disposal">Total Batch Disposal (USFDA/WHO-GMP)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {selectedIndustryId === 'automotive' && (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-sky-50 dark:bg-slate-800/60 rounded-xl border border-sky-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <strong>Automotive Consequence:</strong> Captures line stoppage scrap, CNC spindle zero-offset recalibration, and weekend overtime to fulfill OEM delivery schedules.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">WIP Components Interrupted</label>
                  <input
                    type="number"
                    value={autoWipUnits}
                    onChange={(e) => setAutoWipUnits(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">CNC Tooling Recalibration (Hours)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={autoToolingRestartHours}
                    onChange={(e) => setAutoToolingRestartHours(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button size="sm" variant="outline" onClick={() => setStep(2)} icon={<ArrowLeft className="w-4 h-4" />}>
              Back
            </Button>
            <Button size="sm" variant="primary" onClick={() => setStep(4)} icon={<ArrowRight className="w-4 h-4" />}>
              Configure Calculation Inputs & Preview
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 4: CALCULATION INPUTS & ECONOMIC IMPACT PREVIEW (REQUIREMENTS 25 & 26) */}
      {step === 4 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase font-bold text-sky-700 dark:text-sky-400">
                Transparent Financial Valuation Architecture
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
                Evidence Optional
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              4. Calculation Inputs & Economic Impact Preview
            </h3>
            <p className="text-xs text-slate-500">
              Review and manually customize the calculation inputs. Every value below is fully editable. You do not need to upload evidence to edit.
            </p>
          </div>

          {/* CALCULATION INPUTS GRID (REQUIREMENT 25) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 font-mono flex items-center gap-1.5">
                <Edit3 className="w-3.5 h-3.5 text-sky-600" />
                CALCULATION INPUTS
              </h4>
              <button
                onClick={handleResetCalcInputsToMaster}
                className="text-xs font-semibold text-slate-500 hover:text-sky-600 dark:hover:text-sky-400 flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Organization Rates</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs">
              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Production Rate</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcProductionRate}
                    onChange={(e) => setCalcProductionRate(Number(e.target.value))}
                    className="w-full pl-3 pr-20 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">units/hour</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Production Cost</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcProductionCost}
                    onChange={(e) => setCalcProductionCost(Number(e.target.value))}
                    className="w-full pl-3 pr-16 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/unit</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Labour Rate (Operator)</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcLabourRate}
                    onChange={(e) => setCalcLabourRate(Number(e.target.value))}
                    className="w-full pl-3 pr-16 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/hour</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Material Cost</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcMaterialCost}
                    onChange={(e) => setCalcMaterialCost(Number(e.target.value))}
                    className="w-full pl-3 pr-16 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/unit</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Cleaning Cost</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcCleaningCost}
                    onChange={(e) => setCalcCleaningCost(Number(e.target.value))}
                    className="w-full pl-3 pr-20 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/incident</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Repair Cost</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcRepairCost}
                    onChange={(e) => setCalcRepairCost(Number(e.target.value))}
                    className="w-full pl-3 pr-20 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/incident</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Restart / Setup Cost</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcRestartCost}
                    onChange={(e) => setCalcRestartCost(Number(e.target.value))}
                    className="w-full pl-3 pr-20 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">₹/incident</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Outage Interruption Window</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.5"
                    value={calcDurationHours}
                    onChange={(e) => setCalcDurationHours(Number(e.target.value))}
                    className="w-full pl-3 pr-16 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">hours</span>
                </div>
              </div>

              <div>
                <label className="font-semibold block mb-1 text-slate-700 dark:text-slate-300 flex items-center justify-between">
                  <span>Shopfloor Workers Affected</span>
                  <Edit3 className="w-3 h-3 text-slate-400" />
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={calcWorkersAffected}
                    onChange={(e) => setCalcWorkersAffected(Number(e.target.value))}
                    className="w-full pl-3 pr-20 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-sky-500"
                  />
                  <span className="absolute right-3 top-2.5 text-[11px] text-slate-400 font-mono">operators</span>
                </div>
              </div>
            </div>
          </div>

          {/* ECONOMIC IMPACT PREVIEW CARD (REQUIREMENT 26) */}
          <div className="p-5 rounded-2xl border-2 border-sky-400 dark:border-sky-800 bg-gradient-to-br from-sky-50/70 via-slate-50 to-white dark:from-slate-900 dark:via-slate-900 dark:to-sky-950/30 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sky-200/80 dark:border-slate-800 pb-3">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-sky-700 dark:text-sky-400">
                  Real-time Simulation Engine
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  ECONOMIC IMPACT PREVIEW
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-mono font-semibold bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                Evidence Status: Optional / Secondary
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-xs">
              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Production Impact</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewProductionImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">{Math.round(calcProductionRate * calcDurationHours)} units</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Labour Impact</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewLabourImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">{calcWorkersAffected} staff × {calcDurationHours}h</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Material Scrap</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewMaterialImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">{calcScrapQuantity} kg resin</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Cleaning Cost</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewCleaningImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">Purge & de-choking</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Machine Repair</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewRepairImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">Hydraulics & valve</span>
              </div>

              <div className="p-3 bg-white dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] font-sans text-slate-500 block">Restart / Setup</span>
                <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  ₹{previewRestartImpact.toLocaleString('en-IN')}
                </span>
                <span className="text-[10px] text-slate-400 font-sans block">Spindle re-indexing</span>
              </div>
            </div>

            <div className="pt-3 border-t border-sky-200/80 dark:border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-mono font-bold text-slate-500">Total Assessed Economic Impact</span>
                <div className="text-2xl font-bold font-mono text-sky-700 dark:text-sky-400 tabular-nums">
                  ₹{previewTotalEconomicImpact.toLocaleString('en-IN')}
                </div>
              </div>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800">
                ✓ Ready for Assessment
              </span>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button size="sm" variant="outline" onClick={() => setStep(3)} icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Industry Inputs
            </Button>
            <Button size="sm" variant="primary" onClick={() => setStep(5)} icon={<ArrowRight className="w-4 h-4" />}>
              Proceed to Optional Evidence & Submit
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 5: EVIDENCE & FINAL SUBMISSION */}
      {step === 5 && (
        <Card className="p-6 space-y-6">
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              5. Evidentiary Substantiation (Optional) & Final Submission
            </h3>
            <p className="text-xs text-slate-500">
              Evidence is completely optional and secondary. You can submit without uploading files. If you have photographs or bills, you can attach them below.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Camera className="w-4 h-4 text-sky-600" />
                Attach Digital Evidence Artifact (Optional)
              </span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasEvidence}
                  onChange={(e) => setHasEvidence(e.target.checked)}
                  className="rounded text-sky-600"
                />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Include Proof</span>
              </label>
            </div>

            {hasEvidence && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="font-semibold block mb-1">Evidence File Name</label>
                  <input
                    type="text"
                    value={evidenceFileName}
                    onChange={(e) => setEvidenceFileName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Description / Notes</label>
                  <textarea
                    rows={2}
                    value={evidenceDescription}
                    onChange={(e) => setEvidenceDescription(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Review Summary */}
          <div className="p-4 rounded-xl bg-slate-900 text-white space-y-2 text-xs font-mono">
            <div className="text-sky-400 font-bold uppercase text-[11px]">Submission Summary</div>
            <div className="flex justify-between">
              <span className="text-slate-400">Facility:</span>
              <span className="font-bold text-white">{selectedFacility?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Industry:</span>
              <span className="font-bold text-white">{currentIndustry.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Calculated Economic Impact:</span>
              <span className="font-bold text-emerald-400">₹{previewTotalEconomicImpact.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Evidence Status:</span>
              <span className="font-bold text-white">{hasEvidence ? 'Evidence Attached' : 'Self-Declared (No Evidence)'}</span>
            </div>
          </div>

          <div className="flex justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
            <Button size="sm" variant="outline" onClick={() => setStep(4)} icon={<ArrowLeft className="w-4 h-4" />}>
              Back to Calculation Inputs
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={isSubmitting}
              onClick={handleSubmit}
              icon={<CheckCircle2 className="w-4 h-4" />}
            >
              {isSubmitting ? 'Computing Industry Impact...' : 'File Outage & Run Impact Engine'}
            </Button>
          </div>
        </Card>
      )}

    </div>
  );
};
