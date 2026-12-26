import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

export interface Fabric {
  ratio: number;
  source: ImageSourcePropType;
}

// Fond en tissu cousu, étiré derrière un bouton. On prend le dessin dont la forme est
// la plus proche de celle du bouton, pour que les points de couture ne se déforment pas.
export function FabricImage({ fabrics }: { fabrics: Fabric[] }) {
  const [ratio, setRatio] = useState<number>();
  const best = ratio === undefined ? undefined : fabrics.reduce((a, b) =>
    Math.abs(Math.log(b.ratio / ratio)) < Math.abs(Math.log(a.ratio / ratio)) ? b : a);
  return (
    <View
      style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
      onLayout={({ nativeEvent: { layout } }) => {
        if (layout.height > 0) setRatio(layout.width / layout.height);
      }}
    >
      {best && <Image source={best.source} style={styles.fill} resizeMode="stretch" accessible={false} />}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { width: '100%', height: '100%' },
});
