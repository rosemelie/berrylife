// Panier du jour — v0.1.4 — catalogue des chips (carnet de projet, table "Berry Life —
// Liste des chips & leurs effets"). 4 catégories personnelles (noms en adjectifs) +
// Contexte (noms en événements) + 11 chips spéciaux à action_prioritaire.
//
// Décisions actées avec Rose (session du 18/07/2026) sur les annotations manuscrites du
// carnet : "endolori·e", "revigoré·e", "vigoureux·se" et "léger·ère" ont été retirés le 30/12/2026
// (doublons, accord de Rose) ; "paniqué·e" est conservé sous le nom
// "crise de panique" ; "embrumé·e"/"évitant·e" sont conservés sous "brouillard mentale" /
// "procrastination" ; "énergique" est conservé sous "plein d'énergie" ; "choqué·e" est
// conservé sous "sous le choc".

export type ChipAxes = {
  bocal?: number;
  mental?: number;
  physique?: number;
  douleur?: number;
};

export type ChipCategory = 'corps' | 'mental' | 'emotionnel' | 'contexte';

export interface RegularChip {
  id: string;
  label: string;
  category: ChipCategory;
  effects: ChipAxes;
}

export const CATEGORY_LABEL: Record<ChipCategory, string> = {
  corps: 'Corps',
  mental: 'Mental / cognitif',
  emotionnel: 'Émotionnel',
  contexte: 'Contexte / situationnel',
};

export const REGULAR_CHIPS: RegularChip[] = [
  // ── Corps (8) ──────────────────────────────────────────────────────────
  { id: 'fatiguee',        label: 'fatigué·e',        category: 'corps', effects: { bocal: -2, mental: -1, physique: -2 } },
  { id: 'reposee',         label: 'reposé·e',         category: 'corps', effects: { bocal: 2, mental: 2, physique: 2 } },
  { id: 'malade',          label: 'malade',           category: 'corps', effects: { bocal: -3, physique: -3, douleur: 1 } },
  { id: 'active',          label: 'actif·ve',         category: 'corps', effects: { physique: 2 } },
  { id: 'bloquee_au_lit',  label: 'bloqué·e au lit',  category: 'corps', effects: { bocal: -2, mental: -1, physique: -3 } },
  { id: 'plein_denergie',  label: "plein·e d'énergie",category: 'corps', effects: { bocal: 2,  physique: 2 } },
  { id: 'tendue',          label: 'tendu·e',          category: 'corps', effects: { bocal: -1, physique: -1, douleur: 1 } },
  { id: 'affamee',         label: 'affamé·e',         category: 'corps', effects: { bocal: -1, mental: -1, physique: -1 } },

  // ── Mental / cognitif (8) ───────────────────────────────────────────────
  { id: 'brouillard_mentale', label: 'brouillard mentale', category: 'mental', effects: { bocal: -1, mental: -3 } },
  { id: 'procrastination',    label: 'procrastination',    category: 'mental', effects: { mental: -2 } },
  { id: 'motivee',            label: 'motivé·e',           category: 'mental', effects: { bocal: 2,  mental: 2 } },
  { id: 'confiante',          label: 'confiant·e',         category: 'mental', effects: { bocal: 1,  mental: 1 } },
  { id: 'fiere',              label: 'fier·ère',           category: 'mental', effects: { bocal: 2,  mental: 2 } },
  { id: 'inspiree',           label: 'inspiré·e',          category: 'mental', effects: { bocal: 1,  mental: 2 } },
  { id: 'distraite',          label: 'distrait·e',         category: 'mental', effects: { bocal: -1, mental: -2 } },
  { id: 'indecise',           label: 'indécis·e',          category: 'mental', effects: { bocal: -1, mental: -2 } },

  // ── Émotionnel (8 — euphorique est devenu un chip spécial) ──
  { id: 'en_colere',   label: 'en colère',    category: 'emotionnel', effects: { mental: -1 } },
  { id: 'apaisee',     label: 'apaisé·e',     category: 'emotionnel', effects: { bocal: 1,  mental: 1 } },
  { id: 'triste',      label: 'triste',       category: 'emotionnel', effects: { bocal: -1, mental: -2 } },
  { id: 'meurtrie',    label: 'meurtri·e',    category: 'emotionnel', effects: { bocal: -2, mental: -2, physique: -1 } },
  { id: 'heureuse',    label: 'heureux·se',   category: 'emotionnel', effects: { bocal: 1,  mental: 1 } },
  { id: 'anxieuse',    label: 'anxieux·se',   category: 'emotionnel', effects: { bocal: -1, mental: -2 } },
  { id: 'degoutee',    label: 'dégoûté·e',    category: 'emotionnel', effects: { bocal: -1, mental: -1 } },
  { id: 'sous_le_choc',label: 'sous le choc', category: 'emotionnel', effects: { bocal: -2, mental: -3, physique: -1 } },

  // ── Contexte / situationnel (11 — noms conservés en événements) ─────────
  { id: 'examen_deadline',       label: 'examen / deadline',      category: 'contexte', effects: { bocal: -1, mental: -2 } },
  { id: 'conflit_relationnel',   label: 'conflit relationnel',    category: 'contexte', effects: { bocal: -1, mental: -2 } },
  { id: 'deuil_recent',          label: 'deuil récent',           category: 'contexte', effects: { bocal: -2, mental: -2, physique: -1 } },
  { id: 'surcharge_sensorielle', label: 'surcharge sensorielle',  category: 'contexte', effects: { bocal: -2, mental: -2, physique: -1, douleur: 1 } },
  { id: 'stress_financier',      label: 'stress financier',       category: 'contexte', effects: { bocal: -1, mental: -2 } },
  { id: 'proche_affecte',        label: 'proche affecté',         category: 'contexte', effects: { bocal: -1, mental: -2 } },
  { id: 'reussite',              label: 'réussite',                category: 'contexte', effects: { bocal: 2,  mental: 2 } },
  { id: 'bonne_routine',         label: 'bonne routine',          category: 'contexte', effects: { bocal: 1,  mental: 1 } },
  { id: 'environnement_calme',   label: 'environnement calme',    category: 'contexte', effects: { bocal: 1,  mental: 1 } },
  { id: 'soutien_recu',          label: 'soutien reçu',           category: 'contexte', effects: { bocal: 1,  mental: 1 } },
  { id: 'vacance_reposante',     label: 'vacance reposante',      category: 'contexte', effects: { bocal: 2,  mental: 2,  physique: 1 } },
];

// ── Chips spéciaux — effets chiffrés + action_prioritaire ────────────────────
// Ces chips modifient les 4 axes normalement ET déclenchent un comportement
// supplémentaire dans le moteur de panier (carnet, p.34).

export type SpecialAction =
  | { type: 'cout_multiplicateur'; value: number; bandeau?: boolean }
  | { type: 'suggestion_avant_panier'; text: string }
  | { type: 'force_minimum' }
  | { type: 'redirect_crise' }
  | { type: 'rappel_pause'; text: string }
  | { type: 'force_maximum_defi' };

export interface SpecialChip {
  id: string;
  label: string;
  effects: ChipAxes;
  actions: SpecialAction[];
}

export const SPECIAL_CHIPS: SpecialChip[] = [
  {
    id: 'menstruation',
    label: 'menstruation',
    effects: { bocal: -1, physique: -1, douleur: 2 },
    actions: [{ type: 'cout_multiplicateur', value: 1.5, bandeau: true }],
  },
  {
    id: 'souffrante',
    label: 'souffrant·e',
    effects: { bocal: -2, physique: -2, douleur: 3 },
    actions: [{ type: 'cout_multiplicateur', value: 1.3 }],
  },
  {
    id: 'depersonnalisee',
    label: 'dépersonnalisé·e',
    effects: { bocal: -1, mental: -2 },
    actions: [{ type: 'suggestion_avant_panier', text: 'Grounding 5-4-3-2-1 avant de générer le panier' }],
  },
  {
    id: 'crise_panique',
    label: 'crise de panique',
    effects: { bocal: -2, mental: -3, physique: -1 },
    actions: [{ type: 'suggestion_avant_panier', text: 'Respiration en priorité haute, avant le panier' }],
  },
  {
    id: 'extenuee',
    label: 'exténué·e',
    effects: { physique: -3 }, // un effet sur le corps, toujours aucun sur le bocal : force_minimum y écrase les autres chips
    actions: [{ type: 'force_minimum' }],
  },
  {
    id: 'idee_noire',
    label: 'idée noire',
    effects: {}, // hors calcul — aucun panier généré
    actions: [{ type: 'redirect_crise' }],
  },
  {
    id: 'hyperfocalisee',
    label: 'hyperfocalisé·e',
    effects: { bocal: 2, mental: 3 },
    actions: [{ type: 'rappel_pause', text: 'Suggestion douce de pause après un moment, pour éviter le crash post-hyperfocus' }],
  },
  {
    id: 'shutdown',
    label: 'shutdown',
    effects: { bocal: -3, mental: -3, physique: -2 },
    actions: [{ type: 'suggestion_avant_panier', text: 'Safe Place / un environnement calme avant de générer le panier' }],
  },
  {
    id: 'rayonnante',
    label: 'rayonnant·e',
    effects: {}, // bocal au plafond haut (180%), jauge mentale neutralisée — pas une addition
    actions: [
      { type: 'force_maximum_defi' },
      { type: 'rappel_pause', text: 'Positif à court terme mais à risque — pause après un moment' },
    ],
  },
  // Ajoutés d'après les notes de Rose (30/12/2026). Chiffres et actions provisoires, à valider avec elle.
  {
    id: 'euphorique',
    label: 'euphorique',
    effects: { bocal: 1, mental: 2, physique: 1 },
    actions: [{ type: 'rappel_pause', text: 'Suggestion douce de pause après un moment' }],
  },
  {
    id: 'vide',
    label: 'vide',
    effects: { bocal: -2, mental: -2, physique: -1 },
    actions: [{ type: 'suggestion_avant_panier', text: 'Safe Place / un environnement calme avant de générer le panier' }],
  },
];

// ── Chips qui ne peuvent pas aller ensemble (notes de Rose, 30/12/2026) ──────
// Chaque chip de gauche s'oppose à chaque chip de droite, dans les deux sens.
const OPPOSITIONS: [string[], string[]][] = [
  [['fatiguee', 'extenuee', 'bloquee_au_lit', 'shutdown'], ['reposee', 'plein_denergie', 'rayonnante']],
  [['active'], ['bloquee_au_lit', 'shutdown']],
  [['malade', 'souffrante'], ['plein_denergie']],
  [['brouillard_mentale', 'indecise'], ['hyperfocalisee']],
  [['procrastination'], ['motivee']],
  [['confiante'], ['depersonnalisee']],
  [['apaisee'], ['en_colere', 'anxieuse', 'crise_panique', 'sous_le_choc']],
  [['heureuse'], ['triste', 'meurtrie', 'degoutee']],
];

export function sOpposent(a: string, b: string): boolean {
  return OPPOSITIONS.some(([g, d]) => (g.includes(a) && d.includes(b)) || (g.includes(b) && d.includes(a)));
}

/** Coche ou décoche un chip. Le dernier choisi remplace ceux qui le contredisent. */
export function basculerChip(choisis: string[], id: string): string[] {
  if (choisis.includes(id)) return choisis.filter(x => x !== id);
  return [...choisis.filter(x => !sOpposent(x, id)), id];
}

export function findRegularChip(id: string): RegularChip | undefined {
  return REGULAR_CHIPS.find(c => c.id === id);
}

export function findSpecialChip(id: string): SpecialChip | undefined {
  return SPECIAL_CHIPS.find(c => c.id === id);
}

// Somme des effets des chips normaux sélectionnés, axe par axe.
export function sumRegularEffects(selectedIds: string[]): Required<ChipAxes> {
  const sum: Required<ChipAxes> = { bocal: 0, mental: 0, physique: 0, douleur: 0 };
  for (const id of selectedIds) {
    const chip = findRegularChip(id);
    if (!chip) continue;
    sum.bocal += chip.effects.bocal ?? 0;
    sum.mental += chip.effects.mental ?? 0;
    sum.physique += chip.effects.physique ?? 0;
    sum.douleur += chip.effects.douleur ?? 0;
  }
  return sum;
}

// Multiplicateur de récupération nocturne selon la qualité de sommeil déclarée.
export type SleepAnswer = 'pas_du_tout' | 'mauvaise' | 'correct' | 'plutot' | 'tres';

export const SLEEP_OPTIONS: { key: SleepAnswer; label: string; multiplier: number }[] = [
  { key: 'pas_du_tout', label: 'Pas du tout reposant', multiplier: 1.2 },
  { key: 'mauvaise',    label: 'Mauvaise nuit',        multiplier: 1.5 },
  { key: 'correct',     label: 'Correct',              multiplier: 1.8 },
  { key: 'plutot',      label: 'Plutôt réparateur',    multiplier: 2.2 },
  { key: 'tres',        label: 'Très réparateur',      multiplier: 2.6 },
];

// Valeur par défaut si la question de sommeil est passée ("correct").
export const SLEEP_DEFAULT_MULTIPLIER = 1.8;

// Point ouvert du carnet, tranché avec Rose (session du 18/07/2026) : sans plancher, un
// bonbons_hier_soir à 0 redonne 0 le lendemain matin quel que soit le sommeil (0 × mult = 0),
// ce qui peut enfermer quelqu'un dans une spirale. Plancher fixé à 20% de taille_bocal_aujourdhui —
// aligné sur le seuil de sortie du Mode Zéro Énergie (déjà 20% ailleurs dans le carnet), pour
// rester cohérent plutôt que d'inventer un second seuil.
export const RECOVERY_FLOOR_RATIO = 0.2;

// Formule complète (carnet p.34) :
// taille_bocal_aujourdhui = référence + Σ(effets.bocal) [plafonné 30-180% de la référence]
// bonbons_debut_journee = min(bonbons_hier_soir × multiplicateur_sommeil, taille_bocal_aujourdhui)
// override force_minimum ("exténué·e") / force_maximum ("rayonnant·e") écrase la somme des effets.
export function computeDailyBocal(
  reference: number,
  bonbonsHierSoir: number,
  effectsBocal: number,
  sleepMultiplier: number,
  override?: 'force_minimum' | 'force_maximum'
): { tailleBocal: number; bonbonsDebut: number } {
  let tailleBocal: number;
  if (override === 'force_minimum') tailleBocal = reference * 0.3;
  else if (override === 'force_maximum') tailleBocal = reference * 1.8;
  else tailleBocal = Math.min(Math.max(reference + effectsBocal, reference * 0.3), reference * 1.8);
  tailleBocal = Math.round(tailleBocal);
  let bonbonsDebut = Math.min(Math.round(bonbonsHierSoir * sleepMultiplier), tailleBocal);
  if (bonbonsHierSoir <= 0) {
    bonbonsDebut = Math.max(bonbonsDebut, Math.round(tailleBocal * RECOVERY_FLOOR_RATIO));
  }
  return { tailleBocal, bonbonsDebut };
}

// Jauges séparées — le corps et la douleur au point du matin. Le bocal n'y entre pas.
// Chips normaux et spéciaux comptent. Le corps ne descend pas sous 1 ici (à la main, il va jusqu'à 0).
export const CORPS_MAX = 10;
export const DOULEUR_MAX = 4;
/** Un jour sans rien de particulier. */
export const JAUGES_DEPART = { corps: 6, douleur: 0 };

export function computeJauges(selectedIds: string[]): { corps: number; douleur: number } {
  let { corps, douleur } = JAUGES_DEPART;
  for (const id of selectedIds) {
    const effects = (findRegularChip(id) ?? findSpecialChip(id))?.effects;
    corps += effects?.physique ?? 0;
    douleur += effects?.douleur ?? 0;
  }
  return { corps: Math.max(1, Math.min(CORPS_MAX, corps)), douleur: Math.max(0, Math.min(DOULEUR_MAX, douleur)) };
}
