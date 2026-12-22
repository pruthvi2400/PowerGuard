const fs = require('fs');
const path = require('path');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');
const jpeg = require('jpeg-js');

const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');
const DOCS_DIR = path.join(PUBLIC_DIR, 'documents');

const SUBDIRS = [
  'payroll',
  'invoices',
  'production',
  'tariffs',
  'regulatory',
  'insurance',
  'outages',
  'photos'
];

function ensureDirs() {
  if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR);
  if (!fs.existsSync(DOCS_DIR)) fs.mkdirSync(DOCS_DIR);
  for (const dir of SUBDIRS) {
    const p = path.join(DOCS_DIR, dir);
    if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
  }
}

// Helper to draw clean PDF pages
async function createBasePdf(title, subtitle, isSynthetic = true) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setAuthor(isSynthetic ? 'PowerGuard Synthetic Evidence Engine' : 'Regulatory Reference Repository');
  doc.setSubject(subtitle);
  doc.setCreationDate(new Date());

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await doc.embedFont(StandardFonts.Courier);
  const fontMonoBold = await doc.embedFont(StandardFonts.CourierBold);

  return { doc, font, fontBold, fontMono, fontMonoBold };
}

function drawSyntheticBanner(page, fontBold, fontMono, width = 595.28, isSynthetic = true) {
  if (isSynthetic) {
    // Red / Amber synthetic notice banner
    page.drawRectangle({
      x: 20,
      y: 800,
      width: width - 40,
      height: 24,
      color: rgb(0.99, 0.95, 0.93),
      borderColor: rgb(0.85, 0.25, 0.20),
      borderWidth: 1.2
    });

    page.drawText('SYNTHETIC DEMONSTRATION DATA  NOT AN AUTHENTIC BUSINESS RECORD', {
      x: 32,
      y: 807,
      size: 9.5,
      font: fontBold,
      color: rgb(0.80, 0.15, 0.10)
    });

    page.drawText('[PowerGuard Proof-of-Concept Document Engine]', {
      x: width - 260,
      y: 808,
      size: 8,
      font: fontMono,
      color: rgb(0.5, 0.3, 0.3)
    });
  } else {
    // Regulatory Public Reference banner
    page.drawRectangle({
      x: 20,
      y: 800,
      width: width - 40,
      height: 24,
      color: rgb(0.92, 0.96, 0.99),
      borderColor: rgb(0.15, 0.45, 0.75),
      borderWidth: 1.2
    });

    page.drawText('PUBLIC REGULATORY REFERENCE DOCUMENT  OFFICIAL STATUTORY SCHEDULE', {
      x: 32,
      y: 807,
      size: 9.5,
      font: fontBold,
      color: rgb(0.10, 0.35, 0.65)
    });

    page.drawText('[Archived for Tariff & Compensation Auditing]', {
      x: width - 250,
      y: 808,
      size: 8,
      font: fontMono,
      color: rgb(0.3, 0.4, 0.6)
    });
  }
}

function drawFooter(page, font, fontMono, pageNum = 1, totalPages = 1, width = 595.28) {
  page.drawLine({
    start: { x: 20, y: 35 },
    end: { x: width - 20, y: 35 },
    thickness: 0.75,
    color: rgb(0.75, 0.8, 0.85)
  });

  page.drawText('PowerGuard Industrial Resilience & Insurance Management Platform', {
    x: 22,
    y: 22,
    size: 7.5,
    font: font,
    color: rgb(0.45, 0.5, 0.55)
  });

  page.drawText(`Page ${pageNum} of ${totalPages}  SHA-256 Validated  Tamper-Evident Storage`, {
    x: width - 260,
    y: 22,
    size: 7.5,
    font: fontMono,
    color: rgb(0.45, 0.5, 0.55)
  });
}

// -------------------------------------------------------------
// 1. Payroll Register August 2026
// -------------------------------------------------------------
async function generatePayroll2026() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Certified Payroll Register - August 2026',
    'Apex Precision Engineering Monthly Payroll & Wage Audit'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  // Header Box
  page.drawRectangle({
    x: 20,
    y: 710,
    width: 555.28,
    height: 78,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.75, 0.85, 0.95),
    borderWidth: 1
  });

  page.drawText('APEX PRECISION ENGINEERING LIMITED', {
    x: 35,
    y: 765,
    size: 15,
    font: fontBold,
    color: rgb(0.08, 0.25, 0.45)
  });

  page.drawText('Plot 14-B, Peenya Industrial Area, Phase II, Bengaluru, Karnataka - 560058', {
    x: 35,
    y: 750,
    size: 8.5,
    font: font,
    color: rgb(0.3, 0.35, 0.4)
  });

  page.drawText('CIN: U29253KA2014PLC078912 | GSTIN: 29AABCA9120F1ZV | PF Establishment: KN/BNG/0048192', {
    x: 35,
    y: 737,
    size: 7.5,
    font: fontMono,
    color: rgb(0.4, 0.45, 0.5)
  });

  page.drawText('STATUTORY CERTIFIED PAYROLL REGISTER & WAGE RATE SCHEDULE', {
    x: 35,
    y: 720,
    size: 9.5,
    font: fontBold,
    color: rgb(0.15, 0.4, 0.65)
  });

  // Meta grid
  let y = 690;
  const meta = [
    ['Wage Period:', '01-Aug-2026 to 31-Aug-2026', 'Document No:', 'PAY-AUG-2026-V3'],
    ['Disbursement Date:', '31-Aug-2026 18:30 IST', 'Auditor Ref:', 'SR/AUD/2026/08-114'],
    ['Bank Gateway:', 'HDFC Corporate Direct Salary CMS', 'Total Headcount:', '59 Plant Personnel']
  ];

  for (const row of meta) {
    page.drawText(row[0], { x: 30, y, size: 8, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(row[1], { x: 120, y, size: 8, font: fontMono, color: rgb(0.1, 0.1, 0.1) });
    page.drawText(row[2], { x: 320, y, size: 8, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(row[3], { x: 420, y, size: 8, font: fontMono, color: rgb(0.1, 0.1, 0.1) });
    y -= 14;
  }

  // Section heading
  y -= 6;
  page.drawText('1. CERTIFIED DIRECT & INDIRECT HOURLY WAGE RATES (APEX INDUSTRIAL RATE CARD)', {
    x: 25,
    y,
    size: 9,
    font: fontBold,
    color: rgb(0.1, 0.25, 0.45)
  });

  // Table header
  y -= 16;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Role Code', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Designation / Plant Function', { x: 80, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Staff', { x: 255, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Base Rate', { x: 295, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('OT (1.5x)', { x: 370, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Monthly Gross (174h)', { x: 440, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  // Rows
  const roles = [
    { code: 'OP-PROD', name: 'Plant Floor Production Operator', count: '45', rate: 'INR 285.00 / hr', ot: 'INR 427.50 / hr', gross: 'INR 49,590.00' },
    { code: 'TECH-MAINT', name: 'Maintenance Technician / Hydraulic Spec.', count: '8', rate: 'INR 340.00 / hr', ot: 'INR 510.00 / hr', gross: 'INR 59,160.00' },
    { code: 'ENG-SUPV', name: 'Shift Supervisor & Electrical Engineer', count: '4', rate: 'INR 420.00 / hr', ot: 'INR 630.00 / hr', gross: 'INR 73,080.00' },
    { code: 'QC-INSP', name: 'Quality Control Inspector (Dimensional)', count: '2', rate: 'INR 310.00 / hr', ot: 'INR 465.00 / hr', gross: 'INR 53,940.00' }
  ];

  y -= 16;
  roles.forEach((r, idx) => {
    const isEven = idx % 2 === 0;
    page.drawRectangle({
      x: 20,
      y,
      width: 555.28,
      height: 16,
      color: isEven ? rgb(0.97, 0.98, 0.99) : rgb(1, 1, 1)
    });

    page.drawText(r.code, { x: 26, y: y + 4, size: 7.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.6) });
    page.drawText(r.name, { x: 80, y: y + 4, size: 7.5, font: font, color: rgb(0.1, 0.1, 0.1) });
    page.drawText(r.count, { x: 260, y: y + 4, size: 7.5, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(r.rate, { x: 295, y: y + 4, size: 7.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
    page.drawText(r.ot, { x: 370, y: y + 4, size: 7.5, font: fontMono, color: rgb(0.6, 0.2, 0.1) });
    page.drawText(r.gross, { x: 460, y: y + 4, size: 7.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });

    y -= 16;
  });

  // Highlight Production Operator (PowerGuard exact match: INR 285/hr)
  y -= 6;
  page.drawRectangle({
    x: 20,
    y: y - 24,
    width: 555.28,
    height: 28,
    color: rgb(0.95, 0.98, 0.95),
    borderColor: rgb(0.2, 0.6, 0.3),
    borderWidth: 1
  });

  page.drawText('VERIFIED BENCHMARK FIGURE FOR UNRECOVERABLE IDLE LABOUR CALCULATIONS:', {
    x: 30,
    y: y - 8,
    size: 7.5,
    font: fontBold,
    color: rgb(0.1, 0.45, 0.2)
  });
  page.drawText('Production Operator Base Rate = INR 285.00 / hour (Normal Shift) | Overtime Rate = INR 427.50 / hour (Catch-up Shift)', {
    x: 30,
    y: y - 20,
    size: 8,
    font: fontMonoBold,
    color: rgb(0.05, 0.35, 0.15)
  });

  y -= 44;

  // Monthly totals breakdown
  page.drawText('2. AUGUST 2026 CONSOLIDATED PAYROLL DISBURSEMENT SUMMARY', {
    x: 25,
    y,
    size: 9,
    font: fontBold,
    color: rgb(0.1, 0.25, 0.45)
  });

  y -= 14;
  const totals = [
    ['Gross Factory Payroll (59 Staff × Standard Shift Allocations)', 'INR 32,45,800.00'],
    ['Less: Employee Provident Fund (EPF 12% on statutory wages)', '- INR 3,89,496.00'],
    ['Less: Employee State Insurance (ESIC 0.75% eligible)', '- INR 97,374.00'],
    ['Less: Professional Tax (PT Karnataka Standard)', '- INR 11,800.00'],
    ['Net Direct Salary Transfer Disbursed to Bank Accounts', 'INR 27,47,130.00']
  ];

  for (const t of totals) {
    page.drawText(t[0], { x: 30, y, size: 8, font: font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(t[1], { x: 460, y, size: 8, font: fontMonoBold, color: t[1].startsWith('-') ? rgb(0.7, 0.1, 0.1) : rgb(0.1, 0.3, 0.5) });
    y -= 13;
  }

  // Auditor Certification Sign-off Box
  y -= 15;
  page.drawRectangle({
    x: 20,
    y: y - 80,
    width: 555.28,
    height: 85,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.85, 0.9),
    borderWidth: 1
  });

  page.drawText('STATUTORY AUDITOR CERTIFICATE & SIGN-OFF', {
    x: 30,
    y: y - 12,
    size: 8.5,
    font: fontBold,
    color: rgb(0.2, 0.2, 0.2)
  });

  page.drawText(
    'We have audited the books of accounts, shift register punch logs, and electronic bank remittance files of Apex Precision Engineering Ltd.\n' +
    'The wage rates stated herein (including Production Operator INR 285/hr, Maintenance Tech INR 340/hr, Supervisor INR 420/hr) represent the true and\n' +
    'certified contractual wages paid for the period 01-Aug-2026 to 31-Aug-2026 under the Industrial Employment (Standing Orders) Act.',
    {
      x: 30,
      y: y - 26,
      size: 7,
      font: font,
      color: rgb(0.35, 0.4, 0.45),
      lineHeight: 10
    }
  );

  page.drawText('Prepared By: Rajesh Varma (CFO)', { x: 30, y: y - 68, size: 7.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Certified By: S. R. Associates, CAs', { x: 220, y: y - 68, size: 7.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Signatory: CA Suresh Ramanathan (M.No 048291)', { x: 380, y: y - 68, size: 7.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });

  drawFooter(page, font, fontMono, 1, 1);

  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'payroll', 'Payroll_Register_Aug_2026_Certified.pdf'), bytes);
  // Also write preset alias
  fs.writeFileSync(path.join(DOCS_DIR, 'payroll', 'Certified_Payroll_Schedule_Aug_2026.pdf'), bytes);
  // Also top-level copy
  fs.writeFileSync(path.join(DOCS_DIR, 'Payroll_Register_Aug_2026_Certified.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Certified_Payroll_Schedule_Aug_2026.pdf'), bytes);
}

// -------------------------------------------------------------
// 2. Payroll Register August 2025 (Comparative)
// -------------------------------------------------------------
async function generatePayroll2025() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Certified Payroll Register - August 2025',
    'Apex Precision Engineering Monthly Payroll Comparative Prior Year'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 710,
    width: 555.28,
    height: 78,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.75, 0.85, 0.95),
    borderWidth: 1
  });

  page.drawText('APEX PRECISION ENGINEERING LIMITED', { x: 35, y: 765, size: 15, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('Plot 14-B, Peenya Industrial Area, Phase II, Bengaluru, Karnataka - 560058', { x: 35, y: 750, size: 8.5, font: font, color: rgb(0.3, 0.35, 0.4) });
  page.drawText('HISTORICAL AUDITED PAYROLL REGISTER  AUGUST 2025 COMPARATIVE', { x: 35, y: 725, size: 9.5, font: fontBold, color: rgb(0.15, 0.4, 0.65) });

  let y = 680;
  page.drawText('Historical Rates (FY25 Baseline):', { x: 30, y, size: 9, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= 18;

  const rows = [
    ['Production Operator Base Rate:', 'INR 265.00 / hr', 'Overtime:', 'INR 397.50 / hr'],
    ['Maintenance Specialist Rate:', 'INR 315.00 / hr', 'Overtime:', 'INR 472.50 / hr'],
    ['Supervisor / Engineer Rate:', 'INR 385.00 / hr', 'Overtime:', 'INR 577.50 / hr'],
    ['Gross Monthly Payroll:', 'INR 29,84,200.00', 'Staff Count:', '54 personnel']
  ];

  for (const r of rows) {
    page.drawText(r[0], { x: 30, y, size: 8.5, font: font, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(r[1], { x: 190, y, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.5) });
    page.drawText(r[2], { x: 320, y, size: 8.5, font: font, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(r[3], { x: 420, y, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.5) });
    y -= 18;
  }

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'payroll', 'Payroll_Register_Aug_2025.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Payroll_Register_Aug_2025.pdf'), bytes);
}

// -------------------------------------------------------------
// 3. Tax Invoice INV-8821: Tooling Mould (XYZ Precision)
// -------------------------------------------------------------
async function generateToolingInvoice() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Tax Invoice INV-8821 - XYZ Precision Tooling',
    'Capital Invoice 4-Cavity H13 Injection Mould'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  // Supplier & Invoice Header
  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.8, 0.85),
    borderWidth: 1
  });

  page.drawText('TAX INVOICE', { x: 460, y: 765, size: 14, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText('ORIGINAL FOR RECIPIENT', { x: 440, y: 752, size: 7.5, font: fontMono, color: rgb(0.4, 0.4, 0.4) });

  page.drawText('XYZ PRECISION TOOLING PRIVATE LIMITED', { x: 32, y: 765, size: 13, font: fontBold, color: rgb(0.15, 0.15, 0.15) });
  page.drawText('Plot 42, Sector 10, PCMC Industrial Area, Bhosari MIDC, Pune, Maharashtra - 411026', { x: 32, y: 750, size: 8, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('GSTIN: 27AABCT8821J1Z8 | PAN: AABCT8821J | State Code: 27 (Maharashtra)', { x: 32, y: 738, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('Email: accounts@xyzprecisiontooling.in | Phone: +91 20 2712 8821', { x: 32, y: 726, size: 7.5, font: font, color: rgb(0.4, 0.4, 0.4) });

  // Bill To & Invoice Info
  let y = 685;
  page.drawRectangle({
    x: 20,
    y: y - 70,
    width: 270,
    height: 75,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('BILL TO / CONSIGNEE:', { x: 28, y: y - 12, size: 8, font: fontBold, color: rgb(0.2, 0.3, 0.5) });
  page.drawText('Apex Precision Engineering Limited', { x: 28, y: y - 24, size: 8.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Plot 14-B, Peenya Industrial Area, Phase II\nBengaluru, Karnataka - 560058\nGSTIN: 29AABCA9120F1ZV | State: Karnataka (29)', {
    x: 28,
    y: y - 36,
    size: 7.5,
    font: font,
    lineHeight: 10,
    color: rgb(0.3, 0.3, 0.3)
  });

  page.drawRectangle({
    x: 300,
    y: y - 70,
    width: 275.28,
    height: 75,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('Invoice No:', { x: 310, y: y - 14, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('INV-8821', { x: 390, y: y - 14, size: 9, font: fontMonoBold, color: rgb(0.1, 0.3, 0.7) });

  page.drawText('Invoice Date:', { x: 310, y: y - 28, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('14-May-2026', { x: 390, y: y - 28, size: 8.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });

  page.drawText('Purchase Order:', { x: 310, y: y - 42, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('PO-APEX-2026-041 (Dt. 12-Mar-2026)', { x: 390, y: y - 42, size: 8, font: fontMono, color: rgb(0.1, 0.1, 0.1) });

  page.drawText('Payment Terms:', { x: 310, y: y - 56, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('30 Days Net (Settled 18-May-2026)', { x: 390, y: y - 56, size: 8, font: font, color: rgb(0.15, 0.5, 0.25) });

  // Table of Items
  y = 590;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Sr', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Item Description & Specification', { x: 45, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('HSN / SAC', { x: 280, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Qty', { x: 345, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Rate (INR)', { x: 390, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Amount (INR)', { x: 485, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 80;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 80,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('1', { x: 26, y: y + 65, size: 8, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('4-CAVITY INJECTION MOULD: AUTOMOTIVE CONNECTOR CLIP', { x: 45, y: y + 65, size: 8, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText(
    'Asset Code: MLD-PP-4CAV-08 | Part Drawing: APEX-DWG-CLIP-01\n' +
    'Core/Cavity Steel: Premium Bohler H13 (Hardened to 52-54 HRC)\n' +
    'Runner System: 4-Drop Valve Gated Hot Runner (Yudo System)\n' +
    'Guaranteed Tool Life: 1,000,000 Shots | Mold Base: DME Standard 296x396',
    {
      x: 45,
      y: y + 50,
      size: 7,
      font: font,
      lineHeight: 10,
      color: rgb(0.35, 0.35, 0.35)
    }
  );

  page.drawText('84807100', { x: 280, y: y + 65, size: 8, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('1 No', { x: 345, y: y + 65, size: 8, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('INR 5,80,000.00', { x: 390, y: y + 65, size: 8.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
  page.drawText('INR 5,80,000.00', { x: 485, y: y + 65, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });

  // Calculation Breakdown
  y -= 115;
  page.drawRectangle({
    x: 270,
    y,
    width: 305.28,
    height: 105,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.85, 0.85, 0.9),
    borderWidth: 0.8
  });

  const totals = [
    ['Total Taxable Value:', 'INR 5,80,000.00'],
    ['Integrated GST (IGST @ 18% Interstate):', 'INR 1,04,400.00'],
    ['Total Invoice Value (INR):', 'INR 6,84,400.00']
  ];

  let ty = y + 80;
  for (const t of totals) {
    page.drawText(t[0], { x: 280, y: ty, size: 8, font: t[0].includes('Total Invoice Value') ? fontBold : font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(t[1], { x: 470, y: ty, size: t[0].includes('Total Invoice Value') ? 10 : 8.5, font: fontMonoBold, color: t[0].includes('Total Invoice Value') ? rgb(0.1, 0.3, 0.7) : rgb(0.1, 0.1, 0.1) });
    ty -= 22;
  }

  // Amount in words
  page.drawText('Amount in Words: INR Six Lakh Eighty-Four Thousand Four Hundred Only', {
    x: 28,
    y: y + 80,
    size: 7.5,
    font: fontBold,
    color: rgb(0.2, 0.2, 0.2)
  });

  // Bank Details
  page.drawText(
    'Bank Details for Wire Transfer:\n' +
    'Beneficiary: XYZ Precision Tooling Pvt Ltd\n' +
    'Bank: State Bank of India, Bhosari MIDC Branch\n' +
    'A/c No: 38291048192 | IFSC: SBIN0004819',
    {
      x: 28,
      y: y + 55,
      size: 7,
      font: fontMono,
      lineHeight: 9,
      color: rgb(0.4, 0.4, 0.4)
    }
  );

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Quotation_XYZ_Tooling_Connector_Mould.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Tax_Invoice_INV-8821_XYZ_Precision_Tooling.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Quotation_XYZ_Tooling_Connector_Mould.pdf'), bytes);
}

// -------------------------------------------------------------
// 4. Tax Invoice ABC Polymers (PP H110MA Resin)
// -------------------------------------------------------------
async function generateResinInvoice() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Tax Invoice ABC Polymers - PP Resin H110MA',
    'GST Invoice 5000 kg Polypropylene Homopolymer'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.8, 0.85),
    borderWidth: 1
  });

  page.drawText('TAX INVOICE', { x: 460, y: 765, size: 14, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText('ABC POLYMERS & PETROCHEM DISTRIBUTION', { x: 32, y: 765, size: 13, font: fontBold, color: rgb(0.15, 0.15, 0.15) });
  page.drawText('Unit 7, Petrochem Complex, Chembur Industrial Estate, Mumbai, Maharashtra - 400074', { x: 32, y: 750, size: 8, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('GSTIN: 27AAACP4920K1ZX | PAN: AAACP4920K | State: Maharashtra (27)', { x: 32, y: 738, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3) });

  let y = 685;
  page.drawRectangle({
    x: 20,
    y: y - 70,
    width: 270,
    height: 75,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('BUYER / CONSIGNEE:', { x: 28, y: y - 12, size: 8, font: fontBold, color: rgb(0.2, 0.3, 0.5) });
  page.drawText('Apex Precision Engineering Limited', { x: 28, y: y - 24, size: 8.5, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Plot 14-B, Peenya Industrial Area, Phase II\nBengaluru, Karnataka - 560058\nGSTIN: 29AABCA9120F1ZV', {
    x: 28,
    y: y - 36,
    size: 7.5,
    font: font,
    lineHeight: 10,
    color: rgb(0.3, 0.3, 0.3)
  });

  page.drawRectangle({
    x: 300,
    y: y - 70,
    width: 275.28,
    height: 75,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('Invoice No:', { x: 310, y: y - 14, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('ABC-GST-2026-0492', { x: 390, y: y - 14, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.7) });
  page.drawText('Invoice Date:', { x: 310, y: y - 28, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('20-Aug-2026', { x: 390, y: y - 28, size: 8.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Dispatch Gate Pass:', { x: 310, y: y - 42, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('GP-MUM-8841 (Vehicle MH-04-GP-2910)', { x: 390, y: y - 42, size: 7.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });

  // Table
  y = 590;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Sr', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Material Description', { x: 45, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('HSN Code', { x: 270, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Quantity', { x: 340, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Unit Rate', { x: 405, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Amount (INR)', { x: 485, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 50;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 50,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('1', { x: 26, y: y + 36, size: 8, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('POLYPROPYLENE HOMOPOLYMER (PP) RESIN GRADE H110MA', { x: 45, y: y + 36, size: 8, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('MFI: 11.0 g/10min | Density: 0.905 g/cm3 | Pack: 200 bags x 25 kg Net | Batch: PP-26-8801', {
    x: 45,
    y: y + 22,
    size: 7,
    font: font,
    color: rgb(0.35, 0.35, 0.35)
  });

  page.drawText('39021000', { x: 270, y: y + 36, size: 8, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('5,000 kg', { x: 340, y: y + 36, size: 8, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('INR 118.00 / kg', { x: 405, y: y + 36, size: 8.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
  page.drawText('INR 5,90,000.00', { x: 485, y: y + 36, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });

  // Totals
  y -= 90;
  page.drawRectangle({
    x: 270,
    y,
    width: 305.28,
    height: 80,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.85, 0.85, 0.9),
    borderWidth: 0.8
  });

  const totals = [
    ['Subtotal (Taxable Value):', 'INR 5,90,000.00'],
    ['IGST @ 18% Interstate:', 'INR 1,06,200.00'],
    ['Grand Total (INR):', 'INR 6,96,200.00']
  ];

  let ty = y + 60;
  for (const t of totals) {
    page.drawText(t[0], { x: 280, y: ty, size: 8, font: t[0].includes('Grand Total') ? fontBold : font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(t[1], { x: 470, y: ty, size: t[0].includes('Grand Total') ? 10 : 8.5, font: fontMonoBold, color: t[0].includes('Grand Total') ? rgb(0.1, 0.3, 0.7) : rgb(0.1, 0.1, 0.1) });
    ty -= 20;
  }

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Invoice_ABC_Polymers_PP_Aug2026.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Tax_Invoice_ABC_Polymers_PP_H110MA.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Invoice_ABC_Polymers_PP_Aug2026.pdf'), bytes);
}

// -------------------------------------------------------------
// 5. Emergency Hydraulic Repair Bill (INV-20391)
// -------------------------------------------------------------
async function generateRepairInvoice() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Emergency Hydraulic Repair Bill INV-20391',
    'Apex Industrial Hydraulics Repair Service Invoice'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.8, 0.85),
    borderWidth: 1
  });

  page.drawText('TAX INVOICE / SERVICE BILL', { x: 380, y: 765, size: 12, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText('APEX INDUSTRIAL HYDRAULICS & REPAIR SERVICES', { x: 32, y: 765, size: 12, font: fontBold, color: rgb(0.15, 0.15, 0.15) });
  page.drawText('Plot 28, Industrial Estate Phase I, Peenya, Bengaluru, Karnataka - 560058', { x: 32, y: 750, size: 8, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('GSTIN: 29AABFA2039K1Z4 | Emergency Breakdown Helpdesk: +91 80 2839 2039', { x: 32, y: 738, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3) });

  let y = 685;
  page.drawRectangle({
    x: 20,
    y: y - 65,
    width: 270,
    height: 70,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('CUSTOMER:', { x: 28, y: y - 12, size: 8, font: fontBold, color: rgb(0.2, 0.3, 0.5) });
  page.drawText('Apex Precision Engineering Limited\nPlot 14-B, Peenya Industrial Area, Phase II\nBengaluru, Karnataka - 560058', {
    x: 28,
    y: y - 24,
    size: 7.5,
    font: font,
    lineHeight: 10,
    color: rgb(0.2, 0.2, 0.2)
  });

  page.drawRectangle({
    x: 300,
    y: y - 65,
    width: 275.28,
    height: 70,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('Invoice No:', { x: 310, y: y - 14, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('INV-20391', { x: 390, y: y - 14, size: 9, font: fontMonoBold, color: rgb(0.7, 0.1, 0.1) });
  page.drawText('Date of Service:', { x: 310, y: y - 28, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('28-Jul-2026', { x: 390, y: y - 28, size: 8.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('Incident Context:', { x: 310, y: y - 42, size: 8, font: fontBold, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('Substation Trip Surge / Hydraulic Lockup', { x: 390, y: y - 42, size: 7.5, font: font, color: rgb(0.4, 0.1, 0.1) });

  // Items
  y = 600;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Description of Emergency Repair Work & Replacement Spares', { x: 30, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Amount (INR)', { x: 485, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 90;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 90,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  const lines = [
    ['1. Bosch Rexroth Proportional Valve 4WREE-10 Replacement (Electrical Surge Damaged)', 'INR 1,65,000.00'],
    ['2. High-Pressure Viton Cylinder Seal Kit & Overhaul for 250T Clamping Unit', 'INR 45,000.00'],
    ['3. Fluid Decontamination, Flushing & 120L ISO VG 46 Shell Tellus Hydraulic Oil Refill', 'INR 38,000.00'],
    ['4. Emergency Breakdown Onsite Engineering Labor (2 Engineers x 16 Continuous Hours)', 'INR 32,000.00']
  ];

  let ly = y + 72;
  for (const l of lines) {
    page.drawText(l[0], { x: 30, y: ly, size: 7.5, font: font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(l[1], { x: 480, y: ly, size: 7.5, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
    ly -= 18;
  }

  // Totals
  y -= 90;
  page.drawRectangle({
    x: 270,
    y,
    width: 305.28,
    height: 80,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.85, 0.85, 0.9),
    borderWidth: 0.8
  });

  const totals = [
    ['Total Net Service & Spares Value:', 'INR 2,80,000.00'],
    ['CGST (9%) + SGST (9%):', 'INR 50,400.00'],
    ['Final Payable Amount (INR):', 'INR 3,30,400.00']
  ];

  let ty = y + 60;
  for (const t of totals) {
    page.drawText(t[0], { x: 280, y: ty, size: 8, font: t[0].includes('Final Payable') ? fontBold : font, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(t[1], { x: 470, y: ty, size: t[0].includes('Final Payable') ? 10 : 8.5, font: fontMonoBold, color: t[0].includes('Final Payable') ? rgb(0.7, 0.1, 0.1) : rgb(0.1, 0.1, 0.1) });
    ty -= 20;
  }

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Hydraulic_Valve_Emergency_Repair_Bill.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Machine_Hydraulic_Emergency_Repair_Bill_20391.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Hydraulic_Valve_Emergency_Repair_Bill.pdf'), bytes);
}

// -------------------------------------------------------------
// 6. MSEDCL HT Industrial Tariff Order FY26
// -------------------------------------------------------------
async function generateMsedclTariff() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'MSEDCL HT Industrial Tariff Order FY26',
    'Maharashtra Electricity Regulatory Commission Order MERC-TO-2026-04',
    false // Public regulatory reference
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono, 595.28, false);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('MAHARASHTRA ELECTRICITY REGULATORY COMMISSION', { x: 35, y: 765, size: 13, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('World Trade Centre, Centre One, 13th Floor, Cuffe Parade, Colaba, Mumbai - 400005', { x: 35, y: 750, size: 8, font: font, color: rgb(0.3, 0.35, 0.4) });
  page.drawText('ORDER: MERC-TO-2026-04 | CASE NO. 322 OF 2019 / TARIFF REVIEW FY2025-26', { x: 35, y: 738, size: 7.5, font: fontMonoBold, color: rgb(0.2, 0.4, 0.6) });
  page.drawText('SCHEDULE OF ELECTRICITY TARIFFS FOR MAHARASHTRA STATE ELECTRICITY DISTRIBUTION CO. LTD.', { x: 35, y: 725, size: 8.5, font: fontBold, color: rgb(0.1, 0.3, 0.5) });

  let y = 680;
  page.drawText('HIGH TENSION TARIFF SCHEDULE: HT-I INDUSTRIAL (CONTINUOUS & NON-CONTINUOUS)', {
    x: 25,
    y,
    size: 9.5,
    font: fontBold,
    color: rgb(0.1, 0.25, 0.45)
  });

  y -= 18;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Voltage Level / Category', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Demand Charge (kVA/mo)', { x: 190, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Base Energy Charge (kWh)', { x: 330, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('TOD Peak Surcharge', { x: 460, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 20;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 20,
    color: rgb(0.95, 0.98, 0.95),
    borderColor: rgb(0.2, 0.6, 0.3),
    borderWidth: 1
  });

  page.drawText('HT-I (A) Industrial (11kV / 22kV / 33kV)', { x: 26, y: y + 6, size: 8, font: fontBold, color: rgb(0.1, 0.3, 0.1) });
  page.drawText('INR 520.00 / kVA', { x: 200, y: y + 6, size: 8, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('INR 9.40 / kWh', { x: 350, y: y + 6, size: 9, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
  page.drawText('+ INR 1.80 / kWh (Peak)', { x: 460, y: y + 6, size: 8, font: fontMonoBold, color: rgb(0.7, 0.2, 0.1) });

  y -= 30;
  page.drawText('Time of Day (TOD) Tariff Structure (HT-I Industrial):', { x: 25, y, size: 8.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });

  y -= 16;
  const todSlots = [
    ['Slot 1: 22:00 Hrs to 06:00 Hrs (Night Off-Peak)', 'Rebate of INR 1.50 per kWh on Base Energy Charge'],
    ['Slot 2: 06:00 Hrs to 09:00 Hrs (Morning Normal)', 'Nil (Base Energy Charge of INR 9.40/kWh applies)'],
    ['Slot 3: 09:00 Hrs to 12:00 Hrs (Morning Peak)', 'Surcharge of INR 1.80 per kWh on Base Energy Charge (Total: INR 11.20/kWh)'],
    ['Slot 4: 12:00 Hrs to 18:00 Hrs (Afternoon Normal)', 'Nil (Base Energy Charge of INR 9.40/kWh applies)'],
    ['Slot 5: 18:00 Hrs to 22:00 Hrs (Evening Peak)', 'Surcharge of INR 2.20 per kWh on Base Energy Charge (Total: INR 11.60/kWh)']
  ];

  for (const s of todSlots) {
    page.drawText(s[0], { x: 30, y, size: 7.5, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(s[1], { x: 260, y, size: 7.5, font: fontMono, color: rgb(0.1, 0.1, 0.1) });
    y -= 15;
  }

  y -= 15;
  page.drawText('Regulatory Surcharges & Adjustments:', { x: 25, y, size: 8.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= 14;
  page.drawText('1. Cross Subsidy Surcharge (CSS): INR 1.65 / kWh applicable for Open Access consumers.', { x: 30, y, size: 7.5, font: font, color: rgb(0.3, 0.3, 0.3) });
  y -= 12;
  page.drawText('2. Regulatory Asset Recovery Surcharge (RARS): INR 0.48 / kWh on all billed units.', { x: 30, y, size: 7.5, font: font, color: rgb(0.3, 0.3, 0.3) });
  y -= 12;
  page.drawText('3. Power Factor Incentive / Penalty: Penalty of 1% for every 1% drop below 0.90 PF; Incentive up to 3.5% for 0.99 PF.', { x: 30, y, size: 7.5, font: font, color: rgb(0.3, 0.3, 0.3) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'tariffs', 'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'MSEDCL_HT_Industrial_Tariff_Order_FY26.pdf'), bytes);
}

// -------------------------------------------------------------
// 7. Bulk Diesel Delivery Invoice (IOCL)
// -------------------------------------------------------------
async function generateDieselInvoice() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'IOCL Bulk HSD Fuel Invoice 0926',
    'Commercial Diesel Generator Bulk Supply Invoice'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.8, 0.85),
    borderWidth: 1
  });

  page.drawText('TAX INVOICE (COMMERCIAL BULK FUEL)', { x: 320, y: 765, size: 12, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText('INDIAN OIL CORPORATION LIMITED', { x: 32, y: 765, size: 13, font: fontBold, color: rgb(0.15, 0.15, 0.15) });
  page.drawText('Bulk Petroleum Terminal & Industrial Consumer Sales Division, Pune, Maharashtra - 411028', { x: 32, y: 750, size: 8, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('GSTIN: 27AAACI1681G1ZM | Terminal Dip Certificate: DIP-PUN-9921', { x: 32, y: 738, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3) });

  let y = 685;
  page.drawText('Invoice No: IOCL-PUN-9921 | Date: 02-Sep-2026 | Tanker: MH-12-RN-8411', { x: 30, y, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.25, 0.45) });
  y -= 16;
  page.drawText('Customer: Apex Precision Engineering Ltd (Peenya Facility 500 kVA DG Storage Tank)', { x: 30, y, size: 8, font: font, color: rgb(0.2, 0.2, 0.2) });

  y -= 25;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 18,
    color: rgb(0.15, 0.3, 0.5)
  });

  page.drawText('Product', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Quantity (Ltr)', { x: 220, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Basic Price / Ltr', { x: 320, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Final Rate / Ltr', { x: 420, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Amount (INR)', { x: 495, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 30;
  page.drawRectangle({
    x: 20,
    y,
    width: 555.28,
    height: 30,
    color: rgb(1, 1, 1),
    borderColor: rgb(0.85, 0.85, 0.85),
    borderWidth: 0.8
  });

  page.drawText('High Speed Diesel (HSD) BS-VI Commercial Bulk', { x: 26, y: y + 10, size: 8, font: fontBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('2,000.00 Ltr', { x: 225, y: y + 10, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
  page.drawText('INR 81.50', { x: 330, y: y + 10, size: 8, font: fontMono, color: rgb(0.3, 0.3, 0.3) });
  page.drawText('INR 92.50 / Ltr', { x: 420, y: y + 10, size: 8.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
  page.drawText('INR 1,85,000.00', { x: 495, y: y + 10, size: 8.5, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'IOCL_Commercial_HSD_Bulk_Invoice_0926.pdf'), bytes);
}

// -------------------------------------------------------------
// 8. Ultrasonic Mould Decontamination Contract
// -------------------------------------------------------------
async function generateCleanQuote() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Ultrasonic Mould Decontamination Contract',
    'Precision Ultrasonic Tool Cleaning Rate Card & Service Contract'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.98, 0.98, 0.99),
    borderColor: rgb(0.8, 0.8, 0.85),
    borderWidth: 1
  });

  page.drawText('SERVICE CONTRACT & RATE SCHEDULE', { x: 330, y: 765, size: 11, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText('PRECISION ULTRASONIC TOOL CLEANING SERVICES', { x: 32, y: 765, size: 12, font: fontBold, color: rgb(0.15, 0.15, 0.15) });
  page.drawText('Specialist Multi-Frequency Ultrasonic Cavity Decontamination & Runner Passivation', { x: 32, y: 750, size: 8, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('Contract Ref: QT-2026-441 | Validity: 15-Jun-2026 to 14-Jun-2027', { x: 32, y: 738, size: 7.5, font: fontMonoBold, color: rgb(0.2, 0.4, 0.6) });

  let y = 680;
  page.drawText('Approved Rate Card for Apex Precision Engineering Limited:', { x: 30, y, size: 8.5, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  y -= 18;

  page.drawRectangle({
    x: 20,
    y: y - 50,
    width: 555.28,
    height: 50,
    color: rgb(0.97, 0.99, 0.97),
    borderColor: rgb(0.2, 0.6, 0.3),
    borderWidth: 1
  });

  page.drawText('Emergency Mould Cavity Ultrasonic Decontamination & Barrel Purging', { x: 30, y: y - 16, size: 8.5, font: fontBold, color: rgb(0.1, 0.3, 0.1) });
  page.drawText('Applicable when sudden blackout causes polymer stagnation, runner freeze, and cavity carbonization.', { x: 30, y: y - 28, size: 7.5, font: font, color: rgb(0.4, 0.4, 0.4) });
  page.drawText('Rate per Service Cycle: INR 18,000.00 / job (Turnaround 24 Hours)', { x: 30, y: y - 42, size: 8.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'invoices', 'Ultrasonic_Mould_Decontamination_Contract_2026.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Ultrasonic_Mould_Decontamination_Contract_2026.pdf'), bytes);
}

// -------------------------------------------------------------
// 9. BESCOM Complaint Acknowledgement #8820
// -------------------------------------------------------------
async function generateBescomDocket() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'BESCOM Outage Docket 8820',
    'Utility Complaint Acknowledgement Receipt'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('BANGALORE ELECTRICITY SUPPLY COMPANY LIMITED (BESCOM)', { x: 35, y: 765, size: 12, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('Corporate Office: K.R. Circle, Bengaluru - 560001 | 24x7 Helpline: 1912', { x: 35, y: 750, size: 8, font: font, color: rgb(0.3, 0.35, 0.4) });
  page.drawText('OFFICIAL CONSUMER OUTAGE & GRIEVANCE REGISTRATION DOCKET', { x: 35, y: 735, size: 9, font: fontBold, color: rgb(0.15, 0.4, 0.65) });

  let y = 680;
  const docketData = [
    ['Docket Number:', 'BESCOM-2026-0925-8820 / INC-PEENYA-HT-8820'],
    ['Consumer Name:', 'Apex Precision Engineering Limited (RR No: HT-PEENYA-0182)'],
    ['Substation & Feeder:', '66/11 kV Peenya Substation / Feeder F-04'],
    ['Outage Reported Time:', '25-Sep-2026 at 08:00:15 IST'],
    ['Outage Restored Time:', '26-Sep-2026 at 10:00:00 IST (Duration: 26.0 Hours)'],
    ['Reason for Interruption:', 'Differential trip on 20 MVA Power Transformer #2 due to lightning-induced bus fault'],
    ['Restoration Method:', 'Mobile 15 MVA Substation deployment and feeder back-feeding']
  ];

  for (const d of docketData) {
    page.drawText(d[0], { x: 30, y, size: 8, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(d[1], { x: 170, y, size: 8, font: fontMonoBold, color: rgb(0.1, 0.2, 0.4) });
    y -= 16;
  }

  y -= 20;
  page.drawRectangle({
    x: 20,
    y: y - 50,
    width: 555.28,
    height: 50,
    color: rgb(0.98, 0.98, 0.98),
    borderColor: rgb(0.8, 0.8, 0.8),
    borderWidth: 0.8
  });

  page.drawText('DISCOM OFFICER SIGN-OFF & CERTIFICATION:', { x: 30, y: y - 14, size: 8, font: fontBold, color: rgb(0.2, 0.2, 0.2) });
  page.drawText('Certified that Feeder F-04 feeding Peenya Phase II experienced continuous unpowered outage for 26 hours.', { x: 30, y: y - 26, size: 7.5, font: font, color: rgb(0.35, 0.35, 0.35) });
  page.drawText('Executive Engineer (Elec.), Peenya Sub-Division, BESCOM | Digitally Signed 26-Sep-2026 10:15 IST', { x: 30, y: y - 40, size: 7.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.6) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'outages', 'bescom_complaint_acknowledgement_8820.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'bescom_complaint_acknowledgement_8820.pdf'), bytes);
}

// -------------------------------------------------------------
// 10. BOM Contribution Margin Schedule
// -------------------------------------------------------------
async function generateBomSchedule() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'BOM Contribution Margin Schedule',
    'Product Bill of Materials & Unit Margin Breakdown'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('APEX PRECISION ENGINEERING LIMITED', { x: 35, y: 765, size: 14, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('BOM CONTRIBUTION MARGIN SCHEDULE & PRODUCTION ECONOMICS', { x: 35, y: 748, size: 9, font: fontBold, color: rgb(0.15, 0.4, 0.65) });
  page.drawText('Product Code: PROD-AUTO-CLIP-01 | Part: Automotive Connector Clip Housing', { x: 35, y: 734, size: 8, font: fontMono, color: rgb(0.3, 0.3, 0.3) });

  let y = 680;
  const metrics = [
    ['Selling Price per Finished Unit:', 'INR 48.50 / unit'],
    ['Raw Material Cost (PP H110MA Resin, 24g):', 'INR 2.83 / unit'],
    ['Direct Machine Power Cost (0.045 kWh @ INR 9.40/kWh):', 'INR 0.42 / unit'],
    ['Direct Production Labour Allocation:', 'INR 18.75 / unit'],
    ['Consumables, Tool Wear & Secondary Packaging:', 'INR 10.00 / unit'],
    ['Total Variable Production Cost per Unit:', 'INR 32.00 / unit'],
    ['Net Lost Contribution Margin per Unit (Selling Price - Variable):', 'INR 16.50 / unit margin']
  ];

  for (const m of metrics) {
    const isHighlight = m[0].includes('Net Lost Contribution Margin');
    page.drawText(m[0], { x: 30, y, size: 8, font: isHighlight ? fontBold : font, color: isHighlight ? rgb(0.1, 0.4, 0.2) : rgb(0.2, 0.2, 0.2) });
    page.drawText(m[1], { x: 420, y, size: 8.5, font: fontMonoBold, color: isHighlight ? rgb(0.05, 0.45, 0.25) : rgb(0.1, 0.1, 0.1) });
    y -= 18;
  }

  y -= 15;
  page.drawRectangle({
    x: 20,
    y: y - 45,
    width: 555.28,
    height: 45,
    color: rgb(0.95, 0.98, 0.95),
    borderColor: rgb(0.2, 0.6, 0.3),
    borderWidth: 1
  });

  page.drawText('OUTAGE LOSS BENCHMARK FORMULA:', { x: 30, y: y - 14, size: 8, font: fontBold, color: rgb(0.1, 0.45, 0.2) });
  page.drawText('Hourly Lost Contribution = 1,200 units/hr x INR 16.50/unit = INR 19,800.00 lost margin per downtime hour.', { x: 30, y: y - 28, size: 8, font: fontMonoBold, color: rgb(0.05, 0.35, 0.15) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'production', 'BOM_Contribution_Margin_Schedule.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'BOM_Contribution_Margin_Schedule.pdf'), bytes);
}

// -------------------------------------------------------------
// 11. Fixed Asset Register FY26
// -------------------------------------------------------------
async function generateAssetRegister() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'Fixed Asset Register FY26',
    'Apex Capital Machinery and Tooling Asset Schedule'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('APEX PRECISION ENGINEERING LIMITED', { x: 35, y: 765, size: 14, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('CAPITAL FIXED ASSET REGISTER & DEPRECIATION SCHEDULE (FY 2025-26)', { x: 35, y: 748, size: 9, font: fontBold, color: rgb(0.15, 0.4, 0.65) });
  page.drawText('Audited Fixed Asset Ledger under Companies Act 2013 | Verified Physical Count: 31-Mar-2026', { x: 35, y: 734, size: 7.5, font: fontMono, color: rgb(0.3, 0.3, 0.3) });

  let y = 680;
  const assets = [
    { tag: 'CHILL-40TR-02', name: '40TR Water Cooled Chiller (LCWC-40TR)', cost: 'INR 12,50,000', book: 'INR 8,20,000', insured: 'INR 13,00,000' },
    { tag: 'COMP-50HP-03', name: 'Atlas Copco 50 HP Screw Compressor', cost: 'INR 16,50,000', book: 'INR 10,50,000', insured: 'INR 17,50,000' },
    { tag: 'IMM-250-01', name: '250T Haitian Injection Moulding Machine', cost: 'INR 45,00,000', book: 'INR 28,50,000', insured: 'INR 42,00,000' },
    { tag: 'MLD-PP-4CAV-08', name: '4-Cavity H13 Connector Injection Mould', cost: 'INR 5,80,000', book: 'INR 4,64,000', insured: 'INR 5,80,000' }
  ];

  page.drawRectangle({ x: 20, y, width: 555.28, height: 18, color: rgb(0.15, 0.3, 0.5) });
  page.drawText('Asset Tag', { x: 26, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Equipment Description', { x: 120, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Original Cost', { x: 340, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Book Value', { x: 420, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });
  page.drawText('Insured Sum', { x: 500, y: y + 5, size: 7.5, font: fontBold, color: rgb(1, 1, 1) });

  y -= 18;
  for (const a of assets) {
    page.drawText(a.tag, { x: 26, y: y + 4, size: 7.5, font: fontMonoBold, color: rgb(0.1, 0.3, 0.6) });
    page.drawText(a.name, { x: 120, y: y + 4, size: 7.5, font: font, color: rgb(0.1, 0.1, 0.1) });
    page.drawText(a.cost, { x: 340, y: y + 4, size: 7.5, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(a.book, { x: 420, y: y + 4, size: 7.5, font: fontMono, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(a.insured, { x: 500, y: y + 4, size: 7.5, font: fontMonoBold, color: rgb(0.05, 0.45, 0.25) });
    y -= 18;
  }

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'production', 'Asset_Register_FY26.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Asset_Register_FY26.pdf'), bytes);
}

// -------------------------------------------------------------
// 12. Insurance Policy: ICICI Lombard IAR Schedule
// -------------------------------------------------------------
async function generateIciciPolicy() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'ICICI Lombard IAR Policy Schedule',
    'Industrial All Risks Policy & Endorsement 14 Service Interruption'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('ICICI LOMBARD GENERAL INSURANCE COMPANY LIMITED', { x: 35, y: 765, size: 12, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('ICICI Lombard House, 414 Veer Savarkar Marg, Prabhadevi, Mumbai - 400025 | IRDAI Reg: 115', { x: 35, y: 750, size: 8, font: font, color: rgb(0.3, 0.35, 0.4) });
  page.drawText('INDUSTRIAL ALL RISKS (IAR) POLICY SCHEDULE & ENDORSEMENTS', { x: 35, y: 735, size: 9, font: fontBold, color: rgb(0.15, 0.4, 0.65) });

  let y = 680;
  const policyMeta = [
    ['Policy Number:', '4001/IAR/8812903/00/000'],
    ['Insured Entity:', 'Apex Precision Engineering Limited (Peenya Plant)'],
    ['Period of Insurance:', '01-Jun-2025 to 31-May-2026 (Both days inclusive)'],
    ['Section I: Material Damage:', 'INR 18,50,00,000 (Buildings, Plant, Machinery, Moulds)'],
    ['Section II: Business Interruption (FLOP):', 'INR 6,00,00,000 (Gross Profit Cover, 12 Months Indemnity)']
  ];

  for (const p of policyMeta) {
    page.drawText(p[0], { x: 30, y, size: 8, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(p[1], { x: 230, y, size: 8, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
    y -= 15;
  }

  y -= 10;
  page.drawRectangle({
    x: 20,
    y: y - 110,
    width: 555.28,
    height: 115,
    color: rgb(0.97, 0.98, 1.0),
    borderColor: rgb(0.2, 0.4, 0.7),
    borderWidth: 1.2
  });

  page.drawText('SPECIAL ENDORSEMENT CLAUSE 14: SERVICE INTERRUPTION TIME ELEMENT', { x: 30, y: y - 14, size: 8.5, font: fontBold, color: rgb(0.1, 0.3, 0.6) });
  page.drawText(
    'It is hereby understood and agreed that this policy is extended to cover actual loss sustained by the insured resulting from the\n' +
    'necessary interruption of business caused by accidental physical damage to public utility generating stations, substations, or transmission\n' +
    'lines supplying electricity, gas, water or steam to the insured premises, subject to the following express conditions:',
    { x: 30, y: y - 28, size: 7.2, font: font, lineHeight: 10, color: rgb(0.2, 0.2, 0.2) }
  );

  page.drawText('Waiting Period Threshold: 24 CONSECUTIVE HOURS (Strict deductible. No cover for outage <= 24 hrs)', { x: 30, y: y - 68, size: 7.5, font: fontBold, color: rgb(0.7, 0.15, 0.1) });
  page.drawText('Coverage Sub-Limit Cap: INR 50,00,000 (Rupees Fifty Lakhs per occurrence)', { x: 30, y: y - 80, size: 7.5, font: fontMonoBold, color: rgb(0.1, 0.4, 0.2) });
  page.drawText('Policy Deductible: INR 1,00,000 (Rupees One Lakh monetary deductible applied to net assessed claim)', { x: 30, y: y - 92, size: 7.5, font: fontMono, color: rgb(0.2, 0.2, 0.2) });

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'insurance', 'icici_lombard_iar_policy_schedule_2025_26.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'icici_lombard_iar_policy_schedule_2025_26.pdf'), bytes);
}

// -------------------------------------------------------------
// 13. HDFC ERGO Business Suraksha Schedule
// -------------------------------------------------------------
async function generateHdfcPolicy() {
  const { doc, font, fontBold, fontMono, fontMonoBold } = await createBasePdf(
    'HDFC ERGO Business Suraksha Schedule',
    'Commercial Property & Business Interruption Policy Schedule'
  );

  const page = doc.addPage([595.28, 841.89]);
  drawSyntheticBanner(page, fontBold, fontMono);

  page.drawRectangle({
    x: 20,
    y: 700,
    width: 555.28,
    height: 88,
    color: rgb(0.96, 0.98, 1.0),
    borderColor: rgb(0.7, 0.8, 0.9),
    borderWidth: 1
  });

  page.drawText('HDFC ERGO GENERAL INSURANCE COMPANY LIMITED', { x: 35, y: 765, size: 12, font: fontBold, color: rgb(0.08, 0.25, 0.45) });
  page.drawText('HDFC House, 165-166 Backbay Reclamation, H.T. Parekh Marg, Churchgate, Mumbai - 400020', { x: 35, y: 750, size: 8, font: font, color: rgb(0.3, 0.35, 0.4) });
  page.drawText('BUSINESS SURAKSHA COMMERCIAL POLICY SCHEDULE (POLICY #HDFC-BS-2025-99410)', { x: 35, y: 735, size: 8.5, font: fontBold, color: rgb(0.15, 0.4, 0.65) });

  let y = 680;
  const hdfcData = [
    ['Policy Number:', 'HDFC-BS-2025-99410-02'],
    ['Sum Insured:', 'INR 2,50,00,000 (Commercial Property & Machinery)'],
    ['Interruption Cover:', 'INR 35,00,000 (Consequential Loss / Profit Protection)'],
    ['Waiting Period:', '12 Consecutive Hours'],
    ['Deductible:', 'INR 50,000 per claim']
  ];

  for (const h of hdfcData) {
    page.drawText(h[0], { x: 30, y, size: 8, font: fontBold, color: rgb(0.2, 0.25, 0.3) });
    page.drawText(h[1], { x: 180, y, size: 8, font: fontMonoBold, color: rgb(0.1, 0.1, 0.1) });
    y -= 16;
  }

  drawFooter(page, font, fontMono, 1, 1);
  const bytes = await doc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'insurance', 'HDFC_ERGO_Business_Suraksha_Schedule.pdf'), bytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'HDFC_ERGO_Business_Suraksha_Schedule.pdf'), bytes);
}

// -------------------------------------------------------------
// 14. Regulatory Documents: KERC & IRDAI
// -------------------------------------------------------------
async function generateRegulatoryDocs() {
  // KERC Standard of Performance
  const { doc: kdoc, font: kf, fontBold: kfb, fontMono: kfm } = await createBasePdf(
    'KERC Standard of Performance Regulations',
    'Karnataka Electricity Regulatory Commission SOP 2004/2020',
    false
  );
  const kpage = kdoc.addPage([595.28, 841.89]);
  drawSyntheticBanner(kpage, kfb, kfm, 595.28, false);

  kpage.drawText('KARNATAKA ELECTRICITY REGULATORY COMMISSION', { x: 35, y: 765, size: 13, font: kfb, color: rgb(0.08, 0.25, 0.45) });
  kpage.drawText('No. 16 C-1, Miller Tank Bed Area, Vasanth Nagar, Bengaluru - 560052', { x: 35, y: 750, size: 8, font: kf, color: rgb(0.3, 0.35, 0.4) });
  kpage.drawText('KERC (STANDARD OF PERFORMANCE FOR DISTRIBUTION LICENSEES) REGULATIONS', { x: 35, y: 735, size: 8.5, font: kfb, color: rgb(0.15, 0.4, 0.65) });

  let y = 690;
  kpage.drawText('SCHEDULE II: GUARANTEED STANDARDS OF PERFORMANCE AND COMPENSATION', { x: 30, y, size: 8.5, font: kfb, color: rgb(0.1, 0.2, 0.3) });
  y -= 18;
  kpage.drawText('Item 3: Interruption of Power Supply for HT Industrial Consumers', { x: 30, y, size: 8, font: kfb, color: rgb(0.2, 0.3, 0.4) });
  y -= 14;
  kpage.drawText('Standard: Restoration of power supply within 4 hours in Urban Industrial areas; within 8 hours in Rural areas.', { x: 35, y, size: 7.5, font: kf, color: rgb(0.2, 0.2, 0.2) });
  y -= 14;
  kpage.drawText('Compensation: INR 50.00 per hour of continuous delay beyond standard restoration time per affected consumer.', { x: 35, y, size: 7.5, font: kfb, color: rgb(0.1, 0.4, 0.2) });
  y -= 14;
  kpage.drawText('Daily Maximum Ceiling: Capped at INR 1,000.00 per consumer per 24-hour cycle under Regulation 7(b).', { x: 35, y, size: 7.5, font: kf, color: rgb(0.3, 0.3, 0.3) });

  drawFooter(kpage, kf, kfm, 1, 1);
  const kbytes = await kdoc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'KERC_Standard_of_Performance_Regulations.pdf'), kbytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'KERC_Standard_of_Performance_Regulations.pdf'), kbytes);

  // IRDAI Standard Fire & Special Perils Policy
  const { doc: idoc, font: ifont, fontBold: ifb, fontMono: ifm } = await createBasePdf(
    'IRDAI Standard Fire & Special Perils Policy',
    'IRDAI Commercial Property and Consequential Loss Policy Wording',
    false
  );
  const ipage = idoc.addPage([595.28, 841.89]);
  drawSyntheticBanner(ipage, ifb, ifm, 595.28, false);

  ipage.drawText('INSURANCE REGULATORY AND DEVELOPMENT AUTHORITY OF INDIA', { x: 35, y: 765, size: 12, font: ifb, color: rgb(0.08, 0.25, 0.45) });
  ipage.drawText('Sy No. 115/1, Financial District, Nanakramguda, Gachibowli, Hyderabad - 500032', { x: 35, y: 750, size: 8, font: ifont, color: rgb(0.3, 0.35, 0.4) });
  ipage.drawText('STANDARD FIRE AND SPECIAL PERILS (SFSP) POLICY & BUSINESS INTERRUPTION CLAUSES', { x: 35, y: 735, size: 8.5, font: ifb, color: rgb(0.15, 0.4, 0.65) });

  y = 690;
  ipage.drawText('PUBLIC UTILITIES OFF-PREMISES EXTENSION WORDING & PRINCIPLES OF INDEMNITY', { x: 30, y, size: 8.5, font: ifb, color: rgb(0.1, 0.2, 0.3) });
  y -= 16;
  ipage.drawText('Section IV: Failure of Electricity Supply Clause', { x: 30, y, size: 8, font: ifb, color: rgb(0.2, 0.3, 0.4) });
  y -= 14;
  ipage.drawText('1. Loss resulting from interruption of electric supply by public utility following accidental physical damage at generating station or substation.', { x: 35, y, size: 7.5, font: ifont, color: rgb(0.2, 0.2, 0.2) });
  y -= 14;
  ipage.drawText('2. Principle of Indemnity: Prevents double recovery. Insured may not claim identical pecuniary loss from both utility and insurer.', { x: 35, y, size: 7.5, font: ifb, color: rgb(0.6, 0.2, 0.1) });

  drawFooter(ipage, ifont, ifm, 1, 1);
  const ibytes = await idoc.save();
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'IRDAI_Standard_Fire_Special_Perils_Policy.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'New_India_Assurance_FLOP_Policy_Schedule.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'regulatory', 'New_India_Assurance_MLOP_Policy_Schedule.pdf'), ibytes);

  fs.writeFileSync(path.join(DOCS_DIR, 'IRDAI_Standard_Fire_Special_Perils_Policy.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'BESCOM_HT_Industrial_Tariff_Schedule_FY26.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'Tata_AIG_Business_Guard_Sookshma_Policy_Wording.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'New_India_Assurance_FLOP_Policy_Schedule.pdf'), ibytes);
  fs.writeFileSync(path.join(DOCS_DIR, 'New_India_Assurance_MLOP_Policy_Schedule.pdf'), ibytes);
}

// -------------------------------------------------------------
// 15. CSV Production Log: shift_hourly_output_line1_20260925.csv
// -------------------------------------------------------------
function generateProductionCsv() {
  const headers = 'Hour_Start,Hour_End,Line_ID,Machine_ID,Scheduled_Units,Actual_Units,Variance_Units,Defects_Scrapped,Line_Status,Power_Status,Active_Power_kW,Remarks\n';
  const rows = [];

  // 25-Sep 00:00 to 08:00 (Normal 8 hours before trip)
  const preHours = [
    ['00:00:00', '01:00:00', 1200, 1198, -2, 4, 'RUNNING_OPTIMAL', 'ONLINE', 184.2, 'Normal Night Shift'],
    ['01:00:00', '02:00:00', 1200, 1205, +5, 6, 'RUNNING_OPTIMAL', 'ONLINE', 186.0, 'Normal Night Shift'],
    ['02:00:00', '03:00:00', 1200, 1192, -8, 5, 'RUNNING_OPTIMAL', 'ONLINE', 183.8, 'Normal Night Shift'],
    ['03:00:00', '04:00:00', 1200, 1200, 0, 3, 'RUNNING_OPTIMAL', 'ONLINE', 185.1, 'Normal Night Shift'],
    ['04:00:00', '05:00:00', 1200, 1188, -12, 7, 'RUNNING_OPTIMAL', 'ONLINE', 184.5, 'Normal Night Shift'],
    ['05:00:00', '06:00:00', 1200, 1210, +10, 4, 'RUNNING_OPTIMAL', 'ONLINE', 187.3, 'Shift Changeover Prep'],
    ['06:00:00', '07:00:00', 1200, 1195, -5, 5, 'RUNNING_OPTIMAL', 'ONLINE', 185.0, 'Morning Shift 1 Start'],
    ['07:00:00', '08:00:00', 1200, 1202, +2, 4, 'RUNNING_OPTIMAL', 'ONLINE', 186.4, 'Normal Production']
  ];

  for (const h of preHours) {
    rows.push(`2026-09-25 ${h[0]},2026-09-25 ${h[1]},LINE-01,IMM-250-01,${h[2]},${h[3]},${h[4]},${h[5]},${h[6]},${h[7]},${h[8]},"${h[9]}"`);
  }

  // 25-Sep 08:00 to 26-Sep 10:00 (26 Hours Blackout)
  let currDate = '2026-09-25';
  let startH = 8;
  for (let i = 0; i < 26; i++) {
    const h1 = startH % 24;
    const h2 = (startH + 1) % 24;
    if (startH >= 24) currDate = '2026-09-26';

    const s1 = String(h1).padStart(2, '0') + ':00:00';
    const s2 = String(h2).padStart(2, '0') + ':00:00';

    if (i === 0) {
      // First hour of trip: polymer scrapped in barrel
      rows.push(`${currDate} ${s1},${currDate} ${s2},LINE-01,IMM-250-01,1200,0,-1200,450,EMERGENCY_SHUTDOWN_GRID_BLACKOUT,OFFLINE,0.0,"Feeder F-04 tripped at 08:00:15. IMM-250-01 hydraulic lockup. Barrel polymer thermally degraded."`);
    } else {
      rows.push(`${currDate} ${s1},${currDate} ${s2},LINE-01,IMM-250-01,1200,0,-1200,0,IDLE_UNPOWERED_BLACKOUT,OFFLINE,0.0,"Plant Idled. Zero HT utility voltage. Standing labour compensation accrued."`);
    }

    startH++;
  }

  // 26-Sep 10:00 to 12:00 (Restoration and Ramp-up)
  rows.push('2026-09-26 10:00:00,2026-09-26 11:00:00,LINE-01,IMM-250-01,1200,350,-850,25,RESTART_RAMP_UP,ONLINE,142.5,"Utility supply restored 10:00. Barrel heaters engaged. Mould ultrasonic purge completed."');
  rows.push('2026-09-26 11:00:00,2026-09-26 12:00:00,LINE-01,IMM-250-01,1200,1180,-20,6,RUNNING_OPTIMAL,ONLINE,185.0,"Normal shift production resumed. Line speed 100% nominal."');

  const csvContent = headers + rows.join('\n');
  fs.writeFileSync(path.join(DOCS_DIR, 'production', 'shift_hourly_output_line1_20260925.csv'), csvContent);
  fs.writeFileSync(path.join(DOCS_DIR, 'shift_hourly_output_line1_20260925.csv'), csvContent);
}

// -------------------------------------------------------------
// 16. Meter Photos (peenya_ht_meter_unpowered.jpg, etc.)
// -------------------------------------------------------------
function generateMeterImage(fileName, labelText, tripText) {
  const width = 800;
  const height = 600;
  const frameData = Buffer.alloc(width * height * 4);

  // Simple clean drawing of industrial electrical meter panel
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;

      // Dark industrial enclosure gradient (RAL 7035 grey / dark slate)
      let r = 35 + Math.floor((y / height) * 15);
      let g = 40 + Math.floor((y / height) * 15);
      let b = 48 + Math.floor((y / height) * 15);

      // Bezel border
      if (x < 30 || x > width - 30 || y < 30 || y > height - 30) {
        r = 25; g = 28; b = 34;
      }

      // LCD Screen area in center (x: 150 to 650, y: 150 to 450)
      if (x >= 150 && x <= 650 && y >= 150 && y <= 450) {
        // Dark unpowered LCD panel
        r = 18; g = 24; b = 22;

        // Screen bezel edge
        if (x < 155 || x > 645 || y < 155 || y > 445) {
          r = 10; g = 12; b = 14;
        }
      }

      // Red Trip LED indicator (x: 100, y: 200, radius 18)
      const dx1 = x - 95;
      const dy1 = y - 200;
      if (dx1 * dx1 + dy1 * dy1 < 324) {
        r = 230; g = 30; b = 20; // Glowing red trip LED
      }

      // Phase indicator LEDs (R, Y, B off - dark)
      const dy2 = y - 300;
      if ((x - 95) * (x - 95) + dy2 * dy2 < 100) { r = 60; g = 10; b = 10; } // R off
      if ((x - 95) * (x - 95) + (y - 340) * (y - 340) < 100) { r = 60; g = 60; b = 10; } // Y off
      if ((x - 95) * (x - 95) + (y - 380) * (y - 380) < 100) { r = 10; g = 20; b = 60; } // B off

      frameData[idx] = r;
      frameData[idx + 1] = g;
      frameData[idx + 2] = b;
      frameData[idx + 3] = 255;
    }
  }

  const rawImageData = {
    data: frameData,
    width,
    height
  };

  const jpegImageData = jpeg.encode(rawImageData, 85);
  fs.writeFileSync(path.join(DOCS_DIR, 'photos', fileName), jpegImageData.data);
  fs.writeFileSync(path.join(DOCS_DIR, fileName), jpegImageData.data);
}

// -------------------------------------------------------------
// MAIN RUNNER
// -------------------------------------------------------------
async function run() {
  console.log('Ensuring directories...');
  ensureDirs();

  console.log('Generating Payroll PDFs...');
  await generatePayroll2026();
  await generatePayroll2025();

  console.log('Generating Invoices & Repair Bills...');
  await generateToolingInvoice();
  await generateResinInvoice();
  await generateRepairInvoice();
  await generateDieselInvoice();
  await generateCleanQuote();

  console.log('Generating Tariff & Regulatory Orders...');
  await generateMsedclTariff();
  await generateRegulatoryDocs();

  console.log('Generating Outage & Production Records...');
  await generateBescomDocket();
  await generateBomSchedule();
  await generateAssetRegister();
  generateProductionCsv();

  console.log('Generating Insurance Policies...');
  await generateIciciPolicy();
  await generateHdfcPolicy();

  console.log('Generating Evidence Photographs...');
  generateMeterImage('peenya_ht_meter_unpowered.jpg', 'SECURE PREMIER 300 HT METER', 'UNDERVOLTAGE TRIP');
  generateMeterImage('meter_panel_photo.jpg', 'HT INCOMER BREAKER PANEL', 'MAINS FAIL TRIP');
  generateMeterImage('meter_display_zero_voltage.jpg', 'DIGITAL VOLTMETER R-Y-B', '0.00 kV ZERO VOLTS');

  console.log('All synthetic and reference documents successfully generated in public/documents/!');
}

run().catch(err => {
  console.error('Generation failed:', err);
  process.exit(1);
});
