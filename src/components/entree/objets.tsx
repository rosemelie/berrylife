import React, { useRef } from 'react';
import { GestureResponderEvent, Image, StyleSheet, View } from 'react-native';
import { clavierWeb, GLISSER_WEB } from './ObjetAGlisser';

export const VERRES = [
  require('../../../assets/entree/verre-0.webp'),
  require('../../../assets/entree/verre-1.webp'),
  require('../../../assets/entree/verre-2.webp'),
];
export const CUILLERE_VIDE = require('../../../assets/entree/cuillere-vide.webp');
export const BOLS = {
  soupe: {
    bol: require('../../../assets/entree/bol-soupe.webp'),
    cuillere: require('../../../assets/entree/cuillere-soupe.webp'),
    donner: 'Donner à manger à Chérie',
    demande: 'Tu veux me faire goûter ?',
    merci: 'Miam !',
    fin: 'Quand je mange, j’ai plein d’énergie !',
  },
  etoiles: {
    bol: require('../../../assets/entree/bol-etoiles.webp'),
    cuillere: require('../../../assets/entree/cuillere-etoiles.webp'),
    donner: 'Donner une étoile à Chérie',
    demande: 'Tu veux m’offrir une étoile ?',
    merci: 'Ça brille !',
    fin: 'Quand on prend soin de moi, j’ai plein d’énergie !',
  },
} as const;

export function Dessin({ source, visible }: { source: any; visible: boolean }) {
  return <Image source={source} accessible={false} resizeMode="stretch" style={[styles.dessin, { opacity: visible ? 1 : 0 }]} />;
}

/** On tapote ou on frotte la tête. */
export function ZoneCaresse({ label = 'Caresser la tête de Chérie', style, pas, onCaresse }: { label?: string; style: object; pas: number; onCaresse: () => void }) {
  const frotte = useRef({ x: 0, y: 0, chemin: 0 }).current;
  const noter = ({ nativeEvent: { pageX, pageY } }: GestureResponderEvent) => {
    frotte.chemin += Math.hypot(pageX - frotte.x, pageY - frotte.y);
    frotte.x = pageX;
    frotte.y = pageY;
  };
  return (
    <View
      {...clavierWeb(onCaresse)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      onAccessibilityTap={onCaresse}
      onStartShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={e => { noter(e); frotte.chemin = 0; onCaresse(); }}
      onResponderMove={e => { noter(e); if (frotte.chemin > pas) { frotte.chemin = 0; onCaresse(); } }}
      style={[style, GLISSER_WEB]}
    />
  );
}

const styles = StyleSheet.create({
  dessin: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
