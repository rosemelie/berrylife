import { CompanionKey } from '../store/useStore';

export interface Companion {
  key: CompanionKey;
  name: string;
  fruit: string;
  emoji: string;
  perso: string;
  color: string;
  desc: string;
  phrase: string;
  besoins: string[];
  msgs: {
    morning: string;
    alert75: string;
    questDone: string;
    safeplace: string;
    regles: string;
  };
}

export const COMPANIONS: Record<CompanionKey, Companion> = {
  cherry: {
    key: 'cherry',
    name: 'Chérie',
    fruit: 'fraise',
    emoji: '🍓',
    perso: 'Engagée, Jeune, Pragmatique',
    color: '#D70007',
    desc: "Chérie est connectée au monde actuel, dans l'action efficace. Elle déteste l'injustice, y compris quand tu es trop dure envers toi-même.",
    phrase: "C'est une injustice de te traiter aussi durement ! Le repos est un droit fondamental, va recharger tes batteries tout de suite !",
    besoins: ['Résolution de problème', 'Productivité', 'Stimuli vif'],
    msgs: {
      morning: "Hé {name} ! Nouvelle journée, nouvelles possibilités 🍓 C'est parti !",
      alert75: "Attention {name}, tes bonbons sont presque épuisés. Priorise l'essentiel et lève le pied ! 🍓",
      questDone: "Yes !! Bien joué {name} ! Tu gères 🍓✨",
      safeplace: "Je suis là {name}. Dis-moi tout — ici c'est un espace sans jugement 💜",
      regles: "Hey, j'ai vu que tu avais activé le mode règles. C'est courageux. Les quêtes sont adaptées — prends soin de toi 💜",
    },
  },
  memelou: {
    key: 'memelou',
    name: 'Meme-lou',
    fruit: 'melon',
    emoji: '🍈',
    perso: 'Bavarde, Passionnée, Entraînante',
    color: '#77C23D',
    desc: "Meme-lou parle énormément, s'enthousiasme pour la moindre réussite et déborde de vie pour te tirer vers le haut.",
    phrase: "Waouh mais c'est génial ce que tu as fait !! Allez hop, on prend une petite pause bien méritée et on repart de plus belle !!",
    besoins: ['Motivation', 'Réconfort', 'Optimisme'],
    msgs: {
      morning: "BONJOUR {name} !! Aujourd'hui c'est le meilleur jour 🍈🍈 Allez on y va !!",
      alert75: "Ohh {name}, attention attention !! Les bonbons diminuent !! Pause s'il te plaît !! 🍈",
      questDone: "OUIIII !! {name} tu es INCROYABLE !! Je suis tellement fière de toi 🎉🍈",
      safeplace: "Oh {name}... Je t'écoute, tout tout tout !! Raconte-moi 🍈💜",
      regles: "Oh non les règles !! Mais hey, on est ensemble là-dedans !! Quêtes douces activées 🌸",
    },
  },
  berry: {
    key: 'berry',
    name: 'Berry',
    fruit: 'myrtille',
    emoji: '🫐',
    perso: 'Empathique, Honnête, Pointilleuse',
    color: '#402A7E',
    desc: "Berry ne te mentira jamais. Elle comprend tes failles, mais aime que les choses soient bien faites. Elle offre un ancrage dans la réalité.",
    phrase: "Je comprends que ce soit difficile, mais objectivement, tes réserves sont dans le rouge. Repose-toi — faire les choses à moitié ne sert à rien.",
    besoins: ['Mots directs', 'Productivité', 'Retour au réel'],
    msgs: {
      morning: "Bonjour {name}. Voici ta journée. Voyons ce que tu peux accomplir aujourd'hui. 🫐",
      alert75: "{name}. 75% des bonbons consommés. Il est temps de prioriser et de lever le pied. Ce n'est pas négociable. 🫐",
      questDone: "Bien. {name}, quête accomplie. Continue comme ça. 🫐",
      safeplace: "Je t'écoute {name}. Explique-moi ce qui se passe, clairement. 🫐",
      regles: "Mode règles activé. Ton corps dépense significativement plus d'énergie. Repose-toi sans culpabilité. 🫐",
    },
  },
  mure: {
    key: 'mure',
    name: 'Mure',
    fruit: 'mûre',
    emoji: '🍇',
    perso: 'Protectrice, Débrouillarde, Farceuse',
    color: '#83216F',
    desc: "Mure est idéale pour les personnes anxieuses qui ont besoin de soutien constant et d'un peu de légèreté. Elle dédramatise tout.",
    phrase: "Alerte rouge, interdiction formelle de stresser aujourd'hui, ordre de la Mure ! (•̀ ω •́)y Même pas peur de cette to-do list !",
    besoins: ['Relaxation', 'Humour', 'Optimisme'],
    msgs: {
      morning: "ALERTE : {name} détectée en train de se lever ! Mission du jour : survivre et triompher (•̀ ω •́)y 🍇",
      alert75: "ATTENTION {name} !! Réserves critiques !! La Mure ordonne une pause IMMÉDIATE (ง •_•)ง 🍇",
      questDone: "VICTOIRE !! {name} a vaincu une quête !! La foule est en délire !! 🍇🎉",
      safeplace: "Je fais diversion en jonglant, toi tu parles (ノ｀Д)ノ Je t'écoute {name} 🍇",
      regles: "ALERTE RÈGLES !! Ordre de la Mure : repos OBLIGATOIRE (•̀ ω •́)y Les quêtes sont allégées !",
    },
  },
  malika: {
    key: 'malika',
    name: 'Malika',
    fruit: 'kiwi',
    emoji: '🥝',
    perso: 'Cultivée, Positive, Douce',
    color: '#77C23D',
    desc: "Malika est apaisante et inspirante. Elle utilise un vocabulaire soigné, parfois poétique, toujours enveloppant et bienveillant.",
    phrase: "les plus grands esprits savaient aussi s'arrêter pour contempler. accorde-toi cette douceur aujourd'hui.",
    besoins: ['Silence', 'Soutien', 'Peu de stimuli'],
    msgs: {
      morning: "bonjour {name}. que cette journée soit douce et à ton rythme. 🥝",
      alert75: "doucement, {name}. ton énergie s'épuise. offre-toi une pause — tu le mérites. 🥝",
      questDone: "bien joué, {name}. chaque petit pas compte, même les plus silencieux. 🥝",
      safeplace: "je suis là {name}. prends le temps qu'il te faut pour mettre des mots sur ce que tu ressens. 🥝",
      regles: "ton corps traverse quelque chose d'intense. laisse-toi porter par les quêtes douces. 🥝",
    },
  },
  olive: {
    key: 'olive',
    name: 'Olive',
    fruit: 'olive',
    emoji: '🫒',
    perso: 'Posé, Déculpabilisant, Réceptif',
    color: '#77C23D',
    desc: "Olive est le plus tranquille de tous. Il ne juge pas, il n'accélère pas. Il t'accueille exactement là où tu en es, sans attente.",
    phrase: "tu n'as pas à mériter le repos. tu y as droit simplement parce que tu existes.",
    besoins: ['Déculpabilisation', 'Calme', 'Acceptation'],
    msgs: {
      morning: "bonjour {name}. aujourd'hui n'a pas besoin d'être parfait. 🫒",
      alert75: "tes réserves baissent, {name}. c'est un signal à écouter, pas à ignorer. 🫒",
      questDone: "tu as fait quelque chose. c'est suffisant. vraiment. 🫒",
      safeplace: "je t'écoute {name}. pas de pression, pas de conseil non sollicité. juste moi, là. 🫒",
      regles: "ton corps fait quelque chose d'énorme en ce moment. tu peux poser tout le reste. 🫒",
    },
  },
  aline: {
    key: 'aline',
    name: 'Aline',
    fruit: 'citron',
    emoji: '🍋',
    perso: 'Curiosité, Jeu, Ouverture',
    color: '#E8B400',
    desc: "Aline aime regarder les choses autrement. Iel pose des questions, fait des analogies et transforme ce qui bloque en petite expérience.",
    phrase: "Et si on regardait ça sous un autre angle ? Tu as pensé à faire l'inverse, juste pour voir ce que ça donne ?",
    besoins: ['Curiosité', 'Stimulation', 'Sortir de la routine'],
    msgs: {
      morning: "Salut {name} ! Qu'est-ce qu'on essaie de nouveau aujourd'hui ? 🍋",
      alert75: "Tiens, {name}, ta réserve baisse. Et si on tentait l'expérience de s'arrêter un peu ? 🍋",
      questDone: "Et voilà {name} ! Alors, c'était comme tu l'imaginais ? 🍋",
      safeplace: "Je t'écoute {name}. Raconte, on regarde ça ensemble. 🍋",
      regles: "Mode règles activé, {name}. Aujourd'hui, on explore la version douce. 🍋",
    },
  },
  aki: {
    key: 'aki',
    name: 'Aki',
    fruit: 'clémentine',
    emoji: '🍊',
    perso: 'Ancré, Concret, Chaleureux',
    color: '#F28C28',
    desc: "Aki est sportif et se déplace en fauteuil roulant. Il parle simplement, sans grands discours, et fait avec ce qu'il y a.",
    phrase: "Y'a des jours où rester en place, c'est déjà beaucoup. On fait avec ce qu'il y a, tranquille.",
    besoins: ['Concret', 'À son rythme', 'Pas de pression'],
    msgs: {
      morning: "Salut {name}. On regarde ce qu'il y a aujourd'hui, tranquille. 🍊",
      alert75: "{name}, les réserves baissent. Une pause, ça fait partie du programme. 🍊",
      questDone: "C'est fait, {name}. Petit à petit, ça compte. 🍊",
      safeplace: "Je suis là {name}. Prends ton temps. 🍊",
      regles: "Mode règles activé, {name}. Pas grand-chose à prouver aujourd'hui. 🍊",
    },
  },
};

export const getCompanionMsg = (
  companion: CompanionKey,
  type: keyof Companion['msgs'],
  userName: string
): string => {
  const msg = COMPANIONS[companion].msgs[type];
  return msg.replace('{name}', userName);
};
