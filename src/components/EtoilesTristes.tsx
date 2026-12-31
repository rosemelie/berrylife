import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../nuit/rn';

const ETOILE = require('../../assets/dessins/etoile-triste.png');
const PENCHE = [-16, 6, 18, -8, 12];

/** La dette : une étoile triste par bonbon en dessous de zéro. */
export function EtoilesTristes({ nombre, taille }: { nombre: number; taille: number }) {
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.rang}>
      {Array.from({ length: Math.max(0, Math.min(13, nombre)) }, (_, i) => (
        <Image key={i} source={ETOILE} accessible={false} resizeMode="contain" style={{ width: taille, height: taille, transform: [{ rotate: `${PENCHE[i % PENCHE.length]}deg` }] }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ rang: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 } });
