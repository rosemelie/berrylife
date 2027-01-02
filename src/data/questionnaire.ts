import type { CompanionKey } from '../store/useStore';

type Cle = CompanionKey;
/** L’ordre compte : à égalité de points, les compagnons sont proposés dans cet ordre. */
export const COMPAGNONS: Cle[] = ['cherry', 'berry', 'memelou', 'malika', 'mure', 'olive', 'aline', 'aki'];

interface Question {
  /** Points donnés (ou enlevés) à chaque compagnon choisi. 0 : la page ne sert qu’aux réglages. */
  pts: number;
  /** Nombre de réponses possibles. */
  max: number;
  /** Le compagnon de chaque réponse. */
  pour?: Cle[];
  icones?: string[];
}

export const QUESTIONS: Question[] = [
  { pts: 2, max: 2, pour: ['olive', 'mure', 'malika', 'cherry'], icones: ['coeur', 'rire', 'nuage', 'cle'] },
  { pts: 2, max: 2, pour: ['berry', 'memelou', 'aline', 'aki'], icones: ['maison', 'soleil', 'loupe', 'pousse'] },
  { pts: 2, max: 2, pour: ['olive', 'berry', 'aki', 'mure'], icones: ['lune', 'cle', 'cerises', 'rire'] },
  { pts: 2, max: 2, pour: ['malika', 'memelou', 'aline', 'cherry'], icones: ['nuage', 'eclair', 'papillon', 'soleil'] },
  { pts: 2, max: 2, pour: ['aki', 'malika', 'olive', 'aline'], icones: ['pile', 'tourbillon', 'pluie', 'neutre'] },
  { pts: 2, max: 2, pour: ['memelou', 'mure', 'berry', 'cherry'], icones: ['soleil', 'rire', 'loupe', 'eclair'] },
  // Deux choix de message.
  { pts: 3, max: 1, pour: ['olive', 'malika', 'mure', 'aki'] },
  { pts: 3, max: 1, pour: ['cherry', 'berry', 'memelou', 'aline'] },
  // « Ce qui t’agace » : enlève des points.
  { pts: -3, max: 8, pour: ['cherry', 'berry', 'memelou', 'malika', 'mure', 'olive', 'aline', 'aki'] },
  // Les réglages, sans points.
  { pts: 0, max: 5, icones: ['cloche', 'escargot', 'coeurs', 'tourbillon', 'neutre'] },
];
export const NB_QUESTIONS = QUESTIONS.length;
export const QUESTION_REGLAGES = NB_QUESTIONS - 1;
/** Les cases de la dernière page, dans l’ordre affiché. */
export const REGLAGE = { rappel: 0, calme: 1, jauges: 2, accalmie: 3, nourriture: 4 } as const;
/** La case « nourriture » attend la relecture par un·e professionnel·le des TCA : cachée d’ici là. Remettre à true pour la montrer. */
export const NOURRITURE_RELUE: boolean = false;
/** La version d'essai la montre déjà, pour la tester. L'appli publiée non, tant que NOURRITURE_RELUE est faux. */
const adresse = typeof window !== 'undefined' ? window.location?.hostname ?? '' : '';
export const NOURRITURE_VISIBLE = NOURRITURE_RELUE || adresse === 'localhost' || adresse === '127.0.0.1' || adresse.startsWith('berry-life-git-');

/** Pour chaque question, les réponses choisies. */
export type Reponses = number[][];

/** Les compagnons à égalité en tête. Sans aucune réponse à points : Chérie. */
export function premiers(rep: Reponses): Cle[] {
  if (!QUESTIONS.some((q, i) => q.pts && rep[i]?.length)) return ['cherry'];
  const s = points(rep);
  const max = Math.max(...COMPAGNONS.map(k => s[k]));
  return COMPAGNONS.filter(k => s[k] === max);
}

/** Du plus de points au moins. */
export function classement(rep: Reponses): Cle[] {
  const s = points(rep);
  return [...COMPAGNONS].sort((a, b) => s[b] - s[a]);
}

function points(rep: Reponses) {
  const s = Object.fromEntries(COMPAGNONS.map(k => [k, 0])) as Record<Cle, number>;
  QUESTIONS.forEach(({ pts, pour }, i) => { if (pts && pour) (rep[i] ?? []).forEach(j => { s[pour[j]] += pts; }); });
  return s;
}

export type Confort = 'cloche' | 'lune' | 'escargot' | 'coeurs' | 'tel' | 'livre';
export const CONFORTS: Confort[] = ['cloche', 'lune', 'escargot', 'coeurs', 'tel', 'livre'];

/** Les conforts à activer d'après les réponses. L'écran tout calme n'en fait pas partie : il a déjà été choisi à l'inscription. */
export function confortsConseilles(fonctionnements: string[], rep: Reponses): Confort[] {
  const a = (...ids: string[]) => ids.some(id => fonctionnements.includes(id));
  const coches = rep[QUESTION_REGLAGES] ?? [];
  const coche = (i: number) => coches.includes(i);
  return CONFORTS.filter(cle => ({
    cloche: a('tdah', 'burnout') || coche(REGLAGE.rappel),
    lune: false,
    escargot: a('autisme', 'anxiete') || coche(REGLAGE.calme),
    coeurs: coches.length ? coche(REGLAGE.jauges) : a('fatigue', 'burnout'),
    tel: a('tdah'),
    livre: a('dyslexie'),
  })[cle]);
}
