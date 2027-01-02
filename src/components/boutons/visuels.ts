import { ImageSourcePropType } from 'react-native';

/** Une image de bouton et sa taille d'origine, en points. Metro choisit seul entre @1x, @2x et @3x. */
export interface Visuel {
  l: number;
  h: number;
  source: ImageSourcePropType;
  /** Image seule, déjà assez grande : pas de version @2x ni @3x à côté. */
  entiere?: boolean;
}

// Chaque famille liste ses largeurs : on affiche la plus proche, légèrement étirée.
// (Pas de capInsets : ça ne marche que sur iOS.)
export const VISUELS = {
  principal: [
    { l: 112, h: 60, source: require('../../../assets/boutons/principal_112.webp') },
    { l: 150, h: 60, source: require('../../../assets/boutons/principal_150.webp') },
    { l: 205, h: 60, source: require('../../../assets/boutons/principal_205.webp') },
    { l: 245, h: 60, source: require('../../../assets/boutons/principal_245.webp') },
    { l: 300, h: 60, source: require('../../../assets/boutons/principal_300.webp') },
    { l: 336, h: 60, source: require('../../../assets/boutons/principal_336.webp') },
  ],
  secondaire: [
    { l: 112, h: 60, source: require('../../../assets/boutons/secondaire_112.webp') },
    { l: 150, h: 60, source: require('../../../assets/boutons/secondaire_150.webp') },
    { l: 205, h: 60, source: require('../../../assets/boutons/secondaire_205.webp') },
    { l: 245, h: 60, source: require('../../../assets/boutons/secondaire_245.webp') },
    { l: 300, h: 60, source: require('../../../assets/boutons/secondaire_300.webp') },
    { l: 336, h: 60, source: require('../../../assets/boutons/secondaire_336.webp') },
  ],
  appuye: [
    { l: 112, h: 60, source: require('../../../assets/boutons/appuye_112.webp') },
    { l: 150, h: 60, source: require('../../../assets/boutons/appuye_150.webp') },
    { l: 205, h: 60, source: require('../../../assets/boutons/appuye_205.webp') },
    { l: 245, h: 60, source: require('../../../assets/boutons/appuye_245.webp') },
    { l: 300, h: 60, source: require('../../../assets/boutons/appuye_300.webp') },
    { l: 336, h: 60, source: require('../../../assets/boutons/appuye_336.webp') },
  ],
  bloque: [
    { l: 112, h: 60, source: require('../../../assets/boutons/bloque_112.webp') },
    { l: 150, h: 60, source: require('../../../assets/boutons/bloque_150.webp') },
    { l: 205, h: 60, source: require('../../../assets/boutons/bloque_205.webp') },
    { l: 245, h: 60, source: require('../../../assets/boutons/bloque_245.webp') },
    { l: 300, h: 60, source: require('../../../assets/boutons/bloque_300.webp') },
    { l: 336, h: 60, source: require('../../../assets/boutons/bloque_336.webp') },
  ],
  reponse: [
    { l: 110, h: 54, source: require('../../../assets/boutons/reponse_110.webp') },
    { l: 145, h: 54, source: require('../../../assets/boutons/reponse_145.webp') },
    { l: 185, h: 54, source: require('../../../assets/boutons/reponse_185.webp') },
    { l: 230, h: 54, source: require('../../../assets/boutons/reponse_230.webp') },
    { l: 300, h: 54, source: require('../../../assets/boutons/reponse_300.webp') },
  ],
  reponseChoisie: [
    { l: 110, h: 54, source: require('../../../assets/boutons/reponse_choisie_110.webp') },
    { l: 145, h: 54, source: require('../../../assets/boutons/reponse_choisie_145.webp') },
    { l: 185, h: 54, source: require('../../../assets/boutons/reponse_choisie_185.webp') },
    { l: 230, h: 54, source: require('../../../assets/boutons/reponse_choisie_230.webp') },
    { l: 300, h: 54, source: require('../../../assets/boutons/reponse_choisie_300.webp') },
  ],
  importante: [
    { l: 143, h: 66, source: require('../../../assets/boutons/reponse_importante_143.webp') },
  ],
  importanteChoisie: [
    { l: 143, h: 66, source: require('../../../assets/boutons/reponse_importante_choisie_143.webp') },
  ],
  importanteCarree: [
    { l: 96, h: 100, source: require('../../../assets/boutons/reponse_importante_carree_96.webp') },
  ],
  importanteCarreeChoisie: [
    { l: 96, h: 100, source: require('../../../assets/boutons/reponse_importante_carree_choisie_96.webp') },
  ],
  etiquette: [
    { l: 92, h: 46, source: require('../../../assets/boutons/etiquette_92.webp') },
    { l: 126, h: 46, source: require('../../../assets/boutons/etiquette_126.webp') },
  ],
  etiquetteChoisie: [
    { l: 92, h: 46, source: require('../../../assets/boutons/etiquette_choisie_92.webp') },
    { l: 126, h: 46, source: require('../../../assets/boutons/etiquette_choisie_126.webp') },
  ],
  onglet: [
    { l: 118, h: 46, source: require('../../../assets/boutons/onglet_118.webp') },
  ],
  ongletActif: [
    { l: 118, h: 50, source: require('../../../assets/boutons/onglet_actif_118.webp') },
  ],
  pastilleFond: [
    { l: 300, h: 50, source: require('../../../assets/boutons/pastille_fond_300.webp') },
  ],
  pastilleCurseur: [
    { l: 146, h: 40, source: require('../../../assets/boutons/pastille_curseur_146.webp') },
  ],
  dessinGrand: [
    { l: 296, h: 82, source: require('../../../assets/boutons/dessin_296.webp') },
  ],
  dessinPetit: [
    { l: 178, h: 68, source: require('../../../assets/boutons/dessin_178.webp') },
  ],
  ajouter: [
    { l: 300, h: 60, source: require('../../../assets/boutons/ajouter_300.webp') },
  ],
  rond: [
    { l: 58, h: 60, source: require('../../../assets/boutons/rond_58.webp') },
  ],
  bulle: [
    { l: 344, h: 142, source: require('../../../assets/boutons/bulle_344.webp') },
  ],
  // Plusieurs hauteurs : une réponse longue n'étire pas le papier.
  messageCompagnon: [
    { l: 180, h: 54, source: require('../../../assets/boutons/message_180x54.webp') },
    { l: 180, h: 80, source: require('../../../assets/boutons/message_180x80.webp') },
    { l: 180, h: 120, source: require('../../../assets/boutons/message_180x120.webp') },
    { l: 180, h: 180, source: require('../../../assets/boutons/message_180x180.webp') },
    { l: 180, h: 270, source: require('../../../assets/boutons/message_180x270.webp') },
    { l: 300, h: 54, source: require('../../../assets/boutons/message_300x54.webp') },
    { l: 300, h: 80, source: require('../../../assets/boutons/message_300x80.webp') },
    { l: 300, h: 120, source: require('../../../assets/boutons/message_300x120.webp') },
    { l: 300, h: 180, source: require('../../../assets/boutons/message_300x180.webp') },
    { l: 300, h: 270, source: require('../../../assets/boutons/message_300x270.webp') },
  ],
  messageMoi: [
    { l: 176, h: 54, source: require('../../../assets/boutons/message_moi_176.webp') },
    { l: 280, h: 54, source: require('../../../assets/boutons/message_moi_280.webp') },
  ],
  papier: [
    { l: 210, h: 56, source: require('../../../assets/boutons/papier_210.webp') },
    { l: 290, h: 56, source: require('../../../assets/boutons/papier_290.webp') },
  ],
  ruban: [
    { l: 220, h: 52, source: require('../../../assets/boutons/ruban_220.webp') },
    { l: 340, h: 52, source: require('../../../assets/boutons/ruban_340.webp') },
  ],
  flecheRondeGauche: [{ l: 54, h: 58, source: require('../../../assets/boutons/fleche_ronde_gauche.webp') }],
  flecheRondeDroite: [{ l: 54, h: 58, source: require('../../../assets/boutons/fleche_ronde_droite.webp') }],
  flecheTraitGauche: [{ l: 54, h: 58, source: require('../../../assets/boutons/fleche_trait_gauche.webp') }],
  flecheTraitDroite: [{ l: 54, h: 58, source: require('../../../assets/boutons/fleche_trait_droite.webp') }],
  coche: [{ l: 30, h: 26, source: require('../../../assets/boutons/coche.webp') }],
  violet: [{ l: 166, h: 60, source: require('../../../assets/boutons/violet_166.webp') }],
  violetClair: [{ l: 166, h: 60, source: require('../../../assets/boutons/violet_clair_166.webp') }],
  violetAppuye: [{ l: 166, h: 60, source: require('../../../assets/boutons/violet_appuye_166.webp') }],
  vagueViolette: [{ l: 210, h: 12, source: require('../../../assets/quetes/calme_vague.webp') }],
  vague: [{ l: 210, h: 12, source: require('../../../assets/boutons/vague.webp') }],
} satisfies Record<string, Visuel[]>;

// Les clés sont celles du code (Chérie = `cherry`). Aline n'est pas encore une compagnonne
// de l'app, mais ses images sont prêtes. Olive n'a pas encore de dessin validé.
export const COMPAGNONS_BULLE = {
  cherry: {
    nom: 'Chérie',
    couleur: '#C41F3E',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_cherie.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_cherie.webp') }],
  },
  berry: {
    nom: 'Berry',
    couleur: '#402A7E',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_berry.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_berry.webp') }],
  },
  memelou: {
    nom: 'Meme-lou',
    couleur: '#44701A',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_memelou.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_memelou.webp') }],
  },
  malika: {
    nom: 'Malika',
    couleur: '#7A5200',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_malika.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_malika.webp') }],
  },
  mure: {
    nom: 'Mure',
    couleur: '#83216F',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_mure.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_mure.webp') }],
  },
  aline: {
    nom: 'Aline',
    couleur: '#7A5A00',
    etiquette: [{ l: 132, h: 44, source: require('../../../assets/boutons/nom_aline.webp') }],
    suite: [{ l: 30, h: 22, source: require('../../../assets/boutons/suite_aline.webp') }],
  },
} satisfies Record<string, { nom: string; couleur: string; etiquette: Visuel[]; suite: Visuel[] }>;

export type CompagnonBulle = keyof typeof COMPAGNONS_BULLE;
