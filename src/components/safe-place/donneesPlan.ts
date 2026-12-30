export type CategoryState = { selected: string[]; other: string };
export type PersonEntry = { category: string; prenom: string; contact: string; isPriority: boolean };
export type ProEntry = { category: string; nom: string; contact: string };

export const CHECKBOX_CATEGORIES: { key: string; emoji: string; title: string; prompt: string; options: string[] }[] = [
  {
    key: 'signes', emoji: '🔎', title: 'Mes signes avant-coureurs',
    prompt: 'Comment je sais que ça devient difficile pour moi ?',
    options: ["Je n'arrive plus à dormir / je dors trop", "Je m'isole, j'évite les gens", "Je rumine, je n'arrête pas de penser à la même chose", "Je ne mange plus normalement (trop ou plus assez)", "Je pleure facilement, ou au contraire je ne ressens plus rien", "Je deviens irritable, tout m'agace", "J'ai des pensées noires", "Je néglige mon corps (hygiène, soins)", "Je consomme plus (alcool, écrans, etc.) pour fuir"],
  },
  {
    key: 'pas_aide', emoji: '🚫', title: "Ce qui ne m'aide PAS",
    prompt: "Pour éviter qu'on te propose ça sans le vouloir.",
    options: ["Qu'on me dise « pense à autre chose »", "Qu'on me pose plein de questions", 'Rester seule trop longtemps'],
  },
  {
    key: 'seule', emoji: '🧘', title: 'Ce que je peux faire seule, tout de suite',
    prompt: "Des petites choses qui m'aident à tenir dans l'instant.",
    options: ['Respirer profondément', 'Sortir marcher, même 5 minutes', 'Écouter de la musique précise', 'Prendre une douche ou me laver le visage', 'Écrire ce que je ressens', 'Serrer un objet doux, une peluche, un coussin', 'Regarder quelque chose de familier et rassurant', "Boire un verre d'eau, manger quelque chose de simple"],
  },
  {
    key: 'lieux', emoji: '🌳', title: "Lieux ou activités qui m'aident",
    prompt: 'Des endroits ou occupations qui me changent les idées.',
    options: ['Un parc, être dehors', 'Chez un proche', 'Un endroit précis', 'Dessiner, créer', 'Bouger, faire du sport', 'Un endroit calme et familier chez moi'],
  },
  {
    key: 'securite', emoji: '🔒', title: 'Rendre mon environnement plus sûr',
    prompt: "Qu'est-ce qui pourrait t'aider à te sentir en sécurité chez toi ?",
    options: ["Demander à quelqu'un de garder certains objets pour moi le temps que ça aille mieux", "Rester avec quelqu'un plutôt que seul·e", 'Éviter certains lieux pour un temps'],
  },
];

export const PERSONNES_CATEGORIES = ['Famille', 'Ami·e proche', 'Camarade', 'Partenaire', 'Autre'];
export const PRO_CATEGORIES = ['Médecin traitant', 'Psychologue ou psychiatre', 'Infirmier·ère scolaire', "Service d'écoute (3114)", 'Autre'];

export const URGENCY_LEVELS: { key: 'ca_va' | 'difficile' | 'urgent'; emoji: string; label: string }[] = [
  { key: 'ca_va', emoji: '🙂', label: 'Ça va' },
  { key: 'difficile', emoji: '😕', label: 'Difficile' },
  { key: 'urgent', emoji: '🆘', label: 'Urgent' },
];

export const SEULE_PHRASES: Record<string, { text: string; type: 'breathing' | 'generic' }> = {
  'Respirer profondément': { text: 'Essaie de respirer avec moi, doucement, pendant 1 minute.', type: 'breathing' },
  'Sortir marcher, même 5 minutes': { text: 'Sors marcher, même juste 5 minutes, même juste devant chez toi.', type: 'generic' },
  'Prendre une douche ou me laver le visage': { text: "Va prendre une douche, ou juste te passer un peu d'eau fraîche sur le visage.", type: 'generic' },
  'Écrire ce que je ressens': { text: 'Écris ce que tu ressens, même en vrac, sans te relire.', type: 'generic' },
  'Serrer un objet doux, une peluche, un coussin': { text: 'Va chercher un objet doux à serrer contre toi — une peluche, un coussin.', type: 'generic' },
  'Regarder quelque chose de familier et rassurant': { text: 'Regarde quelque chose de familier et rassurant, une série ou une vidéo que tu connais déjà.', type: 'generic' },
  "Boire un verre d'eau, manger quelque chose de simple": { text: "Bois un verre d'eau, ou mange quelque chose de simple.", type: 'generic' },
  'Écouter de la musique précise': { text: 'Mets la musique qui t\'aide, celle que tu as en tête.', type: 'generic' },
};

export type Suggestion = { text: string; type: 'breathing' | 'contact' | 'call3114' | 'generic' };
