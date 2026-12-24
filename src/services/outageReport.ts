import { PDFDocument, StandardFonts, rgb, PDFPage } from 'pdf-lib';
import { timestamp, type Report } from '../pages/consumer/AccountDashboard';
import { inr } from '../pages/consumer/InsuranceAssessment';
import type { Advice } from '../pages/consumer/Recommendations';

export type OutageExport = {
  generatedAt: string;
  provider: string;
  consumerNumber: string;
  outage: Report;
  recommendations: Advice;
};

const ink = rgb(.07, .14, .23);
const teal = rgb(.02, .42, .39);
const muted = rgb(.29, .36, .45);
const pale = rgb(.91, .97, .96);
const width = 595;
const margin = 42;
const usable = width - 2 * margin;

function date(value: string) {
  return new Date(timestamp(value)).toLocaleString('en-GB', {
    dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Asia/Kolkata',
  }) + ' IST';
}

export type Evidence = { file: File; category: string };

async function preparePages(doc: PDFDocument, evidence: Evidence[]) {
  const entries: {label: string; pages: PDFPage[]}[] = [];
  let count = 0;
  for (const {file, category} of evidence) {
    try {
      const bytes = await file.arrayBuffer();
      let pages: PDFPage[];
      if (/\.pdf$/i.test(file.name)) {
        const source = await PDFDocument.load(bytes);
        if (!source.getPageCount() || source.getForm().getFields().length) throw new Error();
        count += source.getPageCount();
        if (count > 100) throw new Error();
        pages = await doc.copyPages(source, source.getPageIndices());
      } else {
        if (++count > 100) throw new Error();
        const image = await createImageBitmap(file);
        try {
          if (image.width * image.height > 32_000_000) throw new Error();
          const scale = Math.min(1, 2400 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const ctx = canvas.getContext('2d')!;
          ctx.fillStyle = 'white';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          const photo = await doc.embedJpg(canvas.toDataURL('image/jpeg', .94));
          const sheet = PDFPage.create(doc);
          sheet.setSize(width, 842);
          const fit = photo.scaleToFit(usable, 758);
          sheet.drawImage(photo, {...fit, x: (width - fit.width) / 2, y: (842 - fit.height) / 2});
          pages = [sheet];
        } finally {
          image.close();
        }
      }
      entries.push({label: category + ' / ' + file.name, pages});
    } catch {
      throw new Error('Cannot include ' + file.name + '. Use unlocked, flattened PDFs or images up to 32 megapixels. Limit attachments to 100 pages total.');
    }
  }
  return entries;
}

export async function downloadReport(snapshot: OutageExport, evidence: Evidence[] = []) {
  const {outage: r, recommendations} = snapshot;
  const loss = r.lossEstimate;
  const insurance = loss?.insurance;
  const doc = await PDFDocument.create();
  doc.setTitle('PowerGuard India | Outage report ' + r.id);
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let page: PDFPage;
  let y = 0;

  function newPage() {
    page = doc.addPage([width, 842]);
    page.drawRectangle({x: 0, y: 774, width, height: 68, color: ink});
    page.drawRectangle({x: 0, y: 774, width: 8, height: 68, color: teal});
    page.drawText('PowerGuard India', {x: margin, y: 800, size: 18, font: bold, color: rgb(1,1,1)});
    page.drawText('OUTAGE REPORT', {x: 445, y: 802, size: 11, font: bold, color: rgb(.6,.93,.87)});
    page.drawText('Generated ' + date(snapshot.generatedAt), {x: margin, y: 749, size: 9, font: normal, color: muted});
    y = 718;
  }

  function space(height: number) {
    if (y - height < 59) newPage();
  }

  function section(title: string) {
    space(76);
    page.drawText(title, {x: margin, y, size: 14, font: bold, color: teal});
    y -= 23;
  }

  function row(label: string, value: string, highlight = false) {
    space(26);
    const font = highlight ? bold : normal;
    if (highlight) page.drawRectangle({x: margin - 5, y: y - 7, width: usable + 10, height: 23, color: pale});
    page.drawText(label, {x: margin, y, font, size: 10, color: highlight ? teal : muted});
    page.drawText(value, {x: width - margin - font.widthOfTextAtSize(value, 10), y, size: 10, font, color: ink});
    y -= highlight ? 31 : 20;
  }

  // Keep ordinary report text selectable. The browser shapes multilingual user text.
  async function paragraph(text: string, strong = false) {
    const font = strong ? bold : normal;
    const canvas = document.createElement('canvas');
    canvas.width = usable * 3;
    canvas.height = 54;
    const ctx = canvas.getContext('2d')!;
    ctx.font = (strong ? 'bold ' : '') + '30px Arial, sans-serif';
    ctx.fillStyle = '#12243b';
    const clean = text.replace(/\s+/g, ' ').trim();
    const raster = /[^ -~]/.test(clean);
    const measure = (s: string) => raster ? ctx.measureText(s).width / 3 : font.widthOfTextAtSize(s, 10);
    async function line(s: string) {
      space(17);
      if (raster) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillText(s, 0, 38, canvas.width);
        const image = await doc.embedPng(canvas.toDataURL());
        page.drawImage(image, {x: margin, y: y - 5, width: usable, height: 18});
      } else {
        page.drawText(s, {x: margin, y, font, size: 10, color: ink});
      }
      y -= 17;
    }
    let current = '';
    for (const word of clean.split(' ')) {
      const next = current ? current + ' ' + word : word;
      if (measure(next) <= usable) { current = next; continue; }
      if (current) await line(current);
      current = '';
      for (const char of word) {
        if (measure(current + char) > usable) { await line(current); current = ''; }
        current += char;
      }
    }
    if (current) await line(current);
    y -= 6;
  }

  newPage();
  section(r.restorationTime ? 'Restored outage' : 'Active outage / interim report');
  await paragraph(snapshot.provider + '  /  Consumer ' + snapshot.consumerNumber, true);
  await paragraph('Report ID ' + r.id);
  row('Outage type', r.outageType.replaceAll('_', ' '));
  row('Started', date(r.startTime));
  row('Restored', r.restorationTime ? date(r.restorationTime) : 'Still open');
  row('Recorded duration', r.durationMinutes == null ? 'Pending' : r.durationMinutes + ' min');
  await paragraph(r.description || 'No description recorded.');
  y -= 10;
  section('Financial impact');
  if (loss) {
    const i = loss.inputs;
    row('Lost production contribution', inr(loss.production));
    row('Idle labour', inr(loss.labour));
    row('Equipment repairs', inr(loss.equipment));
    row('Generator fuel', inr(loss.generator));
    row('Estimated loss', inr(loss.total), true);
    await paragraph('Calculation inputs', true);
    await paragraph(i.lostUnitsPerHour + ' lost units/hour at ' + inr(i.contributionPerUnit) +
      ' contribution per unit. Idle labour ' + inr(i.idleLabourPerHour) + '/hour. Fuel ' +
      i.fuelLitres + ' litres at ' + inr(i.pricePerLitre) + '/litre.');
    await paragraph('Hourly costs use the recorded minutes divided by 60. Each category is rounded to paise.');
  } else {
    await paragraph(r.restorationTime ? 'No financial estimate saved.' : 'Financial estimates are available after restoration.');
  }

  if (insurance) newPage();
  section('Insurance assessment');
  if (insurance) {
    const t = insurance.terms;
    await paragraph('Policy nickname: ' + t.policyLabel, true);
    row('Policy dates (inclusive)', t.validFrom + ' to ' + t.validUntil);
    row('Cause coverage / physical damage', t.trigger + ' / ' + t.damage.replaceAll('_', ' '));
    row('Minimum duration', t.waitingMinutes + ' min');
    row('Deductible / available limit', inr(t.deductible) + ' / ' + inr(t.limit));
    await paragraph('Selected categories: ' + (t.categories.join(', ') || 'None'));
    row('Selected loss', inr(insurance.selectedLoss));
    if (insurance.deductibleApplied != null) row('Deductible applied', inr(insurance.deductibleApplied));
    if (insurance.aboveLimit != null) row('Above payout limit', inr(insurance.aboveLimit));
    row('Estimated recovery', insurance.recovery == null ? 'Needs review' : inr(insurance.recovery), true);
    if (insurance.remaining != null) row('Loss remaining', inr(insurance.remaining));
    for (const reason of insurance.reasons) await paragraph(reason);
    await paragraph('The minimum duration is a threshold. The calculation subtracts one deductible before applying the limit.');
  } else {
    await paragraph('No insurance assessment saved.');
  }
  y -= 10;
  section('Recommended next steps');
  await paragraph('Rule-based order using saved data. No external AI ranking requested.');
  for (const [index, action] of recommendations.actions.entries()) {
    space(68);
    await paragraph((index + 1) + '. ' + action.title, true);
    await paragraph(action.reason);
  }
  if (recommendations.comparableCount === 3) {
    await paragraph('Comparison uses three prior outages of the same type and connection with similar durations and saved losses.');
  }
  const entries = await preparePages(doc, evidence);
  if (entries.length) {
    newPage();
    section('Supporting documents');
    await paragraph('These files were selected by the user. PowerGuard has not verified their contents. ' +
      'Page numbers below start at the first attachment. Keep the original documents separately.');
    let start = 1;
    for (const entry of entries) {
      const end = start + entry.pages.length - 1;
      await paragraph((end === start ? 'Page ' + start : 'Pages ' + start + '-' + end) + ' | ' + entry.label);
      start = end + 1;
    }
  }
  const reportPages = doc.getPages();
  for (const [index, sheet] of reportPages.entries()) {
    sheet.drawLine({start: {x: margin, y: 52}, end: {x: width-margin, y: 52}, color: muted, thickness: .5});
    sheet.drawText('Estimates use recorded inputs. Only the insurer can confirm payment. No claim was filed by this export.',
      {x: margin, y: 33, size: 8, color: muted, font: normal});
    sheet.drawText((index + 1) + ' / ' + reportPages.length, {x: 513, y: 33, size: 9, color: ink, font: bold});
  }
  for (const entry of entries) for (const sheet of entry.pages) doc.addPage(sheet);
  const bytes = await doc.save();
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {type: 'application/pdf'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = (entries.length ? 'PowerGuard-Claim-' : 'PowerGuard-') + r.id + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
