import { ImageSourcePropType } from 'react-native';
import { SleepAnswer } from '../../data/chips';

/** L'aliment de chaque ressenti, dans le bento. */
export const ALIMENTS: Record<string, ImageSourcePropType> = {
  fatiguee: require('../../../assets/matin/al-onigiri.webp'),
  reposee: require('../../../assets/matin/al-nigiri.webp'),
  malade: require('../../../assets/matin/al-poulpe.webp'),
  active: require('../../../assets/matin/al-gyoza.webp'),
  bloquee_au_lit: require('../../../assets/matin/al-oeuf.webp'),
  vigoureuse: require('../../../assets/matin/al-tamago.webp'),
  revigoree: require('../../../assets/matin/al-maki.webp'),
  plein_denergie: require('../../../assets/matin/al-tempura.webp'),
  tendue: require('../../../assets/matin/al-saumon.webp'),
  endolorie: require('../../../assets/matin/al-sandwich.webp'),
  affamee: require('../../../assets/matin/al-broch2.webp'),
  menstruation: require('../../../assets/matin/al-inari.webp'),
  souffrante: require('../../../assets/matin/al-omurice.webp'),
  shutdown: require('../../../assets/matin/al-tofu.webp'),
  extenuee: require('../../../assets/matin/al-yaki.webp'),
  rayonnante: require('../../../assets/matin/al-saucisse.webp'),
  brouillard_mentale: require('../../../assets/matin/al-ramen.webp'),
  procrastination: require('../../../assets/matin/al-the.webp'),
  motivee: require('../../../assets/matin/al-riz.webp'),
  confiante: require('../../../assets/matin/al-raisin.webp'),
  fiere: require('../../../assets/matin/al-ramune.webp'),
  inspiree: require('../../../assets/matin/al-myrtille.webp'),
  distraite: require('../../../assets/matin/al-champi.webp'),
  indecise: require('../../../assets/matin/al-miso.webp'),
  hyperfocalisee: require('../../../assets/matin/al-patate.webp'),
  depersonnalisee: require('../../../assets/matin/al-lait.webp'),
  en_colere: require('../../../assets/matin/al-donut.webp'),
  apaisee: require('../../../assets/matin/al-mochi.webp'),
  triste: require('../../../assets/matin/al-flan.webp'),
  meurtrie: require('../../../assets/matin/al-macaron.webp'),
  euphorique: require('../../../assets/matin/al-parfait.webp'),
  heureuse: require('../../../assets/matin/al-fraise.webp'),
  legere: require('../../../assets/matin/al-dango2.webp'),
  anxieuse: require('../../../assets/matin/al-cookie.webp'),
  degoutee: require('../../../assets/matin/al-taiyaki.webp'),
  sous_le_choc: require('../../../assets/matin/al-cupcake.webp'),
  crise_panique: require('../../../assets/matin/al-glace.webp'),
  // Dessin provisoire, en attendant celui de Rose.
  vide: require('../../../assets/matin/al-vide.webp'),
  idee_noire: require('../../../assets/matin/al-choco.webp'),
  examen_deadline: require('../../../assets/matin/al-concombre.webp'),
  conflit_relationnel: require('../../../assets/matin/al-citron.webp'),
  deuil_recent: require('../../../assets/matin/al-poivron.webp'),
  surcharge_sensorielle: require('../../../assets/matin/al-edamame.webp'),
  stress_financier: require('../../../assets/matin/al-mais.webp'),
  proche_affecte: require('../../../assets/matin/al-banane.webp'),
  reussite: require('../../../assets/matin/al-pasteque.webp'),
  bonne_routine: require('../../../assets/matin/al-broco.webp'),
  environnement_calme: require('../../../assets/matin/al-pomme.webp'),
  soutien_recu: require('../../../assets/matin/al-carotte.webp'),
  vacance_reposante: require('../../../assets/matin/al-tomate.webp'),
};

export const LANTERNES: Record<SleepAnswer, ImageSourcePropType> = {
  pas_du_tout: require('../../../assets/matin/lan0.webp'),
  mauvaise: require('../../../assets/matin/lan1.webp'),
  correct: require('../../../assets/matin/lan2.webp'),
  plutot: require('../../../assets/matin/lan3.webp'),
  tres: require('../../../assets/matin/lan4.webp'),
};

export const LUNES: Record<SleepAnswer, ImageSourcePropType> = {
  pas_du_tout: require('../../../assets/matin/l-0.webp'),
  mauvaise: require('../../../assets/matin/l-1.webp'),
  correct: require('../../../assets/matin/l-2.webp'),
  plutot: require('../../../assets/matin/l-3.webp'),
  tres: require('../../../assets/matin/l-4.webp'),
};

export const ETOILES: ImageSourcePropType[] = [
  require('../../../assets/matin/et0.webp'),
  require('../../../assets/matin/et1.webp'),
  require('../../../assets/matin/et2.webp'),
  require('../../../assets/matin/et3.webp'),
  require('../../../assets/matin/et4.webp'),
  require('../../../assets/matin/et5.webp'),
];

export const DECORS = {
  matin: require('../../../assets/entree/fond-matin.webp'),
  jour: require('../../../assets/entree/fond-jour.webp'),
  nuit: require('../../../assets/matin/fond-nuit.webp'),
  nappe: require('../../../assets/matin/bento.webp'),
  plateau: require('../../../assets/matin/plat.webp'),
  bocal: require('../../../assets/matin/bocal0.webp'),
} satisfies Record<string, ImageSourcePropType>;
