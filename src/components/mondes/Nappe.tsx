import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import { imageNette } from '../boutons/imageNette';
import { DESSINS } from '../quetes/dessins';

const TUILE = 430;

/** Une bande de nappe rose derrière une rangée, sur toute la largeur de la page. À mettre dans une rangée centrée. */
export function Nappe({ haut }: { haut: number }) {
  const { width } = useTaillePage();
  const cotes = Math.max(0, Math.ceil((width / TUILE - 1) / 2));
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.nappe, { top: haut, width, marginLeft: -width / 2 }]}>
      {Array.from({ length: cotes * 2 + 1 }, (_, i) => (
        <Image key={i} source={imageNette(DESSINS.nappe)} accessible={false} resizeMode="stretch" style={[styles.tuile, { left: width / 2 + (i - cotes - 0.5) * TUILE }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  nappe: { position: 'absolute', left: '50%', height: 118, overflow: 'hidden', pointerEvents: 'none' },
  tuile: { position: 'absolute', bottom: 0, width: TUILE + 0.5, height: 128 },
});
