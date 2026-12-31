import React from 'react';
import { ImageProps, ImageSourcePropType, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, View } from '../nuit/rn';

interface Props {
  sources: ImageSourcePropType[];
  /** Le rang de l'image à montrer. */
  montre: number;
  resizeMode?: ImageProps['resizeMode'];
  style?: StyleProp<ViewStyle>;
}

/** Une image qui change d'état. Toutes sont déjà chargées : elle ne disparaît jamais le temps d'en charger une autre. */
export function ImageFixe({ sources, montre, resizeMode = 'contain', style }: Props) {
  return (
    <View style={[style, styles.sansAppui]}>
      {sources.map((source, i) => <Image key={i} source={source} accessible={false} resizeMode={resizeMode} style={[styles.plein, { opacity: i === montre ? 1 : 0 }]} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  sansAppui: { pointerEvents: 'none' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
