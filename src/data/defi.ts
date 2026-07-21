// Mode Défi (profils HPI / anxiété de performance) — déclenché par le chip spécial
// "rayonnant·e" (force_maximum_defi, cf. data/chips.ts) ou manuellement via le bouton
// "Plus de suggestions" du Panier. Garde-fou non négociable : un défi raté, abandonné en
// cours de route, ou jamais commencé n'est JAMAIS traité comme un échec dans l'interface —
// aucun message négatif, aucune conséquence sur la progression, aucune trace conservée.
// Voir QuetesScreen.tsx (section Mode Défi, en dessous du panier) pour l'UI et le
// state local (défis suggérés du jour + défis terminés — jamais de liste "ratés").
//
// Coûts fixes (pas recalculés depuis bonbonsMax) — même logique conceptuelle que les
// autres pools spéciaux (10% de budget ≈ 1 bonbon), mais donnés en dur ici comme pour
// data/jeune.ts et data/accalmie.ts. coutEngagement = ce que le défi "coûte" en principe ;
// coutNet = ce qui s'applique réellement à la complétion, une fois le bonus fixe de +1
// bonbon ajouté (coutEngagement + 1). Rien n'est débité tant que le défi n'est pas
// marqué terminé — abandonner ou ignorer un défi n'a donc aucun effet sur la bonbonnière.
export type DefiCategory = 'quotidien' | 'concret' | 'physique' | 'contemplatif';

export interface DefiQuest {
  id: number;
  icon: string;
  label: string;
  category: DefiCategory;
  pct: number;            // % indicatif du budget du jour engagé (0 pour les contemplatifs)
  coutEngagement: number;  // bonbons "en jeu" si le défi était compté à part (indicatif)
  coutNet: number;         // coût réellement appliqué à la complétion (bonus +1 déjà inclus)
}

export const DEFI_CATEGORY_META: Record<DefiCategory, { label: string; emoji: string; color: string }> = {
  quotidien:     { label: 'Quotidien recalibré',        emoji: '🗂️', color: '#6240BF' },
  concret:       { label: 'Défi concret',                emoji: '🧩', color: '#A72A8E' },
  physique:      { label: 'Défi physique',               emoji: '💪', color: '#77C23D' },
  contemplatif:  { label: 'Reposant · bonifié',           emoji: '🕊️', color: '#2f8fa3' },
};

export const ALL_DEFIS: DefiQuest[] = [
  // ── Tâches quotidiennes recalibrées (13) ──────────────────────────────────
  { id: 8001, icon: '🗄️', label: 'Réorganiser ton espace selon un système inventé par toi',              category: 'quotidien', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8002, icon: '⏱️', label: 'Optimiser ta routine du matin comme un problème à contraintes',        category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8003, icon: '🔍', label: 'Repérer un pattern dans tes 5 dernières journées (Journal)',            category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8004, icon: '🍳', label: 'Préparer un repas en improvisant à partir de 3 ingrédients imposés',    category: 'quotidien', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8005, icon: '✂️', label: 'Réduire une tâche habituelle de 5 étapes à 3',                          category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8006, icon: '🧭', label: 'Anticiper 3 imprévus de ta journée et préparer une réponse à chacun',   category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8007, icon: '🕰️', label: 'Faire un budget rapide de ton temps disponible',                        category: 'quotidien', pct: 7,  coutEngagement: -1, coutNet: 0 },
  { id: 8008, icon: '✍️', label: 'Préparer un message important en 3 versions différentes',              category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8009, icon: '🔄', label: 'Repérer une habitude automatique et faire l\'inverse une fois',         category: 'quotidien', pct: 7,  coutEngagement: -1, coutNet: 0 },
  { id: 8010, icon: '🗺️', label: 'Construire un itinéraire alternatif pour un trajet habituel',           category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8011, icon: '🌳', label: 'Décomposer une grosse tâche en arbre de décisions',                     category: 'quotidien', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8012, icon: '📋', label: 'Créer une checklist réutilisable pour une tâche récurrente',            category: 'quotidien', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8013, icon: '⏳', label: 'Estimer le temps réel d\'une tâche avant de la faire, comparer après',  category: 'quotidien', pct: 7,  coutEngagement: -1, coutNet: 0 },

  // ── Défis concrets (15) ───────────────────────────────────────────────────
  { id: 8014, icon: '🔢', label: 'Résoudre une grille de sudoku/logic puzzle difficile',                  category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8015, icon: '🎏', label: 'Construire un origami complexe à partir d\'un tuto',                    category: 'concret', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8016, icon: '🗣️', label: 'Apprendre et retenir 10 mots dans une langue inconnue',                 category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8017, icon: '🧊', label: 'Résoudre un rubik\'s cube, ou une face',                                category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8018, icon: '💻', label: 'Coder un petit script qui automatise une tâche simple',                 category: 'concret', pct: 27, coutEngagement: -3, coutNet: -2 },
  { id: 8019, icon: '✏️', label: 'Reproduire un dessin technique en suivant une référence',               category: 'concret', pct: 27, coutEngagement: -3, coutNet: -2 },
  { id: 8020, icon: '🪑', label: 'Monter un meuble sans notice, en devinant la logique',                  category: 'concret', pct: 33, coutEngagement: -4, coutNet: -3 },
  { id: 8021, icon: '📝', label: 'Écrire un poème avec une contrainte stricte',                           category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8022, icon: '🔐', label: 'Résoudre une énigme d\'escape game en ligne gratuite',                  category: 'concret', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8023, icon: '🏗️', label: 'Construire une structure stable avec des objets du quotidien',          category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8024, icon: '🪄', label: 'Apprendre un enchaînement précis (magie, jonglage, nœud) via tuto',     category: 'concret', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8025, icon: '➗', label: 'Résoudre un problème de maths récréatives',                             category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8026, icon: '🎼', label: 'Composer une mélodie courte sur un instrument ou une app',              category: 'concret', pct: 13, coutEngagement: -1, coutNet: 0 },
  { id: 8027, icon: '🔧', label: 'Réparer ou bricoler un petit objet cassé chez toi',                     category: 'concret', pct: 27, coutEngagement: -3, coutNet: -2 },
  { id: 8028, icon: '📖', label: 'Apprendre par cœur un texte court',                                     category: 'concret', pct: 20, coutEngagement: -2, coutNet: -1 },

  // ── Défis physiques (4) ───────────────────────────────────────────────────
  { id: 8029, icon: '💪', label: 'Battre ton record perso sur un exercice simple (pompes/gainage)',       category: 'physique', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8030, icon: '💃', label: 'Apprendre une figure de danse via tuto',                                category: 'physique', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8031, icon: '🏃', label: 'Parcourir une distance précise sans t\'arrêter',                        category: 'physique', pct: 20, coutEngagement: -2, coutNet: -1 },
  { id: 8032, icon: '🧘', label: 'Tenir une posture de yoga difficile le plus longtemps possible',        category: 'physique', pct: 13, coutEngagement: -1, coutNet: 0 },

  // ── Défis reposants / contemplatifs (4) — bonifiés, +1 fixe, aucun coût ──
  { id: 8033, icon: '🧘‍♀️', label: 'Méditer 15 minutes sans interruption',                                 category: 'contemplatif', pct: 0, coutEngagement: 0, coutNet: 1 },
  { id: 8034, icon: '🛁', label: 'Faire un bain sensoriel complet (lumière tamisée/son/texture)',         category: 'contemplatif', pct: 0, coutEngagement: 0, coutNet: 1 },
  { id: 8035, icon: '🌬️', label: 'Pratiquer une respiration complexe (carrée/alternée)',                  category: 'contemplatif', pct: 0, coutEngagement: 0, coutNet: 1 },
  { id: 8036, icon: '💌', label: 'Écrire une lettre à toi-même à ouvrir dans 1 an',                       category: 'contemplatif', pct: 0, coutEngagement: 0, coutNet: 1 },
];

export function pickRandomDefis(count: number, excludeIds: number[]): number[] {
  const pool = ALL_DEFIS.filter(d => !excludeIds.includes(d.id));
  return [...pool].sort(() => Math.random() - 0.5).slice(0, count).map(d => d.id);
}

export function findDefi(id: number): DefiQuest | undefined {
  return ALL_DEFIS.find(d => d.id === id);
}
