import { AccalmiePhase, ACCALMIE_BANNED_LABELS_DOWN, ACCALMIE_BANNED_LABELS_UP, ACCALMIE_BANNED_TYPES_DOWN, ACCALMIE_BANNED_TYPES_UP } from '../../data/accalmie';
import { computeDailyBocal, SLEEP_DEFAULT_MULTIPLIER } from '../../data/chips';
import { ALL_QUESTS, REWARD_MAP, withPriority } from '../../data/quetes';
import { Moment, QuetePreparee } from '../../store/useStore';
import { Quete } from '../quetes/types';

export const MOMENTS: Moment[] = ['matin', 'apresMidi', 'soir', 'nuit'];

/** Le bocal de demain, à peu près. Ne change rien au bocal d'aujourd'hui. */
export const estimer = (reference: number, reste: number, nuit?: number) =>
  computeDailyBocal(reference, reste, 0, nuit ?? SLEEP_DEFAULT_MULTIPLIER).bonbonsDebut;

/** Ce que la quête change dans les bonbons, comme sur la page Quêtes. */
export const variationDe = (q: Quete, regles: boolean, malade: boolean) =>
  (q.type === 'repos' ? (q.reward ?? REWARD_MAP.repos) * (malade ? 2 : 1) : -Math.round(q.cost * (regles ? 1.5 : 1)));

/** Les quêtes de la personne d'abord, puis celles que l'application connaît. */
export function quetesConnues(siennes: Quete[], phase: AccalmiePhase, sansRepas: boolean): Quete[] {
  const noms = phase === 'up' ? ACCALMIE_BANNED_LABELS_UP : phase === 'down' ? ACCALMIE_BANNED_LABELS_DOWN : [];
  const types = phase === 'up' ? ACCALMIE_BANNED_TYPES_UP : phase === 'down' ? ACCALMIE_BANNED_TYPES_DOWN : [];
  const connues = ALL_QUESTS
    .filter(q => !noms.includes(q.label) && !types.includes(q.type) && !(sansRepas && q.foodRelated))
    .map(q => withPriority(q) as Quete);
  const vues = new Set<number>();
  return [...siennes, ...connues].filter(q => !vues.has(q.id) && !!vues.add(q.id));
}

const COUT_FACILE = 3;

/**
 * « Remplis pour moi » : 3 quêtes faciles au plus et une pause, sans dépasser la moitié du bocal estimé.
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

  let reste = Math.floor(bocal / 2) - gardees.reduce((somme, q) => somme + cout(q), 0);
  const choix: Quete[] = [];
  for (const q of dansLOrdre) {
    if (choix.length === 3) break;
    if (q.type === 'repos' || cout(q) > COUT_FACILE || cout(q) > reste) continue;
    choix.push(q);
    reste -= cout(q);
  }
  const pause = gardees.some(q => q.type === 'repos') ? undefined : dansLOrdre.find(q => q.type === 'repos');
  if (pause) choix.push(pause);

  // Chaque quête va dans la cuillère la moins remplie de la journée, jamais la nuit.
  const resultat = [...gardees];
  for (const q of choix) {
    const nombre = (m: Moment) => resultat.filter(r => r.moment === m).length;
    const moment = MOMENTS.slice(0, 3).reduce((a, b) => (nombre(b) < nombre(a) ? b : a));
    resultat.push({ ...q, moment, auto: true });
  }
  return resultat;
}
