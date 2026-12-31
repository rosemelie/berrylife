// ── Données émotions ──
// `d` : à quoi ça ressemble. `t` : un geste précis. `lien` : la page qui peut aider ensuite.
// Textes à faire relire par un·e psychologue avant la mise en ligne.
export type LienEmotion = 'aide' | 'respirer' | 'dechirer';
// `court` : le petit texte sous chaque nuance.
export const EMO_DATA: Record<string, {
  label: string; emoji: string;
  nuances: { e: string; n: string; court: string; bg: string; d: string; t: string; lien?: LienEmotion }[];
}> = {
  joie: { label: 'Joie', emoji: '😊', nuances: [
    { e: '🥰', n: 'Amour', court: 'une chaleur profonde',       bg: '#FDE1F9', d: "Tu penses à quelqu’un et ta poitrine se réchauffe. Ça peut être une personne, un animal, ou même un lieu. Ce n’est pas forcément romantique.", t: "Dis-lui une chose précise que tu aimes chez cette personne, même par message." },
    { e: '✨', n: 'Enchantement', court: 'presque magique',bg: '#FEF7E7', d: "Un détail t’attrape et le reste du monde s’arrête un instant : une lumière, une chanson, une rencontre. C’était inattendu, et c’est pour ça que ça brille.", t: "Prends une photo ou écris trois mots, juste pour toi." },
    { e: '😌', n: 'Sérénité', court: 'un calme doux',    bg: '#F1F9EC', d: "Rien ne tire sur toi. Tes épaules sont basses, tu n’attends pas la prochaine catastrophe. Ce calme peut sembler étrange si tu n’en as pas l’habitude.", t: "Regarde où tu es et avec qui. Ce sont des indices pour y revenir." },
    { e: '🌟', n: 'Fierté', court: 'content·e de toi',      bg: '#FCE8BA', d: "Tu as fait quelque chose qui te coûtait, et tu le sais. Même si personne d’autre ne voit l’effort qu’il a fallu.", t: "Écris ce que ça t’a demandé, pas seulement ce que tu as réussi." },
  ]},
  tristesse: { label: 'Tristesse', emoji: '😢', nuances: [
    { e: '😔', n: 'Mélancolie', court: 'un manque diffus',  bg: '#F1F9EC', d: "Une vieille photo, une odeur, un dimanche soir. Quelque chose te manque, sans que tu saches toujours quoi. C’est triste et doux à la fois.", t: "Mets la musique qui va avec. Tu n’as pas besoin de la chasser." },
    { e: '💔', n: 'Chagrin', court: 'une douleur du cœur',     bg: '#FDE1F9', d: "Ça fait mal comme un vrai coup, souvent après une perte ou une séparation. Ça revient par vagues, parfois pour un tout petit détail.", t: "Choisis une personne qui peut juste écouter, sans chercher à réparer." },
    { e: '😶', n: 'Vide', court: 'une absence de ressenti',        bg: '#FEEEFC', d: "Tu devrais être triste, et il n’y a rien. Tu fais les gestes de la journée comme en pilote automatique. Ne rien sentir peut être aussi lourd que pleurer.", t: "Touche quelque chose de froid ou de doux, et décris-le en trois mots." },
    { e: '🌧️', n: 'Désespoir', court: 'ne plus voir d’issue',  bg: '#F1F9EC', d: "Tu n’arrives plus à imaginer que ça puisse aller mieux. Même les choses que tu aimes semblent loin. Ce que tu ressens est réel, et c’est lourd à porter sans aide.", t: "Envoie juste « ça ne va pas trop » à une personne de confiance. Tu n’as pas besoin d’expliquer.", lien: 'aide' },
  ]},
  peur: { label: 'Peur', emoji: '😰', nuances: [
    { e: '😰', n: 'Anxiété', court: 'une inquiétude diffuse',     bg: '#F1F9EC', d: "Ton ventre se serre et ta tête prépare déjà tout ce qui pourrait mal tourner. Parfois, tu ne sais même pas ce qui a commencé.", t: "Écris ce qui t’inquiète, puis entoure la seule chose sur laquelle tu peux agir aujourd’hui.", lien: 'respirer' },
    { e: '😱', n: 'Panique', court: 'une alerte qui déborde',     bg: '#FEF7E7', d: "Le cœur cogne, l’air manque, tout va trop vite. C’est une alarme qui sonne très fort, et c’est terrifiant à vivre. Si c’est la première fois, ou si tu as un doute pour ta santé, appelle le 15.", t: "Pose tes pieds bien à plat, et souffle plus longtemps que tu n’inspires.", lien: 'respirer' },
    { e: '🙈', n: 'Honte', court: 'envie de disparaître',       bg: '#FEEEFC', d: "Tu repenses à cette phrase que tu as dite, et tu voudrais disparaître sous la table. La honte te fait croire que c’est toi, le problème, pas ce qui s’est passé.", t: "Raconte la scène comme si elle était arrivée à quelqu’un que tu aimes. Que lui dirais-tu ?", lien: 'dechirer' },
    { e: '🌀', n: 'Vertige', court: 'perdre ses repères',     bg: '#F1F9EC', d: "Tout bouge trop vite, ou plus rien n’a l’air solide. Ça arrive souvent quand un repère change : un départ, une décision, une nouvelle.", t: "Nomme cinq choses que tu vois autour de toi, puis une qui n’a pas changé cette semaine." },
  ]},
  colere: { label: 'Colère', emoji: '😤', nuances: [
    { e: '😤', n: 'Frustration', court: 'pas comme prévu', bg: '#FEF7E7', d: "Tu as tout fait comme il fallait, et ça ne marche quand même pas. L’énergie est là, mais elle tape contre un mur.", t: "Pose la chose dix minutes. Ensuite, demande-toi si c’est le but ou seulement le chemin qui coince." },
    { e: '🔥', n: 'Rage', court: 'une tension intense',        bg: '#FEF7E7', d: "Ça brûle, ta mâchoire se serre, tu voudrais que ça sorte tout de suite. Cette force dit souvent qu’une limite a été franchie.", t: "Fais sortir la force sans blesser personne, ni toi : secoue les bras, marche vite, déchire une feuille.", lien: 'dechirer' },
    { e: '😒', n: 'Irritabilité', court: 'tout agace',bg: '#FEF7E7', d: "Un stylo qu’on clique, une question de trop, une étiquette qui gratte : tout t’agace. C’est souvent la dernière goutte, pas la première.", t: "Cherche ce qui déborde déjà : le sommeil, le bruit, la chaleur ou trop de monde. Baisse une seule de ces choses." },
    { e: '💚', n: 'Jalousie', court: 'vouloir ce qu’a l’autre',    bg: '#F1F9EC', d: "Tu vois ce qu’a l’autre, et ça pique. Tu peux être content·e pour cette personne et avoir mal en même temps. Ça ne fait pas de toi quelqu’un de méchant.", t: "Finis la phrase : « moi aussi, j’aimerais… »." },
  ]},
  fatigue: { label: 'Fatigue', emoji: '😴', nuances: [
    { e: '😴', n: 'Épuisement', court: 'à bout',  bg: '#F1F9EC', d: "Même te reposer demande un effort. Tu dors et tu te réveilles vidé·e. Ce n’est pas de la paresse : il n’y a plus rien à dépenser.", t: "Enlève une chose de ta journée au lieu d’ajouter du repos par-dessus. Si ça dure, parles-en à un·e médecin." },
    { e: '🧠', n: 'Surcharge', court: 'trop de pensées',   bg: '#FDE1F9', d: "Trente onglets ouverts dans la tête, et quelqu’un te demande encore ce que tu veux ce soir. Tu ne sais plus par où commencer, alors tu ne commences pas.", t: "Écris tout en vrac sur une feuille. Tu n’as pas à trier, juste à le sortir de ta tête.", lien: 'dechirer' },
    { e: '💤', n: 'Somnolence', court: 'besoin de sommeil',  bg: '#F1F9EC', d: "Tes paupières tombent, tu relis la même ligne pour la quatrième fois. Ton corps ne négocie plus.", t: "Si tu peux, allonge-toi vingt minutes avec un réveil. Et si tu dois conduire, attends." },
    { e: '🥱', n: 'Ennui', court: 'rien n’accroche',       bg: '#F1F9EC', d: "Rien ne t’accroche, tu passes d’une chose à l’autre et tout semble fade. Pour certaines têtes, s’ennuyer est vraiment pénible.", t: "Change un seul détail : la pièce, la musique, ou la façon de faire." },
  ]},
  vide: { label: 'Vide', emoji: '😶', nuances: [
    { e: '😐', n: 'Détachement', court: 'voir sa vie de loin', bg: '#F1F9EC', d: "Tu regardes ta vie comme à travers une vitre. Ça peut arriver quand il y a eu trop de choses d’un coup : ta tête prend de la distance pour tenir.", t: "Appuie tes mains l’une contre l’autre et sens la pression. Si ça revient souvent, parles-en à un·e professionnel·le." },
    { e: '🌫️', n: 'Brume', court: 'du mal à penser',      bg: '#F1F9EC', d: "Tu entres dans une pièce et tu ne sais plus pourquoi. Les mots sont là, juste derrière, et ils ne viennent pas.", t: "Garde une seule chose à faire, et écris-la là où tu la verras." },
    { e: '🫥', n: 'Invisibilité', court: 'ne pas exister',bg: '#FDE1F9', d: "Tu parles, et la conversation continue comme si de rien n’était. À force, tu te demandes si ta place compte. Elle compte, même quand les autres regardent ailleurs.", t: "Écris à la personne avec qui tu te sens le plus toi-même, même juste un emoji." },
    { e: '🔇', n: 'Silence', court: 'plus rien ne parle',     bg: '#F1F9EC', d: "Plus d’avis, plus d’envie, plus de petite voix qui commente. Ça peut être un repos, ou le signe que tu as trop tenu. Toi seul·e peux sentir la différence.", t: "Demande-toi : est-ce que ce silence me repose ? Si c’est non, ne reste pas sans personne à qui le dire." },
  ]},
  ok: { label: 'Ok', emoji: '🙂', nuances: [
    { e: '🙂', n: 'Neutre', court: 'stable',      bg: '#F1F9EC', d: "Rien à signaler. Pas de grand sourire, pas d’orage. On n’a pas besoin de ressentir quelque chose de fort tout le temps.", t: "Laisse cette journée être ordinaire. Tu n’as rien à en faire." },
    { e: '😌', n: 'Apaisé·e', court: 'une paix tranquille',    bg: '#F1F9EC', d: "Quelque chose s’est desserré. Peut-être après des larmes, une bonne nouvelle, ou simplement une heure tranquille.", t: "Repère ce qui t’a aidé à redescendre, et note-le pour un jour plus dur." },
    { e: '🌤️', n: 'Légèreté', court: 'un poids en moins',   bg: '#FEF7E7', d: "C’est un peu moins lourd, sans grande raison. Tu ris à une bêtise, et tu te rends compte que ça faisait longtemps.", t: "Profite sans te demander combien de temps ça va durer." },
    { e: '💪', n: 'Motivé·e', court: 'prêt·e à commencer',    bg: '#F1F9EC', d: "Les idées arrivent et ton corps suit. C’est agréable, et ça donne parfois envie de tout faire d’un coup.", t: "Choisis une seule chose, et décide maintenant à quel moment tu t’arrêtes." },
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
