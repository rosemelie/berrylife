import { ImageSourcePropType } from 'react-native';
import type { CompanionKey } from '../../store/useStore';

interface Compagnon {
  tete: ImageSourcePropType;
  corps: ImageSourcePropType;
  /** En pied, sur la nappe. Cette image n'existe qu'en une taille. */
  entier: ImageSourcePropType;
}

const CHERIE: Compagnon = {
  tete: require('../../../assets/jauges/jauge-tete.webp'),
  corps: require('../../../assets/jauges/jauge-corps.webp'),
  entier: require('../../../assets/entree/cherie-pat.webp'),
};
/** Chérie est la seule dessinée ainsi pour l'instant : elle remplace les autres. */
const COMPAGNONS: Partial<Record<CompanionKey, Compagnon>> = { cherry: CHERIE };
export const dessinsDe = (compagnon: CompanionKey) => COMPAGNONS[compagnon] ?? CHERIE;

export const JAUGES = {
  douleur: require('../../../assets/jauges/jauge-douleur.webp'),
  douleurPetite: require('../../../assets/jauges/jauge-douleur-petite.webp'),
  barres: { tete: require('../../../assets/jauges/barre-tete.webp'), corps: require('../../../assets/jauges/barre-corps.webp') },
  cases: { tete: require('../../../assets/jauges/case-tete.webp'), corps: require('../../../assets/jauges/case-corps.webp') },
  caseVide: require('../../../assets/jauges/case-vide.webp'),
  pansements: [require('../../../assets/jauges/pansement-vide.webp'), require('../../../assets/jauges/pansement-plein.webp')],
};
