/**
 * PowerGuard India - Master Domain Types
 * Industrial Power Outage Intelligence, Financial Impact, Insurance Assessment & Recovery System
 */

export type UserRole = 
  | 'consumer' 
  | 'business_owner'
  | 'operations_manager'
  | 'finance_manager'
  | 'insurance_officer'
  | 'discom_staff' 
  | 'admin' 
  | 'analyst';

export interface User {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: UserRole;
  state: string;
  city: string;
  preferredLanguage: string;
  organizationName?: string;
  createdAt: string;
  updatedAt: string;
}

export type ConnectionType = 
  | 'residential' 
  | 'commercial' 
  | 'industrial' 
  | 'agricultural' 
  | 'other';

export type ConnectionStatus = 'active' | 'inactive' | 'suspended';

export interface ElectricityConnection {
  id: string;
  userId: string;
  facilityId?: string;
  consumerName: string;
  consumerNumber: string; // e.g. CA Number / Consumer ID
  meterNumber: string;
  discom: string; // e.g., 'BESCOM', 'Tata Power DDL', 'MSEDCL'
  state: string;
  district: string;
  city: string;
  area: string;
  address: string;
  connectionType: ConnectionType;
  tariffCategory: string; // e.g. 'HT-2(a) Industrial', 'LT-2 Domestic'
  sanctionedLoadKw?: number;
  contractDemandKva?: number;
  status: ConnectionStatus;
  substationId?: string;
  feederId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Organization {
  id: string;
  name: string;
  code: string;
  industryCategory?: string;
  primaryContact?: string;
  email?: string;
  city?: string;
  state?: string;
  createdAt: string;
}

export interface Facility {
  id: string;
  userId: string;
  organizationId?: string;
  organizationName?: string;
  name: string;
  industryId?: string;
  type: 'manufacturing_plant' | 'assembly_factory' | 'warehouse' | 'commercial_office' | 'data_center' | string;
  address: string;
  city: string;
  state: string;
  connectionIds: string[];
  primaryDiscom: string;
  sanctionedLoadKw: number;
  contractDemandKva?: number;
  tariffCategory?: string;
  consumerNumber?: string;
  feederName?: string;
  substation?: string;
  operatingShiftsPerDay: number;
  operatingDaysPerWeek?: number;
  avgEmployeesPerShift?: number;
  typicalMonthlyBillInr?: number;
  hasBackupDg?: boolean;
  dgCapacityKva?: number;
  backupCutoverMinutes?: number;
  createdAt?: string;
}

export interface ProductionLine {
  id: string;
  facilityId: string;
  name: string;
  productsPerHour: number;
  productUnitValueInr: number;
  operatingHoursPerDay: number;
  grossMarginPercent: number; // e.g. 65%
  idledLabourCostPerHour: number; // e.g. 3500 INR/h
  spoilageCostPerHour: number; // e.g. 4000 INR/h
  restartCostInr: number; // e.g. 25000 INR flat
  backupGeneratorCostPerHour: number; // e.g. 4500 INR/h
}

export type OutageType = 
  | 'complete_blackout' 
  | 'partial_phase' 
  | 'voltage_fluctuation' 
  | 'repeated_tripping' 
  | 'restoration_failure';

export type OutageStatus = 
  | 'reported' 
  | 'under_verification' 
  | 'confirmed' 
  | 'in_progress' 
  | 'restored' 
  | 'closed' 
  | 'disputed';

export interface OutageReport {
  id: string;
  userId: string;
  connectionId: string;
  facilityId?: string;
  productionLineId?: string;
  outageType: OutageType;
  startTime: string; // ISO 8601
  approximateTimeDesc?: string;
  restorationTime?: string | null; // ISO 8601 when restored
  durationMinutes?: number | null; // Programmatically calculated
  description: string;
  status: OutageStatus;
  latitude: number;
  longitude: number;
  estimatedRestorationTime?: string | null;
  corroboratedReportsCount?: number;
  incidentId?: string | null; // Centralized incident association
  restorationNotes?: string;
  restorationVerifiedBy?: string;
  voltageRecordedBeforeTrip?: number; // e.g. 238V or 160V surge/dip
  substationTripped?: string;
  feederName?: string;
  createdAt: string;
  updatedAt: string;
}

// -------------------------------------------------------------
// Real Evidence & Document Management
// -------------------------------------------------------------

export type EvidenceCategory = 
  | 'outage_evidence' 
  | 'production_evidence' 
  | 'financial_evidence' 
  | 'insurance_evidence' 
  | 'other';

export type EvidenceType = 'photo' | 'meter_photo' | 'screenshot' | 'bill_copy' | 'log' | 'report' | 'other' | string;

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'flagged';

export interface OutageEvidence {
  id: string;
  userId: string;
  outageId?: string;
  connectionId?: string;
  claimId?: string;
  policyId?: string;
  category: EvidenceCategory;
  evidenceType: string; // e.g. 'meter_photo', 'scada_export', 'production_log', 'policy_pdf', 'invoice'
  fileName: string;
  fileSize: number;
  fileType: string; // MIME type or extension like 'image/jpeg', 'application/pdf', 'text/csv'
  fileUrl: string; // Data URL or storage path
  contentPreview?: string; // Text or excerpt preview
  description: string;
  uploadedAt: string;
  verificationStatus: VerificationStatus;
  timestamp?: string; // Timestamp from the evidence (e.g. meter clock)
  source?: string;
  metadata?: {
    geoTagged?: boolean;
    latitude?: number;
    longitude?: number;
    deviceInfo?: string;
    exifTimestamp?: string;
    extractedValues?: Record<string, string | number>;
  };
}

// -------------------------------------------------------------
// Insurance Policy Database & Calculation Models
// -------------------------------------------------------------

export interface InsurancePolicy {
  id: string;
  insurer: string; // e.g. 'Tata AIG', 'ICICI Lombard', 'New India Assurance', 'Travelers'
  policyName: string;
  country: 'India' | 'United States' | 'International';
  policyType: 'business_guard_sookshma' | 'service_interruption' | 'fire_loss_of_profit' | 'machinery_loss_of_profit' | 'us_commercial_utility';
  version: string;
  effectiveDate: string;
  sourceDocument: string;
  sourcePage: string;
  summary: string;
  
  // Coverage flags
  businessInterruptionCovered: boolean;
  electricSupplyInterruptionCovered: boolean;
  machineryLossCovered: boolean;
  serviceInterruptionCovered: boolean;

  // Conditions
  waitingPeriodHours: number; // e.g. 24h for ICICI Lombard, 12h for Tata AIG, 48h for FLOP
  waitingPeriodDescription: string;
  deductibleInr: number;
  deductibleDescription: string;
  coverageLimitInr: number;
  indemnityPeriodDays: number;
  physicalDamageRequired: boolean; // True for FLOP/MLOP, False for pure Service Interruption extensions
  
  triggers: string[];
  exclusions: string[];
  evidenceRequirements: string[];
  calculationMethod: string;
  claimWorkflowSteps: string[];
  
  verificationStatus: 'ai_extracted' | 'user_verified';
  verifiedBy?: string;
  verifiedAt?: string;
}

// -------------------------------------------------------------
// Financial Impact & Loss Models
// -------------------------------------------------------------

export interface FinancialImpact {
  id: string;
  outageId: string;
  productionLineId: string;
  durationHours: number;
  
  // Detailed Loss Elements
  grossProductionUnitsLost: number;
  grossProductionImpactInr: number; // Potential value of units
  estimatedRevenueImpactInr: number;
  estimatedProfitImpactInr: number; // Margin-based
  standingChargesInr: number; // Idled labour + overhead
  spoilageLossInr: number; // Raw material ruined in batch
  increasedCostOfWorkingInr: number; // Overtime to catch up
  restartCostInr: number; // Machine purging / calibration
  generatorFuelCostInr: number; // Diesel generator runtime
  
  // Net Total
  totalEconomicImpactInr: number;
  calculatedAt: string;
}

// -------------------------------------------------------------
// Insurance Claims & Assessments
// -------------------------------------------------------------

export type ClaimStatus = 
  | 'draft' 
  | 'evidence_required' 
  | 'ready_for_review' 
  | 'submitted' 
  | 'under_assessment' 
  | 'under_insurer_review'
  | 'additional_info_required' 
  | 'approved' 
  | 'partially_approved' 
  | 'rejected' 
  | 'settled' 
  | 'closed';

export interface CalculationBreakdownStep {
  step: string;
  amount: number;
  description: string;
  isSubtraction?: boolean;
}

export interface ClaimAssessment {
  id: string;
  claimNumber: string; // e.g. CLM-2026-0891
  outageId: string;
  facilityId: string;
  policyId: string;
  userId: string;
  status: ClaimStatus;
  
  // Incident Context
  outageDurationHours: number;
  outageCause: string;
  
  // Economic & Eligibility
  economicImpactTotalInr: number;
  waitingPeriodSatisfied: boolean;
  waitingPeriodHours: number;
  waitingPeriodNote: string;
  physicalDamageConditionSatisfied: boolean;
  physicalDamageNote?: string;
  
  // Financial Math
  eligibleFinancialLossInr: number;
  deductibleInr: number;
  lossAfterDeductibleInr: number;
  policyLimitInr: number;
  potentialClaimEstimateInr: number; // MIN(lossAfterDeductible, policyLimit)
  
  // Discom Regulatory Compensation (Separated!)
  regulatoryCompensationInr: number;
  regulatoryJurisdiction: string;
  
  // Overlap Awareness
  potentialOverlapWarning: boolean;
  overlapDescription?: string;
  
  // Self-Borne Uncovered Loss
  selfBorneLossInr: number; // Economic loss not covered by insurance or regulatory
  
  // Settlement
  actualSettlementInr?: number | null;
  settlementDate?: string | null;
  insurerRemarks?: string;

  // Evidence Management
  evidenceIds: string[];
  evidenceCompletenessScore: number; // 0 - 100%
  presentEvidenceList: string[];
  missingEvidenceList: string[];
  inconsistencyFlags: string[];

  // Calculation Steps
  calculationBreakdown: CalculationBreakdownStep[];
  disclaimer: string;
  createdAt: string;
  updatedAt: string;
}

// -------------------------------------------------------------
// System & Notifications
// -------------------------------------------------------------

export type NotificationType = 
  | 'outage_reported' 
  | 'outage_confirmed' 
  | 'restoration_detected' 
  | 'outage_restored' 
  | 'claim_submitted' 
  | 'compensation_status_changed' 
  | 'claim_status_updated'
  | 'evidence_uploaded'
  | 'grievance_updated' 
  | 'system_alert';

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  relatedEntityId?: string;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  userId: string;
  action: string;
  entityType: 'user' | 'connection' | 'outage' | 'evidence' | 'policy' | 'claim' | 'grievance' | 'facility';
  entityId: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

// -------------------------------------------------------------
// SERC & Grid Standards
// -------------------------------------------------------------

export interface CompensationRule {
  id: string;
  sercJurisdiction: string;
  regulationRef: string;
  minOutageHoursForCompensation: number;
  ratePerHourInr: number;
  dailyMaximumInr: number;
  effectiveDate: string;
  status: 'active' | 'superseded';
}

export interface GrievanceRecord {
  id: string;
  docketNumber: string;
  tier: 'tier_1_discom' | 'tier_2_cgrf' | 'tier_3_ombudsman';
  title: string;
  outageId?: string;
  connectionId: string;
  userId: string;
  currentStatus: 'lodged' | 'hearing_scheduled' | 'action_taken' | 'resolved' | 'escalated';
  subject: string;
  filingDate: string;
  lastUpdatedDate: string;
  cgrfForumName?: string;
  ombudsmanOffice?: string;
}

export interface ReliabilityMetric {
  discom: string;
  period: string;
  saidiHours: number;
  saifiCount: number;
  caidiHours: number;
  benchmarkTargetSaidi: number;
  status: 'compliant' | 'warning' | 'breached';
}

export interface DatasetRegistryItem {
  id: string;
  datasetName: string;
  source: string;
  license: string;
  format: string;
  columns: string[];
  purpose: string;
  recordCountEstimate: number;
  preprocessingStatus: 'planned' | 'raw_available' | 'normalized';
  intendedModule: 'outage_detection' | 'prediction_model' | 'anomaly_detection' | 'compensation_engine';
}

export * from './costConfiguration';

