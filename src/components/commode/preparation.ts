import { AccalmiePhase, ACCALMIE_BANNED_LABELS_DOWN, ACCALMIE_BANNED_LABELS_UP, ACCALMIE_BANNED_TYPES_DOWN, ACCALMIE_BANNED_TYPES_UP } from '../../data/accalmie';
import { computeDailyBocal, SLEEP_DEFAULT_RECHARGE } from '../../data/chips';
import { adapterQuete, ALL_QUESTS, PETIT_REPAS, REWARD_MAP, VRAI_REPAS, withPriority } from '../../data/quetes';
import { Moment, QuetePreparee } from '../../store/useStore';
import { Quete } from '../quetes/types';

export const MOMENTS: Moment[] = ['matin', 'apresMidi', 'soir', 'nuit'];

/** Le bocal de demain, à peu près. Ne change rien au bocal d'aujourd'hui. */
export const estimer = (reference: number, reste: number, nuit?: number) =>
  computeDailyBocal(reference, reste, 0, nuit ?? SLEEP_DEFAULT_RECHARGE).bonbonsDebut;

/** Ce que la quête change dans les bonbons, comme sur la page Quêtes. */
export const variationDe = (q: Quete, regles: boolean, malade: boolean) =>
  (q.type === 'repos' ? (q.reward ?? REWARD_MAP.repos) * (malade ? 2 : 1) : -Math.round(q.cost * (regles ? 1.5 : 1)));

/** Les quêtes de la personne d'abord, puis celles que l'application connaît. */
export function quetesConnues(siennes: Quete[], phase: AccalmiePhase, sansRepas: boolean, discret: boolean): Quete[] {
  const noms = phase === 'up' ? ACCALMIE_BANNED_LABELS_UP : phase === 'down' ? ACCALMIE_BANNED_LABELS_DOWN : [];
  const types = phase === 'up' ? ACCALMIE_BANNED_TYPES_UP : phase === 'down' ? ACCALMIE_BANNED_TYPES_DOWN : [];
  const connues = ALL_QUESTS
    .filter(q => !noms.includes(q.label) && !types.includes(q.type) && !(sansRepas && q.foodRelated))
    .map(q => withPriority(adapterQuete(q, discret)) as Quete);
  const vues = new Set<number>();
  return [...siennes, ...connues].filter(q => !vues.has(q.id) && !!vues.add(q.id));
}

const COUT_FACILE = 3;
const COUT_MAX = 6;
const QUETES_MAX = 5;

/** Les moments qui ont du sens pour les quêtes connues. Les autres vont n'importe quand dans la journée. */
const QUAND: Record<number, Moment[]> = {
  1: ['apresMidi'], 4: ['apresMidi', 'soir'], 6: ['soir'], 8: ['apresMidi', 'soir'], 9: ['matin'],
  10: ['matin'], 11: ['matin', 'soir'], 12: ['matin', 'soir'], 15: ['matin'],
  26: ['matin', 'soir'], 27: ['matin', 'soir'], 28: ['apresMidi', 'soir'], 29: ['matin', 'apresMidi'], 30: ['matin', 'apresMidi'], 31: ['matin', 'apresMidi'],
  34: ['apresMidi', 'soir'], 35: ['soir'], 36: ['apresMidi', 'soir'], 37: ['matin', 'soir'], 38: ['matin'], 39: ['matin'],
  47: ['matin'], 48: ['matin', 'soir'], 49: ['matin', 'soir'], 50: ['matin', 'soir'], 51: ['apresMidi', 'soir'], 52: ['soir'], 53: ['soir'], 54: ['soir'], 55: ['soir'],
  16: ['apresMidi', 'soir'], 17: ['matin', 'apresMidi'], 18: ['matin', 'apresMidi'], 19: ['matin', 'apresMidi'], 20: ['apresMidi', 'soir'],
};

/**
 * « Remplis pour moi » : une mission, des quêtes faciles et une pause. On utilise les trois quarts du bocal estimé
 * (la moitié s'il est petit), pour qu'il reste de quoi souffler.
 * Ce que la personne a mis reste. `dejaVues` : les propositions d'avant, pour en montrer d'autres.
 */
export function remplir({ posees, quetes, bocal, variation, dejaVues }: {
  posees: QuetePreparee[]; quetes: Quete[]; bocal: number; variation: (q: Quete) => number; dejaVues: number[];
}): QuetePreparee[] {
  const gardees = posees.filter(q => !q.auto);
  const cout = (q: Quete) => Math.max(0, -variation(q));
  const libres = quetes.filter(q => !gardees.some(g => g.id === q.id));
  // Les nouvelles d'abord ; le tri garde l'ordre, donc les quêtes de la personne restent devant.
  const dansLOrdre = [...libres].sort((a, b) => Number(dejaVues.includes(a.id)) - Number(dejaVues.includes(b.id)));

  let reste = Math.floor(bocal * (bocal >= 6 ? 0.75 : 0.5)) - gardees.reduce((somme, q) => somme + cout(q), 0);
  const choix: Quete[] = [];
  const prendre = (q: Quete) => { choix.push(q); reste -= cout(q); };
  // D'abord une plus grosse, si le bocal le permet et s'il reste de la place pour une petite.
  const grosse = dansLOrdre.find(q => q.type === 'mission' && cout(q) > COUT_FACILE && cout(q) <= Math.min(COUT_MAX, reste - 2));
  if (grosse) prendre(grosse);
  for (const q of dansLOrdre) {
    if (choix.length === QUETES_MAX) break;
    if (q.type === 'repos' || choix.includes(q) || cout(q) > COUT_FACILE || cout(q) > reste) continue;
    // Un seul des deux repas.
    if (q.id === PETIT_REPAS && [...gardees, ...choix].some(c => c.id === VRAI_REPAS)) continue;
    prendre(q);
  }
  const pause = gardees.some(q => q.type === 'repos') ? undefined : dansLOrdre.find(q => q.type === 'repos');
  if (pause) choix.push(pause);

  // Chaque quête va dans la cuillère la moins remplie de la journée, jamais la nuit.
  const resultat = [...gardees];
  // Les quêtes qui n'ont qu'un moment possible se placent en premier.
  const quand = (q: Quete) => QUAND[q.id] ?? MOMENTS.slice(0, 3);
  for (const q of [...choix].sort((a, b) => quand(a).length - quand(b).length)) {
    const nombre = (m: Moment) => resultat.filter(r => r.moment === m).length;
    const moment = quand(q).reduce((a, b) => (nombre(b) < nombre(a) ? b : a));
    resultat.push({ ...q, moment, auto: true });
  }
  return resultat;
}
