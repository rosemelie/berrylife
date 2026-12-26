/** Longueur qui tient sur deux lignes de bulle. */
const MAX = 60;

const colle = (morceaux: string[], max: number) => {
  const sorties: string[] = [];
  for (const m of morceaux) {
    const dernier = sorties[sorties.length - 1];
    if (dernier !== undefined && dernier.length + 1 + m.length <= max) sorties[sorties.length - 1] = `${dernier} ${m}`;
    else sorties.push(m);
  }
  return sorties;
};

/**
 * Coupe un long texte en plusieurs bulles, à la fin d'une phrase si possible, sinon entre
 * deux mots. À ne jamais utiliser pour un message de sécurité, qui s'affiche entier.
 */
export function decouperTexte(texte: string, max = MAX): string[] {
  // Espaces insécables : « ! » et « ? » ne se retrouvent jamais seuls au début d'une bulle.
  const propre = texte.trim().replace(/\s+([!?:;»])/g, '\u00A0$1').replace(/«\s+/g, '«\u00A0').replace(/[ \t\r\n]+/g, ' ');
  if (!propre) return [];
  const phrases = (propre.match(/.+?(?:[.!?…]+[»")]*(?= |$)|$)/g) ?? [propre]).map(p => p.trim());
  return colle(phrases.flatMap(p => (p.length > max ? colle(p.split(' '), max) : [p])), max);
}
