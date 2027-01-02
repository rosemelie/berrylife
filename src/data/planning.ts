// Le rythme des routines, les rendez-vous et la répartition de la semaine. Que des calculs, sans écran.
import type { Moment, QuetePreparee } from '../store/useStore';

export type Rythme = 'jours' | 'certains' | 'deux' | 'mois' | 'autre';
export interface Reglage {
  rythme: Rythme;
  /** 0 = lundi. « Certains jours » : plusieurs ; « Toutes les 2 semaines » : un seul. */
  jours: number[];
  /** Le jour d'où l'on compte, « AAAA-MM-JJ ». */
  depuis: string;
  /** Tous les N : jours (« autre »), semaines (« deux », 2 au départ) ou mois (« mois », 1 au départ). */
  tous?: number;
  moment?: Moment;
  /** « HH:MM ». */
  heure?: string;
  siRatee?: 'demain' | 'attendre';
  pause?: boolean;
}
export type Sorte = 'rdv' | 'rendre' | 'proches';
export interface Evenement { id: number; nom: string; date: string; heure?: string; sorte: Sorte; note?: string; cout: number; /** Le jour où il a été mis dans les quêtes. */ mis?: string }

export const SORTES: Record<Sorte, { nom: string; bonbon: 'jaune' | 'vert' | 'lilas'; ligne: 'jaune' | 'verte' | 'lilas' }> = {
  rdv: { nom: 'Rendez-vous', bonbon: 'jaune', ligne: 'jaune' },
  rendre: { nom: 'À rendre', bonbon: 'vert', ligne: 'verte' },
  proches: { nom: 'Les proches', bonbon: 'lilas', ligne: 'lilas' },
};
export const JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
export const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

export const enDate = (iso: string) => { const [a, m, j] = iso.split('-').map(Number); return new Date(a, m - 1, j); };
export const enIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const plusJours = (iso: string, n: number) => { const d = enDate(iso); d.setDate(d.getDate() + n); return enIso(d); };
const ecart = (a: string, b: string) => Math.round((enDate(a).getTime() - enDate(b).getTime()) / 86400000);
export const jourSemaine = (iso: string) => (enDate(iso).getDay() + 6) % 7;
export const nomJour = (iso: string) => `${JOURS[jourSemaine(iso)]} ${enDate(iso).getDate()}`;
export const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const nomHeure = (h: string) => { const [a, b] = h.split(':'); return `${Number(a)} h ${b === '00' ? '' : b}`.trim(); };

/** Sans réglage : tous les jours, comme avant. */
export function estDue(r: Reglage | undefined, jour: string): boolean {
  if (!r) return true;
  if (r.pause) return false;
  if (r.rythme === 'certains') return r.jours.includes(jourSemaine(jour));
  if (r.rythme === 'deux') {
    // La première fois : le prochain jour choisi à partir de `depuis`.
    const premiere = plusJours(r.depuis, ((r.jours[0] ?? jourSemaine(r.depuis)) - jourSemaine(r.depuis) + 7) % 7);
    const n = ecart(jour, premiere);
    return n >= 0 && n % (7 * Math.max(1, r.tous ?? 2)) === 0;
  }
  if (r.rythme === 'mois') {
    const d = enDate(jour), depuis = enDate(r.depuis);
    const mois = (d.getFullYear() - depuis.getFullYear()) * 12 + d.getMonth() - depuis.getMonth();
    if (mois % Math.max(1, r.tous ?? 1) !== 0) return false;
    const dernier = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return d.getDate() === Math.min(depuis.getDate(), dernier);
  }
  if (r.rythme === 'autre') { const n = ecart(jour, r.depuis); return n >= 0 && n % Math.max(1, r.tous ?? 3) === 0; }
  return true;
}
export function prochaine(r: Reglage | undefined, apres: string): string {
  for (let n = 1; n <= 400; n++) { const j = plusJours(apres, n); if (estDue(r, j)) return j; }
  return '9999-12-31';
}
export function nomRythme(r: Reglage | undefined): string {
  let texte = 'Tous les jours';
  if (r?.rythme === 'certains') texte = r.jours.length ? majuscule([...r.jours].sort().map(j => JOURS[j]).join(', ')) : 'Aucun jour choisi';
  if (r?.rythme === 'deux') texte = `Toutes les ${r.tous ?? 2} semaines, le ${JOURS[r.jours[0] ?? jourSemaine(r.depuis)]}`;
  if (r?.rythme === 'mois') texte = `${(r.tous ?? 1) > 1 ? `Tous les ${r.tous} mois` : 'Tous les mois'}, le ${enDate(r.depuis).getDate()}`;
  if (r?.rythme === 'autre') texte = `Tous les ${r.tous ?? 3} jours`;
  if (r?.heure) texte += `, ${nomHeure(r.heure)}`;
  return r?.pause ? 'En pause' : texte;
}

export type Onglet = 'matin' | 'journee' | 'soir' | 'parfois';
/** Le moment habituel d'une routine de l'application. */
const MOMENT: Record<number, Moment> = {
  12: 'matin', 39: 'matin', 10: 'matin', 37: 'matin', 11: 'matin', 47: 'matin', 48: 'matin', 26: 'matin', 38: 'matin', 15: 'matin',
  14: 'apresMidi', 49: 'apresMidi', 13: 'apresMidi', 28: 'apresMidi', 50: 'apresMidi', 51: 'apresMidi',
  27: 'soir', 35: 'soir', 52: 'soir', 53: 'soir', 54: 'soir', 55: 'soir',
};
/** Les routines de la maison commencent par un rythme espacé. */
export const DEPART: Record<number, Pick<Reglage, 'rythme' | 'jours'>> = {
  56: { rythme: 'deux', jours: [6] }, 57: { rythme: 'certains', jours: [2] }, 58: { rythme: 'certains', jours: [5] },
};
export const momentDe = (id: number, r?: Reglage): Moment => r?.moment ?? MOMENT[id] ?? 'apresMidi';
export function ongletDe(id: number, r?: Reglage): Onglet {
  const rythme = r?.rythme ?? DEPART[id]?.rythme ?? 'jours';
  if (DEPART[id] || rythme === 'deux' || rythme === 'mois' || rythme === 'autre') return 'parfois';
  const m = momentDe(id, r);
  return m === 'matin' ? 'matin' : m === 'apresMidi' ? 'journee' : 'soir';
}
export const reglageDe = (id: number, reglages: Record<number, Reglage>, jour: string): Reglage | undefined =>
  reglages[id] ?? (DEPART[id] ? { ...DEPART[id], depuis: jour } : undefined);

export type EnAttente = { jour: string; quete: QuetePreparee | Omit<QuetePreparee, 'moment'> & { moment?: Moment } };

export interface ASemainer { id: number; nom: string; cout: number; echeance?: string }
export interface Fixe { id: number; nom: string; cout: number; sorte?: Sorte; quotidienne?: boolean }
export interface JourSemaine { jour: string; fixes: Fixe[]; placees: ASemainer[]; rdv: boolean; soir: number }
/** Une nuit ordinaire rend 3 bonbons sur 10, comme un point du matin passé. */
export const NUIT = 0.3;

/** Ce qui reste chaque soir : aujourd'hui part de ce qui est dans le bocal, puis chaque nuit en rend une part. */
export function soirs(charges: number[], reste: number, taille: number): number[] {
  let soir = reste;
  return charges.map((charge, i) => (soir = (i ? Math.min(Math.round(soir + taille * NUIT), taille) : reste) - charge));
}

/**
 * Répartit les grosses quêtes, entières, sur 7 jours, sans jamais mettre le bocal en dette :
 * le plus pressé d'abord, sur le jour le moins chargé, jamais après sa date, loin des rendez-vous.
 * Ce qui ne tient pas reste dehors. `imposees` : les jours choisis à la main, respectés tels quels.
 */
export function repartir(
  jours: Omit<JourSemaine, 'placees' | 'soir'>[], aPlacer: ASemainer[], leger: boolean,
  bocal: { reste: number; taille: number }, imposees: Record<number, string> = {},
): { semaine: JourSemaine[]; dehors: ASemainer[] } {
  const semaine: JourSemaine[] = jours.map(j => ({ ...j, placees: [], soir: 0 }));
  const charge = (j: JourSemaine) => [...j.fixes, ...j.placees].reduce((s, q) => s + q.cout, 0);
  const calcul = () => soirs(semaine.map(charge), bocal.reste, bocal.taille);
  const dehors: ASemainer[] = [];
  aPlacer.forEach(q => { if (imposees[q.id]) semaine.find(j => j.jour === imposees[q.id])?.placees.push(q); });
  aPlacer.filter(q => !imposees[q.id]).sort((a, b) => (a.echeance ?? '9').localeCompare(b.echeance ?? '9') || b.cout - a.cout).forEach(q => {
    const avant = calcul();
    const possibles = semaine.filter((j, i) => {
      if (q.echeance && j.jour > q.echeance && i > 0) return false;
      j.placees.push(q);
      // Aucun soir ne doit passer sous zéro à cause d'elle.
      const tient = calcul().every((v, k) => v >= 0 || v === avant[k]);
      j.placees.pop();
      return tient;
    });
    if (!possibles.length) { dehors.push(q); return; }
    const note = (j: JourSemaine) => {
      const i = semaine.indexOf(j);
      return charge(j) + (j.rdv ? 10 : 0) + (semaine[i + 1]?.rdv ? 2 : 0) + j.placees.length * (leger ? 20 : 4);
    };
    possibles.reduce((mieux, j) => (note(j) < note(mieux) ? j : mieux), possibles[0]).placees.push(q);
  });
  calcul().forEach((v, i) => { semaine[i].soir = v; });
  return { semaine, dehors };
}
