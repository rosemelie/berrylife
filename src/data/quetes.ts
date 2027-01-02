import { Priority } from '../store/useStore';

// ── Données quêtes (panier_du_jour.html) — icône Ionicons plutôt qu'emoji ───────
export const ALL_QUESTS = [
  { id:1, type:'repos', label:'Fermer les yeux 20 minutes', cost:0, reward:4, icon:'moon' },
  { id:2, type:'repos', label:'S\'allonger et relâcher les épaules', cost:0, reward:2, icon:'leaf' },
  { id:3, type:'repos', label:'Mettre une chanson que tu aimes', cost:0, reward:1, icon:'musical-notes' },
  { id:4, type:'repos', label:'T\'offrir une petite douceur', cost:0, reward:1, icon:'ice-cream', foodRelated:true },
  { id:5, type:'repos', label:'Un moment sans parler à personne', cost:0, reward:1, icon:'people' },
  { id:6, type:'repos', label:'Revoir un épisode que tu connais', cost:0, reward:1, icon:'tv' },
  { id:7, type:'repos', label:'T\'asseoir 5 minutes sans rien faire', cost:0, reward:1, icon:'pause-circle' },
  { id:8, type:'repos', label:'Te préparer une boisson chaude', cost:0, reward:1, icon:'cafe', foodRelated:true },
  { id:9, type:'repos', label:'Rester au lit sans culpabiliser', cost:0, reward:1, icon:'bed' },
  { id:40, type:'repos', label:'Mettre son casque anti-bruit', cost:0, reward:2, icon:'headset' },
  { id:41, type:'repos', label:'Tamiser la lumière', cost:0, reward:1, icon:'bulb' },
  { id:42, type:'repos', label:'Tripoter un objet qui t\'apaise', cost:0, reward:1, icon:'shapes' },
  { id:43, type:'repos', label:'Dessiner, lire ou jouer 10 min', cost:0, reward:1, icon:'color-palette' },
  { id:44, type:'repos', label:'Souffler lentement, trois fois', cost:0, reward:1, icon:'leaf' },
  { id:45, type:'repos', label:'Écrire ce qui tourne dans ta tête', cost:0, reward:1, icon:'create' },
  { id:46, type:'repos', label:'S\'emmitoufler dans un plaid', cost:0, reward:1, icon:'bed' },
  { id:12, type:'routine', label:'Prendre tes médicaments', cost:0, icon:'medkit' },
  { id:14, type:'routine', label:'Boire de l\'eau', cost:0, icon:'water', foodRelated:true },
  { id:13, type:'routine', label:'Manger un vrai repas', cost:3, icon:'restaurant', foodRelated:true },
  { id:25, type:'routine', label:'Manger un petit quelque chose', cost:0, icon:'nutrition', foodRelated:true },
  { id:10, type:'routine', label:'Se lever et s\'habiller', cost:3, icon:'shirt' },
  { id:11, type:'routine', label:'Se brosser les dents', cost:2, icon:'happy' },
  { id:37, type:'routine', label:'Se laver le visage', cost:1, icon:'water' },
  { id:38, type:'routine', label:'Changer de vêtements', cost:1, icon:'shirt' },
  { id:26, type:'routine', label:'Faire une toilette rapide', cost:2, icon:'water' },
  { id:27, type:'routine', label:'Prendre une douche', cost:4, icon:'water' },
  { id:28, type:'routine', label:'Préparer à manger', cost:4, icon:'restaurant', foodRelated:true },
  { id:15, type:'routine', label:'Faire son lit', cost:2, icon:'bed' },
  { id:39, type:'routine', label:'Ouvrir la fenêtre', cost:0, icon:'sunny' },
  { id:35, type:'routine', label:'Sortir les poubelles', cost:2, icon:'trash' },
  { id:47, type:'routine', label:'Se coiffer', cost:1, icon:'happy' },
  { id:48, type:'routine', label:'Mettre sa crème ou son soin', cost:1, icon:'flower' },
  { id:49, type:'routine', label:'S\'étirer 5 minutes', cost:1, icon:'flower' },
  { id:50, type:'routine', label:'Nourrir son animal', cost:1, icon:'paw' },
  { id:51, type:'routine', label:'Débarrasser un coin de table', cost:2, icon:'sparkles' },
  { id:52, type:'routine', label:'Préparer ses affaires de demain', cost:2, icon:'bag' },
  { id:53, type:'routine', label:'Mettre le téléphone à charger', cost:0, icon:'battery-charging' },
  { id:54, type:'routine', label:'Éteindre les écrans un moment', cost:1, icon:'moon' },
  { id:55, type:'routine', label:'Se mettre en pyjama', cost:1, icon:'shirt' },
  { id:56, type:'routine', label:'Changer les draps', cost:4, icon:'bed' },
  { id:57, type:'routine', label:'Arroser les plantes', cost:1, icon:'leaf' },
  { id:58, type:'routine', label:'Changer la serviette', cost:1, icon:'water' },
  { id:16, type:'mission', label:'Répondre à un message', cost:4, icon:'chatbubble' },
  { id:29, type:'mission', label:'Lancer une lessive', cost:4, icon:'shirt' },
  { id:36, type:'mission', label:'Ranger le linge', cost:3, icon:'shirt' },
  { id:34, type:'mission', label:'Faire la vaisselle', cost:4, icon:'restaurant' },
  { id:17, type:'mission', label:'Faire une petite corvée', cost:5, icon:'sparkles' },
  { id:19, type:'mission', label:'Sortir de chez soi', cost:5, icon:'walk' },
  { id:18, type:'mission', label:'20 min de travail/études', cost:6, icon:'book' },
  { id:20, type:'mission', label:'Appeler quelqu\'un', cost:6, icon:'call' },
  { id:31, type:'mission', label:'Prendre un rendez-vous', cost:6, icon:'calendar' },
  { id:30, type:'mission', label:'Faire les courses', cost:7, icon:'cart' },
  { id:21, type:'attaque', label:'Bouger comme tu aimes 20 min', cost:8, icon:'fitness' },
  { id:32, type:'attaque', label:'Avancer un papier', cost:8, icon:'document-text' },
  { id:23, type:'attaque', label:'Aller voir du monde', cost:9, icon:'people' },
  { id:33, type:'attaque', label:'Nettoyer une pièce', cost:10, icon:'home' },
];

/** Toujours proposées, même sans un seul bonbon : elles ne coûtent rien. */
export const INDISPENSABLES = [12, 14];
export const PETIT_REPAS = 25;
export const VRAI_REPAS = 13;
/** 905 : le petit repas proposé pendant les règles. */
const REPAS_QUI_COUTENT = [VRAI_REPAS, 905];

/**
 * Avec « Cacher la nourriture » : manger ne coûte rien, et la grosse quête « Bouger » devient toute douce.
 * Les quêtes écrites par la personne ne changent pas (elles ont d'autres identifiants).
 */
export function adapterQuete<T extends { id: number; label: string; cost: number; entiere?: { label: string; cost: number } }>(q: T, discret: boolean): T {
  if (!discret) return q;
  if (REPAS_QUI_COUTENT.includes(q.id)) return { ...q, cost: 0, ...(q.entiere && { entiere: { ...q.entiere, cost: 0 } }) };
  const sport = 'Bouger comme tu aimes 20 min';
  if (q.id === 21 && (q.label === sport || q.entiere?.label === sport)) {
    const douce = { label: 'Bouger un peu, pour le plaisir', cost: 2 };
    return q.entiere ? { ...q, entiere: douce } : { ...q, ...douce };
  }
  return q;
}

/** La version mini d'une quête, pour les jours où l'entière est trop dure. */
export const MINI: Record<number, { label: string; cost: number }> = {
  10: { label: 'S\'asseoir au bord du lit', cost: 1 },
  11: { label: 'Faire un bain de bouche', cost: 1 },
  13: { label: 'Manger quelque chose de tout prêt', cost: 1 },
  15: { label: 'Tirer la couette', cost: 1 },
  27: { label: 'Faire une toilette au gant', cost: 1 },
  28: { label: 'Sortir quelque chose de tout prêt', cost: 1 },
  35: { label: 'Fermer le sac poubelle', cost: 1 },
  47: { label: 'Attacher ses cheveux', cost: 0 },
  49: { label: 'Étirer juste les bras', cost: 0 },
  51: { label: 'Enlever un seul verre', cost: 0 },
  52: { label: 'Poser ses clés près de la porte', cost: 0 },
  54: { label: 'Poser le téléphone 5 minutes', cost: 0 },
  56: { label: 'Changer juste la taie', cost: 1 },
  16: { label: 'Répondre juste avec un emoji', cost: 1 },
  17: { label: 'Jeter trois choses', cost: 1 },
  18: { label: '5 min de travail/études', cost: 2 },
  19: { label: 'Aller sur le pas de la porte', cost: 1 },
  20: { label: 'Laisser un message vocal', cost: 2 },
  29: { label: 'Mettre le linge sale au panier', cost: 1 },
  30: { label: 'Écrire la liste de courses', cost: 2 },
  31: { label: 'Noter le numéro à appeler', cost: 1 },
  34: { label: 'Laver une assiette et un verre', cost: 1 },
  36: { label: 'Plier trois vêtements', cost: 1 },
  21: { label: '5 min d\'étirements', cost: 2 },
  23: { label: 'Y passer seulement 30 min', cost: 4 },
  32: { label: 'Ouvrir l\'enveloppe ou le mail', cost: 2 },
  33: { label: 'Ranger cinq objets', cost: 2 },
};

/** Une mission est une quête découpée : ses étapes de départ, que la personne peut changer. */
export const ETAPES: Record<number, string[]> = {
  16: ['Ouvrir le message', 'Écrire une réponse, même courte', 'Envoyer'],
  17: ['Choisir une seule corvée', 'Sortir ce qu’il faut', 'La faire', 'Ranger ce que tu as sorti'],
  18: ['Choisir une seule tâche', 'Ouvrir ou sortir ce qu’il faut', 'Lancer un minuteur de 20 min', 'S’arrêter quand il sonne'],
  19: ['S’habiller pour dehors', 'Prendre les clés et le téléphone', 'Passer la porte', 'Marcher un peu, puis rentrer'],
  20: ['Choisir qui appeler', 'Noter ce que tu veux dire', 'Appeler'],
  29: ['Rassembler le linge', 'Le mettre dans la machine', 'Ajouter la lessive', 'Lancer le programme'],
  30: ['Écrire la liste', 'Prendre un sac et de quoi payer', 'Faire les achats', 'Ranger les courses'],
  31: ['Trouver le numéro ou le site', 'Regarder tes disponibilités', 'Appeler ou réserver', 'Noter la date'],
  34: ['Vider l’évier', 'Laver les verres et les couverts', 'Laver les assiettes et les plats', 'Essuyer l’évier'],
  36: ['Poser le linge sur le lit', 'Faire des petites piles', 'Ranger une pile à la fois'],
};

/** Les petites étapes proposées pour une routine qui en a. */
export const ETAPES_ROUTINES: Record<number, string[]> = {
  56: ['Enlever les draps sales', 'Poser les propres sur le lit', 'Mettre le drap-housse', 'Mettre la couette dans sa housse'],
  27: ['Préparer la serviette et les affaires', 'Faire couler l’eau', 'Se laver', 'Se sécher et s’habiller'],
};

export const REWARD_MAP: Record<string, number> = { repos:2, routine:2, mission:3, attaque:5 };

// Priorité par défaut suggérée selon le type de quête — reste modifiable par l'utilisateur.
const DEFAULT_PRIORITY: Record<string, Priority> = { repos: 'neutre', routine: 'faible', mission: 'modere', attaque: 'importante' };
export const withPriority = <T extends { type: string }>(q: T): T & { priority: Priority } =>
  ({ ...q, priority: DEFAULT_PRIORITY[q.type] || 'neutre' });
