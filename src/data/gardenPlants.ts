// Catalogue du Jardin — chaque plante a son propre cycle de croissance à 5 stades
// (Graine → Pousse → Floraison → Récolte → Verger), comparé à l'énergie de SON
// instance plantée, jamais à un total global partagé. Remplace l'ancien système
// "jalons globaux partagés" explicitement écarté par le cahier des charges.

export type PlantSpecies = {
  id: string;
  name: string;
  stages: string[]; // 5 emojis, un par stade
  threshold: number[]; // énergie requise pour atteindre chaque stade — stade 0 vaut toujours 0
  unlockLevel: number; // niveau du jardinier (dérivé de totalHarvests) requis pour planter cette espèce
};

export const GARDEN_PLANTS: PlantSpecies[] = [
  { id: 'fraise',   name: 'Fraise',   stages: ['🪨', '🌱', '🌿', '🌸', '🍓'], threshold: [0, 3, 12, 25, 45],   unlockLevel: 1 },
  { id: 'myrtille', name: 'Myrtille', stages: ['🪨', '🌱', '🌿', '🌸', '🫐'], threshold: [0, 5, 15, 30, 55],   unlockLevel: 1 },
  { id: 'melon',    name: 'Melon',    stages: ['🪨', '🌱', '🌿', '🌿', '🍈'], threshold: [0, 7, 20, 38, 65],   unlockLevel: 1 },
  { id: 'kiwi',     name: 'Kiwi',     stages: ['🪨', '🌱', '🌿', '🌸', '🥝'], threshold: [0, 9, 22, 42, 70],   unlockLevel: 1 },
  { id: 'mure',     name: 'Mûre',     stages: ['🪨', '🌱', '🌿', '🍇', '🍇'], threshold: [0, 18, 32, 52, 80],  unlockLevel: 3 },
  { id: 'cerise',   name: 'Cerise',   stages: ['🪨', '🌱', '🌸', '🌸', '🍒'], threshold: [0, 25, 40, 60, 88],  unlockLevel: 5 },
  { id: 'citron',   name: 'Citron',   stages: ['🪨', '🌱', '🌿', '🍋', '🍋'], threshold: [0, 32, 48, 68, 92],  unlockLevel: 7 },
  { id: 'peche',    name: 'Pêche',    stages: ['🌱', '🌿', '🌸', '🍑', '🍑'], threshold: [0, 50, 65, 80, 100], unlockLevel: 9 },
];

export function findSpecies(id: string): PlantSpecies {
  return GARDEN_PLANTS.find(p => p.id === id) ?? GARDEN_PLANTS[0];
}

export function getInstanceStage(species: PlantSpecies, energy: number): number {
  let stage = 0;
  for (let i = species.threshold.length - 1; i >= 0; i--) {
    if (energy >= species.threshold[i]) { stage = i; break; }
  }
  return stage;
}

// 8 emplacements de la serre — repris de la disposition existante.
export const GARDEN_PLOT_COUNT = 8;

// Coût (en points de la réserve commune) d'un arrosage — ajoute la même quantité
// d'énergie à la plante ciblée.
export const WATER_COST = 3;

export function gardenLevel(totalHarvests: number): number {
  return Math.floor(totalHarvests / 2) + 1;
}

// Paliers du jardin — basés sur totalHarvests (récoltes), pas sur un total de quêtes :
// découple l'avancement d'une plante précise de la progression générale du joueur.
export const GARDEN_MILESTONES = [
  { e: '🌱', n: 'Premier pas',    r: '1 récolte',   q: 1 },
  { e: '🌿', n: 'Jardinière',     r: '3 récoltes',  q: 3 },
  { e: '🌸', n: 'Main verte',     r: '6 récoltes',  q: 6 },
  { e: '🍓', n: 'Bonne récolte',  r: '10 récoltes', q: 10 },
  { e: '🌳', n: 'Verger',         r: '20 récoltes', q: 20 },
  { e: '✨', n: 'Jardin magique', r: '35 récoltes', q: 35 },
];

export function getGardenMilestone(totalHarvests: number) {
  let m = GARDEN_MILESTONES[0];
  for (const ms of GARDEN_MILESTONES) { if (totalHarvests >= ms.q) m = ms; }
  return m;
}
