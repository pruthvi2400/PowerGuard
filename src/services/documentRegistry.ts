/**
 * PowerGuard Document & Evidence Registry
 * Central catalog of all real, viewable, and downloadable documentary evidence.
 */

export type DocumentCategory = 
  | 'payroll' 
  | 'invoices' 
  | 'production' 
  | 'tariffs' 
  | 'regulatory' 
  | 'insurance' 
  | 'outages' 
  | 'photos';

export interface DocumentFinancialFigure {
  label: string;
  value: string;
  isBenchmark?: boolean;
}

export interface DocumentMetadata {
  id: string;
  fileName: string;
  displayName: string;
  category: DocumentCategory;
  url: string;
  fallbackUrl: string;
  mimeType: string;
  fileType: 'pdf' | 'csv' | 'jpg' | 'png' | 'xlsx';
  fileSizeKb: number;
  isSynthetic: boolean;
  authenticityBadge: 'Synthetic Demo Record' | 'Public Regulatory Reference' | 'User Upload';
  issuerOrVendor: string;
  documentNumber?: string;
  effectiveDate?: string;
  summary: string;
  financialFigures?: DocumentFinancialFigure[];
  auditChecksum: string;
}

export const DOCUMENT_REGISTRY: Record<string, DocumentMetadata> = {
  // PAYROLL
  'Payroll_Register_Aug_2026_Certified.pdf': {
    id: 'doc-payroll-aug-2026',
    fileName: 'Payroll_Register_Aug_2026_Certified.pdf',
    displayName: 'Certified Payroll Register & Hourly Rate Schedule (August 2026)',
    category: 'payroll',
    url: '/documents/payroll/Payroll_Register_Aug_2026_Certified.pdf',
    fallbackUrl: '/documents/Payroll_Register_Aug_2026_Certified.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 842,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Precision Engineering Ltd / HDFC Corporate Banking',
    documentNumber: 'PAY-AUG-2026-V3',
    effectiveDate: '2026-08-31',
    summary: 'Statutory auditor certified monthly wage register establishing benchmark hourly wages (Operator: ₹285/hr, Maintenance Tech: ₹340/hr, Supervisor: ₹420/hr) across 59 personnel.',
    financialFigures: [
      { label: 'Plant Production Operator Wage', value: '₹285.00 / hr', isBenchmark: true },
      { label: 'Operator Overtime (1.5x)', value: '₹427.50 / hr' },
      { label: 'Maintenance Specialist Rate', value: '₹340.00 / hr' },
      { label: 'Shift Supervisor / Electrical Eng.', value: '₹420.00 / hr' },
      { label: 'Total Gross Monthly Payroll', value: '₹32,45,800.00' }
    ],
    auditChecksum: 'SHA256: 7f8a9e2d...01bc89'
  },
  'Certified_Payroll_Schedule_Aug_2026.pdf': {
    id: 'doc-payroll-aug-2026-alias',
    fileName: 'Certified_Payroll_Schedule_Aug_2026.pdf',
    displayName: 'Certified Payroll Schedule (August 2026)',
    category: 'payroll',
    url: '/documents/payroll/Certified_Payroll_Schedule_Aug_2026.pdf',
    fallbackUrl: '/documents/Certified_Payroll_Schedule_Aug_2026.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 842,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Human Resources Dept & Salary Gateway',
    documentNumber: 'PAY-AUG-2026',
    effectiveDate: '2026-08-31',
    summary: 'Audited monthly wage allocation supporting idle labour damage claims.',
    financialFigures: [
      { label: 'Operator Standard Wage', value: '₹285.00 / hr', isBenchmark: true }
    ],
    auditChecksum: 'SHA256: 7f8a9e2d...01bc89'
  },
  'Payroll_Register_Aug_2025.pdf': {
    id: 'doc-payroll-aug-2025',
    fileName: 'Payroll_Register_Aug_2025.pdf',
    displayName: 'Certified Payroll Register (August 2025 Comparative Baseline)',
    category: 'payroll',
    url: '/documents/payroll/Payroll_Register_Aug_2025.pdf',
    fallbackUrl: '/documents/Payroll_Register_Aug_2025.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 720,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Precision Accounts Dept',
    documentNumber: 'PAY-AUG-2025',
    effectiveDate: '2025-08-31',
    summary: 'Prior year audited wage rates (Operator: ₹265/hr) for multi-year trend analysis.',
    financialFigures: [
      { label: 'FY25 Operator Base Rate', value: '₹265.00 / hr' },
      { label: 'FY25 Gross Payroll', value: '₹29,84,200.00' }
    ],
    auditChecksum: 'SHA256: 3c91af20...9182aa'
  },

  // INVOICES & REPAIR
  'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf': {
    id: 'doc-inv-tooling-mould',
    fileName: 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    displayName: 'Tax Invoice INV-8821: 4-Cavity H13 Injection Mould (XYZ Precision Tooling)',
    category: 'invoices',
    url: '/documents/invoices/Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    fallbackUrl: '/documents/Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1240,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'XYZ Precision Tooling Pvt Ltd, Bhosari MIDC, Pune',
    documentNumber: 'INV-8821',
    effectiveDate: '2026-05-14',
    summary: 'Capital expenditure invoice for 4-Cavity H13 Automotive Connector Mould (MLD-PP-4CAV-08). Base taxable: ₹5,80,000 + 18% GST.',
    financialFigures: [
      { label: 'Taxable Mould Value', value: '₹5,80,000.00', isBenchmark: true },
      { label: 'IGST (18%)', value: '₹1,04,400.00' },
      { label: 'Total Invoice Amount', value: '₹6,84,400.00' }
    ],
    auditChecksum: 'SHA256: b109d932...45ef19'
  },
  'Quotation_XYZ_Tooling_Connector_Mould.pdf': {
    id: 'doc-inv-tooling-mould-alias',
    fileName: 'Quotation_XYZ_Tooling_Connector_Mould.pdf',
    displayName: 'Quotation & Capital Invoice: 4-Cavity H13 Automotive Mould',
    category: 'invoices',
    url: '/documents/invoices/Quotation_XYZ_Tooling_Connector_Mould.pdf',
    fallbackUrl: '/documents/Quotation_XYZ_Tooling_Connector_Mould.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1240,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'XYZ Precision Tooling Pvt Ltd, Pune',
    documentNumber: 'QT-2026-881 / INV-8821',
    effectiveDate: '2026-05-14',
    summary: 'Capital tooling quotation and specification sheet.',
    financialFigures: [
      { label: 'Quoted Mould Value', value: '₹5,80,000.00', isBenchmark: true }
    ],
    auditChecksum: 'SHA256: b109d932...45ef19'
  },
  'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf': {
    id: 'doc-inv-resin-pp',
    fileName: 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    displayName: 'Tax Invoice ABC-GST-2026-0492: PP Homopolymer Resin (ABC Polymers)',
    category: 'invoices',
    url: '/documents/invoices/Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    fallbackUrl: '/documents/Tax_Invoice_ABC_Polymers_PP_H110MA.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 490,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'ABC Polymers & Petrochem Distribution, Mumbai',
    documentNumber: 'ABC-GST-2026-0492',
    effectiveDate: '2026-08-20',
    summary: 'Tax invoice for 5,000 kg Polypropylene Homopolymer Grade H110MA at ₹118.00/kg plus 18% IGST.',
    financialFigures: [
      { label: 'Resin Unit Price', value: '₹118.00 / kg', isBenchmark: true },
      { label: 'Quantity Purchased', value: '5,000 kg' },
      { label: 'Taxable Amount', value: '₹5,90,000.00' },
      { label: 'Grand Total with IGST', value: '₹6,96,200.00' }
    ],
    auditChecksum: 'SHA256: a823fe41...390210'
  },
  'Invoice_ABC_Polymers_PP_Aug2026.pdf': {
    id: 'doc-inv-resin-pp-alias',
    fileName: 'Invoice_ABC_Polymers_PP_Aug2026.pdf',
    displayName: 'Tax Invoice: PP Homopolymer Polymer (ABC Polymers)',
    category: 'invoices',
    url: '/documents/invoices/Invoice_ABC_Polymers_PP_Aug2026.pdf',
    fallbackUrl: '/documents/Invoice_ABC_Polymers_PP_Aug2026.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 490,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'ABC Polymers & Petrochemicals Ltd',
    documentNumber: 'ABC-INV-2026-9012',
    effectiveDate: '2026-08-25',
    summary: 'Raw material procurement invoice supporting polymer scrap valuation.',
    financialFigures: [
      { label: 'Unit Rate', value: '₹118.00 / kg', isBenchmark: true }
    ],
    auditChecksum: 'SHA256: a823fe41...390210'
  },
  'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf': {
    id: 'doc-inv-repair-mould',
    fileName: 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    displayName: 'Emergency Hydraulic Repair Invoice INV-20391 (Apex Industrial Hydraulics)',
    category: 'invoices',
    url: '/documents/invoices/Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    fallbackUrl: '/documents/Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 620,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Industrial Hydraulics & Servicing Works',
    documentNumber: 'INV-20391',
    effectiveDate: '2026-07-28',
    summary: 'Emergency overhaul of proportional valves and clamping seals following utility surge. Total ₹2,80,000 + GST.',
    financialFigures: [
      { label: 'Net Repair & Spares', value: '₹2,80,000.00', isBenchmark: true },
      { label: 'Proportional Valve Replacement', value: '₹1,65,000.00' },
      { label: 'Clamping Cylinder Seals', value: '₹45,000.00' },
      { label: 'Total Payable with GST', value: '₹3,30,400.00' }
    ],
    auditChecksum: 'SHA256: d9123841...847921'
  },
  'Hydraulic_Valve_Emergency_Repair_Bill.pdf': {
    id: 'doc-inv-repair-mould-alias',
    fileName: 'Hydraulic_Valve_Emergency_Repair_Bill.pdf',
    displayName: 'Emergency Repair Bill: Hydraulic Valve Overhaul',
    category: 'invoices',
    url: '/documents/invoices/Hydraulic_Valve_Emergency_Repair_Bill.pdf',
    fallbackUrl: '/documents/Hydraulic_Valve_Emergency_Repair_Bill.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 620,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Industrial Hydraulics Services',
    documentNumber: 'INV-20391',
    effectiveDate: '2026-07-28',
    summary: 'Emergency machinery repair invoice attached to physical restart costs.',
    financialFigures: [
      { label: 'Repair Cost', value: '₹2,80,000.00', isBenchmark: true }
    ],
    auditChecksum: 'SHA256: d9123841...847921'
  },
  'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf': {
    id: 'doc-diesel-iocl',
    fileName: 'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    displayName: 'Tax Invoice IOCL-PUN-9921: Bulk HSD Diesel Fuel (Indian Oil)',
    category: 'invoices',
    url: '/documents/invoices/IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    fallbackUrl: '/documents/IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 340,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Indian Oil Corporation Commercial Bulk Depot, Pune',
    documentNumber: 'IOCL-PUN-9921',
    effectiveDate: '2026-09-02',
    summary: 'Bulk supply of 2,000 Litres High Speed Diesel for 500 kVA backup generator at ₹92.50/Ltr.',
    financialFigures: [
      { label: 'Diesel Delivered Rate', value: '₹92.50 / Litre', isBenchmark: true },
      { label: 'Delivered Quantity', value: '2,000 Litres' },
      { label: 'Invoice Value', value: '₹1,85,000.00' }
    ],
    auditChecksum: 'SHA256: 41209384...992100'
  },
  'Ultrasonic_Mould_Decontamination_Contract_2026.pdf': {
    id: 'doc-clean-quote',
    fileName: 'Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    displayName: 'Approved Rate Schedule QT-2026-441: Ultrasonic Mould Cleaning Services',
    category: 'invoices',
    url: '/documents/invoices/Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    fallbackUrl: '/documents/Ultrasonic_Mould_Decontamination_Contract_2026.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 512,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Precision Ultrasonic Tool Cleaning Services',
    documentNumber: 'QT-2026-441',
    effectiveDate: '2026-06-15',
    summary: 'Approved rate card for runner descaling and ultrasonic cavity passivation at ₹18,000 per mould cycle.',
    financialFigures: [
      { label: 'Service Charge per Mould', value: '₹18,000.00 / job', isBenchmark: true }
    ],
    auditChecksum: 'SHA256: ef901234...441029'
  },

  // TARIFFS & REGULATORY
  'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf': {
    id: 'doc-tariff-msedcl',
    fileName: 'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    displayName: 'MERC Tariff Order MERC-TO-2026-04: MSEDCL HT-I Industrial Tariff Schedule',
    category: 'tariffs',
    url: '/documents/tariffs/MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    fallbackUrl: '/documents/MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 2150,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'Maharashtra Electricity Regulatory Commission (MERC)',
    documentNumber: 'MERC-TO-2026-04',
    effectiveDate: '2026-04-01',
    summary: 'Statutory tariff schedule for HT-I Industrial consumers. Base energy rate ₹9.40/kWh, Peak TOD surcharge ₹1.80/kWh, Demand ₹520/kVA.',
    financialFigures: [
      { label: 'Base Energy Charge', value: '₹9.40 / kWh', isBenchmark: true },
      { label: 'Peak TOD Surcharge', value: '+ ₹1.80 / kWh' },
      { label: 'Demand Charge', value: '₹520.00 / kVA' }
    ],
    auditChecksum: 'SHA256: c3849102...322019'
  },
  'KERC_Standard_of_Performance_Regulations.pdf': {
    id: 'doc-reg-kerc-sop',
    fileName: 'KERC_Standard_of_Performance_Regulations.pdf',
    displayName: 'KERC Standard of Performance Regulations (Distribution Licensees)',
    category: 'regulatory',
    url: '/documents/regulatory/KERC_Standard_of_Performance_Regulations.pdf',
    fallbackUrl: '/documents/KERC_Standard_of_Performance_Regulations.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1840,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'Karnataka Electricity Regulatory Commission (KERC)',
    documentNumber: 'KERC-SOP-2004-AMENDED',
    effectiveDate: '2024-01-01',
    summary: 'Statutory standards of performance. Schedule II Item 3 guarantees power supply restoration within 4 hours; compensation ₹50/hr capped at ₹1,000/day.',
    financialFigures: [
      { label: 'Standard Restoration Target', value: 'Within 4 Hours' },
      { label: 'Compensation Rate', value: '₹50.00 / hr delay', isBenchmark: true },
      { label: 'Daily Compensation Ceiling', value: '₹1,000.00 / day' }
    ],
    auditChecksum: 'SHA256: 18239014...kerc04'
  },
  'IRDAI_Standard_Fire_Special_Perils_Policy.pdf': {
    id: 'doc-reg-irdai-sfsp',
    fileName: 'IRDAI_Standard_Fire_Special_Perils_Policy.pdf',
    displayName: 'IRDAI Standard Commercial Property & Special Perils Policy (SFSP)',
    category: 'regulatory',
    url: '/documents/regulatory/IRDAI_Standard_Fire_Special_Perils_Policy.pdf',
    fallbackUrl: '/documents/IRDAI_Standard_Fire_Special_Perils_Policy.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1650,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'Insurance Regulatory and Development Authority of India (IRDAI)',
    documentNumber: 'IRDAI/NL-HLT/SFSP-COMM-2022',
    effectiveDate: '2022-04-01',
    summary: 'Standard regulatory commercial policy wording, Public Utilities extension principles, and statutory indemnity rules preventing double compensation.',
    auditChecksum: 'SHA256: 90128341...irdai2'
  },
  'BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf': {
    id: 'doc-tariff-bescom',
    fileName: 'BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf',
    displayName: 'BESCOM HT Industrial Tariff Schedule FY26',
    category: 'tariffs',
    url: '/documents/tariffs/BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf',
    fallbackUrl: '/documents/BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1420,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'Bangalore Electricity Supply Company Limited (BESCOM)',
    documentNumber: 'BESCOM-HT-FY26',
    effectiveDate: '2026-04-01',
    summary: 'Approved retail tariff schedule for Bangalore HT Industrial consumers.',
    financialFigures: [
      { label: 'HT-2(a) Energy Rate', value: '₹7.80 / kWh' },
      { label: 'Demand Charge', value: '₹350.00 / kVA' }
    ],
    auditChecksum: 'SHA256: a1289341...bescom'
  },

  // PRODUCTION & ASSETS
  'shift_hourly_output_line1_20260925.csv': {
    id: 'ev-peenya-prod-csv',
    fileName: 'shift_hourly_output_line1_20260925.csv',
    displayName: 'SCADA MES Hourly Output Log: CNC Injection Line 1 (25-26 Sept 2026)',
    category: 'production',
    url: '/documents/production/shift_hourly_output_line1_20260925.csv',
    fallbackUrl: '/documents/shift_hourly_output_line1_20260925.csv',
    mimeType: 'text/csv',
    fileType: 'csv',
    fileSizeKb: 18.5,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Factory SCADA / MES Telemetry Gateway',
    documentNumber: 'SCADA-LINE1-20260925',
    effectiveDate: '2026-09-26',
    summary: '36-hour machine telemetry log recording exact zero output and electrical blackout across 26 continuous hours on Line 1.',
    financialFigures: [
      { label: 'Nominal Hourly Output', value: '1,200 units / hr' },
      { label: 'Lost Production Units', value: '31,200 units (26h blackout)' },
      { label: 'Trapped Material Scrapped', value: '450 units' }
    ],
    auditChecksum: 'SHA256: f1902834...scada1'
  },
  'BOM_Contribution_Margin_Schedule.pdf': {
    id: 'doc-bom-margin-schedule',
    fileName: 'BOM_Contribution_Margin_Schedule.pdf',
    displayName: 'Bill of Materials (BOM) & Contribution Margin Schedule',
    category: 'production',
    url: '/documents/production/BOM_Contribution_Margin_Schedule.pdf',
    fallbackUrl: '/documents/BOM_Contribution_Margin_Schedule.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 540,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Production Economics & Cost Accounting',
    documentNumber: 'BOM-CLIP-MARGIN-V4',
    effectiveDate: '2026-08-01',
    summary: 'Product economics schedule: Selling Price ₹48.50 minus Variable Cost ₹32.00 = ₹16.50/unit contribution margin.',
    financialFigures: [
      { label: 'Selling Price per Unit', value: '₹48.50' },
      { label: 'Variable Cost per Unit', value: '₹32.00' },
      { label: 'Unit Contribution Margin', value: '₹16.50 / unit', isBenchmark: true },
      { label: 'Hourly Margin Loss @ 1,200 u/hr', value: '₹19,800.00 / hr' }
    ],
    auditChecksum: 'SHA256: 83910294...bom001'
  },
  'Asset_Register_FY26.pdf': {
    id: 'doc-asset-register-fy26',
    fileName: 'Asset_Register_FY26.pdf',
    displayName: 'Fixed Asset Register & Depreciation Ledger FY26',
    category: 'production',
    url: '/documents/production/Asset_Register_FY26.pdf',
    fallbackUrl: '/documents/Asset_Register_FY26.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 980,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Apex Statutory Audit & Asset Management Committee',
    documentNumber: 'ASSET-REG-FY26',
    effectiveDate: '2026-03-31',
    summary: 'Audited fixed asset schedule including 40TR Chiller (Cost ₹12.5L, Book ₹8.2L) and 50HP Screw Compressor (Cost ₹16.5L, Book ₹10.5L).',
    financialFigures: [
      { label: '40TR Chiller (Book Value)', value: '₹8,20,000.00' },
      { label: '50HP Compressor (Book Value)', value: '₹10,50,000.00' },
      { label: 'IMM 250T (Book Value)', value: '₹28,50,000.00' }
    ],
    auditChecksum: 'SHA256: e8239014...asset2'
  },

  // OUTAGES & CLAIMS
  'bescom_complaint_acknowledgement_8820.pdf': {
    id: 'ev-peenya-docket-pdf',
    fileName: 'bescom_complaint_acknowledgement_8820.pdf',
    displayName: 'BESCOM 1912 Grievance Docket #BESCOM-2026-0925-8820',
    category: 'outages',
    url: '/documents/outages/bescom_complaint_acknowledgement_8820.pdf',
    fallbackUrl: '/documents/bescom_complaint_acknowledgement_8820.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 480,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Bangalore Electricity Supply Company Limited (BESCOM 1912)',
    documentNumber: 'BESCOM-2026-0925-8820',
    effectiveDate: '2026-09-25',
    summary: 'Official utility outage docket confirming 26-hour substation interruption on Feeder F-04 due to power transformer failure.',
    financialFigures: [
      { label: 'Total Outage Duration', value: '26.0 Consecutive Hours' },
      { label: 'Affected Substation Feeder', value: '66/11 kV Peenya Feeder F-04' }
    ],
    auditChecksum: 'SHA256: 72910394...bescom8820'
  },

  // INSURANCE
  'icici_lombard_iar_policy_schedule_2025_26.pdf': {
    id: 'pol-icici-service-interruption',
    fileName: 'icici_lombard_iar_policy_schedule_2025_26.pdf',
    displayName: 'ICICI Lombard IAR Policy Schedule & Endorsement 14',
    category: 'insurance',
    url: '/documents/insurance/icici_lombard_iar_policy_schedule_2025_26.pdf',
    fallbackUrl: '/documents/icici_lombard_iar_policy_schedule_2025_26.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1250,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'ICICI Lombard General Insurance Co. Ltd.',
    documentNumber: '4001/IAR/8812903/00/000',
    effectiveDate: '2025-06-01',
    summary: 'Industrial All Risks Policy Schedule with Endorsement 14: Public Utilities Service Interruption (24-hour waiting period, ₹50L limit, ₹1L deductible).',
    financialFigures: [
      { label: 'Waiting Period', value: '24 Consecutive Hours', isBenchmark: true },
      { label: 'Coverage Sub-Limit', value: '₹50,00,000.00' },
      { label: 'Monetary Deductible', value: '₹1,00,000.00' }
    ],
    auditChecksum: 'SHA256: 82910294...icici01'
  },
  'HDFC_ERGO_Business_Suraksha_Schedule.pdf': {
    id: 'pol-hdfc-suraksha',
    fileName: 'HDFC_ERGO_Business_Suraksha_Schedule.pdf',
    displayName: 'HDFC ERGO Business Suraksha Commercial Policy Schedule',
    category: 'insurance',
    url: '/documents/insurance/HDFC_ERGO_Business_Suraksha_Schedule.pdf',
    fallbackUrl: '/documents/HDFC_ERGO_Business_Suraksha_Schedule.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1100,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'HDFC ERGO General Insurance Co. Ltd.',
    documentNumber: 'HDFC-BS-2025-99410-02',
    effectiveDate: '2025-04-01',
    summary: 'Commercial property and consequential profit protection policy schedule. Waiting period: 12h, Deductible: ₹50,000.',
    financialFigures: [
      { label: 'Sum Insured', value: '₹2,50,00,000.00' },
      { label: 'Interruption Limit', value: '₹35,00,000.00' },
      { label: 'Waiting Period', value: '12 Hours' }
    ],
    auditChecksum: 'SHA256: 93810294...hdfc02'
  },
  'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf': {
    id: 'pol-tata-aig-sookshma',
    fileName: 'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf',
    displayName: 'Tata AIG Business Guard Sookshma Commercial Policy Wording',
    category: 'insurance',
    url: '/documents/insurance/Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf',
    fallbackUrl: '/documents/Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 1350,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'Tata AIG General Insurance Co. Ltd.',
    documentNumber: 'TAGI-BG-SKM-2022-V2',
    effectiveDate: '2025-04-01',
    summary: 'IRDAI approved commercial property and business interruption policy wording for micro and small enterprises.',
    financialFigures: [
      { label: 'Coverage Limit', value: '₹15,00,000.00' },
      { label: 'Waiting Period', value: '12 Hours' },
      { label: 'Deductible', value: '₹25,000.00' }
    ],
    auditChecksum: 'SHA256: 62910394...tata01'
  },
  'New_India_Assurance_FLOP_Policy_Schedule.pdf': {
    id: 'pol-nia-flop',
    fileName: 'New_India_Assurance_FLOP_Policy_Schedule.pdf',
    displayName: 'New India Assurance Consequential Loss (Fire) Policy Schedule',
    category: 'insurance',
    url: '/documents/insurance/New_India_Assurance_FLOP_Policy_Schedule.pdf',
    fallbackUrl: '/documents/New_India_Assurance_FLOP_Policy_Schedule.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 920,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'The New India Assurance Co. Ltd.',
    documentNumber: 'NIA-FLOP-2025-081',
    effectiveDate: '2025-05-01',
    summary: 'Standard Consequential Loss (Fire) policy wording and Public Utilities endorsement conditions.',
    auditChecksum: 'SHA256: 51920394...nia01'
  },
  'New_India_Assurance_MLOP_Policy_Schedule.pdf': {
    id: 'pol-nia-mlop',
    fileName: 'New_India_Assurance_MLOP_Policy_Schedule.pdf',
    displayName: 'New India Assurance Machinery Loss of Profits (MLOP) Policy Schedule',
    category: 'insurance',
    url: '/documents/insurance/New_India_Assurance_MLOP_Policy_Schedule.pdf',
    fallbackUrl: '/documents/New_India_Assurance_MLOP_Policy_Schedule.pdf',
    mimeType: 'application/pdf',
    fileType: 'pdf',
    fileSizeKb: 940,
    isSynthetic: false,
    authenticityBadge: 'Public Regulatory Reference',
    issuerOrVendor: 'The New India Assurance Co. Ltd.',
    documentNumber: 'NIA-MLOP-2025-104',
    effectiveDate: '2025-05-01',
    summary: 'Machinery breakdown business interruption policy schedule with utility supply failure extension.',
    auditChecksum: 'SHA256: 41920394...nia02'
  },

  // PHOTOS
  'peenya_ht_meter_unpowered.jpg': {
    id: 'ev-peenya-meter-img',
    fileName: 'peenya_ht_meter_unpowered.jpg',
    displayName: 'Field Inspection Photo: HT Incomer Electronic Meter Dark Display',
    category: 'photos',
    url: '/documents/photos/peenya_ht_meter_unpowered.jpg',
    fallbackUrl: '/documents/peenya_ht_meter_unpowered.jpg',
    mimeType: 'image/jpeg',
    fileType: 'jpg',
    fileSizeKb: 22,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Onsite Security & Electrical Supervisor Mobile Camera',
    effectiveDate: '2026-09-25',
    summary: 'High-resolution field photograph of Secure Premier 300 HT meter showing unpowered LCD and trip indicator during Peenya blackout.',
    financialFigures: [
      { label: 'Meter Time Stamp', value: '25-09-2026 08:32:10 IST' },
      { label: 'Line Voltage Status', value: '0.00 kV (All 3 Phases Zero)' }
    ],
    auditChecksum: 'SHA256: c9120394...photo1'
  },
  'meter_panel_photo.jpg': {
    id: 'ev-meter-panel-photo',
    fileName: 'meter_panel_photo.jpg',
    displayName: 'Photographic Evidence: HT Main Feeder Breaker Panel Tripped',
    category: 'photos',
    url: '/documents/photos/meter_panel_photo.jpg',
    fallbackUrl: '/documents/meter_panel_photo.jpg',
    mimeType: 'image/jpeg',
    fileType: 'jpg',
    fileSizeKb: 22,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Facility Maintenance Engineering Staff',
    effectiveDate: '2026-09-25',
    summary: 'Substation incomer breaker panel faceplate photograph with lock-out flag.',
    auditChecksum: 'SHA256: c9120394...photo2'
  },
  'meter_display_zero_voltage.jpg': {
    id: 'ev-meter-display-zero',
    fileName: 'meter_display_zero_voltage.jpg',
    displayName: 'Photographic Evidence: Digital Incomer Voltmeter 0.00 kV',
    category: 'photos',
    url: '/documents/photos/meter_display_zero_voltage.jpg',
    fallbackUrl: '/documents/meter_display_zero_voltage.jpg',
    mimeType: 'image/jpeg',
    fileType: 'jpg',
    fileSizeKb: 22,
    isSynthetic: true,
    authenticityBadge: 'Synthetic Demo Record',
    issuerOrVendor: 'Plant Shift Supervisor',
    effectiveDate: '2026-09-25',
    summary: 'Digital instrument display photograph showing mains failure trip status.',
    auditChecksum: 'SHA256: c9120394...photo3'
  }
};

/**
 * Normalizes a filename or ID by removing path prefixes, query strings, and hashes.
 */
export function normalizeDocumentKey(input: string): string {
  if (!input) return '';
  const clean = input.split('?')[0].split('#')[0].trim();
  const parts = clean.split(/[/\\]/);
  return parts[parts.length - 1];
}

/**
 * Looks up document metadata by filename (or ID).
 */
export function getDocumentMetadata(fileNameOrId: string): DocumentMetadata | undefined {
  if (!fileNameOrId) return undefined;
  
  // Direct key lookup
  if (DOCUMENT_REGISTRY[fileNameOrId]) {
    return DOCUMENT_REGISTRY[fileNameOrId];
  }

  // Normalized filename lookup
  const normalized = normalizeDocumentKey(fileNameOrId);
  if (DOCUMENT_REGISTRY[normalized]) {
    return DOCUMENT_REGISTRY[normalized];
  }

  // Lookup by ID
  const byId = Object.values(DOCUMENT_REGISTRY).find(d => d.id === fileNameOrId || d.id === normalized);
  if (byId) return byId;

  // Case-insensitive match
  const lower = normalized.toLowerCase();
  const byLower = Object.values(DOCUMENT_REGISTRY).find(
    d => d.fileName.toLowerCase() === lower || d.displayName.toLowerCase() === lower
  );
  if (byLower) return byLower;

  return undefined;
}

/**
 * Resolves the servable browser URL for a document.
 * Returns the verified public path or fallback.
 */
export function resolveDocumentUrl(fileNameOrId: string): string {
  const meta = getDocumentMetadata(fileNameOrId);
  if (meta) {
    return meta.url;
  }
  const clean = normalizeDocumentKey(fileNameOrId);
  return `/documents/${clean}`;
}

/**
 * Returns all documents registered in the system.
 */
export function getAllRegisteredDocuments(): DocumentMetadata[] {
  return Object.values(DOCUMENT_REGISTRY);
}

/**
 * Triggers a browser download for a registered document.
 */
export function downloadDocument(fileNameOrId: string, customDownloadName?: string): void {
  const meta = getDocumentMetadata(fileNameOrId);
  const targetUrl = meta ? meta.url : resolveDocumentUrl(fileNameOrId);
  const downloadName = customDownloadName || (meta ? meta.fileName : normalizeDocumentKey(fileNameOrId));

  const link = document.createElement('a');
  link.href = targetUrl;
  link.setAttribute('download', downloadName);
  link.setAttribute('target', '_blank');
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Opens a document in a new browser tab.
 */
export function openDocumentInNewTab(fileNameOrId: string): void {
  const meta = getDocumentMetadata(fileNameOrId);
  const targetUrl = meta ? meta.url : resolveDocumentUrl(fileNameOrId);
  window.open(targetUrl, '_blank', 'noopener,noreferrer');
}
