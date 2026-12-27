// Typographie française du texte affiché : espaces insécables et signe moins.
// La saisie, les scripts et les attributs restent tels quels.

export const typo = (texte) =>
  String(texte)
    .replace(/ (?=[?!:;»%])/g, '\u00a0')
    .replace(/« /g, '«\u00a0')
    .replace(/(?<=^|[\s([=])-(?=\d)/g, '\u2212');

const EXCLUS = 'input,textarea,select,option,script,style';

export function typographier(racine) {
  if (!racine) return;
  const parcours = racine.ownerDocument.createTreeWalker(racine, 4 /* NodeFilter.SHOW_TEXT */);
  for (let noeud = parcours.nextNode(); noeud; noeud = parcours.nextNode()) {
    if (noeud.parentElement?.closest(EXCLUS)) continue;
    const texte = typo(noeud.data);
    if (texte !== noeud.data) noeud.data = texte;
  }
}
