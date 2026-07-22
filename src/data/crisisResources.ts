// Détection de contenu sensible à 3 branches (brief "Détection de contenu sensible à 3
// branches — chat compagnon"). Tableau des ressources §3 — source de vérité pour les
// numéros affichés, jamais générés par le modèle (voir api/chat.ts : le modèle ne fait
// que classifier, les numéros viennent toujours d'ici pour éviter tout risque
// d'hallucination sur une information aussi sensible).
//
// ⚠️ Liste de départ — à faire valider/compléter par la relecture professionnelle
// (psy/juriste/association spécialisée) mentionnée en préambule du brief, avant toute
// mise en ligne publique.

export type CrisisTheme =
  | 'suicide'
  | 'violence_conjugale'
  | 'enfance_danger'
  | 'victimes_general'
  | 'harcelement_scolaire'
  | 'agression_sexuelle'
  | 'addictions'
  | 'detresse_lgbtq'
  | 'urgence_vitale';

export interface CrisisResource {
  theme: CrisisTheme;
  label: string;
  numbers: { label: string; contact: string; link: string }[];
  description: string;
}

export const CRISIS_RESOURCES: Record<CrisisTheme, CrisisResource> = {
  suicide: {
    theme: 'suicide',
    label: 'Détresse psychologique / suicide',
    numbers: [{ label: '3114', contact: '3114', link: 'tel:3114' }],
    description: 'Numéro national de prévention du suicide, gratuit, 24h/24 et 7j/7',
  },
  violence_conjugale: {
    theme: 'violence_conjugale',
    label: 'Violences conjugales',
    numbers: [{ label: '3919', contact: '3919', link: 'tel:3919' }],
    description: 'Écoute, appel anonyme et gratuit',
  },
  enfance_danger: {
    theme: 'enfance_danger',
    label: 'Enfance en danger',
    numbers: [{ label: '119', contact: '119', link: 'tel:119' }],
    description: 'Allô Enfance en Danger, gratuit et anonyme',
  },
  victimes_general: {
    theme: 'victimes_general',
    label: 'Victimes (général)',
    numbers: [{ label: '116 006', contact: '116006', link: 'tel:116006' }],
    description: 'France Victimes, écoute et accompagnement',
  },
  harcelement_scolaire: {
    theme: 'harcelement_scolaire',
    label: 'Harcèlement scolaire',
    numbers: [{ label: '3020', contact: '3020', link: 'tel:3020' }],
    description: 'Non Harcèlement, gratuit',
  },
  agression_sexuelle: {
    theme: 'agression_sexuelle',
    label: 'Viol / agression sexuelle',
    numbers: [{ label: '0 800 05 95 95', contact: '0800059595', link: 'tel:0800059595' }],
    description: 'Viols Femmes Informations, gratuit et anonyme',
  },
  addictions: {
    theme: 'addictions',
    label: 'Addictions',
    numbers: [{ label: '0 800 23 13 13', contact: '0800231313', link: 'tel:0800231313' }],
    description: 'Drogues Info Service, gratuit et anonyme',
  },
  detresse_lgbtq: {
    theme: 'detresse_lgbtq',
    label: 'Détresse LGBTQ+',
    numbers: [{ label: '01 48 06 42 41', contact: '0148064241', link: 'tel:0148064241' }],
    description: 'SOS Homophobie / Le Refuge',
  },
  urgence_vitale: {
    theme: 'urgence_vitale',
    label: 'Urgence vitale immédiate',
    numbers: [
      { label: '15', contact: '15', link: 'tel:15' },
      { label: '17', contact: '17', link: 'tel:17' },
      { label: '18', contact: '18', link: 'tel:18' },
    ],
    description: 'SAMU / Police / Pompiers',
  },
};

// Repli par défaut (brief §2, branche 1) : si aucun thème n'est identifiable avec
// confiance, on affiche 15/17/18 plutôt que de deviner.
export const DEFAULT_CRISIS_RESOURCE = CRISIS_RESOURCES.urgence_vitale;

export function getCrisisResource(theme: CrisisTheme | null): CrisisResource {
  return theme ? CRISIS_RESOURCES[theme] : DEFAULT_CRISIS_RESOURCE;
}
