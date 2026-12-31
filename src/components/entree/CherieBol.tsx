import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { imageNette } from '../boutons/imageNette';
import { Humeur, MACHER, useBattement, useRebond } from './Cherie';

const ASSISE = require('../../../assets/accueil-calme/cherie-bol.webp');
const CONTENTE = require('../../../assets/accueil-calme/cherie-bol-contente.webp');
const BOUCHES = [
  require('../../../assets/entree/cherie-mange.webp'),
  require('../../../assets/entree/cherie-mange-2.webp'),
];

/** Hauteur de l'image pour 1 de large. */
export const FORME = 420 / 360;
// La tête bouge seule : elle est coupée sous la capuche, avec un petit recouvrement.
const BAS_TETE = 0.633;
const HAUT_CORPS = 0.61;
// Les visages qui mâchent viennent de la Chérie du pique-nique : même dessin, cadré autrement (en pixels @3x).
const VISAGE = { x: 84 / 1080, y: -27 / 1260, l: (762 * 1.2) / 1080, h: (1086 * 1.2) / 1260 };

interface Props {
  humeur: Humeur;
  caresses: number;
  /** Faux avec « Sans animation » : l'image change, mais rien ne bouge. */
  mouvement: boolean;
  largeur: number;
}

/** Chérie à table, son bol entre les bras. Elle ne bouge que quand on s'occupe d'elle. */
export function CherieBol({ humeur, caresses, mouvement, largeur }: Props) {
  const hauteur = largeur * FORME;
  const mange = humeur === 'mange' && mouvement;
  const bouche = useBattement(mange, MACHER) % 2;
  const appui = useRebond(caresses, mouvement);
  const entiere = { position: 'absolute', left: 0, width: largeur, height: hauteur } as const;
  const visage = {
    position: 'absolute', left: VISAGE.x * largeur, top: VISAGE.y * hauteur, width: VISAGE.l * largeur, height: VISAGE.h * hauteur,
  } as const;
  const contente = !mange && humeur !== 'normal';

  // Toutes les images restent chargées, pour changer sans clignoter.
  return (
    <>
      <View style={[styles.coupe, { top: hauteur * HAUT_CORPS, height: hauteur * (1 - HAUT_CORPS) }]}>
        <Image source={imageNette(ASSISE)} accessible={false} resizeMode="stretch" style={[entiere, { top: -hauteur * HAUT_CORPS }]} />
      </View>
      <Animated.View
        style={[styles.coupe, styles.tete, {
          top: 0, height: hauteur * BAS_TETE,
          transform: [
            { translateY: appui.interpolate({ inputRange: [0, 1], outputRange: [0, 0.023 * largeur] }) },
            { scaleY: appui.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] }) },
          ],
        }]}
      >
        <Image source={imageNette(ASSISE)} accessible={false} resizeMode="stretch" style={[entiere, { top: 0, opacity: humeur === 'normal' ? 1 : 0 }]} />
        <Image source={imageNette(CONTENTE)} accessible={false} resizeMode="stretch" style={[entiere, { top: 0, opacity: contente ? 1 : 0 }]} />
        {BOUCHES.map((source, i) => (
          <Image key={i} source={source} accessible={false} resizeMode="stretch" style={[visage, { opacity: mange && i === bouche ? 1 : 0 }]} />
        ))}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  coupe: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  tete: { transformOrigin: 'bottom' },
});
