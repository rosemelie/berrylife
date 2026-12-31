// ── Dico Doux ────────────────────────────────────────────────────────────────
// Chaque mot : une scène du quotidien, pourquoi ça arrive, un geste, puis où aller.
// Textes à faire relire par un·e professionnel·le de santé avant la mise en ligne.
export interface MotDico {
  key: string; title: string;
  scene: string; pourquoi: string; geste: string;
  /** D'où vient ce qui est écrit dans `pourquoi`. */
  source: string;
  suite: { label: string; page: string; params?: Record<string, string> };
}

export const DICO: MotDico[] = [
  {
    key: 'tdah', title: 'TDA / TDAH',
    scene: 'Tu dois répondre à ce mail. Tu y penses depuis trois jours. Et tu viens de passer deux heures sur un sujet qui te passionne, sans voir le temps passer.',
    pourquoi: 'Avec un TDAH, s’organiser et finir une tâche longue demande plus d’effort. Quand un sujet t’intéresse, tu peux au contraire t’y plonger très longtemps. On appelle ça l’hyperfocus. Ce n’est pas un manque de volonté.',
    geste: 'Ne vise pas « répondre au mail ». Ouvre-le, écris « Bonjour », puis décide si tu continues.',
    source: 'Royal College of Psychiatrists ; étude sur l’hyperfocus, 2019.',
    suite: { label: 'Découper une quête', page: 'Quête' },
  },
  {
    key: 'anx', title: 'Anxiété',
    scene: 'Quelqu’un t’écrit « il faut qu’on parle ». Ton ventre se serre. Le temps de poser ton téléphone, tu as déjà imaginé dix conversations, et aucune ne se passe bien.',
    pourquoi: 'L’inquiétude sert à se préparer à un danger. Quand elle devient trop forte et qu’elle dure, le corps suit : fatigue, muscles tendus, maux de tête, cœur qui s’emballe, sommeil abîmé. Ces signes sont bien réels, tu ne les inventes pas.',
    geste: 'Écris la phrase qui tourne dans ta tête. Ajoute à côté : « ce que je sais vraiment, c’est… ».',
    source: 'info.gouv.fr, dossier Parlons santé mentale.',
    suite: { label: 'Respirer avec Duvet', page: 'Safe Place', params: { initialTab: 'respiration' } },
  },
  {
    key: 'fat', title: 'Fatigue chronique / Spoonie',
    scene: 'Samedi, tu te sens mieux. Tu ranges, tu vois du monde, tu rattrapes tout. Lundi, impossible de te lever, et tu ne comprends pas pourquoi.',
    pourquoi: 'Dans certaines maladies, comme l’encéphalomyélite myalgique, un effort, même petit, peut aggraver les symptômes 12 à 48 heures plus tard. Rester dans ses limites aide à l’éviter. « Spoonie » vient de Christine Miserandino, qui a expliqué son lupus en 2003 avec des cuillères : chaque geste en coûte une.',
    geste: 'Un jour où ça va mieux, choisis une chose que tu ne feras pas, et garde-la pour un autre jour.',
    source: 'NICE, recommandation NG206 ; C. Miserandino, « The Spoon Theory ».',
    suite: { label: 'La leçon « Garder des bonbons »', page: 'Exercice', params: { monde: 'energie', lecon: 'garder-des-bonbons' } },
  },
  {
    key: 'dep', title: 'Dépression',
    scene: 'La douche est à trois mètres. Tu la regardes depuis une heure. Même la série que tu adores ne te dit plus rien, et tu t’en veux.',
    pourquoi: 'La dépression est une maladie, pas une faiblesse. Elle peut enlever l’envie, l’énergie, le sommeil, et même donner mal au dos ou à la tête. Si la tristesse ou la perte d’envie sont là presque tous les jours depuis deux semaines, tu peux en parler à un·e médecin. Ça se soigne.',
    geste: 'Pas la douche entière : juste de l’eau sur le visage. Ça compte pour aujourd’hui.',
    source: 'info.gouv.fr et Santé publique France.',
    suite: { label: 'Voir mon plan et mes contacts', page: 'Safe Place', params: { initialTab: 'crise' } },
  },
  {
    key: 'aut', title: 'Autisme / TSA',
    scene: 'La fête était bien. Tu as souri au bon moment, tu as suivi trois conversations malgré la musique. En rentrant, tu éteins tout, et tu ne peux plus parler à personne.',
    pourquoi: 'Beaucoup de personnes autistes perçoivent les sons, les lumières ou les matières plus fort, ou autrement. Certaines cachent aussi leurs réactions pour ressembler aux autres. Dans une étude auprès de 92 adultes autistes, la conséquence la plus citée de ce masque était l’épuisement, et beaucoup avaient besoin d’être un moment sans personne ensuite.',
    geste: 'Avant la prochaine sortie, prévois déjà l’heure de calme qui viendra après. Elle fait partie de la sortie.',
    source: 'Hull et ses collègues, 2017, « Putting on My Best Normal ».',
    suite: { label: 'Rendre l’appli plus calme', page: 'Paramètres' },
  },
];
