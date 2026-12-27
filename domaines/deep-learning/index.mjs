import { fichesEntrainement } from './entrainement.mjs';
import { fichesVision } from './vision.mjs';
import { fichesLangage } from './langage.mjs';
import { ficheGradientsIntegres } from './attributions.mjs';

export const fiches = [
  ...fichesEntrainement,
  ...fichesVision.slice(0, 2),
  ...fichesLangage,
  ficheGradientsIntegres,
  fichesVision[2],
];

export const sources = {
  'dl-lecun-nature': {
    texte: 'LeCun, Y., Bengio, Y., & Hinton, G. (2015). Deep learning. Nature, 521(7553), 436–444.',
    url: 'https://doi.org/10.1038/nature14539',
  },
  'dl-rumelhart': {
    texte:
      'Rumelhart, D. E., Hinton, G. E., & Williams, R. J. (1986). Learning representations by back-propagating errors. Nature, 323(6088), 533–536.',
    url: 'https://doi.org/10.1038/323533a0',
  },
  'dl-dropout': {
    texte:
      'Srivastava, N., Hinton, G., Krizhevsky, A., Sutskever, I., & Salakhutdinov, R. (2014). Dropout: A simple way to prevent neural networks from overfitting. Journal of Machine Learning Research, 15(56), 1929–1958.',
    url: 'https://jmlr.org/papers/v15/srivastava14a.html',
  },
  'dl-lecun-ieee': {
    texte:
      'LeCun, Y., Bottou, L., Bengio, Y., & Haffner, P. (1998). Gradient-based learning applied to document recognition. Proceedings of the IEEE, 86(11), 2278–2324.',
    url: 'https://doi.org/10.1109/5.726791',
  },
  'dl-coco': {
    texte:
      'Lin, T.-Y., Maire, M., Belongie, S., Hays, J., Perona, P., Ramanan, D., Dollár, P., & Zitnick, C. L. (2014). Microsoft COCO: Common objects in context. In Computer vision: ECCV 2014 (pp. 740–755). Springer.',
    url: 'https://doi.org/10.1007/978-3-319-10602-1_48',
  },
  'dl-coco-eval': {
    texte: 'COCO Consortium. (s. d.). Detection evaluation. COCO.',
    url: 'https://cocodataset.org/dataset/detection-eval.htm',
  },
  'dl-vaswani': {
    texte:
      'Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, Ł., & Polosukhin, I. (2017). Attention is all you need. Advances in Neural Information Processing Systems, 30, 5998–6008.',
    url: 'https://proceedings.neurips.cc/paper/2017/hash/3f5ee243547dee91fbd053c1c4a845aa-Abstract.html',
  },
  'dl-kudo': {
    texte:
      'Kudo, T., & Richardson, J. (2018). SentencePiece: A simple and language independent subword tokenizer and detokenizer for neural text processing. In Proceedings of the 2018 Conference on Empirical Methods in Natural Language Processing: System Demonstrations (pp. 66–71). Association for Computational Linguistics.',
    url: 'https://doi.org/10.18653/v1/D18-2012',
  },
  'dl-brown': {
    texte:
      'Brown, T. B., Mann, B., Ryder, N., Subbiah, M., Kaplan, J., Dhariwal, P., Neelakantan, A., Shyam, P., Sastry, G., Askell, A., Agarwal, S., Herbert-Voss, A., Krueger, G., Henighan, T., Child, R., Ramesh, A., Ziegler, D., Wu, J., Winter, C., … Amodei, D. (2020). Language models are few-shot learners. Advances in Neural Information Processing Systems, 33, 1877–1901.',
    url: 'https://proceedings.neurips.cc/paper/2020/hash/1457c0d6bfcb4967418bfb8ac142f64a-Abstract.html',
  },
  'dl-sundararajan': {
    texte:
      'Sundararajan, M., Taly, A., & Yan, Q. (2017). Axiomatic attribution for deep networks. In Proceedings of the 34th International Conference on Machine Learning (pp. 3319–3328). PMLR.',
    url: 'https://proceedings.mlr.press/v70/sundararajan17a.html',
  },
  'dl-selvaraju': {
    texte:
      'Selvaraju, R. R., Cogswell, M., Das, A., Vedantam, R., Parikh, D., & Batra, D. (2017). Grad-CAM: Visual explanations from deep networks via gradient-based localization. In Proceedings of the IEEE International Conference on Computer Vision (pp. 618–626). IEEE.',
    url: 'https://openaccess.thecvf.com/content_ICCV_2017/html/Selvaraju_Grad-CAM_Visual_Explanations_ICCV_2017_paper.html',
  },
  'dl-adebayo': {
    texte:
      'Adebayo, J., Gilmer, J., Muelly, M., Goodfellow, I., Hardt, M., & Kim, B. (2018). Sanity checks for saliency maps. Advances in Neural Information Processing Systems, 31, 9505–9515.',
    url: 'https://proceedings.neurips.cc/paper_files/paper/2018/hash/294a8ed24b1ad22ec2e7efea049b8737-Abstract.html',
  },
};

export const glossaire = {
  ReLU: [
    'Activation définie par max(0,z).',
    'Elle laisse passer les valeurs positives et ramène les valeurs négatives à zéro.',
  ],
  Rétropropagation: [
    'Calcul des dérivées par composition, depuis la sortie jusqu’aux poids.',
    'C’est le calcul du gradient, que l’optimiseur utilise ensuite pour régler les poids.',
  ],
  Régularisation: [
    'Procédé destiné à améliorer le comportement hors apprentissage.',
    'Exemples : pénalisation des poids, augmentation des données, dropout et arrêt anticipé sur validation.',
  ],
  Dropout: [
    'Neutralisation aléatoire d’unités pendant l’entraînement.',
    'Le réseau utilisé à l’inférence tient compte de l’échelle attendue des activations.',
  ],
  Logit: [
    'Score d’une classe avant la sigmoïde ou le softmax.',
    'Pour un modèle binaire, une sigmoïde transforme le logit en probabilité du modèle.',
  ],
  CNN: [
    'Réseau de neurones convolutif.',
    'Il partage les poids de ses filtres sur les différentes positions de l’image ou d’un autre signal structuré.',
  ],
  IoU: [
    'Rapport entre aire d’intersection et aire d’union.',
    'Il vaut 1 pour deux régions identiques d’aire positive et 0 pour deux régions sans surface commune.',
  ],
  Attention: [
    'Moyenne pondérée de représentations selon les scores entre une requête et des clés.',
    'Le masque peut empêcher l’accès aux positions futures avant de normaliser les poids.',
  ],
  Token: [
    'Unité textuelle du vocabulaire du modèle.',
    'Selon le tokeniseur, un token peut être un mot, une partie de mot, un signe ou une suite d’octets.',
  ],
  Embedding: [
    'Représentation d’une unité par un vecteur.',
    'Les couches du réseau peuvent modifier une représentation initiale pour l’adapter au contexte.',
  ],
  Perplexité: [
    'Exponentielle de la perte logarithmique moyenne.',
    'Pour un modèle donnant toujours une distribution uniforme sur k choix, elle vaut k.',
  ],
  'Grad-CAM': [
    'Carte spatiale pondérée par les gradients d’un score cible.',
    'La carte est grossière à l’échelle de la couche convolutive utilisée et dépend du score choisi.',
  ],
  'Gradients intégrés': [
    'Attributions calculées en intégrant des dérivées depuis une référence.',
    'Leur somme reconstitue la variation de la sortie pour une intégration exacte et une fonction suffisamment régulière.',
  ],
};
