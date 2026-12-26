import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

interface Props {
  children: React.ReactNode;
  /** Ajoute une couture en pointillés à l'intérieur du bord. */
  stitched?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function SoftCard({ children, stitched, style }: Props) {
  const { calm, c } = useBerryStyle();
  return (
    <View style={[styles.card, { backgroundColor: c.surface, boxShadow: `0px 5px 0px ${c.shadow}` }, style]}>
      {stitched && !calm && <View style={[styles.stitch, { borderColor: c.stitch }]} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, paddingVertical: 20, paddingHorizontal: 20 },
  stitch: {
    position: 'absolute', left: 6, right: 6, top: 6, bottom: 6,
    borderWidth: 2, borderStyle: 'dashed', borderRadius: 19, pointerEvents: 'none',
  },
});
