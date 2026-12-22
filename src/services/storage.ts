/**
 * PowerGuard India - Master Storage & State Service
 * 
 * Provides robust client-side persistence, realistic seed data,
 * 5 reference insurance policies, facilities, production lines,
 * claims engine, and file evidence management.
 */

import {
  User,
  ElectricityConnection,
  Organization,
  Facility,
  ProductionLine,
  OutageReport,
  OutageStatus,
  OutageEvidence,
  InsurancePolicy,
  FinancialImpact,
  ClaimAssessment,
  NotificationItem,
  AuditLogEntry,
  CompensationRule,
  ReliabilityMetric,
  DatasetRegistryItem
} from '../types';
import { 
  OrganizationBusinessProfile, 
  ComprehensiveOutageImpact, 
  IndustryProfile 
} from '../types/industry';

const STORAGE_KEYS = {
  CURRENT_USER: 'powerguard_current_user',
  USERS: 'powerguard_users',
  ORGANIZATIONS: 'powerguard_organizations',
  ACTIVE_ORG_ID: 'powerguard_active_org_id',
  CONNECTIONS: 'powerguard_connections',
  FACILITIES: 'powerguard_facilities',
  PRODUCTION_LINES: 'powerguard_production_lines',
  OUTAGES: 'powerguard_outages',
  EVIDENCE: 'powerguard_evidence',
  POLICIES: 'powerguard_policies',
  CLAIMS: 'powerguard_claims',
  FINANCIAL_IMPACTS: 'powerguard_financial_impacts',
  COMPREHENSIVE_IMPACTS: 'powerguard_comprehensive_impacts',
  BUSINESS_PROFILE: 'powerguard_business_profile',
  CUSTOM_INDUSTRIES: 'powerguard_custom_industries',
  ACTIVE_FACILITY_ID: 'powerguard_active_facility_id',
  NOTIFICATIONS: 'powerguard_notifications',
  AUDIT_LOGS: 'powerguard_audit_logs',
  INIT_FLAG: 'powerguard_master_initialized_v3'
};

export const SEED_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-apex-01',
    name: 'Apex Precision Engineering Ltd',
    code: 'ORG-APEX',
    industryCategory: 'Manufacturing & Industrial Engineering',
    primaryContact: 'Rajesh Varma (CFO)',
    email: 'cfo@apexprecision.in',
    city: 'Bengaluru',
    state: 'Karnataka',
    createdAt: '2024-01-15T09:00:00Z'
  },
  {
    id: 'org-pharma-02',
    name: 'MedVantage Life Sciences Pvt Ltd',
    code: 'ORG-MEDV',
    industryCategory: 'Pharmaceutical & Bio-Formulations',
    primaryContact: 'Dr. Arishta Sen (VP Ops)',
    email: 'operations@medvantage.in',
    city: 'Bengaluru',
    state: 'Karnataka',
    createdAt: '2024-03-20T10:30:00Z'
  },
  {
    id: 'org-cold-03',
    name: 'Sahyadri Cold Chain Logistics Ltd',
    code: 'ORG-SAHY',
    industryCategory: 'Temperature-Controlled Logistics & Cold Storage',
    primaryContact: 'Manoj Jadhav (Plant Head)',
    email: 'plant@sahyadricoldchain.com',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    createdAt: '2024-05-10T11:00:00Z'
  },
  {
    id: 'org-cloud-04',
    name: 'CloudNine Infrastructure Networks Pvt Ltd',
    code: 'ORG-CNINE',
    industryCategory: 'Critical IT & Data Center Infrastructure',
    primaryContact: 'Vikram Rao (Director Infrastructure)',
    email: 'infra@cloudnine-dc.in',
    city: 'Hyderabad',
    state: 'Telangana',
    createdAt: '2024-06-01T08:00:00Z'
  }
];

export const SEED_BUSINESS_PROFILE: OrganizationBusinessProfile = {
  id: 'biz-prof-01',
  userId: 'usr-101',
  sectionA: {
    organizationName: 'Bharat Precision Industrial Group Pvt. Ltd.',
    industry: 'automotive',
    subIndustry: 'Precision Powertrain & Polymer Components',
    facilityCount: 5,
    employeeCount: 380,
    shiftCount: 3,
    operatingHoursPerDay: 24,
    workingDaysPerMonth: 26
  },
  sectionB: {
    electricityProvider: 'BESCOM / MSEDCL / TSSPDCL',
    connectionType: 'HT_Industrial',
    sanctionedLoadKw: 1200,
    contractDemandKva: 1500,
    avgElectricityCostPerKwh: 9.2,
    peakElectricityCostPerKwh: 12.8,
    monthlyElectricityBillInr: 1850000,
    generatorAvailable: true,
    generatorCapacityKva: 750,
    generatorFuelCostPerHour: 4500,
    upsAvailable: true,
    upsCapacityKva: 250,
    backupDurationMinutes: 30
  },
  sectionC: {
    productionLinesCount: 5,
    primaryProductName: 'Precision Automotive Components & Injection Mouldings',
    unitsPerHour: 120,
    unitsPerShift: 960,
    productSellingPriceInr: 1250,
    productionCostPerUnitInr: 450,
    rawMaterialCostPerUnitInr: 280,
    directLabourCostPerUnitInr: 95,
    energyCostPerUnitInr: 45,
    contributionMarginPercent: 64
  },
  sectionD: {
    workerCount: 240,
    avgHourlyWageInr: 320,
    shiftLabourCostInr: 25600,
    overtimeRateMultiplier: 1.5,
    contractLabourCostInr: 180000,
    idleLabourCostPerHourInr: 3500
  },
  sectionE: {
    equipmentList: [
      {
        id: 'eq-cfg-01',
        name: '5-Axis CNC Transmission Machining Center',
        purchaseCostInr: 18000000,
        replacementCostInr: 22000000,
        repairCostEstimateInr: 450000,
        averageRestartHours: 3.5,
        criticality: 'critical',
        hasBackup: false
      },
      {
        id: 'eq-cfg-02',
        name: '500-Ton Servo-Hydraulic Injection Moulding Machine',
        purchaseCostInr: 12000000,
        replacementCostInr: 14500000,
        repairCostEstimateInr: 280000,
        averageRestartHours: 2.5,
        criticality: 'critical',
        hasBackup: false
      },
      {
        id: 'eq-cfg-03',
        name: 'Ammonia Screw Compressor Chiller (200 TR)',
        purchaseCostInr: 16000000,
        replacementCostInr: 19500000,
        repairCostEstimateInr: 350000,
        averageRestartHours: 1.5,
        criticality: 'critical',
        hasBackup: true
      }
    ]
  },
  sectionF: {
    averageRestartHours: 2.5,
    averageCleaningHours: 3.0,
    averageSetupHours: 1.5,
    scrapPercentage: 6.0,
    spoilagePercentage: 4.5,
    emergencyOperatingCostPerHour: 5500,
    alternativeProductionCostPerHour: 12000,
    emergencyRepairReserveInr: 250000,
    additionalTransportationCostInr: 65000
  },
  sectionG: {
    monthlyRentInr: 450000,
    monthlySalariesInr: 1850000,
    monthlyMaintenanceInr: 220000,
    securityExpenseInr: 85000,
    cleaningAndFacilityMaintenanceInr: 65000,
    insurancePremiumMonthlyInr: 95000,
    administrativeOverheadInr: 120000,
    otherOperatingCostsInr: 75000
  },
  updatedAt: new Date().toISOString()
};

// -------------------------------------------------------------
// SEED USERS WITH EXPANDED ROLES
// -------------------------------------------------------------
export const SEED_USERS: User[] = [
  {
    id: 'usr-101',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    mobile: '+91 98450 12345',
    role: 'business_owner',
    state: 'Karnataka',
    city: 'Bengaluru',
    preferredLanguage: 'English',
    organizationName: 'Bharat Precision Auto Parts Pvt. Ltd.',
    createdAt: '2026-08-15T09:00:00Z',
    updatedAt: '2026-09-20T11:30:00Z'
  },
  {
    id: 'usr-102',
    name: 'Vikramaditya Sen',
    email: 'vikram.sen@precisionauto.in',
    mobile: '+91 98450 67890',
    role: 'operations_manager',
    state: 'Karnataka',
    city: 'Bengaluru',
    preferredLanguage: 'English',
    organizationName: 'Bharat Precision Auto Parts Pvt. Ltd.',
    createdAt: '2026-08-20T10:00:00Z',
    updatedAt: '2026-09-21T14:00:00Z'
  },
  {
    id: 'usr-103',
    name: 'Ananya Deshmukh',
    email: 'ananya.finance@precisionauto.in',
    mobile: '+91 98220 54321',
    role: 'finance_manager',
    state: 'Maharashtra',
    city: 'Pune',
    preferredLanguage: 'English',
    organizationName: 'Bharat Precision Auto Parts Pvt. Ltd.',
    createdAt: '2026-08-22T11:30:00Z',
    updatedAt: '2026-09-23T09:15:00Z'
  },
  {
    id: 'usr-104',
    name: 'Suresh Menon',
    email: 'suresh.claims@insuranceadvisory.in',
    mobile: '+91 98800 11223',
    role: 'insurance_officer',
    state: 'Karnataka',
    city: 'Bengaluru',
    preferredLanguage: 'English',
    organizationName: 'Industrial Risk & Insurance Advisors',
    createdAt: '2026-08-25T14:00:00Z',
    updatedAt: '2026-09-24T16:30:00Z'
  },
  {
    id: 'usr-admin-1',
    name: 'Arun Iyer (Grid Compliance)',
    email: 'arun.compliance@powerguard.in',
    mobile: '+91 99000 88776',
    role: 'admin',
    state: 'Karnataka',
    city: 'Bengaluru',
    preferredLanguage: 'English',
    organizationName: 'Central Electricity Regulatory Cell',
    createdAt: '2026-07-01T08:00:00Z',
    updatedAt: '2026-09-25T16:00:00Z'
  }
];

// -------------------------------------------------------------
// SEED FACILITIES & INDUSTRIAL PRODUCTION LINES (MULTI-INDUSTRY)
// -------------------------------------------------------------
export const SEED_FACILITIES: Facility[] = [
  {
    id: 'fac-nashik-plast',
    userId: 'usr-101',
    organizationId: 'org-apex-01',
    organizationName: 'Apex Precision Engineering Ltd',
    name: 'Plant 2 — Nashik Precision Injection Moulding Works',
    industryId: 'plastic_injection',
    type: 'manufacturing_plant',
    address: 'MIDC Ambad Industrial Estate, Plot C-12',
    city: 'Nashik',
    state: 'Maharashtra',
    connectionIds: ['conn-nashik-02'],
    primaryDiscom: 'MSEDCL (Maharashtra State Electricity Distribution Co.)',
    sanctionedLoadKw: 380,
    operatingShiftsPerDay: 3
  },
  {
    id: 'fac-blr-01',
    userId: 'usr-101',
    organizationId: 'org-apex-01',
    organizationName: 'Apex Precision Engineering Ltd',
    name: 'Plant 1 — Peenya Industrial Heavy Machining',
    industryId: 'automotive',
    type: 'manufacturing_plant',
    address: 'Plot 48-B, 2nd Stage, Peenya Industrial Area',
    city: 'Bengaluru',
    state: 'Karnataka',
    connectionIds: ['conn-peenya-01'],
    primaryDiscom: 'BESCOM (Bangalore Electricity Supply Company)',
    sanctionedLoadKw: 450,
    operatingShiftsPerDay: 3
  },
  {
    id: 'fac-blr-pharma',
    userId: 'usr-101',
    organizationId: 'org-pharma-02',
    organizationName: 'MedVantage Life Sciences Pvt Ltd',
    name: 'Facility 5 — Bengaluru Bio-Pharma Sterile Formulations',
    industryId: 'pharmaceutical',
    type: 'manufacturing_plant',
    address: 'Bommasandra Industrial Area, Phase 4',
    city: 'Bengaluru',
    state: 'Karnataka',
    connectionIds: ['conn-pharma-05'],
    primaryDiscom: 'BESCOM (Bangalore Electricity Supply Company)',
    sanctionedLoadKw: 600,
    operatingShiftsPerDay: 3
  },
  {
    id: 'fac-mum-cold',
    userId: 'usr-101',
    organizationId: 'org-cold-03',
    organizationName: 'Sahyadri Cold Chain Logistics Ltd',
    name: 'Facility 3 — Mumbai Central Multi-Commodity Cold Chain',
    industryId: 'cold_storage',
    type: 'warehouse',
    address: 'Sector 19, Vashi Cold Storage Terminal',
    city: 'Navi Mumbai',
    state: 'Maharashtra',
    connectionIds: ['conn-mum-03'],
    primaryDiscom: 'MSEDCL (Maharashtra State Electricity Distribution Co.)',
    sanctionedLoadKw: 550,
    operatingShiftsPerDay: 3
  },
  {
    id: 'fac-hyd-dc',
    userId: 'usr-101',
    organizationId: 'org-cloud-04',
    organizationName: 'CloudNine Infrastructure Networks Pvt Ltd',
    name: 'Facility 4 — Hyderabad CyberPark Tier-III Cloud Facility',
    industryId: 'data_centre',
    type: 'data_center',
    address: 'HITEC City Phase 2, Madhapur',
    city: 'Hyderabad',
    state: 'Telangana',
    connectionIds: ['conn-hyd-04'],
    primaryDiscom: 'TSSPDCL (Southern Power Distribution Co. of Telangana)',
    sanctionedLoadKw: 1200,
    operatingShiftsPerDay: 3
  }
];

export const SEED_PRODUCTION_LINES: ProductionLine[] = [
  {
    id: 'line-auto-01',
    facilityId: 'fac-blr-01',
    name: 'CNC Transmission Gears & Pinion Assembly Line',
    productsPerHour: 1.0, // High-value precision unit: 1 per hour
    productUnitValueInr: 100000, // ₹1,00,000 per unit
    operatingHoursPerDay: 24,
    grossMarginPercent: 65, // 65% profit margin
    idledLabourCostPerHour: 3500, // ₹3,500/hr standing crew cost
    spoilageCostPerHour: 4000, // ₹4,000/hr heat-treat batch spoilage
    restartCostInr: 25000, // ₹25,000 flat machine purging & calibration
    backupGeneratorCostPerHour: 4500 // ₹4,500/hr diesel gen runtime
  },
  {
    id: 'line-plast-01',
    facilityId: 'fac-nashik-plast',
    name: 'Line 1: 500T Hot-Runner Precision Moulding Cell',
    productsPerHour: 120.0,
    productUnitValueInr: 450,
    operatingHoursPerDay: 24,
    grossMarginPercent: 58,
    idledLabourCostPerHour: 2800,
    spoilageCostPerHour: 6500, // Molten resin solidifies in runner
    restartCostInr: 32000, // Thermal soak & barrel purging
    backupGeneratorCostPerHour: 4200
  },
  {
    id: 'line-cold-01',
    facilityId: 'fac-mum-cold',
    name: 'Chamber A: Deep-Freeze Dairy & Seafood Rack (-22°C)',
    productsPerHour: 15.0, // Tons handled/hr
    productUnitValueInr: 35000,
    operatingHoursPerDay: 24,
    grossMarginPercent: 70,
    idledLabourCostPerHour: 1800,
    spoilageCostPerHour: 12000, // Excursion spoilage risk
    restartCostInr: 18000,
    backupGeneratorCostPerHour: 5200
  },
  {
    id: 'line-dc-01',
    facilityId: 'fac-hyd-dc',
    name: 'Server Hall 1: Tier-III 100-Rack Dedicated Compute Pod',
    productsPerHour: 100.0, // Rack-hours / services
    productUnitValueInr: 1800,
    operatingHoursPerDay: 24,
    grossMarginPercent: 82,
    idledLabourCostPerHour: 4500,
    spoilageCostPerHour: 0,
    restartCostInr: 35000,
    backupGeneratorCostPerHour: 6800
  },
  {
    id: 'line-pharma-01',
    facilityId: 'fac-blr-pharma',
    name: 'Sterile Aseptic Vial Lyophilization & Filling Suite',
    productsPerHour: 250.0,
    productUnitValueInr: 850,
    operatingHoursPerDay: 24,
    grossMarginPercent: 75,
    idledLabourCostPerHour: 5500,
    spoilageCostPerHour: 25000, // Cleanroom batch loss
    restartCostInr: 85000, // Sterilization & 4h particle testing
    backupGeneratorCostPerHour: 5800
  }
];

// -------------------------------------------------------------
// SEED ELECTRICITY CONNECTIONS
// -------------------------------------------------------------
export const SEED_CONNECTIONS: ElectricityConnection[] = [
  {
    id: 'conn-peenya-01',
    userId: 'usr-101',
    facilityId: 'fac-blr-01',
    consumerName: 'Bharat Precision Auto Parts Pvt. Ltd.',
    consumerNumber: 'BESCOM-HT-8829104',
    meterNumber: 'MTR-KA-HT-9921',
    discom: 'BESCOM (Bangalore Electricity Supply Company)',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    area: 'Peenya Industrial Area 2nd Stage',
    address: 'Plot 48-B, 2nd Stage, Peenya Industrial Area, Bengaluru - 560058',
    connectionType: 'industrial',
    tariffCategory: 'HT-2(a) Industrial High Tension',
    sanctionedLoadKw: 450.0,
    contractDemandKva: 500.0,
    status: 'active',
    substationId: 'SS-PEENYA-66KV',
    feederId: 'FDR-PEENYA-11KV-07',
    createdAt: '2026-01-10T10:00:00Z',
    updatedAt: '2026-08-16T10:00:00Z'
  },
  {
    id: 'conn-wf-02',
    userId: 'usr-101',
    facilityId: 'fac-blr-02',
    consumerName: 'Bharat Precision Finishing Div',
    consumerNumber: 'BESCOM-LT-5510294',
    meterNumber: 'MTR-KA-LT-4412',
    discom: 'BESCOM (Bangalore Electricity Supply Company)',
    state: 'Karnataka',
    district: 'Bengaluru Urban',
    city: 'Bengaluru',
    area: 'Whitefield EPIP Zone',
    address: 'EPIP Zone, Phase 1, Whitefield, Bengaluru - 560066',
    connectionType: 'commercial',
    tariffCategory: 'LT-3 Commercial / Light Industrial',
    sanctionedLoadKw: 180.0,
    status: 'active',
    substationId: 'SS-ITPL-66KV',
    feederId: 'FDR-EPIP-11KV-02',
    createdAt: '2026-02-15T12:00:00Z',
    updatedAt: '2026-08-20T12:00:00Z'
  },
  {
    id: 'conn-del-01',
    userId: 'usr-101',
    consumerName: 'Delhi Central Distribution Hub',
    consumerNumber: 'TPDDL-CA-9938102',
    meterNumber: 'MTR-DL-88219',
    discom: 'Tata Power DDL (Delhi)',
    state: 'Delhi',
    district: 'North West Delhi',
    city: 'Delhi',
    area: 'Wazirpur Industrial Area',
    address: 'B-14 Wazirpur Industrial Area, New Delhi - 110052',
    connectionType: 'industrial',
    tariffCategory: 'SIP Industrial',
    sanctionedLoadKw: 120.0,
    status: 'active',
    substationId: 'SS-WAZIRPUR-33KV',
    feederId: 'FDR-WZR-11KV-01',
    createdAt: '2026-03-01T09:00:00Z',
    updatedAt: '2026-08-22T09:00:00Z'
  }
];

// -------------------------------------------------------------
// FIVE REFERENCE INSURANCE POLICIES
// -------------------------------------------------------------
export const SEED_INSURANCE_POLICIES: InsurancePolicy[] = [
  {
    id: 'pol-tata-aig-sookshma',
    insurer: 'Tata AIG General Insurance Co. Ltd.',
    policyName: 'Tata AIG Business Guard Sookshma',
    country: 'India',
    policyType: 'business_guard_sookshma',
    version: 'TAGI-BG-SKM-2022-V2',
    effectiveDate: '2025-04-01',
    sourceDocument: 'Tata AIG Business Guard Sookshma Policy Wording (IRDAI/NL-HLT/TAGI/P-P/V.I/2021)',
    sourcePage: 'Section IV, Consequential Loss Extensions, Clauses 7 & 12 (Pages 18-22)',
    summary: 'Tailored commercial property & business interruption for small & micro enterprises. Covers interruption resulting from failure of public electric supply originating from public utility substation directly supplying the premises.',
    businessInterruptionCovered: true,
    electricSupplyInterruptionCovered: true,
    machineryLossCovered: false,
    serviceInterruptionCovered: true,
    waitingPeriodHours: 12,
    waitingPeriodDescription: '12 Hours continuous failure required. Interruption under 12h is excluded under Clause 7(b).',
    deductibleInr: 25000,
    deductibleDescription: '₹25,000 or 5% of admissible claim amount, whichever is higher.',
    coverageLimitInr: 1500000, // ₹15 Lakhs
    indemnityPeriodDays: 90,
    physicalDamageRequired: false,
    triggers: [
      'Failure of public electric supply originating from public utility substation directly feeding insured premises',
      'Accidental physical damage to transformers or switchgear at supplying substation',
      'Overhead 11kV/33kV distribution line collapse within 5km radius'
    ],
    exclusions: [
      'Deliberate or pre-announced scheduled load shedding notified by distribution licensee',
      'Grid frequency fluctuations below 48.5Hz without physical damage to supplying substation',
      'Total interruption duration under 12 continuous hours',
      'Non-payment of electricity bill leading to licensee disconnection'
    ],
    evidenceRequirements: [
      'Official DISCOM outage docket number / letter confirming feeder failure',
      'Electricity smart meter photograph showing zero voltage / unpowered display',
      'Shift production log showing idle plant lines',
      'Chartered Accountant certified statement of continuing standing charges'
    ],
    calculationMethod: 'Eligible Loss = (Gross Profit Lost + Continuing Standing Charges) - (Deductible ₹25,000), capped at Policy Limit ₹15,00,000.',
    claimWorkflowSteps: [
      'Notification to Tata AIG within 48 hours of outage inception',
      'Submission of DISCOM intimation certificate and outage time confirmation',
      'Appointment of independent IRDAI surveyor',
      'Loss assessment and adjusted claim disbursement within 30 days of survey'
    ],
    verificationStatus: 'user_verified',
    verifiedBy: 'Suresh Menon (Lic. Surveyor)',
    verifiedAt: '2026-08-15'
  },
  {
    id: 'pol-icici-service-interruption',
    insurer: 'ICICI Lombard General Insurance Co. Ltd.',
    policyName: 'ICICI Lombard Service Interruption Time Element Endorsement',
    country: 'India',
    policyType: 'service_interruption',
    version: 'ICICI-IAR-SOP-TIME-2023',
    effectiveDate: '2025-06-01',
    sourceDocument: 'ICICI Lombard Industrial All Risks (IAR) Policy Schedule & Service Interruption Clause',
    sourcePage: 'Endorsement Clause 14 (Pages 34-37)',
    summary: 'Comprehensive service interruption coverage for industrial plants. Covers actual loss sustained and extra expense resulting from incoming electricity, gas, water, or steam supply failure caused by accidental damage to supplying utility facility.',
    businessInterruptionCovered: true,
    electricSupplyInterruptionCovered: true,
    machineryLossCovered: false,
    serviceInterruptionCovered: true,
    waitingPeriodHours: 24, // IMPORTANT: Published wording explicitly requires > 24 hours!
    waitingPeriodDescription: 'STRICT 24-HOUR WAITING PERIOD. Outage must exceed 24 continuous hours. No coverage is triggered for 1-hour to 23-hour outages.',
    deductibleInr: 100000,
    deductibleDescription: '₹1,00,000 flat time/monetary deductible applied to net assessed loss.',
    coverageLimitInr: 5000000, // ₹50 Lakhs
    indemnityPeriodDays: 60,
    physicalDamageRequired: false,
    triggers: [
      'Incoming electrical service interruption exceeding 24 continuous hours',
      'Accidental physical damage to transmission lines, substations, or generating stations of the public electricity supplier',
      'Total loss of incoming three-phase supply halting plant production'
    ],
    exclusions: [
      'Interruption lasting 24 hours or less (Strict Threshold Exclusion)',
      'Rotational rolling power cuts instituted by State Load Despatch Centre (SLDC)',
      'Interruption caused by internal consumer transformer fault without utility line failure',
      'Consequential damage to computer software or unbacked digital data'
    ],
    evidenceRequirements: [
      'Certified substation tripping record from DISCOM Executive Engineer',
      'PowerGuard tamper-evident corroboration dossier with neighbor confirmation',
      'Daily production output records comparing 30-day baseline vs outage day',
      'Invoices for diesel generator fuel purchased during prolonged interruption'
    ],
    calculationMethod: 'Eligible Loss = (Net Revenue Loss + Increased Cost of Working [e.g. Generator Fuel]) - (Deductible ₹1,00,000), capped at Policy Limit ₹50,00,000.',
    claimWorkflowSteps: [
      'Immediate claim registration on ICICI Lombard portal with incident ID',
      'Upload of 24h+ outage proof and production downtime logs',
      'Surveyor site inspection and verification of feeder line restore time',
      'Review of financial P&L and final claim settlement'
    ],
    verificationStatus: 'user_verified',
    verifiedBy: 'Ananya Deshmukh (Finance Head)',
    verifiedAt: '2026-08-20'
  },
  {
    id: 'pol-nia-flop',
    insurer: 'The New India Assurance Co. Ltd.',
    policyName: 'New India Assurance Consequential Loss (Fire) / Loss of Profit',
    country: 'India',
    policyType: 'fire_loss_of_profit',
    version: 'NIA-FLOP-STD-2021',
    effectiveDate: '2025-01-01',
    sourceDocument: 'New India Assurance Standard Fire and Special Perils Consequential Loss Policy Form',
    sourcePage: 'Clause 4 & Public Utilities Extension Specification C (Pages 12-15)',
    summary: 'Traditional industrial business interruption policy. Covers loss of gross profit resulting from interruption of business ONLY when caused by covered physical damage/peril (Fire, Lightning, Explosion, Storm) to premises or public power station. Pure power blackouts WITHOUT physical damage are NOT covered.',
    businessInterruptionCovered: true,
    electricSupplyInterruptionCovered: false, // Conditional only on fire/physical damage
    machineryLossCovered: false,
    serviceInterruptionCovered: false,
    waitingPeriodHours: 48,
    waitingPeriodDescription: '48 Hours or 7 days standard time excess as configured in schedule.',
    deductibleInr: 150000,
    deductibleDescription: '7 days average gross profit or ₹1,50,000, whichever is higher.',
    coverageLimitInr: 7500000, // ₹75 Lakhs
    indemnityPeriodDays: 180,
    physicalDamageRequired: true, // STRICT PHYSICAL DAMAGE PERIL REQUIREMENT
    triggers: [
      'Destruction of insured property or public power station by Fire, Explosion, Aircraft damage, Lightning or Flooding',
      'Material damage proviso: Property damage claim must be admitted before FLOP claim is considered'
    ],
    exclusions: [
      'Grid outage or blackout without accompanying physical fire or explosion',
      'Substation failure caused by normal wear and tear or aging transformer oil',
      'Short circuit arc without ensuing fire spread'
    ],
    evidenceRequirements: [
      'Fire Brigade First Information Report (FIR) / Electrical Inspectorate Report',
      'Admitted Material Damage Property Claim Number',
      'Audited balance sheet, trading account, and monthly GST sales returns',
      'Surveyor certification of reduction in turnover'
    ],
    calculationMethod: 'Eligible Loss = Rate of Gross Profit × Reduction in Turnover + Increased Cost of Working - Deductible ₹1,50,000, subject to underinsurance average clause.',
    claimWorkflowSteps: [
      'Formal claim notice with Material Damage reference',
      'Appointment of Senior Joint Loss Adjuster',
      'Audit of turnover, standing charges, and gross margin accounts',
      'Claim approval by NIA Regional Claims Committee'
    ],
    verificationStatus: 'user_verified',
    verifiedBy: 'Suresh Menon (Lic. Surveyor)',
    verifiedAt: '2026-07-28'
  },
  {
    id: 'pol-nia-mlop',
    insurer: 'The New India Assurance Co. Ltd.',
    policyName: 'New India Assurance Machinery Loss of Profit (MLOP)',
    country: 'India',
    policyType: 'machinery_loss_of_profit',
    version: 'NIA-ENGG-MLOP-2023',
    effectiveDate: '2025-03-15',
    sourceDocument: 'New India Assurance Machinery Loss of Profit Policy Wording (M-LOP-04)',
    sourcePage: 'General Conditions & Section 1 Breakdown Specification (Pages 26-29)',
    summary: 'Specialized engineering interruption coverage. Distinguishes power outages causing physical machinery breakdown (e.g. extreme voltage transient burning CNC spindle drive or transformer windings) from pure operational downtime. Covers loss of profit during repair period following indemnifiable machinery breakdown.',
    businessInterruptionCovered: true,
    electricSupplyInterruptionCovered: false,
    machineryLossCovered: true,
    serviceInterruptionCovered: false,
    waitingPeriodHours: 72,
    waitingPeriodDescription: '3 to 14 days time excess depending on machine classification (72h default).',
    deductibleInr: 200000,
    deductibleDescription: '₹2,00,000 or 14 days standard gross profit for critical CNC machinery.',
    coverageLimitInr: 4000000, // ₹40 Lakhs
    indemnityPeriodDays: 90,
    physicalDamageRequired: true, // REQUIRES SUDDEN MACHINERY BREAKDOWN
    triggers: [
      'Sudden and unforeseen physical damage to insured plant machinery caused by electrical surge or mechanical breakdown',
      'Burnt windings, exploded capacitor banks, or damaged CNC drives necessitating replacement',
      'Machinery Insurance (MB) claim must be admitted simultaneously'
    ],
    exclusions: [
      'Power blackout where machines remain completely undamaged upon electricity restoration',
      'Wear and tear, gradual deterioration, or lack of scheduled transformer oil change',
      'Failure of public utility supply if no plant machinery sustained physical burnout'
    ],
    evidenceRequirements: [
      'OEM technical breakdown report detailing voltage transient damage',
      'Photograph of burnt motor stator, charred PCB drive, or cracked insulator',
      'Repair purchase order, replacement part invoice, and technician timesheets',
      'Downtime ledger from machine stoppage to recalibration'
    ],
    calculationMethod: 'Eligible Loss = Loss of Gross Profit directly resulting from the machine downtime during repair period + Increased Cost of Working - Deductible ₹2,00,000.',
    claimWorkflowSteps: [
      'Intimation of breakdown within 24 hours of occurrence',
      'Onsite inspection by engineering loss assessor',
      'Repair verification and replacement part audit',
      'Financial assessment of production shortfall during repair'
    ],
    verificationStatus: 'user_verified',
    verifiedBy: 'Vikramaditya Sen (Plant Head)',
    verifiedAt: '2026-08-10'
  },
  {
    id: 'pol-travelers-utility',
    insurer: 'The Travelers Companies, Inc.',
    policyName: 'Travelers Business Income & Utility Services Interruption',
    country: 'United States',
    policyType: 'us_commercial_utility',
    version: 'TRV-CP-UTIL-TIME-2024',
    effectiveDate: '2025-01-01',
    sourceDocument: 'ISO Form CP 00 30 & Utility Services Time Element Endorsement CP 15 45 (US Reference Framework)',
    sourcePage: 'Endorsement CP 15 45 (Pages 4-9)',
    summary: 'International / US Reference Benchmark. Models Business Income and Extra Expense coverage resulting from off-premises utility service interruption (power, water, communication). Covers lost business income when off-premises utility property sustains direct physical damage from a covered cause of loss.',
    businessInterruptionCovered: true,
    electricSupplyInterruptionCovered: true,
    machineryLossCovered: false,
    serviceInterruptionCovered: true,
    waitingPeriodHours: 24, // 24 to 72 hours standard in US commercial
    waitingPeriodDescription: '24-hour waiting period standard. Does not apply if 0-hour waiting period endorsement is purchased.',
    deductibleInr: 415000, // Equivalent to $5,000 USD @ ₹83
    deductibleDescription: '$5,000 USD (~₹4,15,000 INR) standard business income deductible.',
    coverageLimitInr: 41500000, // Equivalent to $500,000 USD (~₹4.15 Crore INR)
    indemnityPeriodDays: 120,
    physicalDamageRequired: false, // Requires utility property damage, not on-premises damage
    triggers: [
      'Direct physical damage to utility transmission lines, substations or power grid by Covered Cause of Loss',
      'Service interruption exceeding 24 consecutive hours',
      'Off-premises utility facility within 50 miles providing service to described premises'
    ],
    exclusions: [
      'Interruption resulting from cyber attack or digital grid intrusion unless cyber endorsement active',
      'Overhead transmission line storm damage if overhead lines are excluded by schedule',
      'Brownouts or temporary phase voltage dips without full service interruption'
    ],
    evidenceRequirements: [
      'Public utility (NERC / ISO) service interruption declaration',
      'Certified forensic engineering report on substation damage',
      'Certified Public Accountant (CPA) projected business income report',
      'Payroll records of hourly workers idled during blackout'
    ],
    calculationMethod: 'Eligible Loss = (Net Business Income Loss + Necessary Extra Expense incurred to minimize suspension) - ($5,000 Deductible), capped at $500,000 Policy Limit.',
    claimWorkflowSteps: [
      'Prompt notice of loss to Travelers Commercial Claims center',
      'Submission of CPA audited business income worksheet',
      'Forensic evaluation of utility repair timeline',
      'Advance extra expense payment followed by final indemnity settlement'
    ],
    verificationStatus: 'user_verified',
    verifiedBy: 'Suresh Menon (International Lines)',
    verifiedAt: '2026-08-01'
  }
];

// -------------------------------------------------------------
// SEED OUTAGES (INCLUDING HIGH-VALUE 26-HOUR DEMO SCENARIO)
// -------------------------------------------------------------
export const SEED_OUTAGES: OutageReport[] = [
  {
    id: 'out-2026-0926-26h',
    userId: 'usr-101',
    connectionId: 'conn-peenya-01',
    facilityId: 'fac-blr-01',
    productionLineId: 'line-auto-01',
    outageType: 'complete_blackout',
    startTime: '2026-09-25T08:00:00Z',
    restorationTime: '2026-09-26T10:00:00Z', // 26 hours duration!
    durationMinutes: 1560, // 26 hours exactly
    description: 'Catastrophic 66kV/11kV power transformer explosion and oil fire at Peenya Substation. Total plant blackout halting all 3 CNC gear manufacturing shifts. Backup diesel generator operated for emergency lighting only.',
    status: 'restored',
    latitude: 13.0285,
    longitude: 77.5195,
    estimatedRestorationTime: '2026-09-26T09:30:00Z',
    corroboratedReportsCount: 28,
    incidentId: 'INC-PEENYA-HT-8820',
    voltageRecordedBeforeTrip: 242,
    substationTripped: 'SS-PEENYA-66KV',
    feederName: 'FDR-PEENYA-11KV-07',
    restorationNotes: 'BESCOM mobile trailer substation deployed to re-energize 11kV industrial feeder after 26 hours.',
    restorationVerifiedBy: 'Executive Engineer (Elec), BESCOM Peenya Division',
    createdAt: '2026-09-25T08:15:00Z',
    updatedAt: '2026-09-26T10:30:00Z'
  },
  {
    id: 'out-2026-0924-02h',
    userId: 'usr-101',
    connectionId: 'conn-peenya-01',
    facilityId: 'fac-blr-01',
    productionLineId: 'line-auto-01',
    outageType: 'partial_phase',
    startTime: '2026-09-24T14:00:00Z',
    restorationTime: '2026-09-24T16:00:00Z', // 2 hours duration!
    durationMinutes: 120, // 2 hours
    description: '11kV Feeder isolator jumper burnt. Single phase dropped causing CNC motor drives to trip on undervoltage. Plant idled for 2 hours.',
    status: 'restored',
    latitude: 13.0285,
    longitude: 77.5195,
    corroboratedReportsCount: 14,
    incidentId: 'INC-PEENYA-11KV-8812',
    substationTripped: 'SS-PEENYA-66KV',
    feederName: 'FDR-PEENYA-11KV-07',
    restorationNotes: 'Line staff replaced jumper connector at Pole #42.',
    createdAt: '2026-09-24T14:05:00Z',
    updatedAt: '2026-09-24T16:15:00Z'
  },
  {
    id: 'out-active-01',
    userId: 'usr-101',
    connectionId: 'conn-wf-02',
    facilityId: 'fac-blr-02',
    productionLineId: 'line-electronic-02',
    outageType: 'complete_blackout',
    startTime: new Date(Date.now() - 105 * 60000).toISOString(), // Ongoing 1h 45m
    restorationTime: null,
    durationMinutes: null,
    description: 'Substation circuit breaker tripped on earth fault. Whitefield SMT production lines halted.',
    status: 'in_progress',
    latitude: 12.9845,
    longitude: 77.7289,
    estimatedRestorationTime: new Date(Date.now() + 45 * 60000).toISOString(),
    corroboratedReportsCount: 8,
    incidentId: 'INC-WF-EPIP-04',
    substationTripped: 'SS-ITPL-66KV',
    feederName: 'FDR-EPIP-11KV-02',
    createdAt: new Date(Date.now() - 100 * 60000).toISOString(),
    updatedAt: new Date(Date.now() - 10 * 60000).toISOString()
  }
];

// -------------------------------------------------------------
// SEED FINANCIAL IMPACT CALCULATIONS
// -------------------------------------------------------------
export const SEED_FINANCIAL_IMPACTS: FinancialImpact[] = [
  {
    id: 'fi-26h-peenya',
    outageId: 'out-2026-0926-26h',
    productionLineId: 'line-auto-01',
    durationHours: 26.0,
    grossProductionUnitsLost: 26, // 1 unit/hr × 26 hrs
    grossProductionImpactInr: 2600000, // 26 × ₹1,00,000 = ₹26 Lakhs
    estimatedRevenueImpactInr: 2600000,
    estimatedProfitImpactInr: 1690000, // 65% of ₹26L
    standingChargesInr: 91000, // 26h × ₹3,500/hr
    spoilageLossInr: 104000, // 26h × ₹4,000/hr
    increasedCostOfWorkingInr: 65000, // Overtime catchup
    restartCostInr: 25000, // Flat calibration
    generatorFuelCostInr: 117000, // 26h × ₹4,500/hr
    totalEconomicImpactInr: 2092000, // Net estimated economic loss
    calculatedAt: '2026-09-26T11:00:00Z'
  },
  {
    id: 'fi-02h-peenya',
    outageId: 'out-2026-0924-02h',
    productionLineId: 'line-auto-01',
    durationHours: 2.0,
    grossProductionUnitsLost: 2,
    grossProductionImpactInr: 200000,
    estimatedRevenueImpactInr: 200000,
    estimatedProfitImpactInr: 130000,
    standingChargesInr: 7000,
    spoilageLossInr: 8000,
    increasedCostOfWorkingInr: 10000,
    restartCostInr: 25000,
    generatorFuelCostInr: 9000,
    totalEconomicImpactInr: 189000,
    calculatedAt: '2026-09-24T16:30:00Z'
  }
];

// -------------------------------------------------------------
// SEED REAL EVIDENCE REPOSITORY (Images, CSV, PDF, Docs)
// -------------------------------------------------------------
export const SEED_EVIDENCE: OutageEvidence[] = [
  {
    id: 'ev-peenya-meter-img',
    userId: 'usr-101',
    outageId: 'out-2026-0926-26h',
    connectionId: 'conn-peenya-01',
    category: 'outage_evidence',
    evidenceType: 'meter_photo',
    fileName: 'peenya_ht_meter_unpowered.jpg',
    fileSize: 21889,
    fileType: 'image/jpeg',
    fileUrl: '/documents/photos/peenya_ht_meter_unpowered.jpg',
    description: 'High-resolution photograph of Secure Premier 300 HT meter showing dark LCD and zero line current across R-Y-B phases.',
    uploadedAt: '2026-09-25T08:35:00Z',
    verificationStatus: 'verified',
    timestamp: '2026-09-25 08:32:10 IST',
    source: 'Onsite Security Supervisor Mobile'
  },
  {
    id: 'ev-peenya-docket-pdf',
    userId: 'usr-101',
    outageId: 'out-2026-0926-26h',
    connectionId: 'conn-peenya-01',
    category: 'outage_evidence',
    evidenceType: 'utility_complaint',
    fileName: 'bescom_complaint_acknowledgement_8820.pdf',
    fileSize: 480000,
    fileType: 'application/pdf',
    fileUrl: '/documents/outages/bescom_complaint_acknowledgement_8820.pdf',
    contentPreview: 'BESCOM Outage Docket #BESCOM-2026-0925-8820. Substation 66kV Peenya transformer failure confirmed at 08:00 hrs. Restoration elapsed 26h.',
    description: 'Official BESCOM 1912 docket printout recording 26-hour substation interruption.',
    uploadedAt: '2026-09-25T09:00:00Z',
    verificationStatus: 'verified',
    timestamp: '2026-09-25 08:48:00 IST',
    source: 'BESCOM Portal Online Receipt'
  },
  {
    id: 'ev-peenya-prod-csv',
    userId: 'usr-101',
    outageId: 'out-2026-0926-26h',
    category: 'production_evidence',
    evidenceType: 'production_log',
    fileName: 'shift_hourly_output_line1_20260925.csv',
    fileSize: 18500,
    fileType: 'text/csv',
    fileUrl: '/documents/production/shift_hourly_output_line1_20260925.csv',
    contentPreview: `Hour,Scheduled_Units,Actual_Units,Stoppage_Code,Remarks\n06:00-07:00,1200,1195,NORM,Normal Shift Start\n07:00-08:00,1200,1202,NORM,Normal Shift\n08:00-09:00,1200,0,PWR_OUT,Grid Blackout at 08:00\n09:00-10:00,1200,0,PWR_OUT,Plant Idled - No HT Supply`,
    description: 'SCADA ERP export recording exact zero output on CNC Line 1 across 26 hours.',
    uploadedAt: '2026-09-26T10:45:00Z',
    verificationStatus: 'verified',
    timestamp: '2026-09-26 10:40:00 IST',
    source: 'Factory MES / SCADA Database'
  },
  {
    id: 'ev-peenya-policy-doc',
    userId: 'usr-101',
    policyId: 'pol-icici-service-interruption',
    category: 'insurance_evidence',
    evidenceType: 'policy_schedule',
    fileName: 'icici_lombard_iar_policy_schedule_2025_26.pdf',
    fileSize: 1250000,
    fileType: 'application/pdf',
    fileUrl: '/documents/insurance/icici_lombard_iar_policy_schedule_2025_26.pdf',
    contentPreview: 'ICICI Lombard Industrial All Risks Policy #4001/IAR/8812903. Endorsement 14: Service Interruption Time Element (Waiting period 24h, Limit ₹50,00,000, Deductible ₹1,00,000).',
    description: 'Signed and stamped policy schedule with Endorsement 14 Service Interruption.',
    uploadedAt: '2026-08-20T11:00:00Z',
    verificationStatus: 'verified',
    source: 'Corporate Insurance Repository'
  },
  {
    id: 'ev-payroll-register',
    userId: 'usr-101',
    category: 'financial_evidence',
    evidenceType: 'payroll_ledger',
    fileName: 'Payroll_Register_Aug_2026_Certified.pdf',
    fileSize: 842000,
    fileType: 'application/pdf',
    fileUrl: '/documents/payroll/Payroll_Register_Aug_2026_Certified.pdf',
    contentPreview: 'Apex Precision Engineering Certified Payroll Register. Production Operator standard wage ₹285.00/hr, Supervisor ₹420.00/hr.',
    description: 'Statutory auditor certified payroll register establishing benchmark idle labour wage rates.',
    uploadedAt: '2026-09-01T10:15:00Z',
    verificationStatus: 'verified',
    source: 'Corporate Banking Gateway'
  },
  {
    id: 'ev-tooling-invoice',
    userId: 'usr-101',
    category: 'financial_evidence',
    evidenceType: 'capital_invoice',
    fileName: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    fileSize: 1240000,
    fileType: 'application/pdf',
    fileUrl: '/documents/invoices/Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    contentPreview: 'XYZ Precision Tooling Invoice INV-8821. 4-Cavity H13 Injection Mould (MLD-PP-4CAV-08) ₹5,80,000.00.',
    description: 'Capital invoice supporting mould replacement and tooling damage values.',
    uploadedAt: '2026-05-18T09:20:00Z',
    verificationStatus: 'verified',
    source: 'Accounts Payable Archive'
  },
  {
    id: 'ev-resin-invoice',
    userId: 'usr-101',
    category: 'financial_evidence',
    evidenceType: 'supplier_invoice',
    fileName: 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    fileSize: 490000,
    fileType: 'application/pdf',
    fileUrl: '/documents/invoices/Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    contentPreview: 'ABC Polymers Invoice ABC-GST-2026-0492. PP Homopolymer Resin H110MA 5000 kg @ ₹118.00/kg.',
    description: 'Raw material procurement invoice supporting polymer scrap calculations.',
    uploadedAt: '2026-08-22T11:45:00Z',
    verificationStatus: 'verified',
    source: 'Procurement SAP Ledger'
  },
  {
    id: 'ev-repair-bill',
    userId: 'usr-101',
    category: 'financial_evidence',
    evidenceType: 'repair_invoice',
    fileName: 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    fileSize: 620000,
    fileType: 'application/pdf',
    fileUrl: '/documents/invoices/Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    contentPreview: 'Apex Industrial Hydraulics Bill INV-20391. Emergency proportional valve and pump overhaul ₹2,80,000.00.',
    description: 'Emergency machinery repair invoice following grid voltage surge and trip.',
    uploadedAt: '2026-07-30T16:00:00Z',
    verificationStatus: 'verified',
    source: 'Maintenance Job Card Archive'
  }
];

// -------------------------------------------------------------
// SEED CLAIMS & CLAIM ASSESSMENTS
// -------------------------------------------------------------
export const SEED_CLAIMS: ClaimAssessment[] = [
  {
    id: 'clm-2026-peenya-01',
    claimNumber: 'CLM-2026-0926-PEENYA',
    outageId: 'out-2026-0926-26h',
    facilityId: 'fac-blr-01',
    policyId: 'pol-icici-service-interruption',
    userId: 'usr-101',
    status: 'ready_for_review',
    outageDurationHours: 26.0,
    outageCause: 'Peenya 66kV Substation transformer explosion and 11kV busbar destruction',
    economicImpactTotalInr: 2092000,
    waitingPeriodSatisfied: true, // 26h > 24h!
    waitingPeriodHours: 24,
    waitingPeriodNote: 'Satisfied: Outage duration of 26.0 hours exceeds the policy mandatory 24-hour waiting period threshold.',
    physicalDamageConditionSatisfied: true,
    physicalDamageNote: 'Utility substation sustained verifiable physical transformer burnout conforming to supplying utility facility damage.',
    eligibleFinancialLossInr: 1800000, // Assessed gross profit loss & increased cost of working
    deductibleInr: 100000, // ₹1,00,000 flat deductible
    lossAfterDeductibleInr: 1700000,
    policyLimitInr: 5000000, // ₹50,00,000 limit
    potentialClaimEstimateInr: 1700000, // MIN(₹17L, ₹50L) = ₹17,00,000
    regulatoryCompensationInr: 250, // KERC statutory compensation (capped at daily ₹250)
    regulatoryJurisdiction: 'Karnataka (KERC Clause 8)',
    potentialOverlapWarning: true,
    overlapDescription: 'Recovery Overlap Awareness: Regulatory compensation (₹250) represents a statutory performance penalty under KERC, whereas the insurance claim (₹17,00,000) indemnifies business interruption loss under ICICI Lombard Endorsement 14. Do not treat these amounts as additive without surveyor disclosure.',
    selfBorneLossInr: 392000, // ₹20,92,000 economic loss - ₹17,00,000 claim = ₹3,92,000 self-borne
    actualSettlementInr: null,
    evidenceIds: ['ev-peenya-meter-img', 'ev-peenya-docket-pdf', 'ev-peenya-prod-csv', 'ev-peenya-policy-doc'],
    evidenceCompletenessScore: 88, // 88% complete!
    presentEvidenceList: [
      'Electricity meter photograph showing dark display',
      'DISCOM 1912 failure docket acknowledgement',
      'SCADA / ERP shift production loss CSV log',
      'Insurer policy schedule & endorsement copy'
    ],
    missingEvidenceList: [
      'Executive Engineer official repair completion letter',
      'Audited GST sales return for the corresponding month'
    ],
    inconsistencyFlags: [],
    calculationBreakdown: [
      { step: 'Gross Production Lost', amount: 2600000, description: '26 units of CNC Gear Assembly @ ₹1,00,000/unit' },
      { step: 'Eligible Gross Margin Impact', amount: 1690000, description: '65% profit margin on 26 unproduced units' },
      { step: 'Necessary Generator Fuel Extra Expense', amount: 110000, description: 'Diesel generator runtime to prevent machine freezing' },
      { step: 'Total Assessed Covered Loss', amount: 1800000, description: 'Eligible Business Interruption Loss under Policy Clause 14' },
      { step: 'Applicable Policy Deductible', amount: 100000, description: 'Mandatory monetary deductible under Schedule', isSubtraction: true },
      { step: 'Net Potential Insurance Claim Estimate', amount: 1700000, description: 'Amount admissible before insurer loss adjustment' }
    ],
    disclaimer: 'This is an analytical estimate based on the supplied policy information, SCADA evidence, and financial inputs. Final coverage, admissible costs, and settlement amount are determined solely by ICICI Lombard General Insurance Co. Ltd. and appointed IRDAI surveyors.',
    createdAt: '2026-09-26T11:30:00Z',
    updatedAt: '2026-09-26T12:00:00Z'
  }
];

// -------------------------------------------------------------
// SEED NOTIFICATIONS & AUDIT LOGS
// -------------------------------------------------------------
export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-01',
    userId: 'usr-101',
    title: 'Insurance Claim Assessment Ready',
    message: 'Claim dossier #CLM-2026-0926-PEENYA prepared for 26-hour Peenya outage under ICICI Lombard Service Interruption. Potential estimate: ₹17,00,000.',
    type: 'claim_submitted',
    read: false,
    link: 'claims',
    relatedEntityId: 'clm-2026-peenya-01',
    createdAt: '2026-09-26T11:45:00Z'
  },
  {
    id: 'notif-02',
    userId: 'usr-101',
    title: 'Evidence Completeness at 88%',
    message: '4 evidentiary documents attached to Incident #out-2026-0926-26h. Missing: Executive Engineer repair confirmation letter.',
    type: 'evidence_uploaded',
    read: false,
    link: 'evidence',
    createdAt: '2026-09-26T11:15:00Z'
  },
  {
    id: 'notif-03',
    userId: 'usr-101',
    title: '26h Major Outage Restored',
    message: 'Power restored at Peenya Industrial Plant 1 after 26.0 hours. Total economic impact quantified at ₹20.92 Lakhs.',
    type: 'outage_restored',
    read: true,
    link: 'outage_details/out-2026-0926-26h',
    relatedEntityId: 'out-2026-0926-26h',
    createdAt: '2026-09-26T10:10:00Z'
  }
];

export const SEED_AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: 'log-01',
    userId: 'usr-101',
    action: 'CLAIM_ASSESSMENT_GENERATED',
    entityType: 'claim',
    entityId: 'clm-2026-peenya-01',
    timestamp: '2026-09-26T11:30:00Z',
    metadata: { potentialClaimInr: 1700000, policy: 'pol-icici-service-interruption' }
  },
  {
    id: 'log-02',
    userId: 'usr-101',
    action: 'EVIDENCE_UPLOADED_CSV',
    entityType: 'evidence',
    entityId: 'ev-peenya-prod-csv',
    timestamp: '2026-09-26T10:45:00Z',
    metadata: { fileName: 'shift_hourly_output_line1_20260925.csv', fileSize: 18500 }
  },
  {
    id: 'log-03',
    userId: 'usr-101',
    action: 'OUTAGE_MARKED_RESTORED',
    entityType: 'outage',
    entityId: 'out-2026-0926-26h',
    timestamp: '2026-09-26T10:00:00Z',
    metadata: { durationMinutes: 1560, durationHours: 26.0 }
  }
];

export const SEED_COMPENSATION_RULES: CompensationRule[] = [
  {
    id: 'rule-derc-01',
    sercJurisdiction: 'Delhi (DERC)',
    regulationRef: 'Delhi Electricity Regulatory Commission (Supply Code and Performance Standards) Regulations 2017, Regulation 24',
    minOutageHoursForCompensation: 2,
    ratePerHourInr: 50,
    dailyMaximumInr: 200,
    effectiveDate: '2017-09-01',
    status: 'active'
  },
  {
    id: 'rule-kerc-02',
    sercJurisdiction: 'Karnataka (KERC)',
    regulationRef: 'KERC (Guaranteed Standards of Performance and Licensees Standard of Performance) Regulations, Clause 8',
    minOutageHoursForCompensation: 4,
    ratePerHourInr: 50,
    dailyMaximumInr: 250,
    effectiveDate: '2020-11-15',
    status: 'active'
  },
  {
    id: 'rule-merc-03',
    sercJurisdiction: 'Maharashtra (MERC)',
    regulationRef: 'MERC (Standards of Performance of Distribution Licensees, Period for Giving Supply and Determination of Compensation) Regulations 2021',
    minOutageHoursForCompensation: 4,
    ratePerHourInr: 100,
    dailyMaximumInr: 500,
    effectiveDate: '2021-03-01',
    status: 'active'
  },
  {
    id: 'rule-national-04',
    sercJurisdiction: 'Central / National (Ministry of Power)',
    regulationRef: 'Electricity (Rights of Consumers) Rules 2020, Rule 10 - Reliability of Supply and Compensation',
    minOutageHoursForCompensation: 6,
    ratePerHourInr: 50,
    dailyMaximumInr: 300,
    effectiveDate: '2020-12-31',
    status: 'active'
  }
];

export const SEED_RELIABILITY_METRICS: ReliabilityMetric[] = [
  {
    discom: 'BESCOM (Karnataka)',
    period: '2026-Q1',
    saidiHours: 18.4,
    saifiCount: 14.2,
    caidiHours: 1.3,
    benchmarkTargetSaidi: 20.0,
    status: 'compliant'
  },
  {
    discom: 'Tata Power DDL (Delhi)',
    period: '2026-Q1',
    saidiHours: 4.8,
    saifiCount: 3.1,
    caidiHours: 1.55,
    benchmarkTargetSaidi: 8.0,
    status: 'compliant'
  },
  {
    discom: 'MSEDCL (Maharashtra)',
    period: '2026-Q1',
    saidiHours: 26.5,
    saifiCount: 21.0,
    caidiHours: 1.26,
    benchmarkTargetSaidi: 22.0,
    status: 'warning'
  }
];

export const SEED_DATASET_REGISTRY: DatasetRegistryItem[] = [
  {
    id: 'ds-sldc-scada',
    datasetName: 'State Load Despatch Centre (SLDC) Feeder Trip Logs',
    source: 'Open Public Data / Central Electricity Authority (CEA)',
    license: 'Open Government Data (OGD) India',
    format: 'CSV / Parquet',
    columns: ['timestamp', 'substation_id', 'feeder_id', 'breaker_status', 'tripping_fault_type', 'duration_sec'],
    purpose: 'Corroboration ground-truth for crowd-sourced outage clustering',
    recordCountEstimate: 2450000,
    preprocessingStatus: 'normalized',
    intendedModule: 'outage_detection'
  },
  {
    id: 'ds-imd-weather',
    datasetName: 'IMD Doppler Radar Extreme Precipitation & Gust Telemetry',
    source: 'India Meteorological Department',
    license: 'Government of India Data Sharing',
    format: 'GeoJSON / NetCDF',
    columns: ['station_id', 'latitude', 'longitude', 'timestamp', 'wind_speed_kmh', 'rainfall_rate_mm', 'lightning_strikes'],
    purpose: 'Physics-grounded storm outage prediction and force-majeure validation',
    recordCountEstimate: 512000,
    preprocessingStatus: 'normalized',
    intendedModule: 'prediction_model'
  }
];

// -------------------------------------------------------------
// STORAGE CONTROLLER
// -------------------------------------------------------------
class StorageController {
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = typeof window !== 'undefined';
    this.init();
  }

  private init() {
    if (!this.isBrowser) return;

    if (!localStorage.getItem(STORAGE_KEYS.INIT_FLAG)) {
      this.resetToDemo();
    }
  }

  // --- Current User ---
  getCurrentUser(): User | null {
    if (!this.isBrowser) return SEED_USERS[0];
    try {
      const u = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
      return u ? JSON.parse(u) : SEED_USERS[0];
    } catch {
      return SEED_USERS[0];
    }
  }

  setCurrentUser(user: User | null): void {
    if (!this.isBrowser) return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  // --- Users ---
  getUsers(): User[] {
    if (!this.isBrowser) return SEED_USERS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.USERS);
      return stored ? JSON.parse(stored) : SEED_USERS;
    } catch {
      return SEED_USERS;
    }
  }

  addUser(user: User): void {
    const list = this.getUsers();
    list.push(user);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
    }
  }

  updateUser(user: User): void {
    const list = this.getUsers().map(u => u.id === user.id ? user : u);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(list));
      if (this.getCurrentUser()?.id === user.id) {
        this.setCurrentUser(user);
      }
    }
  }

  // --- Facilities & Production Lines ---
  getFacilities(): Facility[] {
    if (!this.isBrowser) return SEED_FACILITIES;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FACILITIES);
      return stored ? JSON.parse(stored) : SEED_FACILITIES;
    } catch {
      return SEED_FACILITIES;
    }
  }

  getProductionLines(): ProductionLine[] {
    if (!this.isBrowser) return SEED_PRODUCTION_LINES;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.PRODUCTION_LINES);
      return stored ? JSON.parse(stored) : SEED_PRODUCTION_LINES;
    } catch {
      return SEED_PRODUCTION_LINES;
    }
  }

  // --- Connections ---
  getConnections(userId?: string): ElectricityConnection[] {
    if (!this.isBrowser) return SEED_CONNECTIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CONNECTIONS);
      const list: ElectricityConnection[] = stored ? JSON.parse(stored) : SEED_CONNECTIONS;
      return userId ? list.filter(c => c.userId === userId) : list;
    } catch {
      return SEED_CONNECTIONS;
    }
  }

  addConnection(conn: ElectricityConnection): void {
    const list = this.getConnections();
    list.unshift(conn);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CONNECTIONS, JSON.stringify(list));
    }
  }

  updateConnection(conn: ElectricityConnection): void {
    const list = this.getConnections().map(c => c.id === conn.id ? conn : c);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CONNECTIONS, JSON.stringify(list));
    }
  }

  deleteConnection(id: string): void {
    const list = this.getConnections().filter(c => c.id !== id);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CONNECTIONS, JSON.stringify(list));
    }
  }

  // --- Outages ---
  getOutages(userId?: string): OutageReport[] {
    if (!this.isBrowser) return SEED_OUTAGES;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.OUTAGES);
      const list: OutageReport[] = stored ? JSON.parse(stored) : SEED_OUTAGES;
      return userId ? list.filter(o => o.userId === userId) : list;
    } catch {
      return SEED_OUTAGES;
    }
  }

  getOutage(id: string): OutageReport | null {
    return this.getOutages().find(o => o.id === id) || null;
  }

  addOutage(outage: OutageReport): void {
    const list = this.getOutages();
    list.unshift(outage);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.OUTAGES, JSON.stringify(list));
    }
  }

  updateOutage(outage: OutageReport): void {
    const list = this.getOutages().map(o => o.id === outage.id ? outage : o);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.OUTAGES, JSON.stringify(list));
    }
  }

  updateOutageById(id: string, updates: Partial<OutageReport>): OutageReport | null {
    const list = this.getOutages();
    let updatedObj: OutageReport | null = null;
    const updated = list.map(o => {
      if (o.id === id) {
        updatedObj = { ...o, ...updates, updatedAt: new Date().toISOString() };
        return updatedObj;
      }
      return o;
    });
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.OUTAGES, JSON.stringify(updated));
    }
    return updatedObj;
  }

  markOutageRestored(id: string, restorationTime: string, notes?: string, verifiedBy?: string): OutageReport | null {
    const list = this.getOutages();
    let updatedReport: OutageReport | null = null;
    const updated = list.map(o => {
      if (o.id === id) {
        const duration = computeDurationMinutes(o.startTime, restorationTime);
        updatedReport = {
          ...o,
          restorationTime,
          durationMinutes: duration,
          status: 'restored' as OutageStatus,
          restorationNotes: notes || o.restorationNotes,
          restorationVerifiedBy: verifiedBy || o.restorationVerifiedBy,
          updatedAt: new Date().toISOString()
        };
        return updatedReport;
      }
      return o;
    });
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.OUTAGES, JSON.stringify(updated));
    }
    return updatedReport;
  }

  // --- Real Evidence System ---
  getEvidence(outageId?: string): OutageEvidence[] {
    if (!this.isBrowser) return SEED_EVIDENCE;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.EVIDENCE);
      const list: OutageEvidence[] = stored ? JSON.parse(stored) : SEED_EVIDENCE;
      return outageId ? list.filter(e => e.outageId === outageId) : list;
    } catch {
      return SEED_EVIDENCE;
    }
  }

  addEvidence(ev: OutageEvidence): void {
    const list = this.getEvidence();
    list.unshift(ev);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(list));
    }
  }

  deleteEvidence(id: string): void {
    const list = this.getEvidence().filter(e => e.id !== id);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(list));
    }
  }

  // --- Insurance Policies ---
  getPolicies(): InsurancePolicy[] {
    if (!this.isBrowser) return SEED_INSURANCE_POLICIES;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.POLICIES);
      return stored ? JSON.parse(stored) : SEED_INSURANCE_POLICIES;
    } catch {
      return SEED_INSURANCE_POLICIES;
    }
  }

  getPolicy(id: string): InsurancePolicy | null {
    return this.getPolicies().find(p => p.id === id) || null;
  }

  addPolicy(pol: InsurancePolicy): void {
    const list = this.getPolicies();
    list.unshift(pol);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.POLICIES, JSON.stringify(list));
    }
  }

  updatePolicy(pol: InsurancePolicy): void {
    const list = this.getPolicies().map(p => p.id === pol.id ? pol : p);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.POLICIES, JSON.stringify(list));
    }
  }

  // --- Financial Impact Calculations ---
  getFinancialImpacts(outageId?: string): FinancialImpact[] {
    if (!this.isBrowser) return SEED_FINANCIAL_IMPACTS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.FINANCIAL_IMPACTS);
      const list: FinancialImpact[] = stored ? JSON.parse(stored) : SEED_FINANCIAL_IMPACTS;
      return outageId ? list.filter(f => f.outageId === outageId) : list;
    } catch {
      return SEED_FINANCIAL_IMPACTS;
    }
  }

  saveFinancialImpact(fi: FinancialImpact): void {
    const list = this.getFinancialImpacts().filter(f => f.outageId !== fi.outageId);
    list.unshift(fi);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.FINANCIAL_IMPACTS, JSON.stringify(list));
    }
  }

  // --- Claims Engine ---
  getClaims(userId?: string): ClaimAssessment[] {
    if (!this.isBrowser) return SEED_CLAIMS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CLAIMS);
      const list: ClaimAssessment[] = stored ? JSON.parse(stored) : SEED_CLAIMS;
      return userId ? list.filter(c => c.userId === userId) : list;
    } catch {
      return SEED_CLAIMS;
    }
  }

  getClaim(id: string): ClaimAssessment | null {
    return this.getClaims().find(c => c.id === id) || null;
  }

  saveClaim(claim: ClaimAssessment): void {
    const list = this.getClaims().filter(c => c.id !== claim.id);
    list.unshift(claim);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(list));
    }
  }

  updateClaimStatus(claimId: string, status: ClaimAssessment['status'], actualSettlement?: number | null): void {
    const list = this.getClaims().map(c => {
      if (c.id === claimId) {
        return {
          ...c,
          status,
          actualSettlementInr: actualSettlement !== undefined ? actualSettlement : c.actualSettlementInr,
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(list));
    }
  }

  // --- Notifications ---
  getNotifications(userId?: string): NotificationItem[] {
    if (!this.isBrowser) return SEED_NOTIFICATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      const list: NotificationItem[] = stored ? JSON.parse(stored) : SEED_NOTIFICATIONS;
      return userId ? list.filter(n => n.userId === userId) : list;
    } catch {
      return SEED_NOTIFICATIONS;
    }
  }

  addNotification(notif: Omit<NotificationItem, 'id' | 'createdAt'>): NotificationItem {
    const list = this.getNotifications();
    const item: NotificationItem = {
      ...notif,
      id: `notif-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString()
    };
    list.unshift(item);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(list));
    }
    return item;
  }

  markNotificationRead(id: string): void {
    const list = this.getNotifications();
    const updated = list.map(n => n.id === id ? { ...n, read: true } : n);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
    }
  }

  markAllNotificationsRead(userId?: string): void {
    const list = this.getNotifications();
    const updated = list.map(n => (!userId || n.userId === userId) ? { ...n, read: true } : n);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(updated));
    }
  }

  // --- Audit Logs ---
  getAuditLogs(userId?: string): AuditLogEntry[] {
    if (!this.isBrowser) return SEED_AUDIT_LOGS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
      const list: AuditLogEntry[] = stored ? JSON.parse(stored) : SEED_AUDIT_LOGS;
      return userId ? list.filter(l => l.userId === userId) : list;
    } catch {
      return SEED_AUDIT_LOGS;
    }
  }

  addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): void {
    if (!this.isBrowser) return;
    try {
      const logs = this.getAuditLogs();
      const newLog: AuditLogEntry = {
        ...entry,
        id: `log-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString()
      };
      logs.unshift(newLog);
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs.slice(0, 300)));
    } catch (e) {
      console.error('Audit log failed:', e);
    }
  }

  // --- Multi-Industry & Business Profile Engine ---
  getBusinessProfile(userId?: string): OrganizationBusinessProfile {
    if (!this.isBrowser) return SEED_BUSINESS_PROFILE;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.BUSINESS_PROFILE);
      return stored ? JSON.parse(stored) : SEED_BUSINESS_PROFILE;
    } catch {
      return SEED_BUSINESS_PROFILE;
    }
  }

  saveBusinessProfile(profile: OrganizationBusinessProfile): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.BUSINESS_PROFILE, JSON.stringify(profile));
    }
  }

  // --- Organizations ---
  getOrganizations(): Organization[] {
    if (!this.isBrowser) return SEED_ORGANIZATIONS;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATIONS);
      return stored ? JSON.parse(stored) : SEED_ORGANIZATIONS;
    } catch {
      return SEED_ORGANIZATIONS;
    }
  }

  getOrganization(id: string): Organization | undefined {
    return this.getOrganizations().find(o => o.id === id);
  }

  getActiveOrganizationId(): string {
    if (!this.isBrowser) return SEED_ORGANIZATIONS[0].id;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_ORG_ID);
      return stored || SEED_ORGANIZATIONS[0].id;
    } catch {
      return SEED_ORGANIZATIONS[0].id;
    }
  }

  setActiveOrganizationId(id: string): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ORG_ID, id);
    }
  }

  getActiveOrganization(): Organization {
    const activeId = this.getActiveOrganizationId();
    return this.getOrganization(activeId) || this.getOrganizations()[0] || SEED_ORGANIZATIONS[0];
  }

  saveOrganization(org: Organization): void {
    const list = this.getOrganizations().filter(o => o.id !== org.id);
    list.push(org);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.ORGANIZATIONS, JSON.stringify(list));
    }
  }

  getFacilitiesByOrganization(orgId: string): Facility[] {
    return this.getFacilities().filter(f => f.organizationId === orgId);
  }

  getActiveFacilityId(): string {
    if (!this.isBrowser) return SEED_FACILITIES[0].id;
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.ACTIVE_FACILITY_ID);
      return stored || SEED_FACILITIES[0].id;
    } catch {
      return SEED_FACILITIES[0].id;
    }
  }

  setActiveFacilityId(id: string): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_FACILITY_ID, id);
    }
  }

  getFacility(id: string): Facility | undefined {
    return this.getFacilities().find(f => f.id === id);
  }

  getActiveFacility(): Facility {
    const activeOrgId = this.getActiveOrganizationId();
    const activeId = this.getActiveFacilityId();
    const currentFac = this.getFacility(activeId);
    if (currentFac && (!currentFac.organizationId || currentFac.organizationId === activeOrgId)) {
      return currentFac;
    }
    const orgFacilities = this.getFacilitiesByOrganization(activeOrgId);
    if (orgFacilities.length > 0) {
      return orgFacilities[0];
    }
    return currentFac || this.getFacilities()[0] || SEED_FACILITIES[0];
  }

  saveFacility(fac: Facility): void {
    const list = this.getFacilities().filter(f => f.id !== fac.id);
    list.push(fac);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.FACILITIES, JSON.stringify(list));
    }
  }

  saveProductionLine(line: ProductionLine): void {
    const list = this.getProductionLines().filter(l => l.id !== line.id);
    list.push(line);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTION_LINES, JSON.stringify(list));
    }
  }

  getCustomIndustries(): IndustryProfile[] {
    if (!this.isBrowser) return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.CUSTOM_INDUSTRIES);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  addCustomIndustry(industry: IndustryProfile): void {
    const list = this.getCustomIndustries().filter(i => i.id !== industry.id);
    list.push(industry);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_INDUSTRIES, JSON.stringify(list));
    }
  }

  getComprehensiveImpacts(outageId?: string): ComprehensiveOutageImpact[] {
    if (!this.isBrowser) return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.COMPREHENSIVE_IMPACTS);
      const list: ComprehensiveOutageImpact[] = stored ? JSON.parse(stored) : [];
      return outageId ? list.filter(i => i.outageId === outageId) : list;
    } catch {
      return [];
    }
  }

  saveComprehensiveImpact(impact: ComprehensiveOutageImpact): void {
    const list = this.getComprehensiveImpacts().filter(i => i.outageId !== impact.outageId);
    list.unshift(impact);
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.COMPREHENSIVE_IMPACTS, JSON.stringify(list));
    }
  }

  // Reset to default seed
  resetToDemo(): void {
    if (!this.isBrowser) return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(SEED_USERS));
    localStorage.setItem(STORAGE_KEYS.FACILITIES, JSON.stringify(SEED_FACILITIES));
    localStorage.setItem(STORAGE_KEYS.PRODUCTION_LINES, JSON.stringify(SEED_PRODUCTION_LINES));
    localStorage.setItem(STORAGE_KEYS.CONNECTIONS, JSON.stringify(SEED_CONNECTIONS));
    localStorage.setItem(STORAGE_KEYS.OUTAGES, JSON.stringify(SEED_OUTAGES));
    localStorage.setItem(STORAGE_KEYS.POLICIES, JSON.stringify(SEED_INSURANCE_POLICIES));
    localStorage.setItem(STORAGE_KEYS.FINANCIAL_IMPACTS, JSON.stringify(SEED_FINANCIAL_IMPACTS));
    localStorage.setItem(STORAGE_KEYS.BUSINESS_PROFILE, JSON.stringify(SEED_BUSINESS_PROFILE));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_FACILITY_ID, SEED_FACILITIES[0].id);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_INDUSTRIES, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.COMPREHENSIVE_IMPACTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(SEED_CLAIMS));
    localStorage.setItem(STORAGE_KEYS.EVIDENCE, JSON.stringify(SEED_EVIDENCE));
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(SEED_NOTIFICATIONS));
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(SEED_AUDIT_LOGS));
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(SEED_USERS[0]));
    localStorage.setItem(STORAGE_KEYS.INIT_FLAG, 'true');
  }
}

export const storage = new StorageController();

// -------------------------------------------------------------
// HELPER MATH & COMPUTATION UTILITIES
// -------------------------------------------------------------
export function computeDurationMinutes(startTime: string, restorationTime?: string | null): number {
  const start = new Date(startTime).getTime();
  const end = restorationTime ? new Date(restorationTime).getTime() : Date.now();
  return Math.max(0, Math.floor((end - start) / (1000 * 60)));
}

export function formatDurationMinutes(minutes?: number | null): string {
  if (minutes === undefined || minutes === null || isNaN(minutes)) return '--';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
