import { PDFDocument, StandardFonts, rgb, type PDFPage } from 'pdf-lib';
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

export async function downloadReport(snapshot: OutageExport) {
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
  for (const [index, sheet] of doc.getPages().entries()) {
    sheet.drawLine({start: {x: margin, y: 52}, end: {x: width-margin, y: 52}, color: muted, thickness: .5});
    sheet.drawText('Estimates use recorded inputs. Only the insurer can confirm payment. No claim was filed by this export.',
      {x: margin, y: 33, size: 8, color: muted, font: normal});
    sheet.drawText((index + 1) + ' / ' + doc.getPageCount(), {x: 513, y: 33, size: 9, color: ink, font: bold});
  }
  const bytes = await doc.save();
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], {type: 'application/pdf'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'PowerGuard-' + r.id + '.pdf';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
