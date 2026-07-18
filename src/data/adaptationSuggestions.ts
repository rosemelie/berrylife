// Suggestions groupées (carnet — "suggestion d'adaptation suite au questionnaire et
// compagnon défini") dérivées des particularités cochées à la création de compte
// (InformationDebutScreen, étape "Mieux te comprendre"). Chaque réglage reste
// opt-in, activé en un tap — jamais appliqué automatiquement.
export interface AdaptationSuggestion {
  id: string;
  neurodivIds: string[]; // déclenche la suggestion si l'une de ces particularités est cochée
  icon: string;
  label: string;
  desc: string;
}

export const ADAPTATION_SUGGESTIONS: AdaptationSuggestion[] = [
  {
    id: 'dyslexieFont',
    neurodivIds: ['dyslexie'],
    icon: '📖',
    label: 'Police dyslexie + texte agrandi',
    desc: 'Active une police plus lisible et augmente la taille du texte.',
  },
  {
    id: 'notifMatin',
    neurodivIds: ['tdah', 'burnout'],
    icon: '🔔',
    label: 'Notification du matin',
    desc: 'Rappel doux chaque matin pour composer ton panier du jour.',
  },
  {
    id: 'overstimulatedMode',
    neurodivIds: ['anxiete', 'autisme'],
    icon: '🧠',
    label: 'Mode overstimulé',
    desc: 'Active une interface épurée, débarrassée des stimuli superflus.',
  },
  {
    id: 'reduceAnimations',
    neurodivIds: ['autisme', 'anxiete'],
    icon: '🌀',
    label: 'Réduire les animations',
    desc: 'Limite les transitions et effets de mouvement dans l\'interface.',
  },
  {
    id: 'separateGaugesEnabled',
    neurodivIds: ['fatigue', 'burnout'],
    icon: '⚡',
    label: 'Jauges séparées',
    desc: 'Sépare le suivi de ton énergie physique et mentale plutôt qu\'une jauge unique.',
  },
  {
    id: 'hapticFeedback',
    neurodivIds: ['tdah'],
    icon: '📳',
    label: 'Retour haptique',
    desc: 'Active les vibrations légères lors des interactions clés.',
  },
];

// Clé de useStore à activer (toggle booléen simple) pour chaque suggestion acceptée.
export const SUGGESTION_TOGGLE_KEY: Record<string, string> = {
  notifMatin: 'notifMatin',
  overstimulatedMode: 'overstimulatedMode',
  reduceAnimations: 'reduceAnimations',
  separateGaugesEnabled: 'separateGaugesEnabled',
  hapticFeedback: 'hapticFeedback',
};
