import { Priority } from '../store/useStore';

// ── Données quêtes (panier_du_jour.html) — icône Ionicons plutôt qu'emoji ───────
export const ALL_QUESTS = [
  { id:1, type:'repos', label:'Faire une sieste', cost:0, reward:4, icon:'moon' },
  { id:2, type:'repos', label:'Se relaxer', cost:0, reward:2, icon:'leaf' },
  { id:3, type:'repos', label:'Écouter de la musique', cost:0, reward:1, icon:'musical-notes' },
  { id:4, type:'repos', label:'S\'autoriser une petite douceur', cost:0, reward:1, icon:'ice-cream', foodRelated:true },
  { id:5, type:'repos', label:'Recharger sa batterie sociale', cost:0, reward:1, icon:'people' },
  { id:6, type:'repos', label:'Regarder en boucle sa série préférée', cost:0, reward:1, icon:'tv' },
  { id:7, type:'repos', label:'Faire une pause', cost:0, reward:1, icon:'pause-circle' },
  { id:8, type:'repos', label:'Se servir un bon chocolat chaud', cost:0, reward:1, icon:'cafe', foodRelated:true },
  { id:9, type:'repos', label:'Rester au lit', cost:0, reward:1, icon:'bed' },
  { id:12, type:'routine', label:'Prendre ses médicaments, si tu en as', cost:0, icon:'medkit' },
  { id:14, type:'routine', label:'Boire de l\'eau', cost:0, icon:'water', foodRelated:true },
  { id:13, type:'routine', label:'Manger un vrai repas', cost:3, icon:'restaurant', foodRelated:true },
  { id:25, type:'routine', label:'Manger un petit quelque chose', cost:0, icon:'nutrition', foodRelated:true },
  { id:10, type:'routine', label:'Se lever et s\'habiller', cost:3, icon:'shirt' },
  { id:11, type:'routine', label:'Se brosser les dents', cost:2, icon:'happy' },
  { id:26, type:'routine', label:'Faire une toilette rapide', cost:2, icon:'water' },
  { id:27, type:'routine', label:'Prendre une douche', cost:4, icon:'water' },
  { id:28, type:'routine', label:'Préparer à manger', cost:4, icon:'restaurant', foodRelated:true },
  { id:15, type:'routine', label:'Faire son lit', cost:2, icon:'bed' },
  { id:16, type:'mission', label:'Répondre à un message', cost:4, icon:'chatbubble' },
  { id:29, type:'mission', label:'Lancer une lessive', cost:4, icon:'shirt' },
  { id:17, type:'mission', label:'Faire une corvée rapide', cost:5, icon:'sparkles' },
  { id:19, type:'mission', label:'Sortir de chez soi', cost:5, icon:'walk' },
  { id:18, type:'mission', label:'20 min de travail/études', cost:6, icon:'book' },
  { id:20, type:'mission', label:'Appeler quelqu\'un', cost:6, icon:'call' },
  { id:31, type:'mission', label:'Prendre un rendez-vous', cost:6, icon:'calendar' },
  { id:30, type:'mission', label:'Faire les courses', cost:7, icon:'cart' },
  { id:21, type:'attaque', label:'Faire du sport', cost:8, icon:'fitness' },
  { id:32, type:'attaque', label:'Faire un papier administratif', cost:8, icon:'document-text' },
  { id:23, type:'attaque', label:'Événement social', cost:9, icon:'people' },
  { id:33, type:'attaque', label:'Faire le ménage d\'une pièce', cost:10, icon:'home' },
];

/** Toujours proposées, même sans un seul bonbon : elles ne coûtent rien. */
export const INDISPENSABLES = [12, 14];
export const PETIT_REPAS = 25;
export const VRAI_REPAS = 13;

export const REWARD_MAP: Record<string, number> = { repos:2, routine:2, mission:3, attaque:5 };

// Priorité par défaut suggérée selon le type de quête — reste modifiable par l'utilisateur.
const DEFAULT_PRIORITY: Record<string, Priority> = { repos: 'neutre', routine: 'faible', mission: 'modere', attaque: 'importante' };
export const withPriority = <T extends { type: string }>(q: T): T & { priority: Priority } =>
  ({ ...q, priority: DEFAULT_PRIORITY[q.type] || 'neutre' });
