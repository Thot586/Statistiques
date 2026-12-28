import { nombre } from './catalogue.mjs';
import { typographier } from './typographie.mjs';

export const esc = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const local = (v) => String(v).replace('.', ',');
function controle(c) {
  const id = 'champ-' + c.id;
  const commun = `id="${id}" name="${c.id}" aria-describedby="erreur" required`;
  let champ;
  if (c.type === 'select')
    champ =
      `<select class="lx-champ" ${commun}>` +
      c.options
        .map(
          ([val, nom]) =>
            `<option value="${esc(val)}" ${String(val) === String(c.valeur) ? 'selected' : ''}>${esc(nom)}</option>`,
        )
        .join('') +
      '</select>';
  else if (c.type === 'range')
    champ = `<input type="range" ${commun} value="${c.valeur}" min="${c.min}" max="${c.max}" step="${c.pas ?? 1}">`;
  else if (c.type === 'text')
    champ = `<textarea rows="${Math.max(2, String(c.valeur).split('\n').length)}" spellcheck="false" class="lx-champ" ${commun}>${esc(c.valeur)}</textarea>`;
  else
    champ = `<input type="text" inputmode="${c.pas === 1 && c.min >= 0 ? 'numeric' : 'decimal'}" class="lx-champ" ${commun} value="${esc(local(c.valeur))}">`;
  return `<div class="champ ${c.type === 'number' ? '' : 'large'}"><label for="${id}">${esc(c.label)}</label>
    ${c.type === 'range' ? '<output for="' + id + '">' + local(c.valeur) + '</output>' : ''}${champ}<span class="papier"></span></div>`;
}
// Un mot ou un nombre de plus de 9 signes ne tient pas dans une demi-largeur au téléphone.
const longue = (v) =>
  String(v)
    .replaceAll(' %', '\u00a0%')
    .split(' ')
    .some((mot) => mot.length > 9);
export function atelier(f) {
  if (!f.atelier) return '';
  return `<section id="atelier-fiche" tabindex="-1" class="atelier" aria-label="Calcul interactif">
    <form class="lx-carte panneau" autocomplete="off" novalidate>
      <div class="entete"><h2>À vous d’essayer</h2><button class="lx-touche lx-touche--petite" type="reset">Réinitialiser</button></div>
      <div class="champs">${f.atelier.champs.map(controle).join('')}</div>
      <p class="lx-creux lx-creux--garde" hidden id="erreur" role="alert"></p>
      <p class="note">Les résultats changent à chaque saisie. Vos valeurs restent dans cet onglet.</p>
    </form>
    <section class="lx-carte lx-carte--grande panneau" aria-labelledby="calcul-titre">
      <div class="entete"><h2 id="calcul-titre">Résultats</h2><button class="lx-touche lx-touche--petite" type="button" id="imprimer">Imprimer</button></div>
      <div id="calcul" role="status" aria-atomic="true"></div>
      <div class="figure"></div>
    </section>
  </section>`;
}
export function installerAtelier(f) {
  const form = document.querySelector('.atelier form');
  if (!form) return;
  const erreur = form.querySelector('#erreur'),
    calcul = document.querySelector('#calcul'),
    figure = document.querySelector('.figure');
  function maj() {
    const etat = {};
    erreur.hidden = true;
    erreur.textContent = '';
    let erreurChamp;
    for (const c of f.atelier.champs) {
      const el = form.elements.namedItem(c.id);
      el.removeAttribute('aria-invalid');
      const contenu =
        c.type === 'select'
          ? el.selectedOptions[0].textContent
          : c.type === 'range'
            ? local(el.value)
            : el.value;
      el.parentElement.querySelector('.papier').textContent = contenu;
      if (c.type === 'range') el.parentElement.querySelector('output').textContent = contenu;
      try {
        etat[c.id] = ['text', 'select'].includes(c.type) ? el.value : nombre(el.value, c);
        if (String(etat[c.id]).trim() === '') throw Error('Complétez « ' + c.label + ' ».');
      } catch (err) {
        el.setAttribute('aria-invalid', 'true');
        erreurChamp ??= err;
      }
    }
    try {
      if (erreurChamp) throw erreurChamp;
      const r = f.atelier.calcul(etat);
      // Avec un repère, la première mesure est le résultat principal.
      calcul.innerHTML =
        '<dl class="mesures">' +
        r.resultats
          .map(([label, valeur], i) => {
            const repere = i === 0 ? r.repere : '';
            return (
              '<div class="lx-creux' +
              (repere ? ' principale' : longue(valeur) ? ' longue' : '') +
              '"><dt>' +
              esc(label) +
              '</dt><dd>' +
              esc(valeur) +
              '</dd>' +
              (repere ? '<dd class="repere">' + esc(repere) + '</dd>' : '') +
              '</div>'
            );
          })
          .join('') +
        '</dl><p>' +
        esc(r.lecture) +
        '</p>';
      // Les figures sont produites par les fonctions locales, à partir de valeurs validées.
      figure.innerHTML = r.figure || '';
      for (const table of figure.querySelectorAll('table')) {
        const wrap = document.createElement('div');
        wrap.className = 'defilement';
        wrap.tabIndex = 0;
        wrap.setAttribute('role', 'region');
        wrap.setAttribute('aria-label', table.caption?.textContent || 'Tableau de résultats');
        table.replaceWith(wrap);
        wrap.append(table);
      }
    } catch (err) {
      calcul.textContent = 'Corrigez la saisie pour afficher le calcul.';
      figure.replaceChildren();
      erreur.textContent = err.message;
      erreur.hidden = false;
    }
    typographier(form.closest('.atelier'));
  }
  form.addEventListener('input', maj);
  form.addEventListener('change', maj);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    maj();
  });
  form.addEventListener('reset', () => requestAnimationFrame(maj));
  document.querySelector('#imprimer').onclick = () => window.print();
  maj();
}
