// Les leçons 2 à 5 de « Mon énergie » : les questions et leurs réponses.

const I = {
  appels: require('../../../../assets/mondes/icone-appels.webp'),
  menage: require('../../../../assets/mondes/icone-menage.webp'),
  dessin: require('../../../../assets/mondes/icone-dessin.webp'),
  monde: require('../../../../assets/mondes/icone-monde.webp'),
  douche: require('../../../../assets/mondes/icone-douche.webp'),
  the: require('../../../../assets/mondes/icone-the.webp'),
  dormir: require('../../../../assets/mondes/icone-dormir.webp'),
  bruit: require('../../../../assets/mondes/icone-bruit.webp'),
  doudou: require('../../../../assets/mondes/icone-doudou.webp'),
  nature: require('../../../../assets/mondes/icone-nature.webp'),
  tourbillon: require('../../../../assets/pages/ic-tourbillon.webp'),
  pansement: require('../../../../assets/jauges/pansement-plein.webp'),
  onigiri: require('../../../../assets/matin/al-onigiri.webp'),
  cherie: require('../../../../assets/entree/cherie-normal.webp'),
  lettre: require('../../../../assets/pages/val-7.webp'),
  lune: require('../../../../assets/pages/stick-lune.webp'),
  v4: require('../../../../assets/pages/ver-40.webp'),
  v3: require('../../../../assets/pages/ver-30.webp'),
  v2: require('../../../../assets/pages/ver-20.webp'),
  v1: require('../../../../assets/pages/ver-10.webp'),
};
export const IMAGES = I;

export type IdLecon = 'quand-il-baisse' | 'vide-ou-recharge' | 'garder-des-bonbons' | 'petits-jours';
/** `bonbons` : un bocal à la place d'une image. */
export interface Option { id: string; nom: string; image?: number; bonbons?: number }
export type Decor = 'pansements' | 'grille' | 'verres' | 'invitations' | 'bocaux' | 'valise' | 'plateau' | 'notes' | 'nuit' | 'lettre';
export type Fond = 'nappe' | 'jour' | 'nuit' | 'rose' | 'creme' | 'bleu';

export type Etape =
  | {
    genre: 'choix'; id: string; decor: Decor; fond: Fond; question: string; options: Option[];
    plusieurs?: boolean; max?: number;
    /** Le bouton pour écrire sa réponse. */
    ecrire?: string;
    /** La question en Overstimulated, sous la réponse proposée. */
    calme: string;
    bouton?: string; passer?: string;
    /** Ce que Chérie dit quand on a répondu. */
    mot?: string;
    /** Ce dont on parle, montré au-dessus. */
    sujet?: Option;
  }
  | { genre: 'reserve'; id: string }
  | { genre: 'legumes'; id: string }
  | { genre: 'carnet'; id: string };

export const SIGNES: Option[] = [
  { id: 'tete', nom: 'Ma tête cherche ses mots', image: I.cherie },
  { id: 'choisir', nom: 'Choisir devient dur', image: I.cherie },
  { id: 'agace', nom: 'Tout m’agace', image: I.cherie },
  { id: 'epaules', nom: 'Mes épaules se serrent', image: I.cherie },
];

const pause = (id: string, sujet: Option): Etape => ({
  genre: 'choix', id, decor: 'bocaux', fond: 'bleu', sujet, question: 'Après ça,\ncomment est ton bocal ?', calme: 'Ton bocal, après ça ?',
  options: [{ id: 'vide', nom: 'Plus vide', bonbons: 3 }, { id: 'pareil', nom: 'Pareil', bonbons: 6 }, { id: 'plein', nom: 'Plus plein', bonbons: 9 }],
  ecrire: 'J’écris ce que ça fait', mot: 'Maintenant, tu le sais.',
});

export const LECONS_ECRITES: Record<IdLecon, { etapes: Etape[]; phrase: string }> = {
  'quand-il-baisse': {
    phrase: 'Mes signes ne sont pas des défauts. Ils me préviennent.',
    etapes: [
      { genre: 'choix', id: '2-signes', decor: 'pansements', fond: 'jour', question: 'Touche ce qui\nse voit chez toi.', calme: 'Ça t’arrive ?', plusieurs: true, ecrire: 'J’écris mon signe', options: SIGNES },
      { genre: 'choix', id: '2-changements', decor: 'grille', fond: 'nappe', question: 'Quand tu fatigues,\nqu’est-ce qui change ?', calme: 'Ça t’arrive quand tu fatigues ?', plusieurs: true, ecrire: 'J’écris le mien', options: [
        { id: 'repondre', nom: 'Je ne réponds plus', image: I.appels }, { id: 'empile', nom: 'Ça s’empile', image: I.menage },
        { id: 'video', nom: 'La même vidéo', image: I.dessin }, { id: 'parle', nom: 'Je parle moins', image: I.monde },
        { id: 'douche', nom: 'Je saute la douche', image: I.douche }, { id: 'boire', nom: 'J’oublie de boire', image: I.the },
      ] },
      { genre: 'choix', id: '2-moment', decor: 'verres', fond: 'creme', question: 'À quel moment\nça commence ?', calme: 'Ça commence à ce moment-là ?', ecrire: 'Avec mes mots', mot: 'Chérie s’assoit sur ton verre.', options: [
        { id: 'plein', nom: 'Tout plein', image: I.v4 }, { id: 'encore', nom: 'Ça va encore', image: I.v3 }, { id: 'moitie', nom: 'La moitié', image: I.v2 }, { id: 'vide', nom: 'Presque vide', image: I.v1 },
      ] },
      { genre: 'choix', id: '2-aide', decor: 'grille', fond: 'nappe', question: 'Quand ça arrive,\nqu’est-ce qui t’aiderait ?', calme: 'Ça t’aiderait ?', ecrire: 'J’écris la mienne', bouton: 'Garder', options: [
        { id: 'pause', nom: 'Faire une pause de 5 minutes', image: I.dormir }, { id: 'bruit', nom: 'Baisser le bruit ou la lumière', image: I.bruit },
        { id: 'enlever', nom: 'Enlever une chose à faire', image: I.menage }, { id: 'dire', nom: 'Le dire à quelqu’un', image: I.monde },
      ] },
    ],
  },
  'vide-ou-recharge': {
    phrase: 'Ce qui me recharge compte, même si ça a l’air de ne rien faire.',
    etapes: [
      { genre: 'choix', id: '3-fatigue', decor: 'invitations', fond: 'creme', question: 'Qu’est-ce que tu aimes\net qui te fatigue aussi ?', calme: 'Tu aimes, et ça te fatigue ?', plusieurs: true, ecrire: 'J’écris la mienne', mot: 'Tu peux adorer un moment et avoir besoin de dormir après.', options: [
        { id: 'soiree', nom: 'Une soirée avec des gens que j’aime', image: I.lettre }, { id: 'projet', nom: 'Un projet qui me passionne', image: I.lettre }, { id: 'sortie', nom: 'Une sortie que j’attendais', image: I.lettre },
      ] },
      pause('3-video', { id: 'video', nom: 'Regarder une vidéo que je connais', image: I.dessin }),
      pause('3-telephone', { id: 'telephone', nom: 'Faire défiler mon téléphone', image: I.appels }),
      pause('3-allonger', { id: 'allonger', nom: 'M’allonger sans rien faire', image: I.dormir }),
      pause('3-parler', { id: 'parler', nom: 'Parler avec quelqu’un', image: I.monde }),
      { genre: 'choix', id: '3-valise', decor: 'valise', fond: 'rose', question: 'Mets jusqu’à 3 choses\ndans ta valise.', calme: 'Dans ta valise ?', plusieurs: true, max: 3, ecrire: 'J’ajoute la mienne', bouton: 'Fermer ma valise', passer: 'Plus tard', options: [
        { id: 'doudou', nom: 'Doudou', image: I.doudou }, { id: 'dessin', nom: 'Dessiner', image: I.dessin }, { id: 'nature', nom: 'Nature', image: I.nature }, { id: 'eau', nom: 'De l’eau', image: I.the },
        { id: 'sieste', nom: 'Une sieste', image: I.dormir }, { id: 'musique', nom: 'Musique', image: I.bruit }, { id: 'douche', nom: 'Douche', image: I.douche },
      ] },
    ],
  },
  'garder-des-bonbons': {
    phrase: 'Ce que je garde, je me le donne.',
    etapes: [
      { genre: 'choix', id: '4-soir', decor: 'notes', fond: 'nuit', question: 'Le soir, avec 2 bonbons,\nqu’est-ce qui change ?', calme: 'Avec 2 bonbons le soir, ça change ça ?', plusieurs: true, ecrire: 'J’écris le mien', options: [
        { id: 'dormir', nom: 'Je me prépare à dormir', bonbons: 2 }, { id: 'plaisir', nom: 'Je fais un truc qui me plaît', bonbons: 2 }, { id: 'imprevu', nom: 'Un imprévu fait moins peur', bonbons: 2 },
      ] },
      { genre: 'reserve', id: '4-reserve' },
      { genre: 'legumes', id: '4-trop' },
      { genre: 'choix', id: '4-phrase', decor: 'nuit', fond: 'nuit', question: 'Les soirs sans réserve,\ntu veux entendre quoi ?', calme: 'Tu veux entendre ça ?', ecrire: 'J’écris ma phrase', bouton: 'Bonne nuit', passer: '', options: [
        { id: 'pu', nom: '« Tu as fait ce que tu as pu. »', image: I.lune }, { id: 'demain', nom: '« On se repose, on verra demain. »', image: I.lune }, { id: 'calme', nom: 'Rien, juste le calme', image: I.lune },
      ] },
    ],
  },
  'petits-jours': {
    phrase: 'Un petit jour compte aussi comme un jour.',
    etapes: [
      { genre: 'choix', id: '5-suffit', decor: 'plateau', fond: 'nappe', question: 'Un petit jour,\nqu’est-ce qui suffit ?', calme: 'Ça suffit, un petit jour ?', plusieurs: true, ecrire: 'J’ajoute la mienne', options: [
        { id: 'manger', nom: 'Manger simple', image: I.onigiri }, { id: 'traitement', nom: 'Mon traitement, si j’en ai un', image: I.pansement }, { id: 'changer', nom: 'Me changer', image: I.douche }, { id: 'reposer', nom: 'Me reposer', image: I.dormir },
      ] },
      { genre: 'choix', id: '5-pause', decor: 'grille', fond: 'rose', question: 'Qu’est-ce que tu ranges\npour plus tard ?', calme: 'Pour plus tard ?', plusieurs: true, ecrire: 'J’écris autre chose', bouton: 'Fermer le tiroir', options: [
        { id: 'messages', nom: 'Les messages', image: I.appels }, { id: 'menage', nom: 'Le ménage', image: I.menage }, { id: 'sorties', nom: 'Les sorties', image: I.monde }, { id: 'decisions', nom: 'Les décisions', image: I.tourbillon },
      ] },
      { genre: 'choix', id: '5-mot', decor: 'lettre', fond: 'creme', question: 'Un mot tout prêt,\npour prévenir ?', calme: 'Ton mot tout prêt ?', ecrire: 'J’écris le mien', bouton: 'Garder ce mot', passer: 'Ne prévenir personne', options: [
        { id: 'tard', nom: 'Petit bocal aujourd’hui, je te réponds plus tard.', image: I.lettre },
      ] },
      { genre: 'carnet', id: '5-plan' },
    ],
  },
};
