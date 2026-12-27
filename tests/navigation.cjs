// Lancer depuis la racine du dépôt, après avoir servi le site en HTTP.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const base = process.env.SITE || 'http://127.0.0.1:8000/';
(async () => {
  const { fiches, domaines } = await import('../assets/catalogue.mjs');
  const erreurs = [],
    debords = [],
    serre = [],
    svg = [],
    axe = [];
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const p = await b.newPage({ viewport: { width: 1366, height: 840 }, reducedMotion: 'reduce' });
    p.setDefaultTimeout(4000);
    p.on('pageerror', (err) => erreurs.push(err.message));
    p.on('response', (res) => {
      if (res.status() > 399) erreurs.push(res.status() + ' ' + res.url());
    });
    const aller = async (url) => {
      await p.goto(base + url);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForSelector('header input', { timeout: 3000 });
    };
    async function verifierLargeur(url) {
      const largeur = await p.evaluate(() => [innerWidth, document.documentElement.scrollWidth]);
      if (largeur[1] > largeur[0] + 1) debords.push([url, ...largeur]);
    }
    const pause = () =>
      p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    for (const url of ['', ...domaines.map((d) => '?domaine=' + d.id)]) {
      await aller(url);
      for (const [width, height] of [
        [320, 568],
        [360, 640],
        [375, 667],
        [390, 844],
        [412, 915],
        [480, 800],
        [540, 720],
        [600, 768],
        [768, 1024],
        [820, 650],
        [1024, 600],
        [1280, 720],
        [1366, 768],
        [1440, 900],
        [1920, 1080],
      ]) {
        await p.setViewportSize({ width, height });
        await pause();
        await verifierLargeur(url);
        const z = await p.evaluate(() => [
          document.querySelector('.ec-premier')?.dataset.serre,
          document.querySelector('.ec-grille')?.getBoundingClientRect().bottom,
        ]);
        if (z[1] > height + 1) serre.push([url, width, height, z]);
      }
    }
    await p.setViewportSize({ width: 320, height: 568 });
    for (const d of [null, ...domaines]) {
      const chemin = d ? '?domaine=' + d.id : '';
      await aller(chemin);
      await pause();
      assert.equal(await p.locator('.ec-carte').count(), 6);
      const bas = await p.locator('.ec-grille').evaluate((grille) => grille.getBoundingClientRect().bottom);
      assert.ok(bas <= 569, 'Au premier chargement mobile ' + chemin + ' : ' + bas);
    }
    await p.setViewportSize({ width: 320, height: 680 });
    for (const url of [
      '',
      '?glossaire',
      '?bibliographie',
      '?guide',
      ...domaines.map((d) => '?domaine=' + d.id),
    ]) {
      await aller(url);
      await verifierLargeur(url);
      await p.evaluate(() => (document.documentElement.style.fontSize = '200%'));
      await pause();
      await verifierLargeur(url + ' à 200 %');
    }
    for (const f of fiches) {
      await aller('?fiche=' + f.id);
      const reponse = await p.evaluate(() => {
        document.querySelector('.methode').open = true;
        return {
          erreur: document.querySelector('#erreur')?.textContent,
          n: document.querySelectorAll('.mesures dd').length,
          valeurs: document.querySelector('#calcul')?.textContent,
          depasse: [...document.querySelectorAll('.figure svg text')]
            .filter((e) => {
              const b = e.getBBox(),
                v = e.ownerSVGElement.viewBox.baseVal;
              return (
                b.x < v.x - 2 ||
                b.x + b.width > v.x + v.width + 2 ||
                b.y < v.y - 2 ||
                b.y + b.height > v.y + v.height + 2
              );
            })
            .map((e) => e.textContent),
        };
      });
      if (reponse.erreur || !reponse.n || /NaN|undefined|Infinity/.test(reponse.valeurs))
        erreurs.push([f.id, reponse.erreur, reponse.n]);
      if (reponse.depasse.length) svg.push([f.id, reponse.depasse]);
      await verifierLargeur(f.id);
      await p.evaluate(() => (document.documentElement.style.fontSize = '200%'));
      await verifierLargeur(f.id + ' à 200 %');
    }
    console.log(JSON.stringify({ fiches: fiches.length, erreurs, debords, serre, svg }));
    await p.setViewportSize({ width: 1280, height: 840 });
    await aller('');
    await p.fill('#recherche', 'rapport de vraisemblance');
    assert.match(await p.innerText('#reponses'), /Statistiques/);
    assert.match(await p.innerText('#reponses'), /Probabilités/);
    await p.press('#recherche', 'Enter');
    assert.match(await p.innerText('h1'), /diagnostique/);
    await p.fill('#champ-vp', '90');
    await p.click('.methode summary');
    const mot = p.locator('.methode .mot').first();
    await mot.click({ timeout: 2000 });
    await p.waitForSelector('#definition[open]');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#definition', { state: 'hidden' });
    await pause();
    assert.equal(await p.inputValue('#champ-vp'), '90');
    assert.ok(await p.locator('.methode').evaluate((e) => e.open));
    assert.ok(await mot.evaluate((e) => document.activeElement === e));
    await mot.click();
    await p.goBack();
    await pause();
    assert.ok(!(await p.locator('#definition').isVisible()));
    await p.fill('#champ-vp', '-1');
    assert.ok(await p.locator('#erreur').isVisible());
    assert.equal(await p.locator('.mesures dd').count(), 0);
    await p.click('button[type=reset]');
    await pause();
    assert.equal(await p.inputValue('#champ-vp'), '180');
    await p.fill('#champ-vp', '95');
    await p.click('.outils a[href*="glossaire"]');
    await p.fill('#filtre', 'multicolinéarité');
    const entree = p.locator('[data-cle="multicolinearite"]');
    assert.ok(await entree.isVisible());
    assert.match(await entree.locator('summary').innerText(), /Machine learning/);
    await p.goBack();
    await pause();
    assert.equal(await p.inputValue('#champ-vp'), '95');
    assert.ok(await p.locator('.methode').evaluate((e) => e.open));
    await aller('taille_effet.html');
    await p.fill('#champ-m1', '107,5');
    assert.equal(await p.locator('dd').first().textContent(), '0');
    await p.fill('#champ-n1', '2,5');
    assert.ok(await p.locator('#erreur').isVisible());
    await p.click('button[type=reset]');
    await pause();
    assert.equal(await p.locator('dd').first().textContent(), '-0,5');
    await p.evaluate(() => window.scrollTo(0, 600));
    await pause();
    assert.equal(await p.locator('header').evaluate((el) => el.getBoundingClientRect().top), 0);
    {
      for (const url of ['', '?fiche=performance-diagnostique', '?fiche=ml-biais-variance', '?glossaire']) {
        await aller(url);
        await p.addScriptTag({ path: process.env.AXE || require.resolve('axe-core/axe.min.js') });
        const v = await p.evaluate(async () =>
          (await window.axe.run()).violations.map((v) => [v.id, v.nodes.length, v.nodes[0].target]),
        );
        if (v.length) axe.push([url, v]);
      }
      console.log('axe', JSON.stringify(axe));
    }
    assert.deepEqual(axe, []);
    assert.deepEqual(erreurs, []);
    assert.deepEqual(debords, []);
    assert.deepEqual(serre, []);
    assert.deepEqual(svg, []);
    console.log('Navigation, calculs, affichage et retour vérifiés.');
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
