import { colors } from '../theme/colors';

// Progression permanente par domaine (carnet — brief stats phase 1, 3 sept 2026).
// Modèle mental : la Bonbonnière, ce sont les PV du jour — ça fluctue. Les stats,
// c'est le niveau — c'est acquis pour toujours (voir addStatXp, useStore.ts).

export type StatKey = 'corps' | 'foyer' | 'esprit' | 'coeur' | 'creation';

export const STATS: Record<StatKey, { key: StatKey; label: string; icon: string; color: string }> = {
  corps:    { key: 'corps',    label: 'Corps',    icon: 'body',           color: colors.cerise },
  foyer:    { key: 'foyer',    label: 'Foyer',    icon: 'home',           color: colors.success },
  esprit:   { key: 'esprit',   label: 'Esprit',   icon: 'bulb',           color: colors.blueberry },
  coeur:    { key: 'coeur',    label: 'Cœur',     icon: 'heart',          color: colors.raspberry },
  creation: { key: 'creation', label: 'Création', icon: 'color-palette', color: colors.warning },
};

export const STAT_KEYS: StatKey[] = ['corps', 'foyer', 'esprit', 'coeur', 'creation'];

export type PalierKey = 'miette' | 'petite' | 'normale' | 'grosse' | 'boss';

export const PALIERS: Record<PalierKey, { key: PalierKey; label: string; cost: number; xp: number }> = {
  miette:  { key: 'miette',  label: 'Miette',  cost: 1,  xp: 1 },
  petite:  { key: 'petite',  label: 'Petite',  cost: 2,  xp: 3 },
  normale: { key: 'normale', label: 'Normale', cost: 4,  xp: 6 },
  grosse:  { key: 'grosse',  label: 'Grosse',  cost: 7,  xp: 12 },
  boss:    { key: 'boss',    label: 'Boss',    cost: 10, xp: 25 },
};

const PALIER_ORDER: PalierKey[] = ['miette', 'petite', 'normale', 'grosse', 'boss'];

export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export const RANKS: { rank: Rank; minXp: number }[] = [
  { rank: 'E', minXp: 0 },
  { rank: 'D', minXp: 60 },
  { rank: 'C', minXp: 200 },
  { rank: 'B', minXp: 500 },
  { rank: 'A', minXp: 1200 },
  { rank: 'S', minXp: 2500 },
];

export const DORMANT_AFTER_DAYS = 10;

// Trouve le palier dont le coût est le plus proche — sert à rattacher les quêtes
// existantes, qui n'ont qu'un cost numérique libre (aucun palier explicite).
export function palierFromCost(cost: number): PalierKey {
  let best: PalierKey = PALIER_ORDER[0];
  let bestDiff = Infinity;
  for (const key of PALIER_ORDER) {
    const diff = Math.abs(PALIERS[key].cost - cost);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = key;
    }
  }
  return best;
}

export function rankFromXp(xp: number): { rank: Rank; minXp: number; nextRank: Rank | null; nextXp: number; progress: number } {
  let current = RANKS[0];
  let currentIdx = 0;
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      currentIdx = i;
    }
  }
  const next = RANKS[currentIdx + 1];
  if (!next) {
    return { rank: current.rank, minXp: current.minXp, nextRank: null, nextXp: current.minXp, progress: 1 };
  }
  const progress = Math.max(0, Math.min(1, (xp - current.minXp) / (next.minXp - current.minXp)));
  return { rank: current.rank, minXp: current.minXp, nextRank: next.rank, nextXp: next.minXp, progress };
}

const KEYWORDS: Record<StatKey, string[]> = {
  corps: [
    'douche', 'laver', 'manger', 'repas', 'dormir', 'sommeil', 'sport',
    'hygiene', 'soin', 'soins', 'repos', 'reposer', 'dents', 'medicament',
    'boire', 'eau', 'habiller', 'coucher',
  ],
  foyer: [
    'menage', 'rangement', 'ranger', 'course', 'courses', 'lessive',
    'vaisselle', 'nettoyer', 'nettoyage', 'poubelle', 'linge',
  ],
  esprit: [
    'travail', 'etude', 'etudes', 'administratif', 'concentration',
    'mail', 'dossier', 'reviser', 'bureau', 'facture', 'impot',
  ],
  coeur: [
    'message', 'messages', 'appel', 'appeler', 'sortie', 'sorties',
    'emotion', 'emotions', 'repondre', 'voir', 'ami', 'famille', 'sms',
  ],
  creation: [
    'art', 'dessiner', 'dessin', 'ecrire', 'ecriture', 'musique',
    'projet', 'creatif', 'creation', 'apprentissage', 'apprendre',
    'peindre', 'peinture', 'photo', 'bricolage',
  ],
};

function normalize(label: string): string {
  return label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Devine le domaine d'une quête à partir de mots-clés de son libellé — sert de
// repli pour les quêtes existantes, qui n'ont pas de champ `stat` explicite.
export function guessStat(label: string): StatKey {
  const normalized = normalize(label);
  for (const stat of STAT_KEYS) {
    if (KEYWORDS[stat].some(word => normalized.includes(word))) {
      return stat;
    }
  }
  return 'esprit';
}
