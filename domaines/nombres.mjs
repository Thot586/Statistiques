// Un arrondi peut laisser un signe devant zéro : « −0 » s'affiche « 0 ».
export const sansZeroNegatif = (texte) => texte.replace(/^[-−](?=0(?:,0+)?(?:\s?%)?$)/u, '');
