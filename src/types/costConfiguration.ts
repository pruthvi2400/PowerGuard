/**
 * PowerGuard India - Evidence-Based Cost Configuration & Economic Valuation Engine
 * Supports Value + Source + Evidence + Date + Status architecture across all industrial metrics.
 */

export type VerificationStatus = 
  | 'company_defined'
  | 'manual_estimate'
  | 'evidence_supported' 
  | 'imported'
  | 'template_suggested'
  | 'verified' 
  | 'requires_review'
  | 'user_declared' 
  | 'estimated' 
  | 'expired';

export type CostCategory = 
  | 'labour' 
  | 'materials' 
  | 'equipment' 
  | 'tooling' 
  | 'utilities' 
  | 'operations' 
  | 'penalties'
  | 'overhead'
  | 'custom';

export type DocumentType = 
  | 'payroll_record' 
  | 'salary_structure'
  | 'contractor_agreement'
  | 'supplier_invoice' 
  | 'vendor_quotation' 
  | 'purchase_order' 
  | 'maintenance_contract' 
  | 'repair_invoice' 
  | 'asset_register' 
  | 'valuation_report' 
  | 'utility_bill' 
  | 'utility_tariff_order'
  | 'service_contract'
  | 'tooling_purchase_invoice'
  | 'cost_accounting_bom'
  | 'erp_production_log' 
  | 'insurance_schedule' 
  | 'other';

export interface EvidenceDocument {
  id: string;
  organizationId: string;
  facilityId?: string;
  fileName: string;
  fileType: 'pdf' | 'jpg' | 'png' | 'csv' | 'xlsx' | 'docx' | 'scanned_image';
  fileSizeKb: number;
  fileUrl?: string;
  documentType: DocumentType;
  vendorOrIssuer: string;
  documentNumber?: string; // invoice or PO #
  documentDate: string; // YYYY-MM-DD
  expiryDate?: string; // YYYY-MM-DD
  notes?: string;
  uploadedBy: string;
  uploadedAt: string;
  verificationStatus: VerificationStatus;
  verifiedBy?: string;
  verifiedAt?: string;
  ocrExtractedData?: {
    itemDetected?: string;
    amountDetected?: number;
    quantityDetected?: number;
    unitDetected?: string;
    dateDetected?: string;
    vendorDetected?: string;
    invoiceNoDetected?: string;
    confidenceScore?: number; // 0 - 100
  };
}

export interface SupplierQuoteItem {
  id: string;
  supplierName: string;
  price: number;
  unit: string;
  quoteDate: string;
  poNumber?: string;
  isDefault: boolean;
  evidenceDocumentId?: string;
}

export interface CostItem {
  id: string;
  organizationId: string;
  facilityId?: string;
  industryId?: string;
  category: CostCategory;
  subCategory?: string;
  name: string;
  description?: string;
  value: number; // in INR
  currency: 'INR';
  unit: string; // '₹/hour', '₹/kg', '₹/unit', '₹/mould', '₹/kWh', '₹/litre', etc.
  
  // Effective date management (historical preservation)
  validFrom: string; // YYYY-MM-DD
  validUntil?: string | null; // null if currently active
  
  // Documentary evidence & provenance
  sourceType: string; // e.g. 'company_defined', 'payroll', 'invoice', 'vendor_quote', 'contract', 'manual_estimate'
  sourceDocumentName?: string;
  invoiceOrPoNumber?: string;
  documentDate?: string;
  supplierOrVendor?: string;
  evidenceDocumentIds: string[];
  evidenceStrengthScore: number; // 0 - 100 based on document proof
  
  // Verification lifecycle
  status: VerificationStatus;
  enteredBy: string;
  verifiedBy?: string;
  verifiedAt?: string;
  reviewDueDate?: string;
  
  // Multi-supplier quotes
  supplierQuotes?: SupplierQuoteItem[];
  
  isCustom?: boolean;
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentAsset {
  id: string;
  organizationId?: string;
  facilityId?: string;
  industryId?: string;
  assetTag: string; // e.g. "IMM-250T-01"
  name: string; // e.g. "250-Ton All-Electric Injection Moulding Machine"
  equipmentType: string; // e.g. "Injection Moulding Machine", "Air Compressor", "Industrial Chiller"
  manufacturer: string;
  model?: string;
  category?: string;
  equipmentTag?: string;
  purchaseCostInr: number;
  currentReplacementCostInr: number;
  replacementCostInr?: number;
  bookValueInr: number;
  insuredValueInr: number;
  typicalRepairCostInr: number;
  maintenanceCostInr: number;
  downtimeCostPerHourInr: number;
  hourlyDowntimeCostInr?: number;
  restartHoursRequired?: number;
  criticality?: 'critical' | 'high' | 'medium' | 'low';
  damageRiskOnTrip?: string;
  hasBackup?: boolean;
  rentalCostPerDayInr?: number;
  depreciationPercentPerYear?: number;
  estimatedUsefulLifeYears?: number;
  annualDepreciationInr?: number;
  status: VerificationStatus;
  sourceType?: string;
  sourceDocument?: string;
  evidenceDocumentIds: string[];
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  isTemplateOverridden?: boolean;
  notes?: string;
}

export interface LabourRateConfig {
  id: string;
  organizationId?: string;
  facilityId?: string;
  industryId?: string;
  roleName: string; // e.g. "Senior Injection Moulding Technician", "Contract Assembly Worker"
  roleCode?: string;
  department?: string;
  shiftAllowanceInr?: number;
  sourceType?: string;
  isDefaultRole?: boolean;
  employmentType?: 'permanent' | 'contract' | 'technician' | 'supervisor' | 'engineer' | 'emergency';
  hourlyRateInr: number;
  overtimeMultiplier: number; // e.g. 1.5x or 2.0x
  overtimeHourlyRateInr: number; // computed or explicit
  shiftHours?: number;
  status: VerificationStatus;
  sourceDocument?: string;
  evidenceDocumentIds: string[];
  validFrom: string;
  validUntil?: string | null;
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  notes?: string;
}

export interface ToolingAsset {
  id: string;
  organizationId?: string;
  facilityId?: string;
  industryId?: string;
  toolId: string; // e.g. "MLD-PP-4CAV-08"
  toolingCode?: string;
  name: string;
  toolType: 'injection_mould' | 'stamping_die' | 'extrusion_die' | 'jig_fixture' | 'blow_mould' | string;
  toolingType?: string;
  damageRiskOnInterruption?: string;
  vendorOrManufacturer?: string;
  manufacturer: string;
  model?: string;
  material: string; // e.g. "Hardened Tool Steel H13", "P20 Pre-hardened"
  cavityCount: number;
  purchaseCostInr: number;
  currentReplacementCostInr: number;
  replacementCostInr?: number;
  typicalRepairCostInr?: number;
  repairCostEstimateInr: number;
  maintenanceCostInr: number;
  cleaningCostInr: number;
  cleaningLabourHours: number;
  cleaningCycleHours?: number;
  restartPurgeCostInr: number;
  expectedLifespanShots?: number;
  currentUsageShots?: number;
  amortizationPerUnitInr?: number;
  supplier: string;
  purchaseDate: string;
  status: VerificationStatus;
  sourceType?: string;
  sourceDocument?: string;
  evidenceDocumentIds: string[];
  validFrom?: string;
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  notes?: string;
}

export interface MaterialPriceConfig {
  id: string;
  organizationId?: string;
  facilityId?: string;
  industryId?: string;
  materialName: string; // e.g. "Polypropylene (PP) Homopolymer Grade H110MA"
  materialGradeOrSpec?: string;
  category?: 'raw_resin' | 'masterbatch' | 'additive' | 'packaging' | 'lubricant' | 'chemical' | string;
  currentPricePerUnitInr: number;
  contractPricePerUnitInr?: number;
  scrapSalvagePricePerUnitInr?: number;
  normalScrapRatePercent?: number;
  isPrimaryRawMaterial?: boolean;
  supplierName?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  sourceType?: string;
  sourceDocument?: string;
  unit: string; // 'kg', 'ton', 'litre', 'unit'
  suppliers: SupplierQuoteItem[];
  preferredSupplierId?: string;
  status: VerificationStatus;
  evidenceDocumentIds: string[];
  validFrom: string;
  validUntil?: string | null;
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  notes?: string;
}

export interface ProductionRateConfig {
  id: string;
  organizationId?: string;
  industryId?: string;
  productName: string;
  productCode?: string;
  lineName?: string;
  productionLineId: string;
  facilityId: string;
  unitsPerHour: number;
  unitsPerShift: number;
  workingDaysPerMonth: number;
  cycleTimeSeconds?: number;
  typicalHourlyGrossRevenueInr?: number;
  typicalHourlyMarginInr?: number;
  sellingPricePerUnitInr: number;
  variableProductionCostPerUnitInr: number;
  contributionMarginPerUnitInr: number; // sellingPrice - variableCost
  contributionMarginPercent: number;
  normalScrapRatePercent: number; // Baseline expected e.g. 2.0%
  status: VerificationStatus;
  sourceType?: string;
  sourceDocument?: string;
  evidenceDocumentIds: string[];
  validFrom: string;
  templateSuggestedValue?: number;
  isManualOverride?: boolean;
  notes?: string;
}

export interface ValueHistoryEntry {
  id: string;
  organizationId?: string;
  facilityId?: string;
  costItemId: string;
  costItemName: string;
  category: CostCategory;
  previousValue: number;
  newValue: number;
  unit: string;
  validFrom: string;
  validUntil: string;
  changeReason: string;
  sourceDocument?: string;
  evidenceDocumentId?: string;
  changedBy: string;
  recordedAt: string;
}

export interface CalculationTraceItem {
  id: string;
  label: string;
  category: CostCategory;
  quantityOrFactor: string; // e.g. "3.5 hrs x 18 workers" or "45 kg"
  unitPriceOrRate: number;
  unit: string;
  totalInr: number;
  status: VerificationStatus;
  sourceType: string;
  sourceDocumentName?: string;
  documentDate?: string;
  supplierOrVendor?: string;
  evidenceDocumentId?: string;
  notes?: string;
  isSubtraction?: boolean;
}

export interface NetEconomicImpactSummary {
  incidentId: string;
  facilityId: string;
  outageDurationHours: number;
  
  // Gross Economic Impact Breakdown (Documented Actuals vs System Estimates)
  grossEconomicImpactInr: number;
  documentedActualImpactInr: number;
  estimatedImpactInr: number;
  evidenceCoveragePercent: number; // % of total impact supported by evidence
  
  // Itemized Trace Elements
  traceItems: CalculationTraceItem[];
  
  // Offset & Recovery Balance Sheet
  avoidedVariableCostsInr: number; // e.g. saved electricity bill during outage
  additionalMitigationCostsInr: number; // e.g. temporary chiller hire
  potentialInsuranceRecoveryInr: number; // based on documented policy conditions
  actualSettledInr: number; // realized payment
  unrecoveredSelfBorneLossInr: number; // Gross - Avoided - Recovered
  
  calculatedAt: string;
  isFinal: boolean;
}
