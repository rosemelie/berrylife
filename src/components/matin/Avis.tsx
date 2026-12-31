import React from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

/** Une petite phrase juste au-dessus des boutons : elle a sa place, elle ne couvre aucun mot. */
export function Avis({ children }: { children: string }) {
  const { text } = useBerryStyle();
  return <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), styles.avis]}>{children}</Text>;
}

const styles = StyleSheet.create({
  avis: {
    flexShrink: 0, alignSelf: 'center', maxWidth: '94%', marginTop: 4, marginBottom: 2, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 17, overflow: 'hidden',
    textAlign: 'center', color: c.texte, backgroundColor: c.papier,
  },
});
