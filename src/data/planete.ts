/** La planète du terrarium : trois milieux, et un geste pour chacun. Rien ne recule jamais. */
export interface Planete {
  /** Les jours avec une émotion notée, avec une pause, et les soirs où le bocal n'était ni vide ni plein. */
  emotions: number;
  pauses: number;
  equilibre: number;
  /** Les soirs de suite avec un bocal vide. À partir de trois, la planète se repose. */
  vides: number;
}
export const PLANETE_NUE: Planete = { emotions: 0, pauses: 0, equilibre: 0, vides: 0 };
const SOIRS_VIDES = 3;

interface Jour {
  lastBonbonRefillDate: string;
  journalEntries: { date: string; emotions: string[] }[];
  todayBasket: { id: number; type?: string }[];
  todayDoneIds: number[];
  bonbonsCurrent: number;
  bonbonsMax: number;
  jourBocal: { date: string } | null;
  matin: { date: string } | null;
}

/** Ce qui compte depuis le dernier changement de jour. `avant` : la date du nouveau jour, pas encore comptée. */
export function gestes(j: Pick<Jour, 'lastBonbonRefillDate' | 'journalEntries' | 'todayBasket' | 'todayDoneIds'>, avant?: string) {
  const jours = j.journalEntries.filter(e => e.emotions?.length && e.date >= j.lastBonbonRefillDate && (!avant || e.date < avant));
  return {
    emotions: new Set(jours.map(e => e.date)).size,
    pauses: j.todayBasket.some(q => q.type === 'repos' && j.todayDoneIds.includes(q.id)) ? 1 : 0,
  };
}

/** À la fin du jour. Sans point du matin, le bocal ne dit rien : il ne compte pas. */
export function finirJour(p: Planete, j: Jour, nouveau: string): Planete {
  const g = gestes(j, nouveau);
  const suite = { ...p, emotions: p.emotions + g.emotions, pauses: p.pauses + g.pauses };
  const hier = j.lastBonbonRefillDate;
  if (j.jourBocal?.date !== hier && j.matin?.date !== hier) return suite;
  if (j.bonbonsCurrent <= 0) return { ...suite, vides: p.vides + 1 };
  // Encore plein : la planète ne change pas, et si elle dort, elle dort encore.
  if (j.bonbonsCurrent >= j.bonbonsMax) return { ...suite, vides: seRepose(p) ? p.vides : 0 };
  return { ...suite, equilibre: p.equilibre + 1, vides: 0 };
}

export const seRepose = (p: Planete) => p.vides >= SOIRS_VIDES;

/** Les jours qu'il faut pour la terre, la verdure, le milieu entier, puis tous les animaux. */
const SEUILS = [1, 10, 40, 100];
/** De 0 à 4, avec deux décimales : entre deux étapes, le milieu s'étend un peu chaque jour. */
export function niveau(jours: number) {
  if (jours < 1) return 0;
  const i = SEUILS.findIndex(x => jours < x);
  if (i < 0) return SEUILS.length;
  return Math.round((i + (jours - SEUILS[i - 1]) / (SEUILS[i] - SEUILS[i - 1])) * 100) / 100;
}
