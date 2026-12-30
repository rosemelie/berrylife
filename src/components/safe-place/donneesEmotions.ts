// ── Données émotions ──
// `court` : le petit texte sous chaque nuance.
export const EMO_DATA: Record<string, {
  label: string; emoji: string;
  nuances: { e: string; n: string; court: string; bg: string; d: string; t: string }[];
}> = {
  joie: { label: 'Joie', emoji: '😊', nuances: [
    { e: '🥰', n: 'Amour', court: 'une chaleur profonde',       bg: '#FDE1F9', d: "Une chaleur profonde envers quelqu'un.",             t: 'Note ce moment dans ton journal.' },
    { e: '✨', n: 'Enchantement', court: 'presque magique',bg: '#FEF7E7', d: "Une joie inattendue, presque magique.",              t: "Qu'est-ce qui a provoqué ça ? C'est précieux." },
    { e: '😌', n: 'Sérénité', court: 'un calme doux',    bg: '#F1F9EC', d: "Un calme doux, tu te sens bien.",                   t: 'Savoure ce moment sans te précipiter.' },
    { e: '🌟', n: 'Fierté', court: 'content·e de toi',      bg: '#FCE8BA', d: "Tu es contente de toi, et c'est mérité.",           t: 'Rappelle-toi de ça les jours difficiles.' },
  ]},
  tristesse: { label: 'Tristesse', emoji: '😢', nuances: [
    { e: '😔', n: 'Mélancolie', court: 'un manque diffus',  bg: '#F1F9EC', d: "Une nostalgie douce-amère, un manque diffus.",      t: "La tristesse a le droit d'être là." },
    { e: '💔', n: 'Chagrin', court: 'une douleur du cœur',     bg: '#FDE1F9', d: "Une douleur du cœur, souvent liée à une perte.",   t: "Tu n'es pas seul·e dans ça." },
    { e: '😶', n: 'Vide', court: 'une absence de ressenti',        bg: '#FEEEFC', d: "Une absence de ressenti, parfois plus lourde.",     t: 'Le vide dit qu\'on a besoin de pause.' },
    { e: '🌧️', n: 'Désespoir', court: 'tristesse et inquiétude',  bg: '#F1F9EC', d: "Quand la tristesse se mêle à l'inquiétude.",        t: "C'est temporaire. Parles-en à quelqu'un." },
  ]},
  peur: { label: 'Peur', emoji: '😰', nuances: [
    { e: '😰', n: 'Anxiété', court: 'une inquiétude diffuse',     bg: '#F1F9EC', d: "Une inquiétude diffuse, parfois sans cause claire.", t: 'Essaie la respiration 4-7-8.' },
    { e: '😱', n: 'Panique', court: 'une alerte qui déborde',     bg: '#FEF7E7', d: "Un état d'alerte intense qui déborde.",             t: 'Pose tes pieds au sol. Tu es en sécurité.' },
    { e: '🙈', n: 'Honte', court: 'le regard des autres',       bg: '#FEEEFC', d: "La peur du regard des autres.",                    t: 'Tu mérites d\'être vue.' },
    { e: '🌀', n: 'Vertige', court: 'perdre ses repères',     bg: '#F1F9EC', d: "Perte de repères, sentiment de flotter.",           t: 'Nomme 5 choses que tu vois autour de toi.' },
  ]},
  colere: { label: 'Colère', emoji: '😤', nuances: [
    { e: '😤', n: 'Frustration', court: 'pas comme prévu', bg: '#FEF7E7', d: "Quand les choses ne vont pas comme prévu.",         t: 'Note ce qui ne va pas.' },
    { e: '🔥', n: 'Rage', court: 'une tension intense',        bg: '#FEF7E7', d: "Une tension intense qui cherche à sortir.",          t: 'Bouge ton corps — marche, secoue les mains.' },
    { e: '😒', n: 'Irritabilité', court: 'tout agace',bg: '#FEF7E7', d: "Tout agace, même les petites choses.",              t: 'Souvent signe de fatigue. Prends soin de toi.' },
    { e: '💚', n: 'Jalousie', court: 'vouloir ce qu’a l’autre',    bg: '#F1F9EC', d: "Un désir de ce que l'autre a.",                    t: 'La jalousie parle de tes propres envies.' },
  ]},
  fatigue: { label: 'Fatigue', emoji: '😴', nuances: [
    { e: '😴', n: 'Épuisement', court: 'à bout',  bg: '#F1F9EC', d: "Le corps et l'esprit sont à bout.",                t: 'Repose-toi sans culpabiliser.' },
    { e: '🧠', n: 'Surcharge', court: 'trop de pensées',   bg: '#FDE1F9', d: "Trop de pensées, de tâches, de décisions.",         t: "Écris tout ce qui encombre ton esprit." },
    { e: '💤', n: 'Somnolence', court: 'besoin de sommeil',  bg: '#F1F9EC', d: "Un besoin physique intense de sommeil.",            t: '20 minutes de repos font des miracles.' },
    { e: '🥱', n: 'Ennui', court: 'un manque de sens',       bg: '#F1F9EC', d: "Un manque de stimulation ou de sens.",              t: "C'est souvent un signal que quelque chose manque." },
  ]},
  vide: { label: 'Vide', emoji: '😶', nuances: [
    { e: '😐', n: 'Détachement', court: 'voir sa vie de loin', bg: '#F1F9EC', d: "On observe sa vie de loin, sans s'y sentir.",       t: 'Le détachement peut être une protection.' },
    { e: '🌫️', n: 'Brume', court: 'du mal à penser',      bg: '#F1F9EC', d: "Difficile de penser clairement.",                   t: 'Bois de l\'eau. Bouge un peu.' },
    { e: '🫥', n: 'Invisibilité', court: 'ne pas exister',bg: '#FDE1F9', d: "Sentiment de ne pas exister pour les autres.",      t: 'Tu mérites d\'être vue et entendue.' },
    { e: '🔇', n: 'Silence', court: 'plus rien ne parle',     bg: '#F1F9EC', d: "Plus rien ne parle en soi.",                        t: 'Parfois le silence est une forme de repos.' },
  ]},
  ok: { label: 'Ok', emoji: '🙂', nuances: [
    { e: '🙂', n: 'Neutre', court: 'stable',      bg: '#F1F9EC', d: "Pas en haut, pas en bas. Stable.",                  t: 'Les jours stables sont des jours de recharge.' },
    { e: '😌', n: 'Apaisé·e', court: 'une paix tranquille',    bg: '#F1F9EC', d: "Une forme de paix tranquille.",                     t: 'Fais quelque chose que tu aimes.' },
    { e: '🌤️', n: 'Légèreté', court: 'mieux qu’hier',   bg: '#FEF7E7', d: "Un peu mieux qu'hier, ça suffit.",                  t: 'Félicitations. Vraiment.' },
    { e: '💪', n: 'Motivé·e', court: 'prêt·e à commencer',    bg: '#F1F9EC', d: "L'énergie est là pour commencer quelque chose.",   t: 'Lance-toi sur une petite tâche.' },
  ]},
};

// ── Roue des émotions ────────────────────────────────────────────────────────
export const WHEEL_EMOS = [
  { id: 'joie',      color: '#F8CB62', label: 'Joie' },
  { id: 'tristesse', color: '#6240BF', label: 'Tristesse' },
  { id: 'degout',    color: '#77C23D', label: 'Dégoût' },
  { id: 'peur',      color: '#DE7CCB', label: 'Peur' },
  { id: 'colere',    color: '#FF2E35', label: 'Colère' },
  { id: 'anxiete',   color: '#F5AE0A', label: 'Anxiété' },
  { id: 'envie',     color: '#A8D883', label: 'Envie' },
  { id: 'ennui',     color: '#6240BF', label: 'Ennui' },
  { id: 'embarras',  color: '#DE7CCB', label: 'Embarras' },
  { id: 'confiance', color: '#A8D883', label: 'Confiance' },
  { id: 'surprise',  color: '#F7BD36', label: 'Surprise' },
  { id: 'calme',     color: '#CCE8B7', label: 'Calme' },
];
