import { ImageSourcePropType } from 'react-native';
import { Visuel } from '../boutons/visuels';

export type Etat = 'enrage' | 'coule' | 'mou' | 'flaque' | 'doux';
type Legume = Record<Etat, ImageSourcePropType>;

const LEGUMES = {
  aubergine: {
    enrage: require('../../../assets/quetes/aubergine-enrage.webp'),
    coule: require('../../../assets/quetes/aubergine-coule.webp'),
    mou: require('../../../assets/quetes/aubergine-mou.webp'),
    flaque: require('../../../assets/quetes/aubergine-flaque.webp'),
    doux: require('../../../assets/quetes/aubergine-doux.webp'),
  },
  brocoli: {
    enrage: require('../../../assets/quetes/brocoli-enrage.webp'),
    coule: require('../../../assets/quetes/brocoli-coule.webp'),
    mou: require('../../../assets/quetes/brocoli-mou.webp'),
    flaque: require('../../../assets/quetes/brocoli-flaque.webp'),
    doux: require('../../../assets/quetes/brocoli-doux.webp'),
  },
  radis: {
    enrage: require('../../../assets/quetes/radis-enrage.webp'),
    coule: require('../../../assets/quetes/radis-coule.webp'),
    mou: require('../../../assets/quetes/radis-mou.webp'),
    flaque: require('../../../assets/quetes/radis-flaque.webp'),
    doux: require('../../../assets/quetes/radis-doux.webp'),
  },
  poivron: {
    enrage: require('../../../assets/quetes/poivron-enrage.webp'),
    coule: require('../../../assets/quetes/poivron-coule.webp'),
    mou: require('../../../assets/quetes/poivron-mou.webp'),
    flaque: require('../../../assets/quetes/poivron-flaque.webp'),
    doux: require('../../../assets/quetes/poivron-doux.webp'),
  },
  oignon: {
    enrage: require('../../../assets/quetes/oignon-enrage.webp'),
    coule: require('../../../assets/quetes/oignon-coule.webp'),
    mou: require('../../../assets/quetes/oignon-mou.webp'),
    flaque: require('../../../assets/quetes/oignon-flaque.webp'),
    doux: require('../../../assets/quetes/oignon-doux.webp'),
  },
  citrouille: {
    enrage: require('../../../assets/quetes/citrouille-enrage.webp'),
    coule: require('../../../assets/quetes/citrouille-coule.webp'),
    mou: require('../../../assets/quetes/citrouille-mou.webp'),
    flaque: require('../../../assets/quetes/citrouille-flaque.webp'),
    doux: require('../../../assets/quetes/citrouille-doux.webp'),
  },
} satisfies Record<string, Legume>;

/** Les monstres du jour. L'ordre décide lequel sort quel jour. */
export const MONSTRES: { nom: string; fem?: boolean; dessins: Legume }[] = [
  { nom: 'Aubergine', fem: true, dessins: LEGUMES.aubergine },
  { nom: 'Brocoli', dessins: LEGUMES.brocoli },
  { nom: 'Radis', dessins: LEGUMES.radis },
  { nom: 'Poivron', dessins: LEGUMES.poivron },
  { nom: 'Oignon', dessins: LEGUMES.oignon },
  { nom: 'Citrouille', fem: true, dessins: LEGUMES.citrouille },
];

export const BONBONS = {
  rose: require('../../../assets/quetes/bonbon_rose.webp'),
  bleu: require('../../../assets/quetes/bonbon_bleu.webp'),
  jaune: require('../../../assets/quetes/bonbon_jaune.webp'),
  lilas: require('../../../assets/quetes/bonbon_lilas.webp'),
  vert: require('../../../assets/quetes/bonbon_vert.webp'),
  peche: require('../../../assets/quetes/bonbon_peche.webp'),
  gris: require('../../../assets/quetes/bonbon_gris.webp'),
} satisfies Record<string, ImageSourcePropType>;
export type Couleur = keyof typeof BONBONS;
/** Les six couleurs, à tour de rôle. */
export const COULEURS: Couleur[] = ['rose', 'bleu', 'jaune', 'lilas', 'vert', 'peche'];

export const DESSINS = {
  scene: require('../../../assets/quetes/scene_monstre.webp'),
  vieVide: require('../../../assets/quetes/vie_vide_brune.webp'),
  viePleine: require('../../../assets/quetes/vie_pleine_verte.webp'),
  bocal: require('../../../assets/quetes/bocal.webp'),
  crayon: require('../../../assets/quetes/crayon.webp'),
  crayonCalme: require('../../../assets/quetes/calme_crayon.webp'),
  nappe: require('../../../assets/quetes/calme_nappe.webp'),
  boite: require('../../../assets/quetes/calme_boite.webp'),
};

export const LIGNES = {
  bleue: [{ l: 337, h: 60, source: require('../../../assets/quetes/quete_bleue.webp') }],
  jaune: [{ l: 337, h: 60, source: require('../../../assets/quetes/quete_jaune.webp') }],
  verte: [{ l: 337, h: 60, source: require('../../../assets/quetes/quete_verte.webp') }],
  creme: [{ l: 337, h: 60, source: require('../../../assets/quetes/quete_creme.webp') }],
  calme: [{ l: 337, h: 60, source: require('../../../assets/quetes/calme_quete.webp') }],
} satisfies Record<string, Visuel[]>;

/** Les boutons lavande de la page en Overstimulated. */
export const CALME = {
  bouton: [{ l: 286, h: 60, source: require('../../../assets/quetes/calme_bouton.webp') }],
  boutonAppuye: [{ l: 286, h: 60, source: require('../../../assets/quetes/calme_bouton_appuye.webp') }],
  ajouter: [{ l: 200, h: 54, source: require('../../../assets/quetes/calme_ajouter.webp') }],
  onglet: [{ l: 118, h: 50, source: require('../../../assets/quetes/calme_onglet.webp') }],
  ongletActif: [{ l: 118, h: 54, source: require('../../../assets/quetes/calme_onglet_actif.webp') }],
  reponse: [{ l: 108, h: 54, source: require('../../../assets/quetes/calme_reponse.webp') }],
  reponseChoisie: [{ l: 108, h: 54, source: require('../../../assets/quetes/calme_reponse_choisie.webp') }],
  vague: [{ l: 210, h: 12, source: require('../../../assets/quetes/calme_vague.webp') }],
} satisfies Record<string, Visuel[]>;
