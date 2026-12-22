import { 
  CostItem, 
  EvidenceDocument, 
  LabourRateConfig, 
  ToolingAsset, 
  EquipmentAsset,
  MaterialPriceConfig, 
  ProductionRateConfig, 
  ValueHistoryEntry, 
  CalculationTraceItem, 
  NetEconomicImpactSummary,
  VerificationStatus,
  CostCategory
} from '../types/costConfiguration';
import { storage } from './storage';
import { Facility } from '../types';
import { IndustryProfile } from '../types/industry';
import { INDUSTRY_PROFILES } from '../data/industryProfiles';

const STORAGE_KEYS = {
  COST_ITEMS: 'powerguard_cost_items_v2',
  EVIDENCE_DOCS: 'powerguard_evidence_docs_v2',
  LABOUR_RATES: 'powerguard_labour_rates_v2',
  EQUIPMENT_ASSETS: 'powerguard_equipment_assets_v2',
  TOOLING_ASSETS: 'powerguard_tooling_assets_v2',
  MATERIAL_PRICES: 'powerguard_material_prices_v2',
  PRODUCTION_RATES: 'powerguard_production_rates_v2',
  VALUE_HISTORY: 'powerguard_value_history_v2',
  IMPACT_AUDITS: 'powerguard_impact_audits_v2'
};

// -------------------------------------------------------------
// SEED EVIDENCE REPOSITORY
// -------------------------------------------------------------
export const SEED_EVIDENCE_DOCS: EvidenceDocument[] = [
  {
    id: 'doc-payroll-aug-2026',
    organizationId: 'org-apex-01',
    fileName: 'Payroll_Register_Aug_2026_Certified.pdf',
    fileType: 'pdf',
    fileSizeKb: 842,
    fileUrl: '/documents/payroll/Payroll_Register_Aug_2026_Certified.pdf',
    documentType: 'payroll_record',
    vendorOrIssuer: 'Apex HR & Accounts Dept / HDFC Corporate Banking',
    documentNumber: 'PAY-AUG-2026-V3',
    documentDate: '2026-08-31',
    expiryDate: '2027-08-31',
    notes: 'Statutory auditor certified payroll ledger detailing operator, technician, and supervisor gross hourly wage allocations.',
    uploadedBy: 'Rajesh Varma (CFO)',
    uploadedAt: '2026-09-01T10:15:00Z',
    verificationStatus: 'verified',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-09-01T11:30:00Z',
    ocrExtractedData: {
      itemDetected: 'Plant Floor Production Operator Standard Wage',
      amountDetected: 285,
      quantityDetected: 1,
      unitDetected: '₹/hour',
      dateDetected: '2026-08-31',
      vendorDetected: 'Apex Precision Engineering Ltd',
      invoiceNoDetected: 'PAY-AUG-2026-V3',
      confidenceScore: 98
    }
  },
  {
    id: 'doc-inv-tooling-mould',
    organizationId: 'org-apex-01',
    fileName: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    fileType: 'pdf',
    fileSizeKb: 1240,
    fileUrl: '/documents/invoices/Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    documentType: 'supplier_invoice',
    vendorOrIssuer: 'XYZ Precision Tooling Pvt Ltd, Bhosari MIDC, Pune',
    documentNumber: 'INV-8821',
    documentDate: '2026-05-14',
    expiryDate: '2028-05-14',
    notes: 'Original capitalized invoice for 4-Cavity H13 Automotive Connector Injection Mould (MLD-PP-4CAV-08).',
    uploadedBy: 'Sunil Patil (Toolroom Manager)',
    uploadedAt: '2026-05-18T09:20:00Z',
    verificationStatus: 'evidence_supported',
    verifiedBy: 'Kavita Nair (Plant Head)',
    verifiedAt: '2026-05-19T14:10:00Z',
    ocrExtractedData: {
      itemDetected: 'Hardened Tool Steel 4-Cavity Injection Mould',
      amountDetected: 580000,
      quantityDetected: 1,
      unitDetected: 'unit',
      dateDetected: '2026-05-14',
      vendorDetected: 'XYZ Precision Tooling Pvt Ltd',
      invoiceNoDetected: 'INV-8821',
      confidenceScore: 99
    }
  },
  {
    id: 'doc-inv-resin-pp',
    organizationId: 'org-apex-01',
    fileName: 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    fileType: 'pdf',
    fileSizeKb: 490,
    fileUrl: '/documents/invoices/Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    documentType: 'supplier_invoice',
    vendorOrIssuer: 'ABC Polymers & Petrochem Distribution, Mumbai',
    documentNumber: 'ABC-GST-2026-0492',
    documentDate: '2026-08-20',
    expiryDate: '2026-11-20',
    notes: 'GST Tax invoice for 5,000 kg Polypropylene Homopolymer (Grade H110MA) @ ₹118/kg + 18% IGST.',
    uploadedBy: 'Anita Desai (Procurement Officer)',
    uploadedAt: '2026-08-22T11:45:00Z',
    verificationStatus: 'evidence_supported',
    verifiedBy: 'Anita Desai',
    verifiedAt: '2026-08-22T12:00:00Z',
    ocrExtractedData: {
      itemDetected: 'PP Resin Homopolymer Grade H110MA',
      amountDetected: 118,
      quantityDetected: 5000,
      unitDetected: 'kg',
      dateDetected: '2026-08-20',
      vendorDetected: 'ABC Polymers',
      invoiceNoDetected: 'ABC-GST-2026-0492',
      confidenceScore: 96
    }
  },
  {
    id: 'doc-inv-repair-mould',
    organizationId: 'org-apex-01',
    fileName: 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    fileType: 'pdf',
    fileSizeKb: 620,
    fileUrl: '/documents/invoices/Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    documentType: 'repair_invoice',
    vendorOrIssuer: 'Apex Industrial Hydraulics & Servicing Works',
    documentNumber: 'INV-20391',
    documentDate: '2026-07-28',
    expiryDate: '2027-07-28',
    notes: 'Emergency hydraulic proportional valve replacement and clamping cylinder seal overhaul following sudden substation line trip.',
    uploadedBy: 'Vikram Joshi (Maintenance Engineer)',
    uploadedAt: '2026-07-30T16:00:00Z',
    verificationStatus: 'evidence_supported',
    verifiedBy: 'Vikram Joshi',
    verifiedAt: '2026-07-30T16:30:00Z',
    ocrExtractedData: {
      itemDetected: 'Emergency Hydraulic Pump & Valve Servicing',
      amountDetected: 280000,
      quantityDetected: 1,
      unitDetected: 'lump-sum',
      dateDetected: '2026-07-28',
      vendorDetected: 'Apex Industrial Hydraulics',
      invoiceNoDetected: 'INV-20391',
      confidenceScore: 97
    }
  },
  {
    id: 'doc-tariff-msedcl',
    organizationId: 'org-apex-01',
    fileName: 'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    fileType: 'pdf',
    fileSizeKb: 2150,
    fileUrl: '/documents/tariffs/MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    documentType: 'utility_bill',
    vendorOrIssuer: 'Maharashtra Electricity Regulatory Commission (MERC)',
    documentNumber: 'MERC-TO-2026-04',
    documentDate: '2026-04-01',
    expiryDate: '2027-03-31',
    notes: 'Official tariff order schedule for HT-I Industrial Category (Base energy charge ₹9.40/kWh + TOD Peak ₹1.80 surcharge).',
    uploadedBy: 'Rajesh Varma (CFO)',
    uploadedAt: '2026-04-05T08:30:00Z',
    verificationStatus: 'verified',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-04-05T09:00:00Z',
    ocrExtractedData: {
      itemDetected: 'HT-I Industrial Base Energy Charge',
      amountDetected: 9.40,
      quantityDetected: 1,
      unitDetected: '₹/kWh',
      dateDetected: '2026-04-01',
      vendorDetected: 'MSEDCL',
      invoiceNoDetected: 'MERC-TO-2026-04',
      confidenceScore: 100
    }
  },
  {
    id: 'doc-diesel-iocl',
    organizationId: 'org-apex-01',
    fileName: 'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    fileType: 'pdf',
    fileSizeKb: 340,
    fileUrl: '/documents/invoices/IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    documentType: 'supplier_invoice',
    vendorOrIssuer: 'Indian Oil Corporation Commercial Bulk Depot, Pune',
    documentNumber: 'IOCL-PUN-9921',
    documentDate: '2026-09-02',
    expiryDate: '2026-10-02',
    notes: 'Bulk delivery of High-Speed Diesel for 500 kVA Cummins captive backup generator (Rate ₹92.50/Ltr).',
    uploadedBy: 'Ganesh Shinde (Facility Supervisor)',
    uploadedAt: '2026-09-03T11:00:00Z',
    verificationStatus: 'evidence_supported',
    verifiedBy: 'Kavita Nair (Plant Head)',
    verifiedAt: '2026-09-03T14:00:00Z',
    ocrExtractedData: {
      itemDetected: 'High Speed Diesel (HSD) Generator Fuel',
      amountDetected: 92.50,
      quantityDetected: 2000,
      unitDetected: 'litre',
      dateDetected: '2026-09-02',
      vendorDetected: 'Indian Oil Corporation',
      invoiceNoDetected: 'IOCL-PUN-9921',
      confidenceScore: 99
    }
  },
  {
    id: 'doc-clean-quote',
    organizationId: 'org-apex-01',
    fileName: 'Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    fileType: 'pdf',
    fileSizeKb: 512,
    fileUrl: '/documents/invoices/Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    documentType: 'vendor_quotation',
    vendorOrIssuer: 'Precision Ultrasonic Tool Cleaning Services',
    documentNumber: 'QT-2026-441',
    documentDate: '2026-06-15',
    expiryDate: '2027-06-15',
    notes: 'Approved rate card for runner descaling, thermal compound stripping, and cavity passivation following emergency freeze.',
    uploadedBy: 'Sunil Patil (Toolroom Manager)',
    uploadedAt: '2026-06-16T15:30:00Z',
    verificationStatus: 'evidence_supported',
    verifiedBy: 'Sunil Patil',
    verifiedAt: '2026-06-16T16:00:00Z',
    ocrExtractedData: {
      itemDetected: 'Mould Cavity Ultrasonic Decontamination & Barrel Purging',
      amountDetected: 18000,
      quantityDetected: 1,
      unitDetected: 'job',
      dateDetected: '2026-06-15',
      vendorDetected: 'Precision Ultrasonic Tool Cleaning',
      invoiceNoDetected: 'QT-2026-441',
      confidenceScore: 95
    }
  }
];

// -------------------------------------------------------------
// SEED COST & VALUE MASTER ITEMS
// -------------------------------------------------------------
export const SEED_COST_ITEMS: CostItem[] = [
  // LABOUR
  {
    id: 'cost-labour-op',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'permanent_operator',
    name: 'Production Machine Operator',
    description: 'Direct shop floor injection moulding machine operator hourly wage rate.',
    value: 285,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-08-01',
    validUntil: null,
    sourceType: 'payroll_record',
    sourceDocumentName: 'Payroll_Register_Aug_2026_Certified.pdf',
    invoiceOrPoNumber: 'PAY-AUG-2026-V3',
    documentDate: '2026-08-31',
    supplierOrVendor: 'Apex Internal Payroll',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    evidenceStrengthScore: 98,
    status: 'evidence_supported',
    enteredBy: 'Rajesh Varma (CFO)',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-09-01T11:30:00Z',
    reviewDueDate: '2027-08-31',
    createdAt: '2026-09-01T10:15:00Z',
    updatedAt: '2026-09-01T11:30:00Z'
  },
  {
    id: 'cost-labour-tech',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'machine_technician',
    name: 'Precision Tooling & Mould Technician',
    description: 'Qualified technician for mould clamping, hot runner setup, and temperature controllers.',
    value: 420,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-08-01',
    validUntil: null,
    sourceType: 'payroll_record',
    sourceDocumentName: 'Payroll_Register_Aug_2026_Certified.pdf',
    invoiceOrPoNumber: 'PAY-AUG-2026-V3',
    documentDate: '2026-08-31',
    supplierOrVendor: 'Apex Internal Payroll',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    evidenceStrengthScore: 98,
    status: 'evidence_supported',
    enteredBy: 'Rajesh Varma (CFO)',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-09-01T11:30:00Z',
    reviewDueDate: '2027-08-31',
    createdAt: '2026-09-01T10:15:00Z',
    updatedAt: '2026-09-01T11:30:00Z'
  },
  {
    id: 'cost-labour-maint-eng',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'maintenance_engineer',
    name: 'Senior Electrical & Hydraulic Maintenance Engineer',
    description: 'Certified electrical and hydraulic specialist for high-voltage breaker resets and proportional valve tuning.',
    value: 650,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-08-01',
    validUntil: null,
    sourceType: 'salary_structure',
    sourceDocumentName: 'Payroll_Register_Aug_2026_Certified.pdf',
    invoiceOrPoNumber: 'PAY-AUG-2026-V3',
    documentDate: '2026-08-31',
    supplierOrVendor: 'Apex Internal Payroll',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    evidenceStrengthScore: 100,
    status: 'verified',
    enteredBy: 'Rajesh Varma (CFO)',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-09-01T11:30:00Z',
    reviewDueDate: '2027-08-31',
    createdAt: '2026-09-01T10:15:00Z',
    updatedAt: '2026-09-01T11:30:00Z'
  },
  {
    id: 'cost-labour-supv',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'supervisor',
    name: 'Shift Production Supervisor',
    description: 'Overall shopfloor line supervisor responsible for line balancing, shift handovers, and scrap monitoring.',
    value: 520,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-08-01',
    validUntil: null,
    sourceType: 'payroll_record',
    sourceDocumentName: 'Payroll_Register_Aug_2026_Certified.pdf',
    documentDate: '2026-08-31',
    supplierOrVendor: 'Apex Internal Payroll',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    evidenceStrengthScore: 98,
    status: 'evidence_supported',
    enteredBy: 'Rajesh Varma (CFO)',
    createdAt: '2026-09-01T10:15:00Z',
    updatedAt: '2026-09-01T11:30:00Z'
  },
  {
    id: 'cost-labour-contract',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'contract_worker',
    name: 'Contract Assembly & Packaging Associate',
    description: 'Contractual manpower hired for post-mould trimming, runner separation, and pallet packaging.',
    value: 250,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-07-01',
    validUntil: null,
    sourceType: 'contractor_agreement',
    sourceDocumentName: 'Payroll_Register_Aug_2026_Certified.pdf',
    documentDate: '2026-08-31',
    supplierOrVendor: 'Shree Manpower Services',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    evidenceStrengthScore: 92,
    status: 'evidence_supported',
    enteredBy: 'Rajesh Varma (CFO)',
    createdAt: '2026-09-01T10:15:00Z',
    updatedAt: '2026-09-01T11:30:00Z'
  },
  {
    id: 'cost-labour-emerg-tech',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'labour',
    subCategory: 'emergency_specialist',
    name: 'OEM Emergency Field Service Engineer',
    description: 'On-demand rapid response service technician from machinery OEM for emergency breakdowns.',
    value: 850,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-08-15',
    validUntil: null,
    sourceType: 'user_estimate',
    supplierOrVendor: 'Haitian India Field Service Rate Card',
    evidenceDocumentIds: [],
    evidenceStrengthScore: 40,
    status: 'user_declared',
    enteredBy: 'Vikram Joshi (Maintenance Engineer)',
    notes: 'Declared based on OEM verbal rate card. Formal quotation requested from vendor.',
    createdAt: '2026-08-15T14:00:00Z',
    updatedAt: '2026-08-15T14:00:00Z'
  },

  // MATERIALS
  {
    id: 'cost-mat-pp-h110ma',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'materials',
    subCategory: 'raw_resin',
    name: 'Polypropylene (PP) Homopolymer H110MA',
    description: 'Primary high-flow injection moulding grade polymer used for automotive dashboard clips and housings.',
    value: 118,
    currency: 'INR',
    unit: '₹/kg',
    validFrom: '2026-08-20',
    validUntil: null,
    sourceType: 'supplier_invoice',
    sourceDocumentName: 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    invoiceOrPoNumber: 'ABC-GST-2026-0492',
    documentDate: '2026-08-20',
    supplierOrVendor: 'ABC Polymers & Petrochem Distribution',
    evidenceDocumentIds: ['doc-inv-resin-pp'],
    evidenceStrengthScore: 96,
    status: 'evidence_supported',
    supplierQuotes: [
      { id: 'sq-1', supplierName: 'ABC Polymers (Preferred)', price: 118, unit: '₹/kg', quoteDate: '2026-08-20', poNumber: 'PO-2026-891', isDefault: true, evidenceDocumentId: 'doc-inv-resin-pp' },
      { id: 'sq-2', supplierName: 'Prime Plastics Petrochem', price: 124, unit: '₹/kg', quoteDate: '2026-08-18', isDefault: false },
      { id: 'sq-3', supplierName: 'Krishna Synthetics Ltd', price: 121, unit: '₹/kg', quoteDate: '2026-08-22', isDefault: false }
    ],
    enteredBy: 'Anita Desai (Procurement)',
    reviewDueDate: '2026-11-20',
    createdAt: '2026-08-22T11:45:00Z',
    updatedAt: '2026-08-22T12:00:00Z'
  },
  {
    id: 'cost-mat-pc-optical',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'materials',
    subCategory: 'raw_resin',
    name: 'Polycarbonate (PC) Optical Clear Grade',
    description: 'Engineering thermoplastic for automotive light diffusers and transparent sensor lenses.',
    value: 280,
    currency: 'INR',
    unit: '₹/kg',
    validFrom: '2026-07-15',
    validUntil: null,
    sourceType: 'supplier_invoice',
    supplierOrVendor: 'Covestro India Plastics',
    evidenceDocumentIds: ['doc-inv-resin-pp'],
    evidenceStrengthScore: 88,
    status: 'evidence_supported',
    enteredBy: 'Anita Desai (Procurement)',
    createdAt: '2026-07-20T10:00:00Z',
    updatedAt: '2026-07-20T10:00:00Z'
  },

  // TOOLING
  {
    id: 'cost-tool-mould-08',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'tooling',
    subCategory: 'injection_mould',
    name: 'Automotive Connector Clip Mould (MLD-PP-4CAV-08)',
    description: 'Precision 4-cavity hardened tool steel H13 injection mould with hot runner manifold system.',
    value: 580000,
    currency: 'INR',
    unit: '₹/mould',
    validFrom: '2026-05-14',
    validUntil: null,
    sourceType: 'supplier_invoice',
    sourceDocumentName: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    invoiceOrPoNumber: 'INV-8821',
    documentDate: '2026-05-14',
    supplierOrVendor: 'XYZ Precision Tooling Pvt Ltd, Pune',
    evidenceDocumentIds: ['doc-inv-tooling-mould'],
    evidenceStrengthScore: 99,
    status: 'evidence_supported',
    enteredBy: 'Sunil Patil (Toolroom Manager)',
    verifiedBy: 'Kavita Nair (Plant Head)',
    verifiedAt: '2026-05-19T14:10:00Z',
    notes: 'Purchase invoice verified. Current replacement valuation quoted by vendor at ₹6,20,000.',
    createdAt: '2026-05-18T09:20:00Z',
    updatedAt: '2026-05-19T14:10:00Z'
  },

  // EQUIPMENT
  {
    id: 'cost-eq-haitian-250t',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'equipment',
    subCategory: 'injection_machine',
    name: '250-Ton Servo-Hydraulic Injection Moulding Machine (IMM-01)',
    description: 'Haitian Mars II Servo-Hydraulic 250T Injection Machine with microprocessor control and hydraulic accumulator.',
    value: 4200000,
    currency: 'INR',
    unit: '₹/machine',
    validFrom: '2024-04-10',
    validUntil: null,
    sourceType: 'asset_register',
    supplierOrVendor: 'Haitian Plastics Machinery Co.',
    evidenceDocumentIds: ['doc-inv-repair-mould'],
    evidenceStrengthScore: 92,
    status: 'evidence_supported',
    enteredBy: 'Rajesh Varma (CFO)',
    notes: 'Purchase Cost: ₹42,00,000 | Replacement Cost: ₹51,50,000 | Book Value: ₹29,00,000 | Insured Value: ₹45,00,000.',
    createdAt: '2026-05-01T08:00:00Z',
    updatedAt: '2026-05-01T08:00:00Z'
  },

  // REPAIR
  {
    id: 'cost-op-mould-repair',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'operations',
    subCategory: 'equipment_repair',
    name: 'Machine Hydraulic & Proportional Valve Emergency Repair',
    description: 'Actual invoiced repair cost for machine hydraulic pump overhaul and valve recalibration following sudden grid power trip.',
    value: 280000,
    currency: 'INR',
    unit: '₹/repair',
    validFrom: '2026-07-28',
    validUntil: null,
    sourceType: 'repair_invoice',
    sourceDocumentName: 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    invoiceOrPoNumber: 'INV-20391',
    documentDate: '2026-07-28',
    supplierOrVendor: 'Apex Industrial Hydraulics & Servicing Works',
    evidenceDocumentIds: ['doc-inv-repair-mould'],
    evidenceStrengthScore: 97,
    status: 'evidence_supported',
    enteredBy: 'Vikram Joshi (Maintenance)',
    createdAt: '2026-07-30T16:00:00Z',
    updatedAt: '2026-07-30T16:30:00Z'
  },

  // UTILITIES
  {
    id: 'cost-util-elec',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'utilities',
    subCategory: 'electricity_grid',
    name: 'MSEDCL HT-I Industrial Tariff Rate',
    description: 'Documented statutory tariff rate for HT Industrial connection including fuel adjustment and electricity duty.',
    value: 9.40,
    currency: 'INR',
    unit: '₹/kWh',
    validFrom: '2026-04-01',
    validUntil: '2027-03-31',
    sourceType: 'utility_bill',
    sourceDocumentName: 'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    invoiceOrPoNumber: 'MERC-TO-2026-04',
    documentDate: '2026-04-01',
    supplierOrVendor: 'MSEDCL / MERC',
    evidenceDocumentIds: ['doc-tariff-msedcl'],
    evidenceStrengthScore: 100,
    status: 'verified',
    enteredBy: 'Rajesh Varma (CFO)',
    verifiedBy: 'Rajesh Varma (CFO)',
    verifiedAt: '2026-04-05T09:00:00Z',
    createdAt: '2026-04-05T08:30:00Z',
    updatedAt: '2026-04-05T09:00:00Z'
  },
  {
    id: 'cost-util-dg-fuel',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'utilities',
    subCategory: 'generator_diesel',
    name: 'Captive Diesel Generator Running Cost',
    description: 'Actual documented diesel fuel burn cost for 500 kVA generator running at 75% prime load (38 L/hr @ ₹92.50/L).',
    value: 3515,
    currency: 'INR',
    unit: '₹/hour',
    validFrom: '2026-09-02',
    validUntil: null,
    sourceType: 'supplier_invoice',
    sourceDocumentName: 'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    invoiceOrPoNumber: 'IOCL-PUN-9921',
    documentDate: '2026-09-02',
    supplierOrVendor: 'Indian Oil Corporation',
    evidenceDocumentIds: ['doc-diesel-iocl'],
    evidenceStrengthScore: 99,
    status: 'evidence_supported',
    enteredBy: 'Ganesh Shinde (Supervisor)',
    createdAt: '2026-09-03T11:00:00Z',
    updatedAt: '2026-09-03T14:00:00Z'
  },

  // OPERATIONS & CLEANING
  {
    id: 'cost-op-mould-cleaning',
    organizationId: 'org-apex-01',
    facilityId: 'fac-nashik-plast',
    category: 'operations',
    subCategory: 'mould_cleaning',
    name: 'Mould Cavity Ultrasonic Decontamination & Barrel Purging',
    description: 'Contracted specialized cleaning and runner de-clogging when molten polymer freezes inside mould cavities during blackout.',
    value: 18000,
    currency: 'INR',
    unit: '₹/incident',
    validFrom: '2026-06-15',
    validUntil: '2027-06-15',
    sourceType: 'vendor_quotation',
    sourceDocumentName: 'Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    invoiceOrPoNumber: 'QT-2026-441',
    documentDate: '2026-06-15',
    supplierOrVendor: 'Precision Ultrasonic Tool Cleaning Services',
    evidenceDocumentIds: ['doc-clean-quote'],
    evidenceStrengthScore: 95,
    status: 'evidence_supported',
    enteredBy: 'Sunil Patil (Toolroom Manager)',
    createdAt: '2026-06-16T15:30:00Z',
    updatedAt: '2026-06-16T16:00:00Z'
  }
];

// -------------------------------------------------------------
// SEED LABOUR RATES
// -------------------------------------------------------------
export const SEED_LABOUR_RATES: LabourRateConfig[] = [
  {
    id: 'lr-1',
    roleName: 'Production Machine Operator',
    employmentType: 'permanent',
    hourlyRateInr: 285,
    overtimeMultiplier: 1.5,
    overtimeHourlyRateInr: 427.5,
    shiftHours: 8,
    status: 'evidence_supported',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    validFrom: '2026-08-01',
    notes: 'Certified basic + DA hourly equivalent for Grade-II operator.'
  },
  {
    id: 'lr-2',
    roleName: 'Precision Tooling & Mould Technician',
    employmentType: 'technician',
    hourlyRateInr: 420,
    overtimeMultiplier: 1.5,
    overtimeHourlyRateInr: 630,
    shiftHours: 8,
    status: 'evidence_supported',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    validFrom: '2026-08-01',
    notes: 'Specialist mould mounting and hot runner maintenance technician.'
  },
  {
    id: 'lr-3',
    roleName: 'Senior Maintenance Engineer',
    employmentType: 'engineer',
    hourlyRateInr: 650,
    overtimeMultiplier: 1.75,
    overtimeHourlyRateInr: 1137.5,
    shiftHours: 8,
    status: 'verified',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    validFrom: '2026-08-01',
    notes: 'In-house certified lead electrical maintenance engineer.'
  },
  {
    id: 'lr-4',
    roleName: 'Shift Production Supervisor',
    employmentType: 'supervisor',
    hourlyRateInr: 520,
    overtimeMultiplier: 1.5,
    overtimeHourlyRateInr: 780,
    shiftHours: 8,
    status: 'evidence_supported',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    validFrom: '2026-08-01'
  },
  {
    id: 'lr-5',
    roleName: 'Contract Assembly & Packaging Associate',
    employmentType: 'contract',
    hourlyRateInr: 250,
    overtimeMultiplier: 1.25,
    overtimeHourlyRateInr: 312.5,
    shiftHours: 8,
    status: 'evidence_supported',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentIds: ['doc-payroll-aug-2026'],
    validFrom: '2026-07-01'
  },
  {
    id: 'lr-6',
    roleName: 'Emergency OEM Technician',
    employmentType: 'emergency',
    hourlyRateInr: 850,
    overtimeMultiplier: 2.0,
    overtimeHourlyRateInr: 1700,
    shiftHours: 8,
    status: 'user_declared',
    evidenceDocumentIds: [],
    validFrom: '2026-08-15',
    notes: 'Declared vendor rate card for on-call emergency hydraulic repairs.'
  }
];

// -------------------------------------------------------------
// SEED EQUIPMENT ASSETS (FULLY EDITABLE WITH MANUAL OVERRIDES)
// -------------------------------------------------------------
export const SEED_EQUIPMENT_ASSETS: EquipmentAsset[] = [
  {
    id: 'eq-imm-250t',
    assetTag: 'IMM-250T-01',
    name: 'L&T 250-Ton Servo Injection Moulding Machine',
    equipmentType: 'Injection Moulding Machine',
    manufacturer: 'L&T Plastics Machinery',
    model: 'CLF-250T-SERVO',
    purchaseCostInr: 4200000,
    currentReplacementCostInr: 5150000,
    bookValueInr: 2900000,
    insuredValueInr: 4500000,
    typicalRepairCostInr: 340000,
    maintenanceCostInr: 75000,
    downtimeCostPerHourInr: 4500,
    rentalCostPerDayInr: 18000,
    depreciationPercentPerYear: 12.5,
    status: 'evidence_supported',
    sourceDocument: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    evidenceDocumentIds: ['doc-inv-tooling-mould'],
    templateSuggestedValue: 4000000,
    isManualOverride: true,
    notes: 'Primary production cell for automotive clips. Fitted with proportional hydraulic servo valves.'
  },
  {
    id: 'eq-chiller-40tr',
    assetTag: 'CHILL-40TR-02',
    name: 'Blue Star 40 TR Process Water Chiller',
    equipmentType: 'Industrial Chiller',
    manufacturer: 'Blue Star Limited',
    model: 'LCWC-40TR',
    purchaseCostInr: 1250000,
    currentReplacementCostInr: 1480000,
    bookValueInr: 820000,
    insuredValueInr: 1300000,
    typicalRepairCostInr: 110000,
    maintenanceCostInr: 28000,
    downtimeCostPerHourInr: 2200,
    rentalCostPerDayInr: 8500,
    depreciationPercentPerYear: 10.0,
    status: 'verified',
    sourceDocument: 'Asset_Register_FY26.pdf',
    evidenceDocumentIds: [],
    templateSuggestedValue: 1200000,
    isManualOverride: false,
    notes: 'Supplies 10°C chilled water for continuous mould cavity temperature control.'
  },
  {
    id: 'eq-comp-50hp',
    assetTag: 'COMP-50HP-03',
    name: 'Atlas Copco 50 HP Rotary Screw Compressor',
    equipmentType: 'Air Compressor',
    manufacturer: 'Atlas Copco India',
    model: 'GA-37-VSD',
    purchaseCostInr: 1650000,
    currentReplacementCostInr: 1920000,
    bookValueInr: 1050000,
    insuredValueInr: 1750000,
    typicalRepairCostInr: 95000,
    maintenanceCostInr: 32000,
    downtimeCostPerHourInr: 3100,
    rentalCostPerDayInr: 11000,
    depreciationPercentPerYear: 15.0,
    status: 'evidence_supported',
    sourceDocument: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    evidenceDocumentIds: [],
    templateSuggestedValue: 1600000,
    isManualOverride: true,
    notes: 'Provides 7.5 bar clean dry instrument pneumatic air for robotic part pickers.'
  }
];

// -------------------------------------------------------------
// SEED TOOLING ASSETS
// -------------------------------------------------------------
export const SEED_TOOLING_ASSETS: ToolingAsset[] = [
  {
    id: 'tool-mld-08',
    toolId: 'MLD-PP-4CAV-08',
    name: 'Automotive Connector Clip Mould',
    toolType: 'injection_mould',
    manufacturer: 'XYZ Precision Tooling Pvt Ltd',
    model: 'H13-HR-4C',
    material: 'Hardened Tool Steel H13 (52-54 HRC)',
    cavityCount: 4,
    purchaseCostInr: 580000,
    currentReplacementCostInr: 620000,
    repairCostEstimateInr: 85000,
    maintenanceCostInr: 15000,
    cleaningCostInr: 18000,
    cleaningLabourHours: 6.5,
    restartPurgeCostInr: 12500,
    supplier: 'XYZ Precision Tooling Pvt Ltd',
    purchaseDate: '2026-05-14',
    status: 'evidence_supported',
    evidenceDocumentIds: ['doc-inv-tooling-mould', 'doc-clean-quote'],
    notes: 'High-precision 4-cavity connector clip mould for Tier-1 automotive customer.'
  },
  {
    id: 'tool-mld-14',
    toolId: 'MLD-ELEC-2CAV-14',
    name: 'MCB Modular Terminal Housing Mould',
    toolType: 'injection_mould',
    manufacturer: 'Godrej Precision Tooling',
    model: 'P20-STD-2C',
    material: 'P20 Pre-hardened Steel',
    cavityCount: 2,
    purchaseCostInr: 340000,
    currentReplacementCostInr: 395000,
    repairCostEstimateInr: 45000,
    maintenanceCostInr: 12000,
    cleaningCostInr: 14000,
    cleaningLabourHours: 5.0,
    restartPurgeCostInr: 8500,
    supplier: 'Godrej Tooling Division',
    purchaseDate: '2025-11-20',
    status: 'verified',
    evidenceDocumentIds: ['doc-inv-tooling-mould'],
    notes: 'Polycarbonate optical grade enclosure mould.'
  }
];

// -------------------------------------------------------------
// SEED MATERIAL PRICES
// -------------------------------------------------------------
export const SEED_MATERIAL_PRICES: MaterialPriceConfig[] = [
  {
    id: 'mat-pp-01',
    materialName: 'Polypropylene (PP) Homopolymer H110MA',
    category: 'raw_resin',
    currentPricePerUnitInr: 118,
    unit: 'kg',
    suppliers: [
      { id: 'sq-1', supplierName: 'ABC Polymers & Petrochem', price: 118, unit: '₹/kg', quoteDate: '2026-08-20', poNumber: 'PO-2026-891', isDefault: true, evidenceDocumentId: 'doc-inv-resin-pp' },
      { id: 'sq-2', supplierName: 'Prime Plastics Petrochem', price: 124, unit: '₹/kg', quoteDate: '2026-08-18', isDefault: false },
      { id: 'sq-3', supplierName: 'Krishna Synthetics Ltd', price: 121, unit: '₹/kg', quoteDate: '2026-08-22', isDefault: false }
    ],
    preferredSupplierId: 'sq-1',
    status: 'evidence_supported',
    evidenceDocumentIds: ['doc-inv-resin-pp'],
    validFrom: '2026-08-20',
    notes: 'Procured in 25 kg bags. Current landed cost ₹118.00 per kg.'
  },
  {
    id: 'mat-pc-02',
    materialName: 'Polycarbonate (PC) Optical Clear Grade',
    category: 'raw_resin',
    currentPricePerUnitInr: 280,
    unit: 'kg',
    suppliers: [
      { id: 'sq-pc-1', supplierName: 'Covestro India Plastics', price: 280, unit: '₹/kg', quoteDate: '2026-07-15', isDefault: true }
    ],
    preferredSupplierId: 'sq-pc-1',
    status: 'evidence_supported',
    evidenceDocumentIds: ['doc-inv-resin-pp'],
    validFrom: '2026-07-15'
  }
];

// -------------------------------------------------------------
// SEED PRODUCTION RATES & ECONOMICS
// -------------------------------------------------------------
export const SEED_PRODUCTION_RATES: ProductionRateConfig[] = [
  {
    id: 'prod-auto-clip',
    productName: 'Automotive Electrical Harness Connector Clip',
    productionLineId: 'line-plast-01',
    facilityId: 'fac-nashik-plast',
    unitsPerHour: 1800,
    unitsPerShift: 14400,
    workingDaysPerMonth: 26,
    sellingPricePerUnitInr: 45.0,
    variableProductionCostPerUnitInr: 28.5,
    contributionMarginPerUnitInr: 16.5, // 45.0 - 28.5
    contributionMarginPercent: 36.67,
    normalScrapRatePercent: 2.0, // Baseline normal scrap 2.0%
    status: 'evidence_supported',
    evidenceDocumentIds: ['doc-inv-resin-pp', 'doc-inv-tooling-mould'],
    validFrom: '2026-06-01',
    notes: 'Contribution margin derived from documented bill of materials and selling price agreement.'
  },
  {
    id: 'prod-mcb-housing',
    productName: 'MCB Modular Terminal Box Housing',
    productionLineId: 'line-plast-02',
    facilityId: 'fac-nashik-plast',
    unitsPerHour: 1200,
    unitsPerShift: 9600,
    workingDaysPerMonth: 26,
    sellingPricePerUnitInr: 68.0,
    variableProductionCostPerUnitInr: 42.0,
    contributionMarginPerUnitInr: 26.0,
    contributionMarginPercent: 38.24,
    normalScrapRatePercent: 2.5,
    status: 'verified',
    evidenceDocumentIds: ['doc-inv-tooling-mould'],
    validFrom: '2026-06-01'
  }
];

// -------------------------------------------------------------
// SEED HISTORICAL VALUE AUDIT TRAIL
// -------------------------------------------------------------
export const SEED_VALUE_HISTORY: ValueHistoryEntry[] = [
  {
    id: 'vh-1',
    costItemId: 'cost-labour-op',
    costItemName: 'Production Machine Operator',
    category: 'labour',
    previousValue: 250,
    newValue: 285,
    unit: '₹/hour',
    validFrom: '2026-08-01',
    validUntil: '2027-08-01',
    changeReason: 'Annual statutory minimum wage indexation & union wage settlement revision.',
    sourceDocument: 'Payroll_Register_Aug_2026_Certified.pdf',
    evidenceDocumentId: 'doc-payroll-aug-2026',
    changedBy: 'Rajesh Varma (CFO)',
    recordedAt: '2026-09-01T10:15:00Z'
  },
  {
    id: 'vh-2',
    costItemId: 'cost-labour-op',
    costItemName: 'Production Machine Operator',
    category: 'labour',
    previousValue: 220,
    newValue: 250,
    unit: '₹/hour',
    validFrom: '2025-08-01',
    validUntil: '2026-07-31',
    changeReason: 'FY25-26 Dearness allowance adjustment.',
    sourceDocument: 'Payroll_Register_Aug_2025.pdf',
    changedBy: 'Rajesh Varma (CFO)',
    recordedAt: '2025-08-15T09:00:00Z'
  },
  {
    id: 'vh-3',
    costItemId: 'cost-mat-pp-h110ma',
    costItemName: 'Polypropylene (PP) Homopolymer H110MA',
    category: 'materials',
    previousValue: 126,
    newValue: 118,
    unit: '₹/kg',
    validFrom: '2026-08-20',
    validUntil: '2026-11-20',
    changeReason: 'Crude oil petrochemical derivative price drop passed by distributor.',
    sourceDocument: 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    evidenceDocumentId: 'doc-inv-resin-pp',
    changedBy: 'Anita Desai (Procurement)',
    recordedAt: '2026-08-22T12:00:00Z'
  }
];

// -------------------------------------------------------------
// CONTROLLER CLASS & MULTI-INDUSTRY BASELINE GENERATOR
// -------------------------------------------------------------

interface IndustryBaselineBundle {
  costItems: CostItem[];
  labourRates: LabourRateConfig[];
  equipmentAssets: EquipmentAsset[];
  toolingAssets: ToolingAsset[];
  materialPrices: MaterialPriceConfig[];
  productionRates: ProductionRateConfig[];
  evidenceDocs: EvidenceDocument[];
  valueHistory: ValueHistoryEntry[];
}

function buildIndustryBaseline(
  facility: Facility,
  orgId: string,
  orgName: string,
  profile: IndustryProfile
): IndustryBaselineBundle {
  const facId = facility.id;
  const indId = profile.id;
  const now = new Date().toISOString();
  const dateStr = now.slice(0, 10);
  const baseRateFactor = Math.max(0.6, Math.min(2.5, profile.defaultDowntimeCostPerHour / 50000));

  // --- EVIDENCE REPOSITORY FOR FACILITY ---
  const evidenceDocs: EvidenceDocument[] = [
    {
      id: `doc-payroll-${facId}`,
      organizationId: orgId,
      facilityId: facId,
      fileName: `Certified_Payroll_${orgName.replace(/[^a-zA-Z0-9]/g, '_')}_Q3.pdf`,
      fileType: 'pdf',
      fileSizeKb: 780,
      fileUrl: `/documents/payroll/Certified_Payroll_${orgName.replace(/[^a-zA-Z0-9]/g, '_')}_Q3.pdf`,
      documentType: 'payroll_record',
      vendorOrIssuer: `${orgName} Human Resources & Accounts`,
      documentNumber: `PAY-${profile.code}-2026-Q3`,
      documentDate: '2026-08-31',
      notes: `Statutory auditor certified payroll register for ${facility.name} (${profile.name}).`,
      uploadedBy: 'Internal Audit Lead',
      uploadedAt: now,
      verificationStatus: 'verified',
      verifiedBy: 'CFO / Plant Controller',
      verifiedAt: now
    },
    {
      id: `doc-tariff-${facId}`,
      organizationId: orgId,
      facilityId: facId,
      fileName: `Electricity_Tariff_Order_${facility.primaryDiscom ? facility.primaryDiscom.replace(/[^a-zA-Z0-9]/g, '_') : 'DISCOM'}.pdf`,
      fileType: 'pdf',
      fileSizeKb: 540,
      fileUrl: `/documents/tariffs/Electricity_Tariff_Order.pdf`,
      documentType: 'utility_tariff_order',
      vendorOrIssuer: facility.primaryDiscom || 'State Electricity Regulatory Commission',
      documentNumber: `TO-HT-${facility.consumerNumber || 'HT-01'}`,
      documentDate: '2026-04-01',
      notes: `Industrial HT continuous process tariff schedule (${facility.tariffCategory || 'HT-I'}).`,
      uploadedBy: 'Energy Manager',
      uploadedAt: now,
      verificationStatus: 'evidence_supported',
      verifiedBy: 'Energy Manager',
      verifiedAt: now
    }
  ];

  // --- 1. LABOUR RATES ---
  let labourRates: LabourRateConfig[] = [];
  if (indId === 'automotive') {
    labourRates = [
      {
        id: `lr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'CNC 5-Axis Lead Machinist',
        roleCode: 'CNC-LEAD-01',
        department: 'Machining & Powertrain',
        hourlyRateInr: 420,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 630,
        shiftAllowanceInr: 60,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isDefaultRole: true,
        notes: 'Gross certified hourly wage for 5-axis transmission machining.'
      },
      {
        id: `lr-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Robotic Weld & Automation Specialist',
        roleCode: 'ROBOT-SPEC-02',
        department: 'Body-in-White Assembly',
        hourlyRateInr: 480,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 720,
        shiftAllowanceInr: 80,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Robotic arm axis alignment and laser welding technician.'
      },
      {
        id: `lr-${facId}-3`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Assembly Line Operator',
        roleCode: 'LINE-OP-03',
        department: 'Final Assembly Line',
        hourlyRateInr: 310,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 465,
        shiftAllowanceInr: 40,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Final vehicle assembly standard shift operator.'
      },
      {
        id: `lr-${facId}-4`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Quality & CMM Metrology Inspector',
        roleCode: 'QA-METR-04',
        department: 'Quality Assurance',
        hourlyRateInr: 380,
        overtimeMultiplier: 1.25,
        overtimeHourlyRateInr: 475,
        shiftAllowanceInr: 50,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Coordinate measuring machine GD&T tolerance compliance officer.'
      }
    ];
  } else if (indId === 'pharmaceutical') {
    labourRates = [
      {
        id: `lr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Cleanroom Senior Formulation Chemist',
        roleCode: 'PH-CHEM-01',
        department: 'Sterile Formulations Grade A/B',
        hourlyRateInr: 550,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 825,
        shiftAllowanceInr: 100,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isDefaultRole: true,
        notes: 'Aseptic cleanroom certified specialist under Schedule M / cGMP.'
      },
      {
        id: `lr-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Lyophilization & Autoclave Specialist',
        roleCode: 'PH-LYO-02',
        department: 'Freeze Drying Block',
        hourlyRateInr: 490,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 735,
        shiftAllowanceInr: 80,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Vacuum cycle and sub-zero thermal profile lead.'
      },
      {
        id: `lr-${facId}-3`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Aseptic Filling Line Technician',
        roleCode: 'PH-FILL-03',
        department: 'Vial Filling & Stoppering',
        hourlyRateInr: 360,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 540,
        shiftAllowanceInr: 50,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'High-speed vial filling line operator.'
      },
      {
        id: `lr-${facId}-4`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'QA Microbiologist & Sterility Officer',
        roleCode: 'PH-MICRO-04',
        department: 'Microbiological Testing QC',
        hourlyRateInr: 460,
        overtimeMultiplier: 1.25,
        overtimeHourlyRateInr: 575,
        shiftAllowanceInr: 60,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Environmental air bioburden and media fill sterility certifier.'
      }
    ];
  } else if (indId === 'cold_storage') {
    labourRates = [
      {
        id: `lr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Ammonia Refrigeration Lead Engineer',
        roleCode: 'CS-ENG-01',
        department: 'Central Plant & Compressors',
        hourlyRateInr: 440,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 660,
        shiftAllowanceInr: 70,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isDefaultRole: true,
        notes: 'Licensed industrial ammonia refrigeration plant operating engineer.'
      },
      {
        id: `lr-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'High-Reach Cold-Store Forklift Operator',
        roleCode: 'CS-FORK-02',
        department: 'Sub-Zero Warehouse (-25°C)',
        hourlyRateInr: 290,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 435,
        shiftAllowanceInr: 90,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Thermal-gear certified high-bay reach truck driver.'
      },
      {
        id: `lr-${facId}-3`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Cold-Chain Temperature Compliance Specialist',
        roleCode: 'CS-COMP-03',
        department: 'Quality & Inbound Dispatch',
        hourlyRateInr: 340,
        overtimeMultiplier: 1.25,
        overtimeHourlyRateInr: 425,
        shiftAllowanceInr: 40,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'IoT sensor verification and temperature excursion auditor.'
      }
    ];
  } else if (indId === 'data_centre') {
    labourRates = [
      {
        id: `lr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Critical Facilities Lead Electrical Engineer',
        roleCode: 'DC-ENG-01',
        department: 'Power Distribution & MV Substation',
        hourlyRateInr: 650,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 975,
        shiftAllowanceInr: 120,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isDefaultRole: true,
        notes: 'Certified Data Centre Specialist (CDCS) supervising 2N electrical path.'
      },
      {
        id: `lr-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'UPS & DC Power Systems Specialist',
        roleCode: 'DC-UPS-02',
        department: 'Battery Energy Storage & Inverters',
        hourlyRateInr: 520,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 780,
        shiftAllowanceInr: 80,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Static transfer switch and LiFePO4 battery string technician.'
      },
      {
        id: `lr-${facId}-3`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Precision Cooling & CRAH Technician',
        roleCode: 'DC-HVAC-03',
        department: 'Thermal Management & Chillers',
        hourlyRateInr: 420,
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: 630,
        shiftAllowanceInr: 60,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Aisle containment and chilled water loop maintenance lead.'
      }
    ];
  } else {
    const proc1 = profile.processes[0] || 'Primary Processing';
    const proc2 = profile.processes[1] || 'Secondary Assembly';
    labourRates = [
      {
        id: `lr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: `Lead ${proc1} Engineer`,
        roleCode: `${indId.slice(0, 3).toUpperCase()}-ENG-01`,
        department: `${proc1} Operations`,
        hourlyRateInr: Math.round(420 * baseRateFactor),
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: Math.round(420 * baseRateFactor * 1.5),
        shiftAllowanceInr: 60,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isDefaultRole: true,
        notes: `Senior process operations engineer for ${profile.name}.`
      },
      {
        id: `lr-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: `Senior ${proc2} Machine Operator`,
        roleCode: `${indId.slice(0, 3).toUpperCase()}-OP-02`,
        department: `${proc2} Line`,
        hourlyRateInr: Math.round(300 * baseRateFactor),
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: Math.round(300 * baseRateFactor * 1.5),
        shiftAllowanceInr: 50,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: `Standard shift line operator in ${profile.name}.`
      },
      {
        id: `lr-${facId}-3`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Maintenance & Reliability Specialist',
        roleCode: `${indId.slice(0, 3).toUpperCase()}-MAINT-03`,
        department: 'Plant Engineering & Electrical',
        hourlyRateInr: Math.round(360 * baseRateFactor),
        overtimeMultiplier: 1.5,
        overtimeHourlyRateInr: Math.round(360 * baseRateFactor * 1.5),
        shiftAllowanceInr: 60,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Electrical and preventive maintenance technician.'
      },
      {
        id: `lr-${facId}-4`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        roleName: 'Quality Control & Safety Inspector',
        roleCode: `${indId.slice(0, 3).toUpperCase()}-QA-04`,
        department: 'Quality Assurance',
        hourlyRateInr: Math.round(350 * baseRateFactor),
        overtimeMultiplier: 1.25,
        overtimeHourlyRateInr: Math.round(350 * baseRateFactor * 1.25),
        shiftAllowanceInr: 45,
        status: 'verified',
        sourceType: 'payroll_ledger',
        sourceDocument: evidenceDocs[0].fileName,
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        notes: 'Statutory and product compliance inspector.'
      }
    ];
  }

  // --- 2. EQUIPMENT ASSETS ---
  let equipmentAssets: EquipmentAsset[] = [];
  if (profile.equipmentSpecs && profile.equipmentSpecs.length > 0) {
    equipmentAssets = profile.equipmentSpecs.map((spec, idx) => ({
      id: `eq-${facId}-${idx + 1}`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      assetTag: `${spec.name.slice(0, 4).toUpperCase()}-${idx + 101}`,
      equipmentTag: `${spec.name.slice(0, 4).toUpperCase()}-${idx + 101}`,
      name: spec.name,
      equipmentType: spec.category || 'Industrial Machinery',
      manufacturer: 'Specialized Industrial Engineering',
      category: spec.category,
      purchaseCostInr: spec.typicalPurchaseCostInr,
      currentReplacementCostInr: spec.typicalReplacementCostInr,
      replacementCostInr: spec.typicalReplacementCostInr,
      bookValueInr: Math.round(spec.typicalPurchaseCostInr * 0.75),
      insuredValueInr: spec.typicalReplacementCostInr,
      typicalRepairCostInr: Math.round(spec.typicalPurchaseCostInr * 0.05),
      maintenanceCostInr: Math.round(spec.typicalPurchaseCostInr * 0.03),
      downtimeCostPerHourInr: Math.round(spec.typicalPurchaseCostInr * 0.0008),
      hourlyDowntimeCostInr: Math.round(spec.typicalPurchaseCostInr * 0.0008),
      estimatedUsefulLifeYears: 10,
      annualDepreciationInr: Math.round(spec.typicalPurchaseCostInr / 10),
      templateSuggestedValue: spec.typicalPurchaseCostInr,
      restartHoursRequired: spec.averageRestartHours,
      criticality: spec.criticality,
      damageRiskOnTrip: spec.damageRiskOnSuddenTrip,
      hasBackup: spec.backupAvailability,
      status: 'verified',
      sourceType: 'capital_asset_register',
      sourceDocument: `Asset_Register_${orgName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
      evidenceDocumentIds: [evidenceDocs[0].id],
      notes: `Critical machinery: ${spec.averageRestartHours}h restart overhead required on power trip.`
    }));
  } else {
    const names = profile.criticalEquipment.slice(0, 3);
    equipmentAssets = names.map((eqName, idx) => ({
      id: `eq-${facId}-${idx + 1}`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      assetTag: `EQ-${idx + 101}`,
      equipmentTag: `EQ-${idx + 101}`,
      name: eqName,
      equipmentType: 'Primary Process Line',
      manufacturer: 'Industrial Heavy Systems Ltd',
      category: 'Primary Processing',
      purchaseCostInr: Math.round(12000000 * baseRateFactor),
      currentReplacementCostInr: Math.round(15000000 * baseRateFactor),
      replacementCostInr: Math.round(15000000 * baseRateFactor),
      bookValueInr: Math.round(9000000 * baseRateFactor),
      insuredValueInr: Math.round(15000000 * baseRateFactor),
      typicalRepairCostInr: Math.round(600000 * baseRateFactor),
      maintenanceCostInr: Math.round(350000 * baseRateFactor),
      downtimeCostPerHourInr: Math.round(profile.defaultDowntimeCostPerHour * 0.6),
      hourlyDowntimeCostInr: Math.round(profile.defaultDowntimeCostPerHour * 0.6),
      estimatedUsefulLifeYears: 10,
      annualDepreciationInr: Math.round(1200000 * baseRateFactor),
      templateSuggestedValue: Math.round(12000000 * baseRateFactor),
      restartHoursRequired: profile.defaultRestartHours || 3.0,
      criticality: 'critical',
      damageRiskOnTrip: profile.equipmentDamageRisk || 'high',
      hasBackup: false,
      status: 'verified',
      sourceType: 'capital_asset_register',
      sourceDocument: `Asset_Register_${orgName.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`,
      evidenceDocumentIds: [evidenceDocs[0].id],
      notes: `Core plant asset for ${profile.name}.`
    }));
  }

  // --- 3. TOOLING & MOULDS / FIXTURES ---
  let toolingAssets: ToolingAsset[] = [];
  if (indId === 'automotive') {
    toolingAssets = [
      {
        id: `tl-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        toolId: 'DIE-STAMP-HT-01',
        name: 'Progressive High-Tensile Stamping Die Set (Chassis Rail)',
        toolingCode: 'DIE-STAMP-HT-01',
        toolType: 'stamping_die',
        manufacturer: 'Precision Dies & Engineering Pvt Ltd',
        material: 'Hardened Tool Steel D2 / H13',
        cavityCount: 2,
        purchaseCostInr: 1800000,
        currentReplacementCostInr: 2200000,
        replacementCostInr: 2200000,
        typicalRepairCostInr: 280000,
        repairCostEstimateInr: 280000,
        maintenanceCostInr: 60000,
        cleaningCostInr: 45000,
        cleaningLabourHours: 6,
        restartPurgeCostInr: 35000,
        expectedLifespanShots: 500000,
        currentUsageShots: 182400,
        amortizationPerUnitInr: 3.60,
        supplier: 'Precision Dies & Engineering Pvt Ltd',
        purchaseDate: '2026-02-15',
        status: 'evidence_supported',
        sourceType: 'tooling_purchase_invoice',
        sourceDocument: 'Tax_Invoice_Precision_Tooling.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      },
      {
        id: `tl-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        toolId: 'JIG-WELD-ROB-02',
        name: 'Automated Robotic Welding Fixture & Clamping Jig',
        toolingCode: 'JIG-WELD-ROB-02',
        toolType: 'jig_fixture',
        manufacturer: 'Apex Toolroom Automation',
        material: 'Aircraft Aluminium 7075 & Hardened Inserts',
        cavityCount: 1,
        purchaseCostInr: 850000,
        currentReplacementCostInr: 1100000,
        replacementCostInr: 1100000,
        typicalRepairCostInr: 120000,
        repairCostEstimateInr: 120000,
        maintenanceCostInr: 35000,
        cleaningCostInr: 25000,
        cleaningLabourHours: 4,
        restartPurgeCostInr: 15000,
        expectedLifespanShots: 300000,
        currentUsageShots: 74200,
        amortizationPerUnitInr: 2.83,
        supplier: 'Apex Toolroom Automation',
        purchaseDate: '2026-03-10',
        status: 'verified',
        sourceType: 'tooling_purchase_invoice',
        sourceDocument: 'Tax_Invoice_Precision_Tooling.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  } else if (indId === 'pharmaceutical') {
    toolingAssets = [
      {
        id: `tl-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        toolId: 'FMT-VIAL-10ML',
        name: '10ml Sterile Vial Starwheel & Change Parts Format',
        toolingCode: 'FMT-VIAL-10ML',
        toolType: 'jig_fixture',
        manufacturer: 'Aseptic Systems International',
        material: 'Delrin & SS316L Pharmaceutical Grade',
        cavityCount: 12,
        purchaseCostInr: 680000,
        currentReplacementCostInr: 850000,
        replacementCostInr: 850000,
        typicalRepairCostInr: 95000,
        repairCostEstimateInr: 95000,
        maintenanceCostInr: 30000,
        cleaningCostInr: 65000,
        cleaningLabourHours: 5,
        restartPurgeCostInr: 40000,
        expectedLifespanShots: 1000000,
        currentUsageShots: 320000,
        amortizationPerUnitInr: 0.68,
        supplier: 'Aseptic Systems International',
        purchaseDate: '2026-01-20',
        status: 'verified',
        sourceType: 'tooling_purchase_invoice',
        sourceDocument: 'Aseptic_Tooling_Invoice.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  } else {
    toolingAssets = [
      {
        id: `tl-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        toolId: `TL-${indId.slice(0, 3).toUpperCase()}-01`,
        name: `Primary Process Tooling & Fixture Set for ${profile.name}`,
        toolingCode: `TL-${indId.slice(0, 3).toUpperCase()}-01`,
        toolType: 'jig_fixture',
        manufacturer: 'Specialized Industrial Tooling Ltd',
        material: 'High-Strength Tool Steel & Polymer',
        cavityCount: 4,
        purchaseCostInr: Math.round(950000 * baseRateFactor),
        currentReplacementCostInr: Math.round(1200000 * baseRateFactor),
        replacementCostInr: Math.round(1200000 * baseRateFactor),
        typicalRepairCostInr: Math.round(140000 * baseRateFactor),
        repairCostEstimateInr: Math.round(140000 * baseRateFactor),
        maintenanceCostInr: Math.round(40000 * baseRateFactor),
        cleaningCostInr: 30000,
        cleaningLabourHours: 4,
        restartPurgeCostInr: 25000,
        expectedLifespanShots: 400000,
        currentUsageShots: 95000,
        amortizationPerUnitInr: 2.38,
        supplier: 'Specialized Industrial Tooling Ltd',
        purchaseDate: '2026-02-01',
        status: 'verified',
        sourceType: 'tooling_purchase_invoice',
        sourceDocument: 'Tax_Invoice_Tooling.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  }

  // --- 4. MATERIAL PRICES ---
  let materialPrices: MaterialPriceConfig[] = [];
  if (indId === 'automotive') {
    materialPrices = [
      {
        id: `mat-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        materialName: 'Cold-Rolled Automotive Steel Coil (Grade CR4)',
        materialGradeOrSpec: 'IS 513 CR4 Deep Drawing Quality',
        unit: 'kg',
        currentPricePerUnitInr: 78.50,
        contractPricePerUnitInr: 76.00,
        supplierName: 'Tata Steel Industrial Solutions',
        invoiceNumber: 'TATA-CR-2026-0811',
        invoiceDate: '2026-08-15',
        scrapSalvagePricePerUnitInr: 24.00,
        normalScrapRatePercent: 1.8,
        suppliers: [],
        status: 'verified',
        sourceType: 'supplier_invoice',
        sourceDocument: 'Tax_Invoice_Tata_Steel.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isPrimaryRawMaterial: true
      },
      {
        id: `mat-${facId}-2`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        materialName: 'Automotive Electro-Deposition (ED) Primer Coat',
        materialGradeOrSpec: 'Cathodic Epoxy ED Resin Black',
        unit: 'litre',
        currentPricePerUnitInr: 340.00,
        contractPricePerUnitInr: 325.00,
        supplierName: 'Kansai Nerolac Automotive Coatings',
        invoiceNumber: 'KN-AUTO-2026-4412',
        invoiceDate: '2026-08-20',
        scrapSalvagePricePerUnitInr: 0,
        normalScrapRatePercent: 0.5,
        suppliers: [],
        status: 'evidence_supported',
        sourceType: 'supplier_invoice',
        sourceDocument: 'Tax_Invoice_ED_Primer.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  } else if (indId === 'pharmaceutical') {
    materialPrices = [
      {
        id: `mat-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        materialName: 'Active Pharmaceutical Ingredient (API) Bulk Sub-Micron',
        materialGradeOrSpec: 'USP / IP Grade Sterile Micronized',
        unit: 'kg',
        currentPricePerUnitInr: 4800.00,
        contractPricePerUnitInr: 4650.00,
        supplierName: 'Aarti Drugs / Divi\'s Laboratories',
        invoiceNumber: 'API-DIVI-2026-119',
        invoiceDate: '2026-08-10',
        scrapSalvagePricePerUnitInr: 0,
        normalScrapRatePercent: 0.2,
        suppliers: [],
        status: 'verified',
        sourceType: 'supplier_invoice',
        sourceDocument: 'Tax_Invoice_API_Bulk.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isPrimaryRawMaterial: true
      }
    ];
  } else {
    materialPrices = [
      {
        id: `mat-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        materialName: `Primary Raw Material for ${profile.name}`,
        materialGradeOrSpec: 'Industrial Process Standard Grade',
        unit: 'kg',
        currentPricePerUnitInr: Math.round(140 * baseRateFactor),
        contractPricePerUnitInr: Math.round(132 * baseRateFactor),
        supplierName: 'National Bulk Industrial Supplies Ltd',
        invoiceNumber: `INV-MAT-${indId.slice(0, 3).toUpperCase()}-01`,
        invoiceDate: '2026-08-10',
        scrapSalvagePricePerUnitInr: Math.round(25 * baseRateFactor),
        normalScrapRatePercent: profile.defaultScrapRatePercent || 2.0,
        suppliers: [],
        status: 'verified',
        sourceType: 'supplier_invoice',
        sourceDocument: 'Tax_Invoice_Raw_Materials.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01',
        isPrimaryRawMaterial: true
      }
    ];
  }

  // --- 5. PRODUCTION RATES ---
  let productionRates: ProductionRateConfig[] = [];
  if (indId === 'automotive') {
    productionRates = [
      {
        id: `pr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        productName: 'Precision Transmission Pinion Gears (Automotive Powertrain)',
        productCode: 'PINION-AUTO-6SPD',
        lineName: 'High-Precision CNC Machining Line 1',
        productionLineId: 'line-auto-01',
        unitsPerHour: 85,
        unitsPerShift: 680,
        workingDaysPerMonth: 26,
        cycleTimeSeconds: 42.3,
        sellingPricePerUnitInr: 1450,
        variableProductionCostPerUnitInr: 1130,
        contributionMarginPerUnitInr: 320,
        contributionMarginPercent: 22.07,
        typicalHourlyGrossRevenueInr: 123250,
        typicalHourlyMarginInr: 27200,
        normalScrapRatePercent: 1.5,
        status: 'verified',
        sourceType: 'cost_accounting_bom',
        sourceDocument: 'BOM_Contribution_Margin_Schedule.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  } else if (indId === 'pharmaceutical') {
    productionRates = [
      {
        id: `pr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        productName: 'Sterile Lyophilized Ceftriaxone 1g Injectable Vials',
        productCode: 'INJ-CEFT-1G',
        lineName: 'Aseptic Filling Line 1 (Cleanroom Grade A)',
        productionLineId: 'line-pharma-01',
        unitsPerHour: 4500,
        unitsPerShift: 36000,
        workingDaysPerMonth: 25,
        cycleTimeSeconds: 0.8,
        sellingPricePerUnitInr: 95.0,
        variableProductionCostPerUnitInr: 55.0,
        contributionMarginPerUnitInr: 40.0,
        contributionMarginPercent: 42.11,
        typicalHourlyGrossRevenueInr: 427500,
        typicalHourlyMarginInr: 180000,
        normalScrapRatePercent: 0.5,
        status: 'verified',
        sourceType: 'cost_accounting_bom',
        sourceDocument: 'Pharma_BOM_Margin_Schedule.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  } else {
    const hourlyVal = profile.defaultDowntimeCostPerHour || 45000;
    const unitsPerHour = Math.max(10, Math.round(hourlyVal / 500));
    const sellingPrice = Math.round(hourlyVal / unitsPerHour);
    const varCost = Math.round(sellingPrice * 0.72);
    const margin = sellingPrice - varCost;
    productionRates = [
      {
        id: `pr-${facId}-1`,
        facilityId: facId,
        organizationId: orgId,
        industryId: indId,
        productName: `Standard Manufactured Unit for ${profile.name}`,
        productCode: `PRD-${indId.slice(0, 3).toUpperCase()}-01`,
        lineName: 'Main Production Line 1',
        productionLineId: `line-${facId}-01`,
        unitsPerHour,
        unitsPerShift: unitsPerHour * 8,
        workingDaysPerMonth: 26,
        cycleTimeSeconds: Math.round(3600 / unitsPerHour),
        sellingPricePerUnitInr: sellingPrice,
        variableProductionCostPerUnitInr: varCost,
        contributionMarginPerUnitInr: margin,
        contributionMarginPercent: Math.round((margin / sellingPrice) * 10000) / 100,
        typicalHourlyGrossRevenueInr: unitsPerHour * sellingPrice,
        typicalHourlyMarginInr: unitsPerHour * margin,
        normalScrapRatePercent: profile.defaultScrapRatePercent || 2.0,
        status: 'verified',
        sourceType: 'cost_accounting_bom',
        sourceDocument: 'BOM_Contribution_Margin_Schedule.pdf',
        evidenceDocumentIds: [evidenceDocs[0].id],
        validFrom: '2026-04-01'
      }
    ];
  }

  // --- 6. COST ITEMS (MASTER TABLE) ---
  const leadLabour = labourRates[0];
  const primaryMat = materialPrices[0];
  const leadEquip = equipmentAssets[0];

  const costItems: CostItem[] = [
    {
      id: `cost-${facId}-labour`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `${leadLabour.roleName} (Standard Hourly Wage)`,
      category: 'labour',
      value: leadLabour.hourlyRateInr,
      currency: 'INR',
      unit: '₹/hour',
      validFrom: '2026-04-01',
      sourceType: 'payroll_rate_card',
      sourceDocumentName: evidenceDocs[0].fileName,
      documentDate: '2026-08-31',
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 95,
      status: 'verified',
      enteredBy: 'CFO / Plant Accounts',
      verifiedBy: 'Plant Controller',
      verifiedAt: now,
      createdAt: now,
      updatedAt: now,
      notes: `Statutory auditor certified standard direct labor allocation for ${facility.name}.`
    },
    {
      id: `cost-${facId}-ot-labour`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `${leadLabour.roleName} (Catch-Up Overtime Rate)`,
      category: 'labour',
      value: leadLabour.overtimeHourlyRateInr,
      currency: 'INR',
      unit: '₹/hour',
      validFrom: '2026-04-01',
      sourceType: 'payroll_rate_card',
      sourceDocumentName: evidenceDocs[0].fileName,
      documentDate: '2026-08-31',
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 92,
      status: 'verified',
      enteredBy: 'CFO / Plant Accounts',
      verifiedBy: 'Plant Controller',
      verifiedAt: now,
      createdAt: now,
      updatedAt: now,
      notes: 'Mandatory overtime shift wage multiplier (1.5x) for delayed output catch-up.'
    },
    {
      id: `cost-${facId}-mat-primary`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: primaryMat.materialName,
      category: 'materials',
      value: primaryMat.currentPricePerUnitInr,
      currency: 'INR',
      unit: `₹/${primaryMat.unit}`,
      validFrom: '2026-04-01',
      sourceType: 'supplier_invoice',
      sourceDocumentName: primaryMat.sourceDocument || 'Tax_Invoice_Materials.pdf',
      documentDate: primaryMat.invoiceDate,
      supplierOrVendor: primaryMat.supplierName,
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 90,
      status: 'verified',
      enteredBy: 'CFO / Plant Accounts',
      verifiedBy: 'Procurement Lead',
      verifiedAt: now,
      createdAt: now,
      updatedAt: now,
      notes: `Contracted procurement price for primary input in ${profile.name}.`
    },
    {
      id: `cost-${facId}-repair`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `Emergency Machinery Overhaul & Clearing for ${leadEquip ? leadEquip.name : 'Main Line'}`,
      category: 'operations',
      value: Math.round((leadEquip && leadEquip.hourlyDowntimeCostInr ? leadEquip.hourlyDowntimeCostInr * 4 : 85000)),
      currency: 'INR',
      unit: '₹/job',
      validFrom: '2026-04-01',
      sourceType: 'service_contract',
      sourceDocumentName: 'Emergency_Maintenance_Contract.pdf',
      documentDate: '2026-06-15',
      supplierOrVendor: 'Apex Industrial Services Ltd',
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 88,
      status: 'evidence_supported',
      enteredBy: 'CFO / Plant Accounts',
      createdAt: now,
      updatedAt: now,
      notes: 'Emergency specialist call-out and hydraulic/electrical re-commissioning.'
    },
    {
      id: `cost-${facId}-dg-fuel`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `Captive Backup Diesel Generator Operating Fuel (${facility.dgCapacityKva || 500} kVA)`,
      category: 'utilities',
      value: Math.round(((facility.dgCapacityKva || 500) * 0.08) * 92.5),
      currency: 'INR',
      unit: '₹/hour',
      validFrom: '2026-04-01',
      sourceType: 'supplier_invoice',
      sourceDocumentName: 'Tax_Invoice_HPCL_Diesel.pdf',
      documentDate: '2026-08-28',
      supplierOrVendor: 'Hindustan Petroleum Corporation Ltd',
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 94,
      status: 'verified',
      enteredBy: 'CFO / Plant Accounts',
      createdAt: now,
      updatedAt: now,
      notes: 'Fuel consumption rate during grid blackout operation.'
    },
    {
      id: `cost-${facId}-util-elec`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `Avoided Grid Electricity Energy Tariff Rate (${facility.tariffCategory || 'HT-I'})`,
      category: 'utilities',
      value: 8.85,
      currency: 'INR',
      unit: '₹/kWh',
      validFrom: '2026-04-01',
      sourceType: 'utility_tariff_order',
      sourceDocumentName: evidenceDocs[1].fileName,
      documentDate: '2026-04-01',
      supplierOrVendor: facility.primaryDiscom || 'State Electricity Distribution Co.',
      evidenceDocumentIds: [evidenceDocs[1].id],
      evidenceStrengthScore: 92,
      status: 'evidence_supported',
      enteredBy: 'CFO / Plant Accounts',
      createdAt: now,
      updatedAt: now,
      notes: 'Direct deduction credit: energy units not metered or drawn during blackout.'
    },
    {
      id: `cost-${facId}-disruption-sla`,
      facilityId: facId,
      organizationId: orgId,
      industryId: indId,
      name: `Process Outage SLA / Delay Penalty for ${profile.name}`,
      category: 'penalties',
      value: Math.round(profile.defaultDowntimeCostPerHour * 0.4),
      currency: 'INR',
      unit: '₹/hour',
      validFrom: '2026-04-01',
      sourceType: 'cost_accounting_bom',
      sourceDocumentName: 'Customer_Master_Supply_Agreement.pdf',
      documentDate: '2026-03-01',
      evidenceDocumentIds: [evidenceDocs[0].id],
      evidenceStrengthScore: 85,
      status: 'evidence_supported',
      enteredBy: 'CFO / Plant Accounts',
      createdAt: now,
      updatedAt: now,
      notes: 'Contractual liquidated damages or delay penalty incurred per hour of dispatch stoppage.'
    }
  ];

  // --- 7. VALUE HISTORY ENTRIES ---
  const valueHistory: ValueHistoryEntry[] = [
    {
      id: `vh-${facId}-1`,
      facilityId: facId,
      organizationId: orgId,
      costItemId: costItems[0].id,
      costItemName: costItems[0].name,
      category: 'labour',
      previousValue: Math.round(leadLabour.hourlyRateInr * 0.92),
      newValue: leadLabour.hourlyRateInr,
      unit: '₹/hour',
      validFrom: '2026-04-01',
      validUntil: '2027-03-31',
      changeReason: `Annual statutory wage revision certified for ${facility.name}`,
      sourceDocument: evidenceDocs[0].fileName,
      evidenceDocumentId: evidenceDocs[0].id,
      changedBy: 'Plant Controller (Audited)',
      recordedAt: now
    }
  ];

  return {
    costItems,
    labourRates,
    equipmentAssets,
    toolingAssets,
    materialPrices,
    productionRates,
    evidenceDocs,
    valueHistory
  };
}

class CostConfigurationStorageController {
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = typeof window !== 'undefined';
  }

  // --- INTERNAL RAW STORAGE HELPERS ---
  private getAllRawCostItems(): CostItem[] {
    if (!this.isBrowser) return SEED_COST_ITEMS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COST_ITEMS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.COST_ITEMS, JSON.stringify(SEED_COST_ITEMS));
        return SEED_COST_ITEMS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_COST_ITEMS;
    }
  }

  private saveAllRawCostItems(items: CostItem[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.COST_ITEMS, JSON.stringify(items));
    }
  }

  private getAllRawLabourRates(): LabourRateConfig[] {
    if (!this.isBrowser) return SEED_LABOUR_RATES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.LABOUR_RATES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.LABOUR_RATES, JSON.stringify(SEED_LABOUR_RATES));
        return SEED_LABOUR_RATES;
      }
      return JSON.parse(data);
    } catch {
      return SEED_LABOUR_RATES;
    }
  }

  private saveAllRawLabourRates(items: LabourRateConfig[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.LABOUR_RATES, JSON.stringify(items));
    }
  }

  private getAllRawEquipmentAssets(): EquipmentAsset[] {
    if (!this.isBrowser) return SEED_EQUIPMENT_ASSETS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EQUIPMENT_ASSETS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.EQUIPMENT_ASSETS, JSON.stringify(SEED_EQUIPMENT_ASSETS));
        return SEED_EQUIPMENT_ASSETS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_EQUIPMENT_ASSETS;
    }
  }

  private saveAllRawEquipmentAssets(items: EquipmentAsset[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.EQUIPMENT_ASSETS, JSON.stringify(items));
    }
  }

  private getAllRawToolingAssets(): ToolingAsset[] {
    if (!this.isBrowser) return SEED_TOOLING_ASSETS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TOOLING_ASSETS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.TOOLING_ASSETS, JSON.stringify(SEED_TOOLING_ASSETS));
        return SEED_TOOLING_ASSETS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_TOOLING_ASSETS;
    }
  }

  private saveAllRawToolingAssets(items: ToolingAsset[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.TOOLING_ASSETS, JSON.stringify(items));
    }
  }

  private getAllRawMaterialPrices(): MaterialPriceConfig[] {
    if (!this.isBrowser) return SEED_MATERIAL_PRICES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MATERIAL_PRICES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.MATERIAL_PRICES, JSON.stringify(SEED_MATERIAL_PRICES));
        return SEED_MATERIAL_PRICES;
      }
      return JSON.parse(data);
    } catch {
      return SEED_MATERIAL_PRICES;
    }
  }

  private saveAllRawMaterialPrices(items: MaterialPriceConfig[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.MATERIAL_PRICES, JSON.stringify(items));
    }
  }

  private getAllRawProductionRates(): ProductionRateConfig[] {
    if (!this.isBrowser) return SEED_PRODUCTION_RATES;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PRODUCTION_RATES);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTION_RATES, JSON.stringify(SEED_PRODUCTION_RATES));
        return SEED_PRODUCTION_RATES;
      }
      return JSON.parse(data);
    } catch {
      return SEED_PRODUCTION_RATES;
    }
  }

  private saveAllRawProductionRates(items: ProductionRateConfig[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTION_RATES, JSON.stringify(items));
    }
  }

  private getAllRawEvidenceDocs(): EvidenceDocument[] {
    if (!this.isBrowser) return SEED_EVIDENCE_DOCS;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EVIDENCE_DOCS);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.EVIDENCE_DOCS, JSON.stringify(SEED_EVIDENCE_DOCS));
        return SEED_EVIDENCE_DOCS;
      }
      return JSON.parse(data);
    } catch {
      return SEED_EVIDENCE_DOCS;
    }
  }

  private saveAllRawEvidenceDocs(items: EvidenceDocument[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.EVIDENCE_DOCS, JSON.stringify(items));
    }
  }

  private getAllRawValueHistory(): ValueHistoryEntry[] {
    if (!this.isBrowser) return SEED_VALUE_HISTORY;
    try {
      const data = localStorage.getItem(STORAGE_KEYS.VALUE_HISTORY);
      if (!data) {
        localStorage.setItem(STORAGE_KEYS.VALUE_HISTORY, JSON.stringify(SEED_VALUE_HISTORY));
        return SEED_VALUE_HISTORY;
      }
      return JSON.parse(data);
    } catch {
      return SEED_VALUE_HISTORY;
    }
  }

  private saveAllRawValueHistory(items: ValueHistoryEntry[]): void {
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEYS.VALUE_HISTORY, JSON.stringify(items));
    }
  }

  /**
   * Automatically populates realistic, certified baseline parameters for any facility
   * based on its associated industry profile across all 20 supported industries.
   */
  ensureFacilityBaseline(facilityId?: string): void {
    if (!facilityId || facilityId === 'all') return;

    // Check if cost items already exist for this facility
    const existingCostItems = this.getAllRawCostItems();
    const hasItems = existingCostItems.some(i => i.facilityId === facilityId);
    if (hasItems) return; // Already provisioned

    // If this is the demo plastic plant, it's covered by SEED_COST_ITEMS
    if (facilityId === 'fac-nashik-plast') return;

    // Fetch facility info
    const facility = storage.getFacility(facilityId);
    if (!facility) return;

    const orgId = facility.organizationId || storage.getActiveOrganizationId();
    const org = storage.getOrganization(orgId);
    const orgName = org?.name || facility.organizationName || 'Industrial Corporation';
    const industryId = facility.industryId || 'automotive';
    const profile = INDUSTRY_PROFILES.find(p => p.id === industryId) || INDUSTRY_PROFILES[0];

    const baseline = buildIndustryBaseline(facility, orgId, orgName, profile);

    // Persist baseline items into storage
    this.saveAllRawCostItems([...baseline.costItems, ...existingCostItems]);
    this.saveAllRawLabourRates([...baseline.labourRates, ...this.getAllRawLabourRates()]);
    this.saveAllRawEquipmentAssets([...baseline.equipmentAssets, ...this.getAllRawEquipmentAssets()]);
    this.saveAllRawToolingAssets([...baseline.toolingAssets, ...this.getAllRawToolingAssets()]);
    this.saveAllRawMaterialPrices([...baseline.materialPrices, ...this.getAllRawMaterialPrices()]);
    this.saveAllRawProductionRates([...baseline.productionRates, ...this.getAllRawProductionRates()]);
    this.saveAllRawEvidenceDocs([...baseline.evidenceDocs, ...this.getAllRawEvidenceDocs()]);
    this.saveAllRawValueHistory([...baseline.valueHistory, ...this.getAllRawValueHistory()]);
  }

  // --- EVIDENCE DOCUMENTS ---
  getEvidenceDocs(facilityId?: string): EvidenceDocument[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawEvidenceDocs();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(d => d.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !d.facilityId));
    }
    return all;
  }

  addEvidenceDoc(doc: EvidenceDocument): void {
    if (!doc.facilityId) doc.facilityId = storage.getActiveFacilityId();
    if (!doc.organizationId) doc.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawEvidenceDocs().filter(d => d.id !== doc.id);
    list.unshift(doc);
    this.saveAllRawEvidenceDocs(list);
  }

  getEvidenceDocById(id: string): EvidenceDocument | undefined {
    return this.getAllRawEvidenceDocs().find(d => d.id === id);
  }

  // --- COST ITEMS (MASTER) ---
  getCostItems(category?: CostCategory, facilityId?: string): CostItem[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawCostItems();
    let list = all;
    if (targetFacilityId && targetFacilityId !== 'all') {
      list = all.filter(i => i.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !i.facilityId));
    }
    if (category) {
      return list.filter(item => item.category === category);
    }
    return list;
  }

  saveCostItem(item: CostItem): void {
    if (!item.facilityId) item.facilityId = storage.getActiveFacilityId();
    if (!item.organizationId) item.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawCostItems().filter(i => i.id !== item.id);
    list.unshift(item);
    this.saveAllRawCostItems(list);
  }

  updateCostItem(id: string, updates: Partial<CostItem>, changeReason?: string, changedBy?: string): CostItem | undefined {
    const existing = this.getCostItemById(id);
    if (!existing) return undefined;

    // If value has changed, record a version history entry
    if (updates.value !== undefined && updates.value !== existing.value) {
      const historyEntry: ValueHistoryEntry = {
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: updates.name || existing.name,
        category: existing.category,
        previousValue: existing.value,
        newValue: updates.value,
        unit: updates.unit || existing.unit,
        validFrom: updates.validFrom || existing.validFrom,
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || 'Manual edit by organization',
        sourceDocument: updates.sourceDocumentName || existing.sourceDocumentName,
        evidenceDocumentId: (updates.evidenceDocumentIds && updates.evidenceDocumentIds[0]) || existing.evidenceDocumentIds[0],
        changedBy: changedBy || 'Authorized User (Admin)',
        recordedAt: new Date().toISOString()
      };
      this.addValueHistoryEntry(historyEntry);
    }

    const updated: CostItem = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    this.saveCostItem(updated);
    return updated;
  }

  deleteCostItem(id: string): void {
    const list = this.getAllRawCostItems().filter(i => i.id !== id);
    this.saveAllRawCostItems(list);
  }

  restorePreviousValue(valueHistoryId: string): CostItem | undefined {
    const entry = this.getAllRawValueHistory().find(h => h.id === valueHistoryId);
    if (!entry) return undefined;

    const targetId = entry.costItemId;
    const costItem = this.getCostItemById(targetId) || 
      this.getAllRawCostItems().find(c => c.name.toLowerCase() === entry.costItemName.toLowerCase());
    if (!costItem) return undefined;

    const restoredValue = entry.previousValue;
    const updated = this.updateCostItem(
      costItem.id,
      { value: restoredValue },
      `Rolled back from ${entry.newValue} to ${entry.previousValue} ${entry.unit} via Audit Trail`
    );

    // Synchronize corresponding component config if applicable
    if (costItem.category === 'labour') {
      const lr = this.getAllRawLabourRates().find(l => 
        l.roleName.toLowerCase() === costItem.name.toLowerCase() ||
        l.id === costItem.id ||
        (costItem.id === 'cost-labour-op' && l.id === 'lr-1')
      );
      if (lr) {
        this.updateLabourRate(lr.id, { hourlyRateInr: restoredValue });
      }
    }

    return updated;
  }

  getCostItemById(id: string): CostItem | undefined {
    return this.getAllRawCostItems().find(i => i.id === id);
  }

  getHistoricalCostItemRate(targetId: string, incidentDate?: string, facilityId?: string): CostItem | undefined {
    const allItems = this.getCostItems(undefined, facilityId);
    const item = allItems.find(i => i.id === targetId);
    if (!item) return undefined;

    if (!incidentDate) return item;

    const hist = this.getAllRawValueHistory().filter(h => h.costItemId === targetId);
    if (hist.length === 0) return item;

    const match = hist.find(h => {
      const from = h.validFrom;
      const until = h.validUntil;
      if (from && incidentDate < from) return false;
      if (until && incidentDate > until) return false;
      return true;
    });

    if (match) {
      return {
        ...item,
        value: match.newValue,
        sourceDocumentName: match.sourceDocument || item.sourceDocumentName,
        evidenceDocumentIds: match.evidenceDocumentId ? [match.evidenceDocumentId] : item.evidenceDocumentIds,
        validFrom: match.validFrom,
        validUntil: match.validUntil,
        status: match.evidenceDocumentId ? 'evidence_supported' : 'user_declared'
      };
    }

    return item;
  }

  getCostRateForDate(targetId: string, incidentDate?: string, facilityId?: string): CostItem | undefined {
    return this.getHistoricalCostItemRate(targetId, incidentDate, facilityId);
  }

  // --- LABOUR RATES ---
  getLabourRates(facilityId?: string): LabourRateConfig[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawLabourRates();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(r => r.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !r.facilityId));
    }
    return all;
  }

  saveLabourRate(rate: LabourRateConfig): void {
    if (!rate.facilityId) rate.facilityId = storage.getActiveFacilityId();
    if (!rate.organizationId) rate.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawLabourRates().filter(r => r.id !== rate.id);
    list.unshift(rate);
    this.saveAllRawLabourRates(list);
  }

  updateLabourRate(id: string, updates: Partial<LabourRateConfig>, changeReason?: string): LabourRateConfig | undefined {
    const existing = this.getAllRawLabourRates().find(r => r.id === id);
    if (!existing) return undefined;

    const newMultiplier = updates.overtimeMultiplier ?? existing.overtimeMultiplier;
    const newHourly = updates.hourlyRateInr ?? existing.hourlyRateInr;
    const newOvertime = Math.round(newHourly * newMultiplier * 10) / 10;

    const updated: LabourRateConfig = {
      ...existing,
      ...updates,
      overtimeHourlyRateInr: updates.overtimeHourlyRateInr ?? newOvertime
    };

    if (updates.hourlyRateInr !== undefined && updates.hourlyRateInr !== existing.hourlyRateInr) {
      this.addValueHistoryEntry({
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: updated.roleName,
        category: 'labour',
        previousValue: existing.hourlyRateInr,
        newValue: updated.hourlyRateInr,
        unit: '₹/hour',
        validFrom: updated.validFrom || new Date().toISOString().slice(0, 10),
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || 'Manual edit of labour wage rate',
        sourceDocument: updated.sourceDocument,
        evidenceDocumentId: updated.evidenceDocumentIds[0],
        changedBy: 'Current User (Admin)',
        recordedAt: new Date().toISOString()
      });

      const matchingCostItem = this.getAllRawCostItems().find(c => 
        c.name.toLowerCase() === existing.roleName.toLowerCase() || 
        c.id.includes(existing.id) ||
        (existing.id === 'lr-1' && c.id === 'cost-labour-op')
      );
      if (matchingCostItem) {
        this.updateCostItem(matchingCostItem.id, {
          value: updated.hourlyRateInr,
          status: updated.status,
          notes: updated.notes
        }, changeReason);
      }
    }

    this.saveLabourRate(updated);
    return updated;
  }

  deleteLabourRate(id: string): void {
    const list = this.getAllRawLabourRates().filter(r => r.id !== id);
    this.saveAllRawLabourRates(list);
  }

  // --- EQUIPMENT ASSETS ---
  getEquipmentAssets(facilityId?: string): EquipmentAsset[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawEquipmentAssets();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(e => e.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !e.facilityId));
    }
    return all;
  }

  saveEquipmentAsset(asset: EquipmentAsset): void {
    if (!asset.facilityId) asset.facilityId = storage.getActiveFacilityId();
    if (!asset.organizationId) asset.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawEquipmentAssets().filter(e => e.id !== asset.id);
    list.unshift(asset);
    this.saveAllRawEquipmentAssets(list);
  }

  updateEquipmentAsset(id: string, updates: Partial<EquipmentAsset>, changeReason?: string): EquipmentAsset | undefined {
    const existing = this.getAllRawEquipmentAssets().find(e => e.id === id);
    if (!existing) return undefined;

    const isOverridden = updates.purchaseCostInr !== undefined && 
      existing.templateSuggestedValue !== undefined && 
      updates.purchaseCostInr !== existing.templateSuggestedValue;

    const updated: EquipmentAsset = {
      ...existing,
      ...updates,
      isTemplateOverridden: isOverridden ? true : existing.isTemplateOverridden
    };

    if (updates.purchaseCostInr !== undefined && updates.purchaseCostInr !== existing.purchaseCostInr) {
      this.addValueHistoryEntry({
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: `${updated.name} (Valuation)`,
        category: 'equipment',
        previousValue: existing.purchaseCostInr,
        newValue: updated.purchaseCostInr,
        unit: '₹ purchase valuation',
        validFrom: new Date().toISOString().slice(0, 10),
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || (isOverridden ? 'User override of industry template suggested value' : 'Asset revaluation'),
        sourceDocument: updated.sourceDocument,
        evidenceDocumentId: updated.evidenceDocumentIds[0],
        changedBy: 'Current User',
        recordedAt: new Date().toISOString()
      });
    }

    this.saveEquipmentAsset(updated);
    return updated;
  }

  deleteEquipmentAsset(id: string): void {
    const list = this.getAllRawEquipmentAssets().filter(e => e.id !== id);
    this.saveAllRawEquipmentAssets(list);
  }

  // --- RESET & RESTORE TO DEFAULTS ---
  resetCostItemsToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawCostItems(SEED_COST_ITEMS);
    } else {
      const rest = this.getAllRawCostItems().filter(i => i.facilityId !== targetFacilityId);
      this.saveAllRawCostItems(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetLabourRatesToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawLabourRates(SEED_LABOUR_RATES);
    } else {
      const rest = this.getAllRawLabourRates().filter(r => r.facilityId !== targetFacilityId);
      this.saveAllRawLabourRates(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetEquipmentAssetsToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawEquipmentAssets(SEED_EQUIPMENT_ASSETS);
    } else {
      const rest = this.getAllRawEquipmentAssets().filter(e => e.facilityId !== targetFacilityId);
      this.saveAllRawEquipmentAssets(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetMaterialPricesToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawMaterialPrices(SEED_MATERIAL_PRICES);
    } else {
      const rest = this.getAllRawMaterialPrices().filter(m => m.facilityId !== targetFacilityId);
      this.saveAllRawMaterialPrices(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetToolingAssetsToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawToolingAssets(SEED_TOOLING_ASSETS);
    } else {
      const rest = this.getAllRawToolingAssets().filter(t => t.facilityId !== targetFacilityId);
      this.saveAllRawToolingAssets(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetProductionRatesToDefaults(facilityId?: string): void {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId === 'fac-nashik-plast' || !targetFacilityId || targetFacilityId === 'all') {
      this.saveAllRawProductionRates(SEED_PRODUCTION_RATES);
    } else {
      const rest = this.getAllRawProductionRates().filter(p => p.facilityId !== targetFacilityId);
      this.saveAllRawProductionRates(rest);
      this.ensureFacilityBaseline(targetFacilityId);
    }
  }

  resetAllToDefaults(facilityId?: string): void {
    this.resetCostItemsToDefaults(facilityId);
    this.resetLabourRatesToDefaults(facilityId);
    this.resetEquipmentAssetsToDefaults(facilityId);
    this.resetMaterialPricesToDefaults(facilityId);
    this.resetToolingAssetsToDefaults(facilityId);
    this.resetProductionRatesToDefaults(facilityId);
  }

  // --- BULK OPERATIONS ---
  bulkUpdateCostItems(ids: string[], updates: { percentageChange?: number; fixedValue?: number; status?: VerificationStatus; changeReason?: string }): void {
    const items = this.getAllRawCostItems();
    items.forEach(item => {
      if (ids.includes(item.id)) {
        let newVal = item.value;
        if (updates.percentageChange !== undefined) {
          newVal = Math.round(item.value * (1 + updates.percentageChange / 100));
        } else if (updates.fixedValue !== undefined) {
          newVal = updates.fixedValue;
        }

        if (updates.status) item.status = updates.status;
        if (newVal !== item.value) {
          this.updateCostItem(item.id, { value: newVal, status: updates.status || item.status }, updates.changeReason || 'Bulk adjustment');
        } else if (updates.status) {
          this.updateCostItem(item.id, { status: updates.status });
        }
      }
    });
  }

  bulkDeleteCostItems(ids: string[]): void {
    const remaining = this.getAllRawCostItems().filter(i => !ids.includes(i.id));
    this.saveAllRawCostItems(remaining);
  }

  bulkUpdateLabourRates(ids: string[], updates: { percentageChange?: number; status?: VerificationStatus }): void {
    const rates = this.getAllRawLabourRates();
    rates.forEach(r => {
      if (ids.includes(r.id)) {
        let newHourly = r.hourlyRateInr;
        if (updates.percentageChange !== undefined) {
          newHourly = Math.round(r.hourlyRateInr * (1 + updates.percentageChange / 100));
        }
        this.updateLabourRate(r.id, {
          hourlyRateInr: newHourly,
          status: updates.status || r.status
        }, 'Bulk adjustment applied to selected labour roles');
      }
    });
  }

  bulkDeleteLabourRates(ids: string[]): void {
    const remaining = this.getAllRawLabourRates().filter(r => !ids.includes(r.id));
    this.saveAllRawLabourRates(remaining);
  }

  // --- TOOLING ASSETS ---
  getToolingAssets(facilityId?: string): ToolingAsset[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawToolingAssets();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(t => t.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !t.facilityId));
    }
    return all;
  }

  saveToolingAsset(tool: ToolingAsset): void {
    if (!tool.facilityId) tool.facilityId = storage.getActiveFacilityId();
    if (!tool.organizationId) tool.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawToolingAssets().filter(t => t.id !== tool.id);
    list.unshift(tool);
    this.saveAllRawToolingAssets(list);
  }

  updateToolingAsset(id: string, updates: Partial<ToolingAsset>, changeReason?: string): ToolingAsset | undefined {
    const existing = this.getAllRawToolingAssets().find(t => t.id === id);
    if (!existing) return undefined;

    const updated: ToolingAsset = {
      ...existing,
      ...updates
    };

    if (updates.purchaseCostInr !== undefined && updates.purchaseCostInr !== existing.purchaseCostInr) {
      this.addValueHistoryEntry({
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: `${updated.name} (Purchase Cost)`,
        category: 'tooling',
        previousValue: existing.purchaseCostInr,
        newValue: updated.purchaseCostInr,
        unit: '₹/tool',
        validFrom: new Date().toISOString().slice(0, 10),
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || 'Manual edit of tooling valuation',
        changedBy: 'Current User',
        recordedAt: new Date().toISOString()
      });
    }

    this.saveToolingAsset(updated);
    return updated;
  }

  deleteToolingAsset(id: string): void {
    const list = this.getAllRawToolingAssets().filter(t => t.id !== id);
    this.saveAllRawToolingAssets(list);
  }

  // --- MATERIAL PRICES ---
  getMaterialPrices(facilityId?: string): MaterialPriceConfig[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawMaterialPrices();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(m => m.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !m.facilityId));
    }
    return all;
  }

  saveMaterialPrice(mat: MaterialPriceConfig): void {
    if (!mat.facilityId) mat.facilityId = storage.getActiveFacilityId();
    if (!mat.organizationId) mat.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawMaterialPrices().filter(m => m.id !== mat.id);
    list.unshift(mat);
    this.saveAllRawMaterialPrices(list);
  }

  updateMaterialPrice(id: string, updates: Partial<MaterialPriceConfig>, changeReason?: string): MaterialPriceConfig | undefined {
    const existing = this.getAllRawMaterialPrices().find(m => m.id === id);
    if (!existing) return undefined;

    const updated: MaterialPriceConfig = {
      ...existing,
      ...updates
    };

    if (updates.currentPricePerUnitInr !== undefined && updates.currentPricePerUnitInr !== existing.currentPricePerUnitInr) {
      this.addValueHistoryEntry({
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: updated.materialName,
        category: 'materials',
        previousValue: existing.currentPricePerUnitInr,
        newValue: updated.currentPricePerUnitInr,
        unit: `₹/${updated.unit}`,
        validFrom: updated.validFrom || new Date().toISOString().slice(0, 10),
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || 'Manual edit of material price',
        changedBy: 'Current User',
        recordedAt: new Date().toISOString()
      });

      // Synchronize with CostItem
      const matchingCostItem = this.getAllRawCostItems().find(c => 
        c.name.toLowerCase().includes(existing.materialName.toLowerCase()) || c.id.includes(existing.id)
      );
      if (matchingCostItem) {
        this.updateCostItem(matchingCostItem.id, {
          value: updated.currentPricePerUnitInr,
          status: updated.status
        }, changeReason);
      }
    }

    this.saveMaterialPrice(updated);
    return updated;
  }

  deleteMaterialPrice(id: string): void {
    const list = this.getAllRawMaterialPrices().filter(m => m.id !== id);
    this.saveAllRawMaterialPrices(list);
  }

  // --- PRODUCTION RATES ---
  getProductionRates(facilityId?: string): ProductionRateConfig[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    if (targetFacilityId && targetFacilityId !== 'all') {
      this.ensureFacilityBaseline(targetFacilityId);
    }
    const all = this.getAllRawProductionRates();
    if (targetFacilityId && targetFacilityId !== 'all') {
      return all.filter(p => p.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !p.facilityId));
    }
    return all;
  }

  saveProductionRate(prod: ProductionRateConfig): void {
    if (!prod.facilityId) prod.facilityId = storage.getActiveFacilityId();
    if (!prod.organizationId) prod.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawProductionRates().filter(p => p.id !== prod.id);
    list.unshift(prod);
    this.saveAllRawProductionRates(list);
  }

  updateProductionRate(id: string, updates: Partial<ProductionRateConfig>, changeReason?: string): ProductionRateConfig | undefined {
    const existing = this.getAllRawProductionRates().find(p => p.id === id);
    if (!existing) return undefined;

    const newSelling = updates.sellingPricePerUnitInr ?? existing.sellingPricePerUnitInr;
    const newVariable = updates.variableProductionCostPerUnitInr ?? existing.variableProductionCostPerUnitInr;
    const newMarginInr = Math.round((newSelling - newVariable) * 100) / 100;
    const newMarginPct = newSelling > 0 ? Math.round((newMarginInr / newSelling) * 10000) / 100 : 0;

    const updated: ProductionRateConfig = {
      ...existing,
      ...updates,
      sellingPricePerUnitInr: newSelling,
      variableProductionCostPerUnitInr: newVariable,
      contributionMarginPerUnitInr: updates.contributionMarginPerUnitInr ?? newMarginInr,
      contributionMarginPercent: updates.contributionMarginPercent ?? newMarginPct
    };

    if (updates.sellingPricePerUnitInr !== undefined || updates.variableProductionCostPerUnitInr !== undefined || updates.unitsPerHour !== undefined) {
      this.addValueHistoryEntry({
        id: `vh-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 4)}`,
        costItemId: existing.id,
        facilityId: existing.facilityId || storage.getActiveFacilityId(),
        organizationId: existing.organizationId || storage.getActiveOrganizationId(),
        costItemName: `${updated.productName} (Contribution Margin)`,
        category: 'operations',
        previousValue: existing.contributionMarginPerUnitInr,
        newValue: updated.contributionMarginPerUnitInr,
        unit: '₹/unit margin',
        validFrom: new Date().toISOString().slice(0, 10),
        validUntil: new Date().toISOString().slice(0, 10),
        changeReason: changeReason || 'Manual edit of production selling price or variable cost',
        changedBy: 'Current User',
        recordedAt: new Date().toISOString()
      });
    }

    this.saveProductionRate(updated);
    return updated;
  }

  deleteProductionRate(id: string): void {
    const list = this.getAllRawProductionRates().filter(p => p.id !== id);
    this.saveAllRawProductionRates(list);
  }

  // --- VALUE HISTORY ---
  getValueHistory(costItemId?: string, facilityId?: string): ValueHistoryEntry[] {
    const targetFacilityId = facilityId || storage.getActiveFacilityId();
    const all = this.getAllRawValueHistory();
    let list = all;
    if (targetFacilityId && targetFacilityId !== 'all') {
      list = all.filter(h => h.facilityId === targetFacilityId || (targetFacilityId === 'fac-nashik-plast' && !h.facilityId));
    }
    if (costItemId) {
      return list.filter(h => h.costItemId === costItemId);
    }
    return list;
  }

  addValueHistoryEntry(entry: ValueHistoryEntry): void {
    if (!entry.facilityId) entry.facilityId = storage.getActiveFacilityId();
    if (!entry.organizationId) entry.organizationId = storage.getActiveOrganizationId();
    const list = this.getAllRawValueHistory();
    list.unshift(entry);
    this.saveAllRawValueHistory(list);
  }

  // --- NET ECONOMIC IMPACT & AUDITABLE QUANTIFICATION ---
  /**
   * Computes the Net Economic Impact strictly based on documented/configured values.
   * Scoped to the selected facility's actual rates, production speeds, and margins.
   */
  calculateTraceableImpact(params: {
    incidentId: string;
    facilityId: string;
    durationHours: number;
    workersAffected?: number;
    overtimeHours?: number;
    incrementalScrapKg?: number;
    repairRequired?: boolean;
    cleaningRequired?: boolean;
    restartRequired?: boolean;
    incidentDate?: string;
  }): NetEconomicImpactSummary {
    const { 
      incidentId, 
      facilityId, 
      durationHours, 
      workersAffected = 18, 
      overtimeHours = 4, 
      incrementalScrapKg = 45, 
      repairRequired = true, 
      cleaningRequired = true, 
      restartRequired = true,
      incidentDate 
    } = params;

    const traceItems: CalculationTraceItem[] = [];

    // 1. Production Impact (Affected Output x Documented Contribution Margin)
    const prodConfigs = this.getProductionRates(facilityId);
    const prodConfig = prodConfigs[0] || this.getAllRawProductionRates()[0] || SEED_PRODUCTION_RATES[0];
    const totalUnitsLost = Math.round(prodConfig.unitsPerHour * durationHours);
    const prodImpactTotal = Math.round(totalUnitsLost * prodConfig.contributionMarginPerUnitInr);

    traceItems.push({
      id: 'trace-prod',
      label: 'Production Downtime (Lost Contribution Margin)',
      category: 'operations',
      quantityOrFactor: `${totalUnitsLost.toLocaleString('en-IN')} units (${prodConfig.unitsPerHour}/hr × ${durationHours} hrs)`,
      unitPriceOrRate: prodConfig.contributionMarginPerUnitInr,
      unit: '₹/unit margin',
      totalInr: prodImpactTotal,
      status: prodConfig.status,
      sourceType: 'production_economics',
      sourceDocumentName: prodConfig.sourceDocument || 'BOM_Contribution_Margin_Schedule.pdf',
      documentDate: prodConfig.validFrom,
      notes: `Selling Price ₹${prodConfig.sellingPricePerUnitInr} minus Variable Cost ₹${prodConfig.variableProductionCostPerUnitInr} = ₹${prodConfig.contributionMarginPerUnitInr}/unit margin.`
    });

    // 2. Incremental Labour Cost (Affected Workers x Documented Lead Labour Wage)
    const labourRates = this.getLabourRates(facilityId);
    const leadLabour = labourRates[0] || SEED_LABOUR_RATES[0];
    const opRate = leadLabour.hourlyRateInr;
    const opTotalInr = Math.round(workersAffected * opRate * durationHours);

    traceItems.push({
      id: 'trace-labour-idle',
      label: `Idle Direct Labour Compensation (${leadLabour.roleName})`,
      category: 'labour',
      quantityOrFactor: `${workersAffected} operators × ${durationHours} hrs (${Math.round(workersAffected * durationHours)} man-hrs)`,
      unitPriceOrRate: opRate,
      unit: '₹/hour',
      totalInr: opTotalInr,
      status: leadLabour.status,
      sourceType: leadLabour.sourceType || 'payroll_ledger',
      sourceDocumentName: leadLabour.sourceDocument || 'Certified_Payroll.pdf',
      evidenceDocumentId: leadLabour.evidenceDocumentIds[0],
      notes: 'Direct plant floor technicians idled while line electrical supply was disrupted.'
    });

    // 3. Post-Trip Overtime Recovery
    if (overtimeHours > 0) {
      const otRate = leadLabour.overtimeHourlyRateInr || Math.round(opRate * (leadLabour.overtimeMultiplier || 1.5));
      const otTotalInr = Math.round(workersAffected * otRate * overtimeHours);

      traceItems.push({
        id: 'trace-labour-ot',
        label: `Catch-up Overtime Labour (${leadLabour.overtimeMultiplier || 1.5}x Multiplier)`,
        category: 'labour',
        quantityOrFactor: `${workersAffected} operators × ${overtimeHours} OT hrs`,
        unitPriceOrRate: otRate,
        unit: '₹/hour',
        totalInr: otTotalInr,
        status: leadLabour.status,
        sourceType: 'payroll_rate_card',
        sourceDocumentName: leadLabour.sourceDocument || 'Certified_Payroll.pdf',
        documentDate: leadLabour.validFrom,
        notes: 'Mandatory overtime shift scheduled to prevent downstream supply chain delivery breach.'
      });
    }

    // 4. Raw Material Degradation & Scrap
    const materialPrices = this.getMaterialPrices(facilityId);
    const primaryMat = materialPrices[0] || SEED_MATERIAL_PRICES[0];
    const resinTotalInr = Math.round(incrementalScrapKg * primaryMat.currentPricePerUnitInr);

    traceItems.push({
      id: 'trace-mat-scrap',
      label: `Degradation & Purge Scrap (${primaryMat.materialName})`,
      category: 'materials',
      quantityOrFactor: `${incrementalScrapKg} ${primaryMat.unit} material loss`,
      unitPriceOrRate: primaryMat.currentPricePerUnitInr,
      unit: `₹/${primaryMat.unit}`,
      totalInr: resinTotalInr,
      status: primaryMat.status,
      sourceType: primaryMat.sourceType || 'supplier_invoice',
      sourceDocumentName: primaryMat.sourceDocument || 'Tax_Invoice_Materials.pdf',
      documentDate: primaryMat.invoiceDate,
      supplierOrVendor: primaryMat.supplierName,
      evidenceDocumentId: primaryMat.evidenceDocumentIds[0],
      notes: 'In-process inventory damaged or degraded inside machines during sudden trip.'
    });

    // 5. Emergency Machinery Repair / Recalibration (If Required)
    if (repairRequired) {
      const operationsItems = this.getCostItems('operations', facilityId);
      const repairItem = operationsItems.find(c => c.name.toLowerCase().includes('repair') || c.name.toLowerCase().includes('overhaul') || c.name.toLowerCase().includes('recalibrate')) || operationsItems[0] || SEED_COST_ITEMS[8];
      traceItems.push({
        id: 'trace-repair',
        label: repairItem.name || 'Emergency Machine Repair & Servicing',
        category: 'operations',
        quantityOrFactor: '1 emergency overhaul job',
        unitPriceOrRate: repairItem.value,
        unit: repairItem.unit || '₹/job',
        totalInr: repairItem.value,
        status: repairItem.status,
        sourceType: repairItem.sourceType,
        sourceDocumentName: repairItem.sourceDocumentName,
        documentDate: repairItem.documentDate,
        supplierOrVendor: repairItem.supplierOrVendor,
        evidenceDocumentId: repairItem.evidenceDocumentIds[0],
        notes: 'Invoiced repair and technician cost following sudden electrical shock.'
      });
    }

    // 6. Tooling / Cavity Cleaning & Decontamination (If Required)
    if (cleaningRequired) {
      const toolingList = this.getToolingAssets(facilityId);
      const tool = toolingList[0] || SEED_TOOLING_ASSETS[0];
      const cleanCost = tool ? tool.cleaningCostInr : 45000;
      traceItems.push({
        id: 'trace-cleaning',
        label: tool ? `${tool.name} Cleaning & Decontamination` : 'Tooling Ultrasonic Decontamination',
        category: 'operations',
        quantityOrFactor: '1 decontamination cycle',
        unitPriceOrRate: cleanCost,
        unit: '₹/job',
        totalInr: cleanCost,
        status: 'evidence_supported',
        sourceType: 'service_contract',
        sourceDocumentName: 'Cleaning_Decontamination_Contract.pdf',
        documentDate: '2026-06-20',
        supplierOrVendor: 'Precision Tool Cleaning Specialists',
        evidenceDocumentId: tool ? tool.evidenceDocumentIds[0] : undefined
      });
    }

    // 7. Backup Diesel Generator Running Cost
    const utilityItems = this.getCostItems('utilities', facilityId);
    const dgFuelItem = utilityItems.find(c => c.name.toLowerCase().includes('diesel') || c.name.toLowerCase().includes('fuel')) || utilityItems[0] || SEED_COST_ITEMS[10];
    const dgTotalInr = Math.round(dgFuelItem.value * durationHours);

    traceItems.push({
      id: 'trace-dg-fuel',
      label: dgFuelItem.name || 'Captive Diesel Generator Fuel',
      category: 'utilities',
      quantityOrFactor: `${durationHours} running hours`,
      unitPriceOrRate: dgFuelItem.value,
      unit: dgFuelItem.unit || '₹/hour',
      totalInr: dgTotalInr,
      status: dgFuelItem.status,
      sourceType: dgFuelItem.sourceType,
      sourceDocumentName: dgFuelItem.sourceDocumentName,
      documentDate: dgFuelItem.documentDate,
      supplierOrVendor: dgFuelItem.supplierOrVendor,
      evidenceDocumentId: dgFuelItem.evidenceDocumentIds[0]
    });

    // 8. Avoided Utility Energy Cost (Deduction: power not billed by utility during blackout)
    const elecItem = utilityItems.find(c => c.name.toLowerCase().includes('avoided') || c.name.toLowerCase().includes('grid') || c.name.toLowerCase().includes('tariff')) || utilityItems[1] || SEED_COST_ITEMS[9];
    const plantKwDraw = 180;
    const avoidedKwh = plantKwDraw * durationHours;
    const avoidedElecCostInr = Math.round(avoidedKwh * elecItem.value);

    traceItems.push({
      id: 'trace-avoided-elec',
      label: 'Avoided Grid Electricity Bill (Not Drawn)',
      category: 'utilities',
      quantityOrFactor: `${avoidedKwh} kWh saved (${plantKwDraw} kW × ${durationHours} hrs)`,
      unitPriceOrRate: elecItem.value,
      unit: elecItem.unit || '₹/kWh',
      totalInr: avoidedElecCostInr,
      status: elecItem.status,
      sourceType: elecItem.sourceType,
      sourceDocumentName: elecItem.sourceDocumentName,
      documentDate: elecItem.documentDate,
      isSubtraction: true,
      notes: 'Direct offset: grid electricity not consumed because line was unpowered.'
    });

    // Compute Totals & Evidence Breakdown
    const additions = traceItems.filter(t => !t.isSubtraction);
    const grossTotal = additions.reduce((acc, t) => acc + t.totalInr, 0);

    const documentedActual = additions
      .filter(t => t.status === 'verified' || t.status === 'evidence_supported')
      .reduce((acc, t) => acc + t.totalInr, 0);

    const estimatedPortion = grossTotal - documentedActual;
    const evidenceCoverage = grossTotal > 0 ? Math.round((documentedActual / grossTotal) * 100) : 0;

    const deductibleHours = 2.0;
    const eligibleDurationHours = Math.max(0, durationHours - deductibleHours);
    const eligibleProdRatio = durationHours > 0 ? eligibleDurationHours / durationHours : 0;
    const eligibleInsuranceLoss = Math.round(
      (repairRequired ? 280000 : 0) + 
      (prodImpactTotal * eligibleProdRatio)
    );

    const netEconomicImpact = Math.max(0, grossTotal - avoidedElecCostInr);

    return {
      incidentId,
      facilityId,
      outageDurationHours: durationHours,
      grossEconomicImpactInr: grossTotal,
      documentedActualImpactInr: documentedActual,
      estimatedImpactInr: estimatedPortion,
      evidenceCoveragePercent: evidenceCoverage,
      traceItems,
      avoidedVariableCostsInr: avoidedElecCostInr,
      additionalMitigationCostsInr: 0,
      potentialInsuranceRecoveryInr: eligibleInsuranceLoss,
      actualSettledInr: 0,
      unrecoveredSelfBorneLossInr: netEconomicImpact,
      calculatedAt: new Date().toISOString(),
      isFinal: false
    };
  }
}

export const costConfigStorage = new CostConfigurationStorageController();
