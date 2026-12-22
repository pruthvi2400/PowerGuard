/**
 * PowerGuard - Multi-Industry Domain Models & Specification
 * Supports 20+ Industrial Profiles, Scalable Custom Industry Engine,
 * 40+ Configurable Business Factors, and Industry Impact Calculations.
 */

export type IndustryType =
  | 'automotive'
  | 'plastic_injection'
  | 'pharmaceutical'
  | 'food_processing'
  | 'cold_storage'
  | 'textile'
  | 'chemical'
  | 'electronics'
  | 'semiconductor'
  | 'data_centre'
  | 'beverage'
  | 'cement'
  | 'metal_processing'
  | 'glass_manufacturing'
  | 'paper_pulp'
  | 'printing_packaging'
  | 'fmcg'
  | 'warehouse_logistics'
  | 'hospital'
  | 'commercial_office'
  | string; // for custom industries

export type DependencyLevel = 'critical' | 'high' | 'moderate' | 'low' | 'none';
export type RiskLevel = 'critical' | 'high' | 'medium' | 'low' | 'none';

export interface IndustryDependencies {
  electricity: DependencyLevel;
  cooling: DependencyLevel;
  heating: DependencyLevel;
  water: DependencyLevel;
  compressedAir: DependencyLevel;
  hvac: DependencyLevel;
  refrigeration: DependencyLevel;
  environmentalControl: DependencyLevel;
}

export interface IndustryRiskFactor {
  id: string;
  name: string;
  category: 'operational' | 'equipment' | 'inventory' | 'regulatory' | 'safety' | 'sla';
  severity: RiskLevel;
  description: string;
  mitigationStrategy?: string;
}

export interface EquipmentSpec {
  id: string;
  name: string;
  category: string;
  typicalPurchaseCostInr: number;
  typicalReplacementCostInr: number;
  averageRestartHours: number;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  damageRiskOnSuddenTrip: RiskLevel;
  backupAvailability: boolean;
}

export interface IndustryProfile {
  id: string;
  name: string;
  code: string;
  category: 'heavy_manufacturing' | 'continuous_process' | 'critical_infrastructure' | 'temperature_controlled' | 'light_industrial' | 'commercial';
  description: string;
  iconName: string;
  processes: string[];
  criticalEquipment: string[];
  equipmentSpecs: EquipmentSpec[];
  dependencies: IndustryDependencies;
  riskFactors: IndustryRiskFactor[];
  restartRequirements: string;
  cleaningRequirements: string;
  scrapRisk: RiskLevel;
  spoilageRisk: RiskLevel;
  equipmentDamageRisk: RiskLevel;
  slaExposure: boolean;
  typicalInsuranceExposures: string[];
  recommendedEvidence: string[];
  defaultDowntimeCostPerHour: number;
  defaultRestartHours: number;
  defaultScrapRatePercent: number;
  isCustom?: boolean;
}

// -------------------------------------------------------------
// 40+ Configurable Business Profile Factors (Sections A - G)
// -------------------------------------------------------------

export interface BusinessSectionA {
  organizationName: string;
  industry: string;
  subIndustry: string;
  facilityCount: number;
  employeeCount: number;
  shiftCount: number;
  operatingHoursPerDay: number;
  workingDaysPerMonth: number;
}

export interface BusinessSectionB {
  electricityProvider: string;
  connectionType: 'HT_Industrial' | 'LT_Industrial' | 'Commercial' | 'Dedicated_Feeder';
  sanctionedLoadKw: number;
  contractDemandKva: number;
  avgElectricityCostPerKwh: number;
  peakElectricityCostPerKwh: number;
  monthlyElectricityBillInr: number;
  generatorAvailable: boolean;
  generatorCapacityKva: number;
  generatorFuelCostPerHour: number;
  upsAvailable: boolean;
  upsCapacityKva: number;
  backupDurationMinutes: number;
}

export interface BusinessSectionC {
  productionLinesCount: number;
  primaryProductName: string;
  unitsPerHour: number;
  unitsPerShift: number;
  productSellingPriceInr: number;
  productionCostPerUnitInr: number;
  rawMaterialCostPerUnitInr: number;
  directLabourCostPerUnitInr: number;
  energyCostPerUnitInr: number;
  contributionMarginPercent: number;
}

export interface BusinessSectionD {
  workerCount: number;
  avgHourlyWageInr: number;
  shiftLabourCostInr: number;
  overtimeRateMultiplier: number; // e.g. 1.5 or 2.0
  contractLabourCostInr: number;
  idleLabourCostPerHourInr: number;
}

export interface EquipmentConfigItem {
  id: string;
  name: string;
  purchaseCostInr: number;
  replacementCostInr: number;
  repairCostEstimateInr: number;
  averageRestartHours: number;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  hasBackup: boolean;
}

export interface BusinessSectionE {
  equipmentList: EquipmentConfigItem[];
}

export interface BusinessSectionF {
  averageRestartHours: number;
  averageCleaningHours: number;
  averageSetupHours: number;
  scrapPercentage: number;
  spoilagePercentage: number;
  emergencyOperatingCostPerHour: number;
  alternativeProductionCostPerHour: number;
  emergencyRepairReserveInr: number;
  additionalTransportationCostInr: number;
}

export interface BusinessSectionG {
  monthlyRentInr: number;
  monthlySalariesInr: number;
  monthlyMaintenanceInr: number;
  securityExpenseInr: number;
  cleaningAndFacilityMaintenanceInr: number;
  insurancePremiumMonthlyInr: number;
  administrativeOverheadInr: number;
  otherOperatingCostsInr: number;
}

export interface OrganizationBusinessProfile {
  id: string;
  userId: string;
  sectionA: BusinessSectionA;
  sectionB: BusinessSectionB;
  sectionC: BusinessSectionC;
  sectionD: BusinessSectionD;
  sectionE: BusinessSectionE;
  sectionF: BusinessSectionF;
  sectionG: BusinessSectionG;
  updatedAt: string;
}

// -------------------------------------------------------------
// Industry-Specific Outage Telemetry & Dynamic Form Inputs
// -------------------------------------------------------------

export interface PlasticSpecificInputs {
  resinType: string; // e.g. 'Polypropylene (PP)', 'Polycarbonate (PC)', 'ABS', 'Nylon 66'
  resinCostPerKgInr: number;
  moltenMaterialInMachineKg: number;
  mouldCountAffected: number;
  cleaningTimeHours: number;
  machinePurgeRestartHours: number;
  scrapGeneratedKg: number;
  reheatingEnergyKwh: number;
}

export interface ColdStorageSpecificInputs {
  chamberInitialTempCelsius: number;
  chamberPeakTempCelsius: number;
  acceptableExcursionThresholdHours: number;
  productType: string; // 'Perishable Fruits', 'Dairy', 'Seafood', 'Vaccines/Bio'
  inventoryQuantityTons: number;
  inventoryTotalValueInr: number;
  spoilageLossPercentage: number;
  emergencyRefrigerationCostInr: number;
}

export interface PharmaSpecificInputs {
  batchId: string;
  batchEstimatedValueInr: number;
  targetTempCelsius: number;
  actualMaxTempCelsius: number;
  excursionDurationMinutes: number;
  cleanroomClass: string; // 'Grade A / ISO 5', 'Grade B', 'Grade C'
  batchStatus: 'unaffected' | 'quarantined' | 'reprocessing_required' | 'total_disposal';
  quarantineTestingCostInr: number;
  reprocessingCostInr: number;
  disposalCostInr: number;
}

export interface DataCentreSpecificInputs {
  itLoadKw: number;
  upsDischargeDurationMinutes: number;
  generatorTransferSuccess: boolean;
  coolingChillerInterruptionMinutes: number;
  serverDowntimeMinutes: number;
  customerSlaBreachedCount: number;
  slaPenaltyPerMinuteInr: number;
  hourlyRevenueLossInr: number;
}

export interface AutomotiveSpecificInputs {
  wipUnitsAffected: number;
  wipUnitValueInr: number;
  cncToolingRestartHours: number;
  rejectionInspectionRatePercent: number;
  overtimeHoursScheduled: number;
  delayedOrderPenaltyInr: number;
}

export interface DynamicIndustryOutageData {
  industryId: string;
  plastic?: PlasticSpecificInputs;
  coldStorage?: ColdStorageSpecificInputs;
  pharma?: PharmaSpecificInputs;
  dataCentre?: DataCentreSpecificInputs;
  automotive?: AutomotiveSpecificInputs;
  customDetails?: Record<string, string | number>;
}

// -------------------------------------------------------------
// Comprehensive Industry Outage Impact Quantification
// -------------------------------------------------------------

export interface CalculationLogStep {
  step: string;
  formula: string;
  value: number;
  description: string;
}

export interface ComprehensiveOutageImpact {
  id: string;
  outageId: string;
  facilityId: string;
  industryId: string;
  durationHours: number;

  // 17 Granular Loss Categories (Section 18)
  productionLossInr: number;
  materialLossInr: number;
  scrapLossInr: number;
  spoilageLossInr: number;
  equipmentDamageInr: number;
  repairCostInr: number;
  labourCostInr: number;
  restartCostInr: number;
  cleaningCostInr: number;
  energyCostInr: number;
  generatorCostInr: number;
  emergencyCostInr: number;
  transportationCostInr: number;
  overtimeInr: number;
  delayedRevenueInr: number;
  contributionMarginImpactInr: number;

  // Key Aggregates
  estimatedTotalEconomicImpactInr: number;
  potentiallyEligibleInsuranceLossInr: number;

  // Auditability
  calculationLog: CalculationLogStep[];
  calculatedAt: string;
}
