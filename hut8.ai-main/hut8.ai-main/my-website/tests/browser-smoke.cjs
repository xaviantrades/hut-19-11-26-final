// Optional browser integration test. See README.md for dependencies and setup.
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const base = process.env.HUT8_TEST_URL || 'http://127.0.0.1:8000/';
if (!process.env.CHROMIUM_EXECUTABLE_PATH) throw new Error('Set CHROMIUM_EXECUTABLE_PATH to a Chromium executable');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH, args: ['--no-sandbox', '--enable-unsafe-swiftshader'], headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.addInitScript(() => {
      window.WebSocket = class {
        constructor(url) {
          window.__marketURL = url;
          setTimeout(() => {
            this.onopen?.();
            this.onmessage?.({ data: JSON.stringify({ data: { s:'BTCUSDT', c:'50000', P:'2.5', h:'52000', l:'49000', q:'100000' } }) });
          }, 0);
        }
        close() { window.__marketClosed = true; this.onclose?.(); }
      };
    });
    const errors = []; const requests = []; let authenticated = false;
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/api/**', async route => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      requests.push({ path, method: request.method() });
      if (path === '/api/me') return route.fulfill({ status: authenticated ? 200 : 401, json: { authenticated } });
      if (path === '/api/login') { authenticated = true; return route.fulfill({ status: 200, json: { success: true } }); }
      if (path === '/api/signup') return route.fulfill({ status: 200, json: { success: true } });
      return route.fulfill({ status: 404, json: { error: 'not found' } });
    });
    // Mock the Firebase SDK modules; the real Firebase project is never contacted.
    await page.route('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js', route => route.fulfill({
      status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
      body: `export function getApps(){return []} export function initializeApp(config){return {name:'[DEFAULT]',config}}`
    }));
    await page.route('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js', route => route.fulfill({
      status: 200, contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' },
      body: `export function getFirestore(app){return app} export function collection(db,name){window.__collection=name;return name} export function orderBy(field,direction){window.__order=[field,direction];return field} export function query(c,o){return [c,o]} export function onSnapshot(q,cb){const timer=setTimeout(()=>cb({empty:false,forEach(fn){fn({data(){return {message:'<img src=x onerror=alert(1)>',createdAt:null}}})}}),0);return ()=>{clearTimeout(timer);window.__unsubscribed=(window.__unsubscribed||0)+1}}`
    }));
    await page.goto(`${base}#/auth`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#authSignupForm');
    assert.equal(await page.locator('#authSignupForm').isVisible(), true);
    assert.equal(await page.locator('#authPage').evaluate(el => getComputedStyle(el).display), 'flex');
    await page.locator('#authSName').fill('0701234567');
    await page.locator('#authSpass').fill('password123');
    await page.locator('#authSPass').fill('wrongpass');
    await page.locator('#authSCaptcha').fill(await page.locator('#authSCode').textContent());
    await page.locator('#authSignupForm button[type=submit]').click();
    assert.equal(await page.locator('#authSMsg').textContent(), 'Passwords do not match.');
    assert.equal(requests.some(request => request.path === '/api/signup'), false);
    await page.locator('#authSPass').fill('password123');
    await page.locator('#authSignupForm button[type=submit]').click();
    await page.waitForFunction(() => document.querySelector('#authSMsg').textContent.includes('successfully'));
    await page.waitForSelector('#authLoginForm:visible');
    assert.equal(requests.some(request => request.path === '/api/signup' && request.method === 'POST'), true);
    await page.locator('#authLEmail').fill('0701234567');
    await page.locator('#authLPass').fill('password123');
    await page.locator('#authLCaptcha').fill(await page.locator('#authLCode').textContent());
    await page.locator('#authLoginForm button[type=submit]').click();
    await page.waitForURL('**/#/dashboard');
    await page.waitForSelector('.nav a.active');
    assert.equal(await page.locator('.nav a').count(), 6);
    assert.equal((await page.locator('.nav a.active').textContent()).trim(), 'Home');
    await page.locator('#msg-machine').click();
    assert.equal(await page.locator('#fullscreen-popup').isVisible(), true);
    assert.match(await page.locator('#popup-textbox').textContent(), /WisdomTree/);
    await page.locator('#close-popup').click();
    assert.equal(await page.locator('#fullscreen-popup').isVisible(), false);
    assert.equal(requests.some(request => request.path === '/api/login' && request.method === 'POST'), true);
    await page.locator('.nav a').nth(2).click();
    await page.waitForSelector('.text-card');
    assert.equal(await page.locator('.text-card p').textContent(), '<img src=x onerror=alert(1)>');
    assert.equal(await page.locator('.text-card img').count(), 0);
    assert.equal(await page.evaluate(() => window.__collection), 'broadcasts');
    assert.deepEqual(await page.evaluate(() => window.__order), ['createdAt', 'desc']);
    await page.locator('.nav a').nth(1).click();
    await page.waitForSelector('.raffle-card');
    assert.equal(await page.evaluate(() => window.__unsubscribed), 1);
    assert.equal(await page.locator('.raffle-card').count(), 12);
    await page.locator('.raffle-card').first().click();
    await page.waitForSelector('#buyPopup.show');
    assert.equal((await page.locator('#selectedNumber').textContent()).trim(), '0001');
    await page.locator('#closePopup').click();
    assert.equal(await page.locator('#buyPopup.show').count(), 0);
    await page.locator('.nav a').nth(4).click();
    await page.waitForSelector('.coin-card');
    assert.equal(await page.locator('.coin-card').count(), 6);
    await page.waitForFunction(() => document.querySelector('#price-btcusdt')?.textContent.includes('50,000'));
    await page.locator('.buy-button').first().click();
    assert.equal(await page.locator('#buyPopup.show').count(), 1);
    assert.equal((await page.locator('#selectedBtc').textContent()).trim(), 'Bitcoin');
    await page.locator('#closePopup').click();
    await page.evaluate(() => { location.hash = '#/account/referrals'; });
    await page.waitForSelector('#earnings-ticker .ticker-item');
    assert.equal(await page.evaluate(() => window.__marketClosed), true);
    assert.equal(await page.locator('#earnings-ticker .ticker-item').count(), 4);
    assert.equal(await page.locator('#referral-link').inputValue(), 'https://investinginai.online');
    authenticated = false;
    await page.goto(`${base}#/missing`);
    await page.waitForSelector('.app-message');
    assert.equal(await page.locator('.app-message h1').textContent(), 'Page not found');
    await page.locator('.app-message a').click();
    await page.waitForSelector('#authSignupForm');
    assert.ok((await page.locator('.waves canvas').count()) <= 1);
    await page.goBack(); await page.waitForSelector('.app-message');
    await page.goForward(); await page.waitForSelector('#authSignupForm');
    assert.deepEqual(errors, []);
    // Verify failures are visible and a later navigation can recover.
    const failure = await browser.newPage();
    await failure.route('**/api/**', route => route.fulfill({ status: 401, json: { authenticated: false } }));
    const blockCSS = route => route.abort();
    await failure.route('**/authentication/style.css', blockCSS);
    await failure.goto(base);
    await failure.waitForSelector('#global-error:visible');
    await failure.unroute('**/authentication/style.css', blockCSS);
    await failure.reload();
    await failure.waitForSelector('#authSignupForm:visible');
    await failure.close();
    const signedOut = await browser.newPage();
    await signedOut.route('**/api/**', route => route.fulfill({ status: 401, json: { authenticated: false } }));
    await signedOut.goto(`${base}#/dashboard`);
    await signedOut.waitForURL('**/#/auth');
    await signedOut.waitForSelector('#authSignupForm:visible');
    await signedOut.close();
    const sessionError = await browser.newPage();
    await sessionError.route('**/api/**', route => route.fulfill({ status: 500, json: { error: 'unavailable' } }));
    await sessionError.goto(`${base}#/dashboard`);
    await sessionError.waitForSelector('#global-error:visible');
    await sessionError.close();
    const missingImport = await browser.newPage();
    await missingImport.route('**/authentication/page.js', route => route.abort());
    await missingImport.goto(base);
    await missingImport.waitForSelector('#global-error:visible');
    await missingImport.close();
    console.log('Browser smoke test passed (mock session API; no real payments or Firebase).');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
