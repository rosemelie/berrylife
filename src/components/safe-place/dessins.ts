import { ImageSourcePropType } from 'react-native';
import { EmotionRoue } from '../../data/roue-emotions';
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

/** La carte « Berry Tip », selon la longueur du texte. */
export const TIP: Visuel[] = [96, 122, 148].map((h, i) => ({ l: 350, h: h + 4, source: [require('../../../assets/safe-place/roue/tip-96.webp'), require('../../../assets/safe-place/roue/tip-122.webp'), require('../../../assets/safe-place/roue/tip-148.webp')][i] }));
export const LUNE = require('../../../assets/safe-place/roue/lune.webp');
export const BILLES = {
  joie: require('../../../assets/safe-place/roue/bille-joie.webp'),
  tristesse: require('../../../assets/safe-place/roue/bille-tristesse.webp'),
  degout: require('../../../assets/safe-place/roue/bille-degout.webp'),
  peur: require('../../../assets/safe-place/roue/bille-peur.webp'),
  colere: require('../../../assets/safe-place/roue/bille-colere.webp'),
  anxiete: require('../../../assets/safe-place/roue/bille-anxiete.webp'),
  envie: require('../../../assets/safe-place/roue/bille-envie.webp'),
  ennui: require('../../../assets/safe-place/roue/bille-ennui.webp'),
  embarras: require('../../../assets/safe-place/roue/bille-embarras.webp'),
  confiance: require('../../../assets/safe-place/roue/bille-confiance.webp'),
  surprise: require('../../../assets/safe-place/roue/bille-surprise.webp'),
  calme: require('../../../assets/safe-place/roue/bille-calme.webp'),
} satisfies Record<EmotionRoue, ImageSourcePropType>;
export const ETOILES = {
  joie: require('../../../assets/safe-place/roue/etoile-joie.webp'),
  tristesse: require('../../../assets/safe-place/roue/etoile-tristesse.webp'),
  degout: require('../../../assets/safe-place/roue/etoile-degout.webp'),
  peur: require('../../../assets/safe-place/roue/etoile-peur.webp'),
  colere: require('../../../assets/safe-place/roue/etoile-colere.webp'),
  anxiete: require('../../../assets/safe-place/roue/etoile-anxiete.webp'),
  envie: require('../../../assets/safe-place/roue/etoile-envie.webp'),
  ennui: require('../../../assets/safe-place/roue/etoile-ennui.webp'),
  embarras: require('../../../assets/safe-place/roue/etoile-embarras.webp'),
  confiance: require('../../../assets/safe-place/roue/etoile-confiance.webp'),
  surprise: require('../../../assets/safe-place/roue/etoile-surprise.webp'),
  calme: require('../../../assets/safe-place/roue/etoile-calme.webp'),
} satisfies Record<EmotionRoue, ImageSourcePropType>;
export const BARRES = {
  joie: require('../../../assets/safe-place/roue/barre-joie.webp'),
  tristesse: require('../../../assets/safe-place/roue/barre-tristesse.webp'),
  degout: require('../../../assets/safe-place/roue/barre-degout.webp'),
  peur: require('../../../assets/safe-place/roue/barre-peur.webp'),
  colere: require('../../../assets/safe-place/roue/barre-colere.webp'),
  anxiete: require('../../../assets/safe-place/roue/barre-anxiete.webp'),
  envie: require('../../../assets/safe-place/roue/barre-envie.webp'),
  ennui: require('../../../assets/safe-place/roue/barre-ennui.webp'),
  embarras: require('../../../assets/safe-place/roue/barre-embarras.webp'),
  confiance: require('../../../assets/safe-place/roue/barre-confiance.webp'),
  surprise: require('../../../assets/safe-place/roue/barre-surprise.webp'),
  calme: require('../../../assets/safe-place/roue/barre-calme.webp'),
} satisfies Record<EmotionRoue, ImageSourcePropType>;

export const LIGNES = {
  normale: [...v(360, 58, require('../../../assets/safe-place/ligne.webp')), ...v(360, 70, require('../../../assets/safe-place/ligne-haute.webp'))],
  choisie: [...v(360, 58, require('../../../assets/safe-place/ligne-choisie.webp')), ...v(360, 70, require('../../../assets/safe-place/ligne-haute-choisie.webp'))],
};
export const CARTES = {
  normale: v(178, 66, require('../../../assets/safe-place/carte.webp')),
  choisie: v(178, 66, require('../../../assets/safe-place/carte-choisie.webp')),
};
export const VAGUE_JAUNE = v(210, 12, require('../../../assets/safe-place/vague-jaune.webp'));
