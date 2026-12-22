/**
 * PowerGuard - Industrial Resilience, Power Quality, Predictive Maintenance,
 * What-If Simulation, Environmental Impact & AI Architecture Types
 */

import { VerificationStatus } from './costConfiguration';

// ============================================================
// 1. POWER QUALITY & OUTAGE DETECTION
// ============================================================

export type PowerQualityEventType = 
  | 'voltage_sag'
  | 'voltage_swell'
  | 'transient_spike'
  | 'brownout'
  | 'frequency_deviation'
  | 'harmonic_distortion'
  | 'phase_imbalance'
  | 'complete_blackout'
  | 'repeated_interruption'
  | 'normal';

export interface PowerTelemetryReading {
  timestamp: string;
  voltageL1: number; // Volts (nominal 230V or 415V LL)
  voltageL2: number;
  voltageL3: number;
  currentL1: number; // Amperes
  currentL2: number;
  currentL3: number;
  frequencyHz: number; // Nominal 50.0 Hz
  powerFactor: number; // 0.0 - 1.0 (Lagging/Leading)
  activePowerKw: number;
  reactivePowerKvar: number;
  apparentPowerKva: number;
  totalHarmonicDistortionPercent: number; // THD %
  phaseImbalancePercent: number;
  status: PowerQualityEventType;
}

export interface PowerQualityIndices {
  powerQualityScore: number; // 0 - 100
  powerStabilityScore: number; // 0 - 100
  powerReliabilityScore: number; // 0 - 100
  totalSagsLast30Days: number;
  totalSwellsLast30Days: number;
  avgFrequencyHz: number;
  avgPowerFactor: number;
  thdStatus: 'compliant' | 'warning' | 'violation';
}

// ============================================================
// 2. INCIDENT COMMAND CENTER & TIMELINE
// ============================================================

export interface OutageSeverityBreakdown {
  totalScore: number; // 0 - 100
  durationFactor: number; // max 25
  productionLossFactor: number; // max 25
  equipmentCriticalityFactor: number; // max 15
  financialImpactFactor: number; // max 15
  safetyEnvironmentalFactor: number; // max 10
  systemsAffectedFactor: number; // max 10
  severityTier: 'critical' | 'high' | 'medium' | 'low';
}

export interface IncidentTimelineEvent {
  id: string;
  timestamp: string;
  stage: 
    | 'disturbance_detected'
    | 'equipment_stopped'
    | 'production_interrupted'
    | 'operator_response'
    | 'maintenance_response'
    | 'backup_engaged'
    | 'grid_restored'
    | 'equipment_restart'
    | 'inspection_completed'
    | 'production_resumed'
    | 'loss_calculated'
    | 'evidence_attached'
    | 'claim_submitted'
    | 'insurer_response'
    | 'settlement_received';
  title: string;
  description: string;
  actor: string;
  isAutomatic: boolean;
  evidenceId?: string;
}

export interface RootCauseSignal {
  causeName: string;
  probability: number; // 0 - 100%
  supportingSignals: string[];
  observedEvidence: string[];
  verificationRequirement: string;
  isConfirmed: boolean;
}

// ============================================================
// 3. WHAT-IF SIMULATION & DIGITAL TWIN
// ============================================================

export type BackupScenarioType = 
  | 'no_backup' 
  | 'diesel_generator' 
  | 'ups_and_generator' 
  | 'alternate_line' 
  | 'hybrid_bess_solar';

export interface WhatIfScenarioResult {
  scenarioId: string;
  scenarioName: string;
  backupType: BackupScenarioType;
  downtimeHours: number;
  productionUnitsLost: number;
  materialScrapKg: number;
  labourCostInr: number;
  fuelOrEnergyCostInr: number;
  repairRiskCostInr: number;
  grossEconomicLossInr: number;
  netEconomicLossInr: number;
  potentialInsuranceRecoveryInr: number;
  resilienceScore: number;
  carbonEmissionKgCo2: number;
}

export interface DigitalTwinParameters {
  lineId: string;
  nominalUnitsPerHour: number;
  activeMachines: number;
  outageDurationHours: number;
  backupCapacityKva: number;
  restartPurgeMinutes: number;
  scrapPerMachineKg: number;
  shiftHours: number;
  operatorsPerMachine: number;
  sellingPricePerUnitInr: number;
  variableCostPerUnitInr: number;
}

// ============================================================
// 4. PREDICTIVE MAINTENANCE & ASSET LIFECYCLE
// ============================================================

export interface EquipmentHealthProfile {
  assetId: string;
  assetTag: string;
  name: string;
  category: string;
  installationDate: string;
  ageYears: number;
  totalOutagesExposed: number;
  totalThermalShocks: number;
  healthScore: number; // 0 - 100
  failureRiskPercent: number; // 0 - 100%
  mtbfHours: number; // Mean Time Between Failures
  mttrHours: number; // Mean Time To Repair
  recommendedInspectionDate: string;
  recommendedAction: string;
  anomaliesDetected: string[];
  lifecycleStage: 'early' | 'optimal' | 'aging' | 'end_of_life';
}

export interface SparePartItem {
  id: string;
  partNumber: string;
  name: string;
  criticality: 'critical' | 'high' | 'medium' | 'low';
  currentStock: number;
  minimumStock: number;
  leadTimeDays: number;
  unitCostInr: number;
  supplierName: string;
  associatedAssetTags: string[];
  stockStatus: 'optimal' | 'low_stock' | 'stockout';
}

export interface VendorRiskScorecard {
  vendorId: string;
  vendorName: string;
  category: string;
  reliabilityScore: number; // 0 - 100
  leadTimeVarianceDays: number;
  emergencyProcurementAvailable: boolean;
  emergencySurchargePercent: number;
  historicalOutagesCaused: number;
  riskRating: 'low' | 'moderate' | 'elevated' | 'severe';
}

// ============================================================
// 5. RESILIENCE SCORE & CARBON/ENVIRONMENTAL IMPACT
// ============================================================

export interface IndustrialResilienceMetrics {
  overallScore: number; // 0 - 100
  electricalResilience: number; // 0 - 100
  productionResilience: number;
  backupPowerReadiness: number;
  equipmentResilience: number;
  powerQualityReadiness: number;
  insuranceReadiness: number;
  recoverySpeedReadiness: number;
  evidenceVaultReadiness: number;
  lastAssessedAt: string;
  keyVulnerabilities: string[];
  recommendedImprovements: string[];
}

export interface CarbonEnvironmentalImpact {
  incidentId: string;
  generatorFuelLiters: number;
  generatorCarbonEmissionKgCo2: number; // 2.68 kg CO2e / L diesel
  wastedMaterialKg: number;
  materialScrapEmbodiedCo2Kg: number; // e.g. 1.95 kg CO2e / kg PP resin
  avoidedGridEnergyKwh: number;
  avoidedGridCarbonKgCo2: number; // ~0.82 kg CO2e / kWh Indian grid avg
  netAdditionalCarbonKgCo2: number;
  equivalentTreesOffsetNeeded: number;
}

// ============================================================
// 6. LOCAL AI ARCHITECTURE & TOOL CONTRACT
// ============================================================

export type AIProviderType = 'local_embedded' | 'ollama' | 'lm_studio' | 'cloud_proxy';

export interface AIProviderConfig {
  providerType: AIProviderType;
  endpointUrl: string;
  modelIdentifier: string;
  isAvailable: boolean;
  latencyMs?: number;
  contextWindowTokens: number;
}

export interface AIToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, { type: string; description: string; required?: boolean }>;
}

export interface AIToolExecutionResult {
  toolName: string;
  argumentsPassed: Record<string, any>;
  executionTimestamp: string;
  structuredOutput: Record<string, any>;
  formattedExplanation: string;
}

export interface ParsedNLIncident {
  rawPrompt: string;
  extractedDate: string;
  extractedStartTime: string;
  extractedDurationMinutes: number;
  extractedFacilityName: string;
  extractedFeederOrSubstation?: string;
  extractedProductionLine?: string;
  extractedEventType: string;
  confidenceScore: number; // 0 - 100
  userConfirmed: boolean;
}
