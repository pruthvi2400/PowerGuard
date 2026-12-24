// Run against the built app on localhost:3000 with playwright-core and Edge.
const {chromium} = require('playwright-core');
const assert = require('node:assert/strict');
const test = require('node:test');

test('dashboard edits, account isolation and facility links', async t => {
  const browser = await chromium.launch({channel:'msedge', headless:true});
  t.after(()=>browser.close());
  const page = await browser.newPage();
  page.setDefaultTimeout(12000);
  let id = 'first';
  const sites = [];
  const meter = {id:'meter',consumerNumber:'123',discom:'Test'};
  await page.route('**/*', route=>{
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== 'http://127.0.0.1:3000') return route.abort();
    if (!url.pathname.startsWith('/api/')) return route.continue();
    const send = json=>route.fulfill({json});
    if (url.pathname.endsWith('/login')) return send({accessToken:'test',user:{id,fullName:id,email:'test@example.com'}});
    if (url.pathname.endsWith('/facilities')) {
      if(req.method()==='GET') return send(sites);
      const site = {...req.postDataJSON(),id:'factory'};
      sites.push(site);
      return send(site);
    }
    if (url.pathname.endsWith('/connections/meter')) return send(Object.assign(meter,req.postDataJSON()));
    return send({items:url.pathname.endsWith('/connections')?[meter]:[],totalPages:1});
  });
  const click = name=>page.getByRole('button',{name,exact:true}).click();
  const login = async()=>{
    await page.fill('[name=email]','test@example.com');
    await page.fill('[name=password]','sample-only');
    await click('Sign in');
    await page.locator('[data-widget]').first().waitFor();
  };
  const order = ()=>page.locator('[data-widget]').evaluateAll(els=>els.map(el=>el.dataset.widget));
  await page.goto('http://127.0.0.1:3000/');
  await login();
  await click('Customize dashboard');
  const row = name=>page.locator('[draggable=true]').filter({hasText:name});
  await row('Charts').dragTo(row('Summary'));
  assert.equal((await order())[0],'Charts');
  await page.getByLabel('Charts width').selectOption('Half');
  await page.getByLabel('Chart style').selectOption('Bar');
  await page.getByLabel('Monthly metric').selectOption('Restorations');
  await page.getByLabel('Claims',{exact:true}).uncheck();
  await click('Save layout');
  await page.reload();
  await login();
  assert.deepEqual(await order(),['Charts','Summary','Costs','Insurance']);
  await page.getByText('Restored outages by start month').waitFor();
  await click('Customize dashboard');
  assert.equal(await page.getByLabel('Charts width').inputValue(),'Half');
  assert.equal(await page.getByLabel('Chart style').inputValue(),'Bar');
  await click('Reset layout');
  await click('Cancel');
  assert.equal((await order())[0],'Charts');
  await click('Connections');
  await page.getByLabel('Facility name').fill('Workshop');
  await page.getByLabel('City',{exact:true}).fill('Pune');
  await page.getByLabel('State').fill('Maharashtra');
  await click('Create facility');
  await page.locator('[name=facilityId]').selectOption('factory');
  await click('Link facility');
  await page.getByText('1 linked connections').waitFor();
  await click('Overview');
  await page.getByLabel('Filter by connection').selectOption('meter');
  await page.getByText('Workshop · industrial · Pune · Maharashtra').waitFor();
  await click('Sign out');
  id = 'second';
  await login();
  assert.deepEqual(await order(),['Summary','Costs','Charts','Insurance','Claims']);
  await page.setViewportSize({width:375,height:820});
  await click('Customize dashboard');
  await click('Move Costs up');
  assert.equal((await order())[0],'Costs');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth > innerWidth),false);
});
