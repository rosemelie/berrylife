import React, { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { COMPAGNONS_BULLE } from '../boutons/visuels';

/** L'étiquette framboise, un peu penchée. */
export function EtiquetteRouge({ children, titre, style }: { children: string; titre?: boolean; style?: StyleProp<ViewStyle> }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  return (
    <View onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })} style={[styles.rouge, style]}>
      <FondImage visuels={COMPAGNONS_BULLE.cherry.etiquette} taille={taille} />
      <Text accessibilityRole={titre ? 'header' : undefined} style={[text(15.5, berryFonts.titre), styles.nom]}>{children}</Text>
    </View>
  );
}

/** L'étiquette blanche posée sous un bocal. */
export function EtiquetteBlanche({ children, choisie, style }: { children: React.ReactNode; choisie?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.blanche, choisie && styles.choisie, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  rouge: { minWidth: 88, minHeight: 34, paddingHorizontal: 20, paddingBottom: 2, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-2.5deg' }] },
  nom: { color: c.blanc, textAlign: 'center' },
  blanche: { minHeight: 28, borderRadius: 13, borderWidth: 2, borderColor: c.papier, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: c.papier, boxShadow: `0px 3px 0px ${c.ombre}` },
  choisie: { borderColor: '#D70007', boxShadow: `0px 3px 0px ${c.titre}` },
});
