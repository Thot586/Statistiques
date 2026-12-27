// Depuis la racine du site, avec Playwright, Chromium et FFmpeg (libx264).
// Les tracés sont calculés image par image. Aucun son, aucune requête réseau.
const { chromium } = require('playwright');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

function cadre({ nom, i }) {
  const ctx = document.querySelector('canvas').getContext('2d');
  const petrole = '#0f5a5e',
    brique = '#9c3a1e',
    papier = '#f6f3ec',
    encre = '#141818',
    laiton = '#e0b75e';
  const texte = (t, x, y, taille = 28, couleur = encre, gras = false, align = 'left') => {
    ctx.font =
      (gras ? '600 ' : '400 ') +
      taille +
      'px ' +
      (gras ? 'Jost Variable' : 'Atkinson Hyperlegible Next Variable') +
      ', sans-serif';
    ctx.fillStyle = couleur;
    ctx.textAlign = align;
    ctx.fillText(t, x, y);
  };
  const rect = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const nombre = (v) => v.toFixed(2).replace('.', ',');
  const temps = i / 15;
  const phase = temps < 4 ? 0 : temps < 9 ? 1 : temps < 12 ? 2 : 3;
  const transition = (deb, fin) => {
    const a = Math.max(0, Math.min(1, (temps - deb) / (fin - deb)));
    return a * a * (3 - 2 * a);
  };
  rect(0, 0, 1120, 630, papier);
  rect(0, 0, 1120, 96, petrole);
  rect(0, 96, 1120, 6, laiton);
  const titre = (t) => texte(t, 48, 63, 42, papier, true);
  const repere = (t) => texte(t, 48, 152, 29, encre);
  const ligne = (libelle, y, v, max, val, c) => {
    texte(libelle, 48, y, 28, encre, true);
    rect(325, y - 26, 565, 32, '#ddd7c9');
    rect(325, y - 26, (565 * v) / max, 32, c);
    texte(val, 1068, y, 31, c, true, 'right');
  };
  const note = (a, b) => {
    rect(0, 468, 1120, 162, '#eee8db');
    texte(a, 48, 519, 31, petrole, true);
    texte(b, 48, 566, 27);
  };
  if (nom === 'prevalence') {
    titre('Un même test, deux populations');
    const p = (20 - Math.round(15 * transition(4, 11))) / 100;
    const vp = Math.round(900 * p),
      fp = Math.round(100 * (1 - p)),
      vpp = vp / (vp + fp);
    repere('Sur 1 000 personnes, sensibilité et spécificité restent à 90 %.');
    texte('Prévalence', 48, 216, 28, encre, true);
    texte(Math.round(100 * p) + ' %', 325, 216, 38, petrole, true);
    texte('Résultats positifs', 615, 216, 28, encre, true);
    texte(String(vp + fp), 1068, 216, 38, petrole, true, 'right');
    ligne('Vrais positifs', 282, vp, 200, vp, petrole);
    ligne('Faux positifs', 350, fp, 200, fp, brique);
    texte('VPP', 48, 428, 32, encre, true);
    texte(vp + ' / ' + (vp + fp) + ' = ' + nombre(100 * vpp) + ' %', 325, 428, 40, petrole, true);
    if (phase === 0)
      note(
        'Au départ, 200 personnes sur 1 000 sont malades.',
        'Le test en repère 180. Parmi les 260 résultats positifs, 180 sont justes.',
      );
    else if (temps < 11)
      note(
        'La maladie devient plus rare dans la population.',
        'Le nombre de vrais positifs diminue. Celui des faux positifs augmente.',
      );
    else
      note(
        'À 5 %, les faux positifs sont majoritaires.',
        'Parmi les 140 résultats positifs, seuls 45 sont de vrais positifs.',
      );
  } else {
    titre('Quelle part de la moyenne garder ?');
    repere('Cible : 2    ·    Écart-type : 3    ·    4 observations    ·    Bruit : 9');
    const a = Math.round(100 * (transition(3, 8) - 0.36 * transition(10, 13))) / 100;
    const biais = 4 * (1 - a) ** 2,
      variance = 2.25 * a * a;
    texte('Poids de la moyenne', 48, 214, 28, encre, true);
    texte(Math.round(100 * a) + ' %', 415, 214, 36, petrole, true);
    ligne('Biais au carré', 280, biais, 4, nombre(biais), brique);
    ligne('Variance', 346, variance, 4, nombre(variance), petrole);
    texte('Erreur quadratique attendue', 48, 425, 31, encre, true);
    texte(nombre(biais + variance + 9), 1068, 425, 40, petrole, true, 'right');
    if (temps < 3)
      note('La prédiction vaut toujours zéro.', 'Elle ne varie pas, mais elle manque la cible de 2 unités.');
    else if (temps < 8)
      note(
        'Le poids de la moyenne augmente.',
        'Le biais diminue. La prédiction dépend davantage de l’échantillon.',
      );
    else if (temps < 10)
      note('Avec la moyenne entière, le biais vaut zéro.', 'La variance de la moyenne vaut 9 / 4 = 2,25.');
    else
      note(
        'Ici, le meilleur compromis se situe à 64 %.',
        'Erreur minimale dans cet exemple : 0,5184 + 0,9216 + 9 = 10,44.',
      );
  }
  rect(0, 620, (1120 * (i + 1)) / 240, 10, petrole);
}
(async () => {
  fs.mkdirSync('films', { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.resolve('vendor/socle/polices/polices.css')).href);
    const css = fs
      .readFileSync('vendor/socle/polices/polices.css', 'utf8')
      .replace(
        /url\(["']?(?:\.\/)?([^"')]+)["']?\)/g,
        (_, p) =>
          'url(data:font/woff2;base64,' +
          fs.readFileSync('vendor/socle/polices/' + p).toString('base64') +
          ')',
      );
    await page.setContent('<style>' + css + '</style><canvas width="1120" height="630"></canvas>');
    const polices = await page.evaluate(async () =>
      Promise.all(
        ['600 42px "Jost Variable"', '400 28px "Atkinson Hyperlegible Next Variable"'].map(
          async (f) => (await document.fonts.load(f)).length,
        ),
      ),
    );
    assert.ok(polices.every((n) => n > 0));
    for (const nom of ['prevalence', 'biais-variance']) {
      const ff = spawn(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-vcodec',
          'png',
          '-r',
          '15',
          '-i',
          '-',
          '-an',
          '-vcodec',
          'libx264',
          '-threads',
          '2',
          '-preset',
          'veryfast',
          '-crf',
          '20',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          'films/' + nom + '.mp4',
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] },
      );
      const fini = once(ff, 'close');
      for (let i = 0; i < 240; i++) {
        await page.evaluate(cadre, { nom, i });
        const data = await page.evaluate(() => document.querySelector('canvas').toDataURL().split(',')[1]);
        if (!ff.stdin.write(Buffer.from(data, 'base64'))) await once(ff.stdin, 'drain');
      }
      ff.stdin.end();
      assert.equal((await fini)[0], 0);
    }
  } finally {
    await browser.close();
  }
})();
