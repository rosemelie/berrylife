// Mode Accalmie (fluctuations d'énergie/humeur marquées — manie, hypomanie) — journal de
// tendance + signaux doux du compagnon + adaptation silencieuse du panier. Ce mode ne
// bloque rien, ne détecte aucun comportement (achats, horaires) et n'affiche jamais
// d'alerte : voir store/useStore.ts (accalmieModeActive, accalmieOverride, moodFluctuationScore)
// et QuetesScreen (filtrage du panier), HomeScreen (signal du compagnon).

export type AccalmiePhase = 'up' | 'down' | null;

export interface AccalmieQuest {
  id: number;
  icon: string; // nom Ionicons, cohérent avec le rendu du panier (voir QuetesScreen)
  label: string;
  cost: number; // délta bonbons, jamais élevé — ce sont des quêtes de soin, pas de performance
}

// Quêtes bannies par phase — jamais un interdit visible : simplement retirées du pool
// proposé (voir generateBasket, QuetesScreen). Le matching se fait sur le label exact
// (prêt si ces quêtes sont ajoutées un jour à ALL_QUESTS) et, pour rester utile avec le
// pool actuel de quêtes, sur le type ('attaque' = intensité/pic ; 'mission' = accumulation
// de tâches lourdes, filtré en plus en phase DOWN).
export const ACCALMIE_BANNED_LABELS_UP = [
  "Vaincre 3 monstres d'affilée",
  'Compléter 5 quêtes bonus d\'un coup',
  'Tirer au gacha (objet du jour)',
  'Relever le défi complexe du jour',
  'Enchaîner 5 quêtes sans pause',
];

export const ACCALMIE_BANNED_LABELS_DOWN = [
  'Préparer un repas complet de A à Z',
  'Faire une lessive complète',
  "Fais aussi bien qu'hier",
  'Répondre à tous les messages en attente',
  'Ranger toute la chambre',
];

export const ACCALMIE_BANNED_TYPES_UP = ['attaque'];
export const ACCALMIE_BANNED_TYPES_DOWN = ['attaque', 'mission'];

// Quêtes recommandées — jamais présentées comme obligatoires, juste glissées dans le pool
// proposé au même titre que les autres (priorité neutre, comme la quête "repos" garantie).
export const ACCALMIE_RECOMMENDED_UP: AccalmieQuest[] = [
  { id: 951, icon: 'bed',    label: "S'allonger avec une bouillotte 20 min",  cost: 0 },
  { id: 952, icon: 'create', label: 'Écrire ce que tu ressens',               cost: 0 },
  { id: 953, icon: 'pulse',  label: 'Respiration 4-7-8',                     cost: 0 },
  { id: 954, icon: 'home',   label: 'Ranger un seul coin de la pièce',        cost: 1 },
  { id: 955, icon: 'walk',   label: 'Marcher calmement 10 min sans objectif', cost: 1 },
];

export const ACCALMIE_RECOMMENDED_DOWN: AccalmieQuest[] = [
  { id: 961, icon: 'water',       label: "Boire un verre d'eau",                    cost: 1 },
  { id: 962, icon: 'bed',         label: "S'enrouler dans une couverture",          cost: 0 },
  { id: 963, icon: 'musical-notes', label: 'Écouter une chanson apaisante',         cost: 0 },
  { id: 964, icon: 'send',        label: 'Envoyer un message pré-écrit à un proche', cost: 1 },
  { id: 965, icon: 'pulse',       label: "Respirer 3 fois profondément, rien d'autre", cost: 0 },
];

// ── Variation d'énergie ──────────────────────────────────────────────────────────

export function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

export function stdDev(values: number[]): number {
  if (values.length < 2) return 0;
  const m = mean(values);
  const variance = values.reduce((sum, v) => sum + (v - m) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

// Coefficient de variation (écart-type / moyenne) sur les 7 derniers jours renseignés,
// en %. Nécessite au moins 3 jours de données pour un signal fiable (sinon 0 — pas assez
// de recul, jamais de faux signal sur une fluctuation d'un seul jour).
export function computeVariationPercent(history: { date: string; score: number }[]): number {
  const last7 = [...history].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  if (last7.length < 3) return 0;
  const scores = last7.map(h => h.score);
  const m = mean(scores);
  if (m === 0) return 0;
  return (stdDev(scores) / m) * 100;
}

const VARIATION_THRESHOLD = 40; // % — seuil de déclenchement (spec)

export function hasSignificantVariation(history: { date: string; score: number }[]): boolean {
  return computeVariationPercent(history) > VARIATION_THRESHOLD;
}

// Phase (hausse/baisse) uniquement si la variation dépasse le seuil — sinon null (pas de
// signal sur une micro-fluctuation). Direction = dernier score renseigné vs moyenne des
// jours précédents de la fenêtre.
export function getAccalmiePhase(history: { date: string; score: number }[]): AccalmiePhase {
  if (!hasSignificantVariation(history)) return null;
  const last7 = [...history].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const latest = last7[last7.length - 1].score;
  const rest = last7.slice(0, -1).map(h => h.score);
  const baseline = rest.length > 0 ? mean(rest) : latest;
  return latest >= baseline ? 'up' : 'down';
}

// ── Rafale de quêtes ajoutées (≥ 2x la moyenne des 7 derniers jours) ────────────

export function isQuestBurst(todayCount: number, last7Counts: number[]): boolean {
  if (todayCount === 0) return false;
  const avg = mean(last7Counts);
  if (avg <= 0) return todayCount >= 3; // pas d'historique : seuil de repli raisonnable
  return todayCount >= avg * 2;
}

// ── Désactivation silencieuse après ~60 jours sans variation significative ──────

const AUTO_DEACTIVATE_DAYS = 60;

export function daysSince(dateStr: string, now: Date = new Date()): number {
  if (!dateStr) return Infinity;
  const then = new Date(dateStr).getTime();
  return Math.floor((now.getTime() - then) / 86400000);
}

export function shouldAutoDeactivate(lastVariationDate: string, now: Date = new Date()): boolean {
  return daysSince(lastVariationDate, now) >= AUTO_DEACTIVATE_DAYS;
}
