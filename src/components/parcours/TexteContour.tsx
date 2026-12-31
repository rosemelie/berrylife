import React from 'react';
import { StyleProp, StyleSheet, TextStyle } from 'react-native';
import { Text, View } from '../../nuit/rn';

const TOURS = Array.from({ length: 16 }, (_, i) => (i / 16) * 2 * Math.PI);

/** Un mot blanc bordé de couleur, comme une gommette. Le bord est le même mot, décalé tout autour. */
export function TexteContour({ children, contour, epaisseur = 3.5, style, titre }: { children: string; contour: string; epaisseur?: number; style?: StyleProp<TextStyle>; titre?: boolean }) {
  return (
    <View>
      <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.derriere}>
        {TOURS.map(a => <Text key={a} style={[style, styles.bord, { color: contour, transform: [{ translateX: Math.cos(a) * epaisseur }, { translateY: Math.sin(a) * epaisseur }] }]}>{children}</Text>)}
      </View>
      <Text {...(titre && { accessibilityRole: 'header', accessibilityLiveRegion: 'polite' })} style={[style, styles.dessus]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  derriere: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  bord: { position: 'absolute', left: 0, right: 0, top: 0 },
  dessus: { color: '#FFFFFF' },
});
