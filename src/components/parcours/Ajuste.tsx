import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';

interface Props {
  /** Largeur sur hauteur. */
  forme: number;
  /** Hauteur la plus grande, sur un écran large. */
  max?: number;
  /** Posé en bas de la place, comme quelqu'un debout. */
  enBas?: boolean;
  /** Dépasse un peu sur ce qui suit. */
  devant?: boolean;
  children: (l: number, h: number) => React.ReactNode;
}

/** Prend la place qui reste et y centre un dessin le plus grand possible. Trop peu de place : rien. */
export function Ajuste({ forme, max = 520, enBas, devant, children }: Props) {
  const [t, setT] = useState({ l: 0, h: 0 });
  const h = Math.min(t.h, t.l / forme, max);
  return (
    <View style={[styles.place, enBas && styles.enBas, devant && styles.devant]} onLayout={({ nativeEvent: { layout } }) => setT({ l: layout.width, h: layout.height })}>
      {h >= 84 && <View style={{ width: h * forme, height: h }}>{children(h * forme, h)}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  place: { flexGrow: 1, flexBasis: 0, minHeight: 10, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  devant: { zIndex: 1, pointerEvents: 'box-none' },
  enBas: { justifyContent: 'flex-end' },
});
