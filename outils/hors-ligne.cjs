// Construit une édition autonome. Les notices et les polices accompagnent le fichier.
const fs = require('node:fs');
const { join, dirname, extname } = require('node:path');
const esbuild = require('esbuild');
const assert = require('node:assert/strict');

const sortie = process.argv[2];
if (!sortie || extname(sortie) !== '.html') throw Error('Indiquez un nouveau fichier .html en argument.');
const lire = (nom) => fs.readFileSync(nom, 'utf8');
const types = { '.mp4': 'video/mp4', '.vtt': 'text/vtt', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const donnee = (nom) => 'data:' + types[extname(nom)] + ';base64,' + fs.readFileSync(nom).toString('base64');
const medias = {};
// Les grandes images restent dans le dépôt : la page n’affiche que les petites.
for (const dossier of ['films', 'illustrations/petites']) {
  for (const nom of fs.readdirSync(dossier)) {
    if (types[extname(nom)]) medias[dossier + '/' + nom] = donnee(join(dossier, nom));
  }
}
const js = esbuild.buildSync({
  entryPoints: ['assets/site.mjs'],
  bundle: true,
  format: 'esm',
  write: false,
  charset: 'utf8',
}).outputFiles[0].text;
const icones = lire('vendor/socle/pictos.svg').match(/<symbol id="(?:loupe|graphique)"[\s\S]*?<\/symbol>/g);
assert.equal(icones.length, 2);
const notices = [
  'LICENSE',
  'REGISTRE.md',
  'vendor/socle/polices/LICENCE-jost.txt',
  'vendor/socle/polices/LICENCE-atkinson-hyperlegible-next.txt',
]
  .map(lire)
  .join('\n\n');
let doc = lire('index.html')
  .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/g, (_, nom) => {
    const css = lire(nom).replace(
      /url\((\.\/[^)]*\.woff2)\)/g,
      (_, font) => 'url(' + donnee(join(dirname(nom), font)) + ')',
    );
    return '<style>' + css + '</style>';
  })
  .replace(/<script type="module" src="assets\/site\.mjs"><\/script>/, '');
const script = 'globalThis.fichiersFenohasina=' + JSON.stringify(medias) + ';\n' + js;
doc = doc.replace(
  '</body>',
  () =>
    '<svg aria-hidden="true" width="0" height="0" style="position:absolute">' +
    icones.join('') +
    '</svg>\n' +
    '<template id="licences">' +
    notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
    '</template>\n' +
    '<script type="module">' +
    script.replace(/<\/script/gi, '<\\/script') +
    '</script>\n</body>',
);
assert.ok(!doc.includes('src="assets/'));
assert.ok(!doc.includes('<link rel="stylesheet"'));
fs.writeFileSync(sortie, doc, { flag: 'wx' });
console.log(sortie);
