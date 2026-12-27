/** Dessins de l'échelle et des boutons moins et plus, dans les deux modes. */
export const DESSINS_ECHELLE = {
  normal: {
    support: require('../../../assets/echelle/normal/support.webp'),
    barres: [
      require('../../../assets/echelle/normal/barre_1.webp'),
      require('../../../assets/echelle/normal/barre_2.webp'),
      require('../../../assets/echelle/normal/barre_3.webp'),
      require('../../../assets/echelle/normal/barre_4.webp'),
      require('../../../assets/echelle/normal/barre_5.webp'),
      require('../../../assets/echelle/normal/barre_6.webp'),
      require('../../../assets/echelle/normal/barre_7.webp'),
      require('../../../assets/echelle/normal/barre_8.webp'),
      require('../../../assets/echelle/normal/barre_9.webp'),
      require('../../../assets/echelle/normal/barre_10.webp'),
    ],
    vide: require('../../../assets/echelle/normal/barre_vide.webp'),
    curseur: require('../../../assets/echelle/normal/curseur.webp'),
    debut: require('../../../assets/echelle/normal/curseur_debut.webp'),
    fin: require('../../../assets/echelle/normal/curseur_fin.webp'),
    moins: {
      repos: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/moins.webp') }],
      appuye: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/moins_appuye.webp') }],
      bloque: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/moins_bloque.webp') }],
    },
    plus: {
      repos: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/plus.webp') }],
      appuye: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/plus_appuye.webp') }],
      bloque: [{ l: 60, h: 64, source: require('../../../assets/echelle/normal/plus_bloque.webp') }],
    },
  },
  overstimulated: {
    support: require('../../../assets/echelle/overstimulated/support.webp'),
    barres: [
      require('../../../assets/echelle/overstimulated/barre_1.webp'),
      require('../../../assets/echelle/overstimulated/barre_2.webp'),
      require('../../../assets/echelle/overstimulated/barre_3.webp'),
      require('../../../assets/echelle/overstimulated/barre_4.webp'),
      require('../../../assets/echelle/overstimulated/barre_5.webp'),
      require('../../../assets/echelle/overstimulated/barre_6.webp'),
      require('../../../assets/echelle/overstimulated/barre_7.webp'),
      require('../../../assets/echelle/overstimulated/barre_8.webp'),
      require('../../../assets/echelle/overstimulated/barre_9.webp'),
      require('../../../assets/echelle/overstimulated/barre_10.webp'),
    ],
    vide: require('../../../assets/echelle/overstimulated/barre_vide.webp'),
    curseur: require('../../../assets/echelle/overstimulated/curseur.webp'),
    debut: require('../../../assets/echelle/overstimulated/curseur_debut.webp'),
    fin: require('../../../assets/echelle/overstimulated/curseur_fin.webp'),
    moins: {
      repos: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/moins.webp') }],
      appuye: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/moins_appuye.webp') }],
      bloque: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/moins_bloque.webp') }],
    },
    plus: {
      repos: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/plus.webp') }],
      appuye: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/plus_appuye.webp') }],
      bloque: [{ l: 60, h: 64, source: require('../../../assets/echelle/overstimulated/plus_bloque.webp') }],
    },
  },
};

/** Couleur des nombres dans chaque mode, sur fond clair. */
export const COULEUR_NOMBRE = { normal: '#A8000C', overstimulated: '#41345A' };
