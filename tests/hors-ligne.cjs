const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const erreurs = [];
    const p = await b.newPage({ offline: true, viewport: { width: 390, height: 844 } });
    p.on('pageerror', (err) => erreurs.push(err.message));
    p.on('requestfailed', (req) => erreurs.push(req.url().slice(0, 90)));
    p.setDefaultTimeout(4500);
    await p.goto(pathToFileURL(resolve(process.argv[2])).href);
    await p.waitForSelector('header input');
    await p.evaluate(() => document.fonts.ready);
    assert.equal(await p.locator('.ec-carte').count(), 6);
    assert.ok(await p.evaluate(() => [...document.images].every((i) => i.naturalWidth > 0)));
    await p.locator('.ec-carte').first().click();
    await p.locator('.ec-carte').first().click();
    assert.match(await p.innerText('h1'), /Cohen/);
    await p.fill('#champ-m1', '107,5');
    assert.equal(await p.locator('dd').first().textContent(), '0');
    await p.goBack();
    await p.waitForSelector('.ec-carte');
    await p.goForward();
    await p.waitForSelector('#champ-m1');
    assert.equal(await p.inputValue('#champ-m1'), '107,5');
    for (const mot of ['VPP', 'biais variance']) {
      await p.fill('#recherche', mot);
      await p.press('#recherche', 'Enter');
      await p.waitForSelector('video');
      await p.waitForFunction(() => document.querySelector('video').readyState >= 1);
      assert.equal(await p.locator('video').evaluate((v) => v.duration), 16);
      await p.locator('video').evaluate((v) => {
        v.currentTime = 14;
        v.textTracks[0].mode = 'hidden';
      });
      await p.waitForFunction(() => {
        const v = document.querySelector('video');
        return !v.seeking && v.textTracks[0].cues?.length > 0;
      });
    }
    await p.fill('#recherche', 'multicolonearité');
    await p.locator('#reponses a').filter({ hasText: 'Glossaire' }).first().click();
    assert.equal(await p.innerText('h1'), 'Multicolinéarité');
    await p.reload();
    await p.waitForSelector('header input');
    assert.equal(await p.innerText('h1'), 'Multicolinéarité');
    assert.deepEqual(erreurs, []);
    console.log('Navigation hors ligne, calculs, images et lecture des deux films vérifiés.');
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
