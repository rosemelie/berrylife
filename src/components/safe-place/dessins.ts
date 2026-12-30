import { ImageSourcePropType } from 'react-native';
import { Visuel } from '../boutons/visuels';

const v = (l: number, h: number, source: ImageSourcePropType): Visuel[] => [{ l, h, source }];

export const DECOR = {
  duvetEndormi: require('../../../assets/safe-place/duvet-endormi.webp'),
  duvetReveille: require('../../../assets/safe-place/duvet-reveille.webp'),
  nuage: require('../../../assets/safe-place/nuage.webp'),
  lune: require('../../../assets/safe-place/lune.webp'),
  etoilesEntree: require('../../../assets/safe-place/etoiles-entree.webp'),
  etoilesHaut: require('../../../assets/safe-place/etoiles-haut.webp'),
  feuille: require('../../../assets/safe-place/feuille.webp'),
  feuilleGauche: require('../../../assets/safe-place/feuille-gauche.webp'),
  feuilleDroite: require('../../../assets/safe-place/feuille-droite.webp'),
  emotionChoisie: require('../../../assets/safe-place/emotion-choisie.webp'),
  roueFond: require('../../../assets/safe-place/roue-fond.webp'),
  roueContour: require('../../../assets/safe-place/roue-contour.webp'),
  caseVide: require('../../../assets/safe-place/case.webp'),
  caseCochee: require('../../../assets/safe-place/case-cochee.webp'),
  rond: require('../../../assets/safe-place/rond.webp'),
  crayon: require('../../../assets/pages/crayon.webp'),
};

export const ICONES = {
  'aide-pas': require('../../../assets/safe-place/icone-aide-pas.webp'),
  dechirer: require('../../../assets/safe-place/icone-dechirer.webp'),
  emotions: require('../../../assets/safe-place/icone-emotions.webp'),
  lieux: require('../../../assets/safe-place/icone-lieux.webp'),
  personnes: require('../../../assets/safe-place/icone-personnes.webp'),
  plan: require('../../../assets/safe-place/icone-plan.webp'),
  pros: require('../../../assets/safe-place/icone-pros.webp'),
  respirer: require('../../../assets/safe-place/icone-respirer.webp'),
  securite: require('../../../assets/safe-place/icone-securite.webp'),
  signes: require('../../../assets/safe-place/icone-signes.webp'),
  'tout-de-suite': require('../../../assets/safe-place/icone-tout-de-suite.webp'),
  'verre-eau': require('../../../assets/safe-place/icone-verre-eau.webp'),
};
export type Icone = keyof typeof ICONES;

export const EMOTIONS = {
  colere: require('../../../assets/safe-place/emotion-colere.webp'),
  fatigue: require('../../../assets/safe-place/emotion-fatigue.webp'),
  joie: require('../../../assets/safe-place/emotion-joie.webp'),
  ok: require('../../../assets/safe-place/emotion-ok.webp'),
  peur: require('../../../assets/safe-place/emotion-peur.webp'),
  tristesse: require('../../../assets/safe-place/emotion-tristesse.webp'),
  vide: require('../../../assets/safe-place/emotion-vide.webp'),
} as Record<string, ImageSourcePropType>;

export const ROUE = {
  anxiete: require('../../../assets/safe-place/roue-anxiete.webp'),
  calme: require('../../../assets/safe-place/roue-calme.webp'),
  colere: require('../../../assets/safe-place/roue-colere.webp'),
  confiance: require('../../../assets/safe-place/roue-confiance.webp'),
  degout: require('../../../assets/safe-place/roue-degout.webp'),
  embarras: require('../../../assets/safe-place/roue-embarras.webp'),
  ennui: require('../../../assets/safe-place/roue-ennui.webp'),
  envie: require('../../../assets/safe-place/roue-envie.webp'),
  joie: require('../../../assets/safe-place/roue-joie.webp'),
  peur: require('../../../assets/safe-place/roue-peur.webp'),
  surprise: require('../../../assets/safe-place/roue-surprise.webp'),
  tristesse: require('../../../assets/safe-place/roue-tristesse.webp'),
} as Record<string, ImageSourcePropType>;

export const LIGNES = {
  normale: [...v(360, 58, require('../../../assets/safe-place/ligne.webp')), ...v(360, 70, require('../../../assets/safe-place/ligne-haute.webp'))],
  choisie: [...v(360, 58, require('../../../assets/safe-place/ligne-choisie.webp')), ...v(360, 70, require('../../../assets/safe-place/ligne-haute-choisie.webp'))],
};
export const CARTES = {
  normale: v(178, 66, require('../../../assets/safe-place/carte.webp')),
  choisie: v(178, 66, require('../../../assets/safe-place/carte-choisie.webp')),
};
export const VAGUE_JAUNE = v(210, 12, require('../../../assets/safe-place/vague-jaune.webp'));
