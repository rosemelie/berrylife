import { colors } from '../theme';
import { BonbonVocabulary } from '../store/useStore';

// Mots affichés selon le vocabulaire choisi à la création de profil (bascule
// silencieuse — cohérence TCA, cf. cahier des changes). "Étoiles" remplace
// "Bonbons" partout où l'utilisateur les voit, sans changer la mécanique.
export const BONBON_WORDS: Record<BonbonVocabulary, { singular: string; plural: string; jar: string; emoji: string }> = {
  bonbons: { singular: 'bonbon', plural: 'bonbons', jar: 'Bonbonnière', emoji: '🍬' },
  etoiles: { singular: 'étoile', plural: 'étoiles', jar: 'Étoilerie', emoji: '⭐' },
};

// Source unique de vérité pour les 5 stades de la bonbonnière — ordre officiel :
// remplie → normale → gourmande → affamée → malade.
export type BonbonStade = 'remplie' | 'normale' | 'gourmande' | 'affamee' | 'malade';

export const STADE_ORDER: BonbonStade[] = ['remplie', 'normale', 'gourmande', 'affamee', 'malade'];

/** « Bas » : un quart du bocal ou moins, comme le dit le réglage « Cacher le chiffre ». */
export const estBas = (reste: number, max: number) => reste <= max * 0.25;

export function getBonbonStade(current: number, max: number): BonbonStade {
  const ratio = max > 0 ? Math.min(current / max, 1) : 0;
  if (ratio >= 0.9) return 'remplie';
  if (ratio >= 0.6) return 'normale';
  if (ratio >= 0.4) return 'gourmande';
  if (ratio >= 0.15) return 'affamee';
  return 'malade';
}

export const STADE_LABEL: Record<BonbonStade, string> = {
  remplie: 'Remplie',
  normale: 'Normale',
  gourmande: 'Gourmande',
  affamee: 'Affamée',
  malade: 'Malade',
};

export const STADE_EMOJI: Record<BonbonStade, string> = {
  remplie: '🍬',
  normale: '😊',
  gourmande: '😋',
  affamee: '😮',
  malade: '😵',
};

export const STADE_COLOR: Record<BonbonStade, string> = {
  remplie: colors.melonBlanc,
  normale: colors.bananaSplit,
  gourmande: colors.raspberry,
  affamee: colors.cerise,
  malade: colors.chocolateKisses,
};

// Multiplicateur appliqué au coût des quêtes selon le stade actuel de la bonbonnière —
// plus la jauge est basse, plus une même tâche coûte cher (fatigue croissante).
export const STADE_COST_MULTIPLIER: Record<BonbonStade, number> = {
  remplie: 0.7,
  normale: 1,
  gourmande: 1.2,
  affamee: 1.5,
  malade: 2,
};
