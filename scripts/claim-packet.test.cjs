// With the built dashboard running on port 3000, run with playwright-core and Edge.
const { chromium } = require('playwright-core');
const { PDFDocument } = require('pdf-lib');
const assert = require('node:assert/strict');
const test = require('node:test');

test('claim packet keeps evidence local and preserves the standalone report', async t => {
  const browser = await chromium.launch({channel: 'msedge', headless: true});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 375, height: 810}});
  page.setDefaultTimeout(7000);
  const report = {
    id: 'sample', connectionId: 'meter', startTime: '2025-01-01T01:00:00Z',
    restorationTime: null, durationMinutes: null, description: 'Test', outageType: 'unscheduled',
  };
  const snapshot = {
    generatedAt: report.startTime, outage: report, provider: 'Test', consumerNumber: '123',
    recommendations: {actions: [], comparableCount: 0},
  };
  const requests = [];
  await page.route('**/*', route => {
    const request = route.request();
    const url = new URL(request.url());
    requests.push([request.method(), url.pathname, request.postData()]);
    if (url.origin !== 'http://127.0.0.1:3000') return route.abort();
    if (!url.pathname.startsWith('/api/')) return route.continue();
    if (url.pathname.endsWith('/login')) return route.fulfill({json: {
      accessToken: 'mock', user: {id: 'one', fullName: 'Sample', email: 'test@example.com'},
    }});
    if (url.pathname.endsWith('/report')) return route.fulfill({json: snapshot});
    const items = url.pathname.endsWith('/connections')
      ? [{id: 'meter', consumerNumber: '123', discom: 'Test'}] : [report];
    return route.fulfill({json: {items, totalPages: 1}});
  });
  await page.goto('http://127.0.0.1:3000/');
  await page.fill('[name=email]', 'test@example.com');
  await page.fill('[name=password]', 'sample-only');
  await page.getByRole('button', {name: 'Sign in', exact: true}).click();
  await page.getByText('Prepare claim documents', {exact:true}).click();
  const input = page.locator('input[type=file]');
  const button = page.getByText('Download claim packet');
  async function download(control) {
    const [file] = await Promise.all([page.waitForEvent('download'), control.click()]);
    const bytes = await require('node:fs/promises').readFile(await file.path());
    return PDFDocument.load(bytes);
  }
  const standalone = await download(page.getByText('Download report only', {exact: true}));
  const pdf = await PDFDocument.create();
  pdf.addPage([200, 300]).drawText('Test attachment');
  pdf.addPage([300, 400]);
  const png = await page.screenshot({type: 'png'});
  requests.length = 0;
  await input.setInputFiles([
    {name: 'private.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save())},
    {name: 'photo.png', mimeType: 'image/png', buffer: png},
  ]);
  await page.getByLabel('Category for private.pdf').selectOption('Policy terms');
  const packet = await download(button);
  assert.equal(packet.getPageCount(), standalone.getPageCount() + 4);
  assert.deepEqual(packet.getPages().slice(-3).map(p => p.getWidth()), [200, 300, 595]);
  assert.deepEqual(requests, [['GET', '/api/v1/outages/sample/report', null]]);
  await page.getByLabel('Remove private.pdf').click();
  await page.getByLabel('Remove photo.png').click();
  assert.equal(await button.isDisabled(), true);
  await input.setInputFiles({name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('bad')});
  await button.click();
  await page.getByText('Cannot include bad.pdf', {exact: false}).waitFor();
});
