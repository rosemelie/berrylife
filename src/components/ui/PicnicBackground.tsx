import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

const NAPPE = require('../../../assets/couture/nappe.webp');

// Fond de page : la nappe à carreaux, ou une couleur unie en mode Overstimulated.
export function PicnicBackground({ children }: { children: React.ReactNode }) {
  const { calm, c } = useBerryStyle();
  return (
    <View style={[styles.root, { backgroundColor: c.page }]}>
      {!calm && <Image source={NAPPE} style={styles.image} resizeMode="cover" accessible={false} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  image: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
