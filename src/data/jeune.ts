// Mode Jeûne (jeûne religieux) — configuration et logique de fenêtre horaire.
//
// Règle non négociable (voir spec) : ce mode ne doit JAMAIS influencer la Bonbonnière
// (bonbonsMax/bonbonsReference, taille du bocal, multiplicateur de coût/récompense). Il n'a
// donc pas de chip dans data/chips.ts et ne touche à aucune formule de computeDailyBocal.
// Son seul effet est : (1) un pool de 7 quêtes dédiées, dont la visibilité dépend de l'heure,
// (2) le masquage des suggestions repas/eau du reste de l'app pendant la fenêtre de jeûne.

export type JeuneWindow = 'avant_lever' | 'pendant' | 'avant_rupture' | 'a_rupture' | 'libre';

export interface JeuneQuest {
  id: number;
  icon: string; // emoji brut, comme SURVIVAL_QUESTS de ZeroEnergieScreen
  label: string;
  window: JeuneWindow;
  value: number; // delta bonbons : positif = restaure, négatif = coûte, 0 = neutre
}

// Formulées en logistique et en soin (hydratation, anticipation, repos, recueillement) —
// jamais en discipline, en mérite ou en contrôle alimentaire. Voir "point de vigilance" spec.
export const JEUNE_QUESTS: JeuneQuest[] = [
  { id: 1, icon: '🍽️', label: "Prendre le repas avant l'aube",              window: 'avant_lever',   value: 1 },
  { id: 2, icon: '💧', label: 'Boire suffisamment avant le lever',           window: 'avant_lever',   value: 0 },
  { id: 3, icon: '📝', label: 'Planifier les repas de rupture à l\'avance',  window: 'pendant',       value: -1 },
  { id: 4, icon: '🛋️', label: "Se reposer un moment dans l'après-midi",     window: 'pendant',       value: 1 },
  { id: 5, icon: '🍲', label: 'Préparer le repas de rupture',                window: 'avant_rupture', value: -2 },
  { id: 6, icon: '🌙', label: 'Rompre le jeûne progressivement',             window: 'a_rupture',     value: 0 },
  { id: 7, icon: '🕊️', label: 'Moment de recueillement libre',              window: 'libre',         value: 1 },
];

export const WINDOW_TITLES: Record<JeuneWindow, string> = {
  avant_lever: 'Avant le lever',
  pendant: 'Pendant la journée',
  avant_rupture: 'Avant la rupture',
  a_rupture: 'À la rupture',
  libre: 'Selon la pratique',
};

export interface JeunePractice {
  id: string;
  label: string;
  icon: string;
  defaultWakeTime: string;  // 'HH:mm' — repas avant l'aube / début du jeûne
  defaultBreakTime: string; // 'HH:mm' — rupture du jeûne
  approxNote?: string;      // dates mobiles/lunaires : à confirmer localement
  getDates: (year: number) => { start: string; end: string } | null;
}

const pad2 = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${pad2(m)}-${pad2(d)}`;

// Algorithme de Meeus/Jones/Butcher (calendrier grégorien) — Pâques, puis Mercredi des Cendres
// (Pâques − 46 jours) à Samedi saint (Pâques − 1 jour) pour le Carême. Seul calcul exact du lot :
// les deux autres pratiques suivent un calendrier lunaire non calculable simplement, d'où la table.
function computeEasterSunday(year: number): { y: number; m: number; d: number } {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const mo = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * mo + 114) / 31);
  const day = ((h + l - 7 * mo + 114) % 31) + 1;
  return { y: year, m: month, d: day };
}

function addDays(y: number, m: number, d: number, delta: number) {
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + delta);
  return { y: dt.getFullYear(), m: dt.getMonth() + 1, d: dt.getDate() };
}

// Dates approximatives largement publiées (calendrier grégorien) — le début réel du Ramadan
// et de Yom Kippour dépend de l'observation de la lune / du calendrier hébraïque officiel et
// peut varier d'un jour. Toujours modifiable manuellement une fois la pratique activée.
const RAMADAN_DATES: Record<number, { start: string; end: string }> = {
  2024: { start: '2024-03-11', end: '2024-04-09' },
  2025: { start: '2025-03-01', end: '2025-03-29' },
  2026: { start: '2026-02-18', end: '2026-03-19' },
  2027: { start: '2027-02-08', end: '2027-03-09' },
  2028: { start: '2028-01-28', end: '2028-02-26' },
};

const YOM_KIPPOUR_DATES: Record<number, string> = {
  2024: '2024-10-12',
  2025: '2025-10-02',
  2026: '2026-09-21',
  2027: '2027-09-11',
  2028: '2028-09-30',
};

export const JEUNE_PRACTICES: JeunePractice[] = [
  {
    id: 'ramadan',
    label: 'Ramadan',
    icon: '🌙',
    defaultWakeTime: '05:00',
    defaultBreakTime: '19:30',
    approxNote: 'Dates approximatives — ajuste-les si besoin selon ton calendrier local.',
    getDates: (year) => RAMADAN_DATES[year] ?? null,
  },
  {
    id: 'yom_kippour',
    label: 'Yom Kippour',
    icon: '✡️',
    defaultWakeTime: '00:00',
    defaultBreakTime: '19:00',
    approxNote: 'Date approximative (jeûne de 25h débutant la veille au coucher du soleil) — ajuste-la si besoin.',
    getDates: (year) => {
      const d = YOM_KIPPOUR_DATES[year];
      return d ? { start: d, end: d } : null;
    },
  },
  {
    id: 'careme',
    label: 'Carême',
    icon: '✝️',
    defaultWakeTime: '08:00',
    defaultBreakTime: '18:00',
    approxNote: 'Fenêtre horaire indicative — la pratique du Carême varie beaucoup d\'une personne à l\'autre, ajuste librement.',
    getDates: (year) => {
      const easter = computeEasterSunday(year);
      const ashWednesday = addDays(easter.y, easter.m, easter.d, -46);
      const holySaturday = addDays(easter.y, easter.m, easter.d, -1);
      return { start: iso(ashWednesday.y, ashWednesday.m, ashWednesday.d), end: iso(holySaturday.y, holySaturday.m, holySaturday.d) };
    },
  },
];

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

// Fenêtre courante parmi les 5 du pool de quêtes — null si hors de toute fenêtre dédiée
// (le "recueillement libre" reste, lui, toujours disponible indépendamment du résultat).
export function getCurrentJeuneWindow(wakeTime: string, breakTime: string, now: Date = new Date()): JeuneWindow | null {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const wake = toMinutes(wakeTime);
  const brk = toMinutes(breakTime);
  if (nowMin < wake) return 'avant_lever';
  if (nowMin < brk - 60) return 'pendant';
  if (nowMin < brk) return 'avant_rupture';
  if (nowMin < brk + 120) return 'a_rupture';
  return null;
}

// "Entre les deux horaires" au sens strict de la spec — période où aucune suggestion de
// repas/collation/hydratation ne doit apparaître nulle part dans l'app (quêtes, rappels, tips).
export function isWithinFastingHours(wakeTime: string, breakTime: string, now: Date = new Date()): boolean {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  return nowMin >= toMinutes(wakeTime) && nowMin < toMinutes(breakTime);
}

export function todayStr(now: Date = new Date()): string {
  return now.toISOString().split('T')[0];
}

export function isJeuneDay(startDate: string, endDate: string, now: Date = new Date()): boolean {
  if (!startDate || !endDate) return false;
  const t = todayStr(now);
  return t >= startDate && t <= endDate;
}
