import { fmt, pct, petrole, laiton, pale, range, select, svg, txt, rect, softmax } from './figures.mjs';

export function attention({ q1, q2, position, masque }) {
  const cles = [
    [1, 0],
    [0, 1],
    [1, 1],
  ];
  const valeurs = [
    [2, 0],
    [0, 2],
    [1, 1],
  ];
  const logits = cles.map(([k1, k2], i) =>
    masque === 'causal' && i >= position ? -Infinity : (q1 * k1 + q2 * k2) / Math.SQRT2,
  );
  const poids = softmax(logits);
  const sortie = [0, 1].map((j) => valeurs.reduce((somme, v, i) => somme + v[j] * poids[i], 0));
  const figure = svg(
    'Poids affectés à chacune des trois valeurs. Les positions masquées ont un poids nul.',
    txt(105, 25, 'Poids d’attention') +
      poids
        .map((p, i) => {
          const y = 44 + 36 * i;
          return (
            txt(97, y + 15, `Position ${i + 1}`, 'end') +
            rect(105, y, 226, 22, pale) +
            rect(105, y, 226 * p, 22, petrole) +
            txt(340, y + 15, logits[i] === -Infinity ? 'masquée' : pct(p))
          );
        })
        .join('') +
      txt(105, 176, `Sortie : (${sortie.map(fmt).join(' ; ')})`),
    420,
    195,
  );
  return {
    resultats: [
      ['Scores avant softmax', logits.map((v) => (v === -Infinity ? 'masqué' : fmt(v))).join(' · ')],
      ['Poids normalisés', poids.map(pct).join(' · ')],
      ['Vecteur de sortie', `(${sortie.map(fmt).join(' ; ')})`],
    ],
    lecture:
      'Les scores dépendent de la requête et des clés. Leur softmax donne des poids de somme 1. Le masque causal met à zéro les poids des positions futures.',
    figure,
  };
}

const fusions = [
  ['b', 'o', 'bo'],
  ['bo', 'n', 'bon'],
  ['j', 'o', 'jo'],
  ['jo', 'u', 'jou'],
  ['jou', 'r', 'jour'],
  ['bon', 'jour', 'bonjour'],
  ['▁', 'bonjour', '▁bonjour'],
  ['▁', 'bon', '▁bon'],
];
const base = ['▁', 'b', 'o', 'n', 'j', 'u', 'r', 's'];
const vocabulaire = [...base, ...fusions.map(([, , fusion]) => fusion)];
const exemples = ['bonjour bon', 'bon bonjour', 'bonjour jour', 'bonjour bonbons'];

export function tokenisation({ phrase, nFusions }) {
  const texte = exemples[Number(phrase)];
  const mots = texte.split(' ').map((mot) => ['▁', ...mot]);
  const sequences = fusions.slice(0, nFusions).reduce(
    (actuelles, [gauche, droite, fusion]) =>
      actuelles.map((tokens) => {
        const suivants = [];
        for (let i = 0; i < tokens.length; i += 1) {
          if (tokens[i] === gauche && tokens[i + 1] === droite) {
            suivants.push(fusion);
            i += 1;
          } else {
            suivants.push(tokens[i]);
          }
        }
        return suivants;
      }),
    mots,
  );
  const tokens = sequences.flat();
  const ids = tokens.map((token) => vocabulaire.indexOf(token));
  const embeddings = ids.map((id) => [(id % 5) - 2, (Math.floor(id / 3) % 5) - 2]);
  const nLignes = Math.ceil(tokens.length / 4);
  const figure = svg(
    'Chaque fragment est associé à un identifiant dans ce vocabulaire pédagogique.',
    txt(21, 24, 'Fragments et identifiants') +
      tokens
        .map((token, i) => {
          const x = 20 + (i % 4) * 100;
          const y = 38 + Math.floor(i / 4) * 46;
          return (
            rect(x, y, 92, 40, pale, petrole) +
            txt(x + 46, y + 15, token, 'middle') +
            txt(x + 46, y + 32, `ID ${ids[i]}`, 'middle', 11)
          );
        })
        .join(''),
    430,
    48 + nLignes * 46,
  );
  return {
    resultats: [
      ['Nombre de tokens', fmt(tokens.length)],
      ['Séquence', tokens.join(' · ')],
      ['Identifiants', ids.join(' · ')],
      ['Vecteurs d’une table illustrative', embeddings.map((v) => `(${v.join(' ; ')})`).join(' · ')],
    ],
    lecture:
      'Le signe ▁ représente une frontière de mot dans cet exemple. Chaque identifiant sélectionne une ligne de la table des embeddings, que les couches suivantes peuvent contextualiser.',
    figure,
  };
}

const motsSortie = ['fin', 'vite', 'ici'];
const sequence = [
  { logits: [2, 1, 0], cible: 0 },
  { logits: [0, 1, 2], cible: 2 },
  { logits: [1, 2, 0], cible: 1 },
];

export function langage({ temperature, top, tirage }) {
  const probabilites = sequence.map(({ logits }) => softmax(logits.map((l) => l / temperature)));
  const p = probabilites[0];
  const sommeTop = p.slice(0, top).reduce((somme, valeur) => somme + valeur, 0);
  const echantillon = p.map((valeur, i) => (i < top ? valeur / sommeTop : 0));
  const entropie =
    -sequence.reduce((somme, { cible }, i) => somme + Math.log(probabilites[i][cible]), 0) / sequence.length;
  const u = tirage / 100;
  let cumul = 0;
  let choisi = top - 1;
  for (let i = 0; i < top; i += 1) {
    cumul += echantillon[i];
    if (u < cumul) {
      choisi = i;
      break;
    }
  }
  const figure = svg(
    'Comparaison des probabilités du prochain token avant et après filtrage des candidats.',
    txt(88, 23, 'Complète (pétrole) · après top-k (laiton)') +
      p
        .map((valeur, i) => {
          const y = 40 + i * 52;
          return (
            txt(78, y + 23, motsSortie[i], 'end') +
            rect(90, y, 260 * valeur, 16, petrole) +
            rect(90, y + 19, 260 * echantillon[i], 16, laiton) +
            txt(360, y + 14, pct(valeur)) +
            txt(360, y + 33, pct(echantillon[i]))
          );
        })
        .join(''),
    425,
    192,
  );
  return {
    resultats: [
      ['Probabilités avant top-k', p.map(pct).join(' · ')],
      ['Probabilités pour le tirage', echantillon.map(pct).join(' · ')],
      ['Token tiré', motsSortie[choisi]],
      ['Entropie croisée moyenne (nats)', fmt(entropie)],
      ['Perplexité sur les trois cibles', fmt(Math.exp(entropie))],
    ],
    lecture:
      'La température modifie l’écart entre les probabilités, et donc la perplexité. Le filtre top-k ne change que le tirage. Ici, les mots attendus sont les plus probables : baisser la température baisse la perplexité, sans améliorer le modèle.',
    figure,
  };
}

export const fichesLangage = [
  {
    id: 'dl-attention',
    titre: 'Attention et Transformer',
    situation: 'Voir comment une requête mélange des informations à différentes positions.',
    mots: [
      'Transformer',
      'attention',
      'autoattention',
      'self-attention',
      'Q K V',
      'multi-têtes',
      'masque causal',
      'encodage positionnel',
    ],
    resume:
      'Une requête compare sa représentation aux clés, puis les valeurs correspondantes sont agrégées par moyenne pondérée. Plusieurs têtes peuvent effectuer ces opérations dans différentes projections.',
    formule: 'Attention(Q,K,V) = softmax(QKᵀ/√dₖ + M) V, avec M = −∞ pour une position interdite.',
    etapes: [
      'Pour q = (1,0) et les clés (1,0), (0,1), (1,1), les scores de produit scalaire divisés par √2 valent environ 0,707, 0 et 0,707.',
      'À la position 2 avec masque causal, la position 3 est interdite. Après softmax, les poids valent environ 0,67, 0,33 et 0.',
      'La moyenne pondérée des valeurs (2,0), (0,2) et (1,1) donne environ (1,34, 0,66). Le masque est appliqué avant le softmax.',
    ],
    limite:
      'L’atelier montre une seule requête et une seule tête. Les Transformers ajoutent notamment projections apprises, résidus, normalisation et traitement de l’ordre des positions. Une attention dense forme un tableau de scores de taille quadratique en longueur.',
    fait: 'Vaswani et ses collègues ont introduit le Transformer en 2017, avec des résultats sur deux tâches de traduction automatique et un entraînement plus parallélisable que les modèles récurrents comparés.',
    refs: ['dl-vaswani'],
    liens: ['dl-tokenisation', 'dl-langage', 'dl-reseau'],
    atelier: {
      champs: [
        range('q1', 'Composante q₁', 1, -3, 3, 0.1),
        range('q2', 'Composante q₂', 0, -3, 3, 0.1),
        range('position', 'Position de la requête', 2, 1, 3),
        select('masque', 'Type de masque', 'causal', [
          ['causal', 'Causal'],
          ['ouvert', 'Aucun'],
        ]),
      ],
      calcul: attention,
    },
  },
  {
    id: 'dl-tokenisation',
    titre: 'Tokenisation et embeddings',
    situation: 'Voir comment une phrase devient une suite d’identifiants et de vecteurs.',
    mots: [
      'token',
      'tokeniseur',
      'sous-mots',
      'BPE',
      'Unigram',
      'SentencePiece',
      'embedding',
      'NLP',
      'traitement automatique du langage',
    ],
    resume:
      'Le tokeniseur découpe le texte en unités du vocabulaire. Une table d’embeddings transforme chaque identifiant en vecteur qui devient l’entrée du réseau.',
    formule:
      'Pour un vocabulaire de taille V et des vecteurs de taille d, E ∈ ℝ^(V×d). Le token d’identifiant i utilise la ligne E[i,:].',
    etapes: [
      'La phrase « bonjour bon » commence en caractères dans le jouet. Le signe ▁ précède chaque mot.',
      'Appliquez six fusions dans leur ordre. Les suites b + o puis bo + n forment bon. Les fusions de jour puis bon + jour donnent ▁ · bonjour · ▁ · bon.',
      'Avec les huit fusions, on obtient ▁bonjour et ▁bon, d’identifiants 14 et 15 dans ce vocabulaire. Chaque identifiant donne un vecteur de la table illustrative.',
    ],
    limite:
      'Le jeu de fusions et les vecteurs sont choisis à la main. Apprenez ou choisissez le tokeniseur sur les données d’apprentissage. Documentez la normalisation Unicode, les symboles spéciaux, la longueur, les tokens inconnus et le comportement dans les langues concernées.',
    fait: 'Kudo et Richardson ont présenté en 2018 SentencePiece, qui apprend des modèles de segmentation de sous-mots directement à partir de phrases brutes, avec des variantes BPE et unigramme.',
    refs: ['dl-kudo'],
    liens: ['dl-attention', 'dl-langage'],
    atelier: {
      champs: [
        select(
          'phrase',
          'Phrase',
          '0',
          exemples.map((v, i) => [String(i), v]),
        ),
        range('nFusions', 'Nombre de règles de fusion appliquées', 8, 0, 8),
      ],
      calcul: tokenisation,
    },
  },
  {
    id: 'dl-langage',
    titre: 'Prédiction du prochain token',
    situation: 'Relier probabilités, perplexité, température et choix de décodage.',
    mots: [
      'NLP',
      'modèle de langage',
      'LLM',
      'autorégressif',
      'perplexité',
      'cross-entropy',
      'top-k',
      'softmax',
      'langage',
      'décodage',
    ],
    resume:
      'Un modèle autorégressif estime une distribution du prochain token à partir du contexte. La perplexité résume la probabilité des tokens observés. La température et le filtrage servent à régler la génération.',
    formule: 'pᵢ = exp(sᵢ/T)/Σⱼ exp(sⱼ/T). Perplexité = exp[−(1/n)Σₜ log p(yₜ | x₍<ₜ₎)].',
    etapes: [
      'Pour les logits [2, 1, 0] à T = 1, le softmax donne environ [0,665, 0,245, 0,090].',
      'Si le premier token est la cible, la perte vaut −ln(0,665) ≈ 0,408 nat et la perplexité correspondant à ce seul token vaut environ 1,503.',
      'En top-k = 2, le troisième token est retiré et les deux premiers sont renormalisés, environ [0,731, 0,269, 0]. Le tirage peut alors choisir l’un des deux premiers.',
    ],
    limite:
      'Comparez des perplexités obtenues sur les mêmes données et avec la même unité de segmentation. Pour une tâche en aval, ajoutez des évaluations adaptées à l’usage, par exemple précision sur une liste de réponses, qualité de traduction, ou exactitude factuelle évaluée indépendamment.',
    fait: 'Brown et ses collègues ont évalué en 2020 GPT-3, un modèle autorégressif de 175 milliards de paramètres, en donnant des exemples dans le contexte sans ajuster les poids. Les résultats variaient selon les tâches.',
    refs: ['dl-brown'],
    liens: ['dl-tokenisation', 'dl-attention', 'ml-calibration', 'math-entropie'],
    atelier: {
      champs: [
        range('temperature', 'Température T', 1, 0.1, 3, 0.1),
        range('top', 'Candidats conservés (top-k)', 2, 1, 3),
        range('tirage', 'Valeur de tirage (%)', 50, 0, 99),
      ],
      calcul: langage,
    },
  },
];
