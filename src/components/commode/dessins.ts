import { ImageSourcePropType } from 'react-native';
import { BONBONS } from '../quetes/dessins';
import { Visuel } from '../boutons/visuels';

export const BOCAL = require('../../../assets/commode/bocal.webp');
export const NAPPE = require('../../../assets/commode/fond_nappe.webp');
/** Les couleurs se suivent d'une cuillère à l'autre. */
export const COULEURS = [BONBONS.bleu, BONBONS.rose, BONBONS.jaune, BONBONS.lilas, BONBONS.vert, BONBONS.peche];

interface Dessins {
  loupe: ImageSourcePropType;
  drapeau: ImageSourcePropType;
  mot: ImageSourcePropType;
  cuillere: ImageSourcePropType;
  plus: ImageSourcePropType;
  etiquette: Visuel[];
  carteBocal: Visuel[];
  carte: Visuel[];
  carteListe: Visuel[];
  ligne: Visuel[];
  ligneChoisie: Visuel[];
  cases: ImageSourcePropType[];
  plusNuit: Visuel[];
}

export const NORMAL: Dessins = {
  loupe: require('../../../assets/commode/loupe.webp'),
  drapeau: require('../../../assets/commode/drapeau.webp'),
  mot: require('../../../assets/commode/mot.webp'),
  cuillere: require('../../../assets/commode/cuillere.webp'),
  plus: require('../../../assets/commode/ajouter_rond.webp'),
  etiquette: [
    { l: 121, h: 104, source: require('../../../assets/commode/etiquette_3.webp') },
    { l: 91, h: 104, source: require('../../../assets/commode/etiquette_4.webp') },
  ],
  carteBocal: [{ l: 369, h: 124, source: require('../../../assets/commode/carte_bocal.webp') }],
  carte: [{ l: 329, h: 222, source: require('../../../assets/commode/carte.webp') }],
  carteListe: [{ l: 329, h: 306, source: require('../../../assets/commode/carte_grande.webp') }],
  ligne: [{ l: 305, h: 58, source: require('../../../assets/commode/ligne.webp') }],
  ligneChoisie: [{ l: 305, h: 58, source: require('../../../assets/commode/ligne_choisie.webp') }],
  cases: [require('../../../assets/commode/case.webp'), require('../../../assets/commode/case_cochee.webp')],
  plusNuit: [{ l: 150, h: 44, source: require('../../../assets/commode/plus_nuit.webp') }],
};

export const CALME: Dessins = {
  loupe: require('../../../assets/commode/calme_loupe.webp'),
  drapeau: require('../../../assets/commode/calme_drapeau.webp'),
  mot: require('../../../assets/commode/calme_mot.webp'),
  cuillere: require('../../../assets/commode/calme_cuillere.webp'),
  plus: require('../../../assets/commode/calme_ajouter_rond.webp'),
  etiquette: [
    { l: 121, h: 104, source: require('../../../assets/commode/calme_etiquette_3.webp') },
    { l: 91, h: 104, source: require('../../../assets/commode/calme_etiquette_4.webp') },
  ],
  carteBocal: [{ l: 369, h: 124, source: require('../../../assets/commode/calme_carte_bocal.webp') }],
  carte: [{ l: 329, h: 222, source: require('../../../assets/commode/calme_carte.webp') }],
  carteListe: [{ l: 329, h: 306, source: require('../../../assets/commode/calme_carte_grande.webp') }],
  ligne: [{ l: 305, h: 58, source: require('../../../assets/commode/calme_ligne.webp') }],
  ligneChoisie: [{ l: 305, h: 58, source: require('../../../assets/commode/calme_ligne_choisie.webp') }],
  cases: [require('../../../assets/commode/calme_case.webp'), require('../../../assets/commode/calme_case_cochee.webp')],
  plusNuit: [{ l: 150, h: 44, source: require('../../../assets/commode/calme_plus_nuit.webp') }],
};
