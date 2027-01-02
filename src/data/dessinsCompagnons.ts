import { ImageSourcePropType } from 'react-native';
import type { CompagnonBulle } from '../components/boutons';
import type { CompanionKey } from '../store/useStore';

interface DessinCompagnon {
  /** Couleurs et étiquette de nom utilisées dans la bulle. */
  bulle: CompagnonBulle;
  nom: string;
  corps?: ImageSourcePropType;
  /** Visage content, pour l'accueil seulement. */
  content?: ImageSourcePropType;
  /** Les yeux fermés, pour cligner sur l'accueil. */
  ferme?: ImageSourcePropType;
  /** Le bocal du jour dans ses bras : le corps sans bras, puis les bras, à poser par-dessus le bocal. */
  tient?: { corps: ImageSourcePropType; content: ImageSourcePropType; bras: ImageSourcePropType };
  /** Première phrase ; « @ » est remplacé par le prénom. */
  bonjour: string;
}

export const DESSINS_COMPAGNONS: Record<CompanionKey, DessinCompagnon> = {
  cherry: {
    bulle: 'cherry', nom: 'Chérie', bonjour: 'Coucou @ ! Je suis là. On fait quoi ?',
    corps: require('../../assets/dessins/pn-ch-a.webp'), content: require('../../assets/dessins/pn-ch-b.webp'),
    tient: { corps: require('../../assets/dessins/pn-ch-a-bocal.webp'), content: require('../../assets/dessins/pn-ch-b-bocal.webp'), bras: require('../../assets/dessins/pn-ch-bras.webp') },
  },
  berry: { bulle: 'berry', nom: 'Berry', bonjour: 'Salut @. On commence par quoi ?', corps: require('../../assets/dessins/pn-p-berry.webp') },
  memelou: { bulle: 'memelou', nom: 'Meme-lou', bonjour: 'Coucou @ !! Trop contente de te voir !', corps: require('../../assets/dessins/pn-p-memelou.webp') },
  malika: { bulle: 'malika', nom: 'Malika', bonjour: 'bonjour @. installe-toi, on a le temps.', corps: require('../../assets/dessins/pn-p-malika.webp') },
  mure: { bulle: 'mure', nom: 'Mure', bonjour: 'Salut @ ! (^_-) Quoi de neuf ?', corps: require('../../assets/dessins/pn-p-mure.webp') },
  aline: { bulle: 'aline', nom: 'Aline', bonjour: 'Oh, salut @ ! On explore quoi ?', corps: require('../../assets/dessins/pn-p-aline.webp'), ferme: require('../../assets/dessins/pn-p-aline-ferme.webp') },
  // Olive et Aki n'ont pas encore d'étiquette validée : étiquette verte de Meme-lou.
  olive: { bulle: 'memelou', nom: 'Olive', bonjour: 'coucou @ ! je suis là. on fait quoi ?', corps: require('../../assets/dessins/pn-p-olive.webp'), ferme: require('../../assets/dessins/pn-p-olive-ferme.webp') },
  aki: { bulle: 'memelou', nom: 'Aki', bonjour: 'Salut @. On fait avec ce qu’il y a, tranquille.', corps: require('../../assets/dessins/pn-p-aki.webp') },
};

export function phraseBonjour(compagnon: CompanionKey, prenom: string) {
  const { bonjour } = DESSINS_COMPAGNONS[compagnon];
  const nom = prenom.trim();
  return nom ? bonjour.replace('@', () => nom) : bonjour.replace(' @', '');
}
