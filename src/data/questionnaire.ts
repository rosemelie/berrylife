import type { CompanionKey } from '../store/useStore';

type Cle = CompanionKey;
/** Pour chaque phrase : qui gagne des points avec « Toujours » (h), et qui en gagne avec « Jamais » (b). */
const ECHELLES: { h?: Cle[]; b?: Cle[] }[] = [
  { h: ['memelou', 'malika', 'mure'], b: ['berry', 'cherry'] },
  { h: ['memelou', 'mure'] },
  { h: ['berry', 'cherry'] },
  { h: ['berry'], b: ['cherry'] },
  { h: ['memelou', 'mure'], b: ['berry', 'malika'] },
  { h: ['malika', 'mure'] },
  { b: ['berry', 'cherry'] },
  { h: ['malika'] },
  { h: ['memelou', 'mure'] },
  // Les hauts et les bas, et le rapport à la nourriture, ne changent pas le compagnon.
  {}, {},
];
/** Pour chaque question à choix : l'icône de la réponse, et qui gagne des points. */
export const CHOIX: { icone: string; pour: Cle[] }[][] = [
  // Aline attend encore son caractère : sa réponse ne donne de points à personne.
  [{ icone: 'coeur', pour: ['berry', 'olive'] }, { icone: 'soleil', pour: ['cherry', 'memelou'] }, { icone: 'rire', pour: ['mure'] }, { icone: 'nuage', pour: ['malika', 'olive'] }, { icone: 'pousse', pour: [] }, { icone: 'cle', pour: ['cherry', 'berry'] }],
  [{ icone: 'maison', pour: ['berry', 'cherry'] }, { icone: 'papillon', pour: ['mure'] }, { icone: 'cadenas', pour: ['malika', 'olive'] }, { icone: 'soleilnuage', pour: ['memelou'] }],
  [{ icone: 'lune', pour: ['malika', 'olive'] }, { icone: 'neutre', pour: ['berry', 'cherry'] }, { icone: 'pluie', pour: ['memelou', 'mure'] }, { icone: 'soleilnuage', pour: [] }],
  [{ icone: 'cerises', pour: ['berry', 'cherry'] }, { icone: 'piles', pour: ['malika', 'olive'] }, { icone: 'loupe', pour: ['memelou'] }],
  [{ icone: 'eclair', pour: ['memelou'] }, { icone: 'pile', pour: ['cherry', 'mure'] }, { icone: 'tourbillon', pour: ['malika', 'olive'] }, { icone: 'soleilnuage', pour: ['berry'] }],
];
/** La question « énergie physique et mentale » : une seule réponse, et c’est elle qui décide des jauges séparées. */
export const QUESTION_ENERGIE = 3;
export const NB_ECHELLES = ECHELLES.length;
export const NB_QUESTIONS = NB_ECHELLES + CHOIX.length;

export interface Reponses {
  /** De 0 (jamais) à 4 (toujours). Rien : « je ne sais pas ». */
  echelles: (number | undefined)[];
  choix: number[][];
}

const TOUS: Cle[] = ['cherry', 'berry', 'memelou', 'malika', 'mure', 'olive'];
const POIDS = 4;

/** Le compagnon qui a la plus grande part de ses points possibles, sur les questions répondues. Sans réponse : Chérie. */
export function trouverCompagnon({ echelles, choix }: Reponses): Cle {
  const eus = Object.fromEntries(TOUS.map(k => [k, 0])) as Record<Cle, number>;
  const possibles = { ...eus };
  ECHELLES.forEach(({ h = [], b = [] }, i) => {
    const v = echelles[i];
    if (v === undefined) return;
    h.forEach(k => { eus[k] += v; possibles[k] += 4; });
    b.forEach(k => { eus[k] += 4 - v; possibles[k] += 4; });
  });
  CHOIX.forEach((options, q) => {
    const pris = choix[q] ?? [];
    if (!pris.length) return;
    options.forEach(({ pour }, i) => pour.forEach(k => { possibles[k] += POIDS; if (pris.includes(i)) eus[k] += POIDS; }));
  });
  const part = (k: Cle) => (possibles[k] ? eus[k] / possibles[k] : 0);
  return TOUS.reduce((mieux, k) => (part(k) > part(mieux) ? k : mieux), 'cherry');
}

export type Confort = 'cloche' | 'lune' | 'escargot' | 'coeurs' | 'tel' | 'livre';
export const CONFORTS: Confort[] = ['cloche', 'lune', 'escargot', 'coeurs', 'tel', 'livre'];

/** Les conforts à activer d'après les réponses. L'écran tout calme n'en fait pas partie : il a déjà été choisi à l'inscription. */
export function confortsConseilles(fonctionnements: string[], { echelles, choix }: Reponses): Confort[] {
  const a = (...ids: string[]) => ids.some(id => fonctionnements.includes(id));
  const fort = (i: number) => (echelles[i] ?? 0) >= 3;
  return CONFORTS.filter(cle => ({
    cloche: a('tdah', 'burnout') || fort(6),
    lune: false,
    escargot: a('autisme', 'anxiete') || fort(7),
    coeurs: choix[QUESTION_ENERGIE]?.length ? choix[QUESTION_ENERGIE].includes(1) : a('fatigue', 'burnout'),
    tel: a('tdah'),
    livre: a('dyslexie'),
  })[cle]);
}
