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

/** Espaces insécables : « ! » et « ? » ne se retrouvent jamais seuls au début d'une ligne. */
export const espacesInsecables = (texte: string) =>
  texte.trim().replace(/[ \t]+([!?:;»])/g, '\u00A0$1').replace(/«[ \t]+/g, '«\u00A0');

/**
 * Coupe un long texte en plusieurs bulles, à la fin d'une phrase si possible, sinon entre
 * deux mots. À ne jamais utiliser pour un message de sécurité, qui s'affiche entier.
 */
export function decouperTexte(texte: string, max = MAX): string[] {
  const propre = espacesInsecables(texte.replace(/[ \t\r\n]+/g, ' '));
  if (!propre) return [];
  const phrases = (propre.match(/.+?(?:[.!?…]+[»")]*(?= |$)|$)/g) ?? [propre]).map(p => p.trim());
  return colle(phrases.flatMap(p => (p.length > max ? colle(p.split(' '), max) : [p])), max);
}
