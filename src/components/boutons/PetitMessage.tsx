import React, { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from './FondImage';
import { imageNette } from './imageNette';
import { VISUELS } from './visuels';

interface Props {
  /** `enregistre` : papier et coche. `info` : ruban jaune. */
  type: 'enregistre' | 'info';
  children: string;
  style?: StyleProp<ViewStyle>;
}

/** 14. Petit message qui confirme ou informe. */
export function PetitMessage({ type, children, style }: Props) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const papier = type === 'enregistre';
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[styles.base, papier ? styles.papier : styles.ruban, style]}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={papier ? VISUELS.papier : VISUELS.ruban} taille={taille} />
      {papier && <Image source={imageNette(VISUELS.coche[0].source)} style={styles.coche} accessible={false} />}
      <Text style={[text(16, berryFonts.bouton), styles.texte]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { alignSelf: 'center', maxWidth: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  papier: { minHeight: 56, paddingLeft: 14, paddingRight: 20, paddingTop: 8, paddingBottom: 14 },
  ruban: { minWidth: 200, minHeight: 52, paddingHorizontal: 26, paddingVertical: 10 },
  coche: { width: 30, height: 26 },
  texte: { flexShrink: 1, color: c.texte, textAlign: 'center' },
});
