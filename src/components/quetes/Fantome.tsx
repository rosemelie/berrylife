import React from 'react';
import { Animated, StyleSheet } from 'react-native';
import { LigneQuete } from './LigneQuete';
import { EnMain, Glisser } from './useGlisser';

/** La quête qu'on tient sous le doigt. */
export function Fantome({ enMain, vise, geste, variation }: { enMain: EnMain | null; vise: boolean; geste: Glisser; variation: number }) {
  if (!enMain) return null;
  return (
    <Animated.View
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
      style={[styles.fantome, vise && styles.vise, { left: enMain.gauche, width: enMain.largeur, transform: [{ translateY: geste.position }] }]}
    >
      <LigneQuete nom={enMain.quete.label} type={enMain.quete.type} variation={variation} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fantome: { position: 'absolute', top: 0, zIndex: 10, opacity: 0.94, pointerEvents: 'none', filter: [{ dropShadow: { offsetX: 0, offsetY: 6, standardDeviation: 5, color: 'rgba(70,21,28,0.28)' } }] },
  // Au-dessus d'un onglet, elle s'écarte pour laisser voir lequel est choisi.
  vise: { top: 48 },
});
