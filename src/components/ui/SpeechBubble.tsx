import React, { useState } from 'react';
import { Image, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

interface Props {
  name: string;
  children: string;
  /** `biscuit` : la bulle de Chérie. `cloud` : celle des autres compagnonnes. */
  variant?: 'biscuit' | 'cloud';
  /** Couleur de l'étiquette du nom, pour `cloud`. */
  nameColor?: string;
  /** Agrandit le texte et la bulle sur les grands écrans. */
  scale?: number;
  style?: StyleProp<ViewStyle>;
}

const BISCUIT = require('../../../assets/couture/bulle-cherie.webp');
const BISCUIT_RATIO = 1064 / 430;
// Part de la hauteur du dessin où le texte tient dans le glaçage, sous les vermicelles.
const ICING_HEIGHT = 0.42;

export function SpeechBubble({ name, children, variant = 'biscuit', nameColor, scale = 1, style }: Props) {
  const { calm, c, text } = useBerryStyle();
  const [width, setWidth] = useState(0);
  const [textHeight, setTextHeight] = useState(0);

  // En mode Overstimulated, la phrase seule : ni cadre, ni étiquette.
  if (calm) {
    return (
      <View style={[styles.calm, style]}>
        <Text accessibilityLabel={`${name} : ${children}`} style={[text(22), styles.center, { color: c.title }]}>
          {children}
        </Text>
      </View>
    );
  }

  if (variant === 'biscuit') {
    return (
      // Le biscuit grandit avec la phrase, pour qu'elle reste toujours dans le glaçage.
      <View
        style={[styles.biscuit, { height: Math.max(width / BISCUIT_RATIO, textHeight / ICING_HEIGHT), maxWidth: 420 * scale }, style]}
        onLayout={e => setWidth(e.nativeEvent.layout.width)}
      >
        <Image source={BISCUIT} style={styles.biscuitImage} resizeMode="stretch" accessible={false} />
        <View style={styles.biscuitName}>
          <Text numberOfLines={1} style={[text(17 * scale), { color: c.title }]}>{name}</Text>
        </View>
        <View style={styles.icing}>
          <Text
            onLayout={e => setTextHeight(e.nativeEvent.layout.height)}
            style={[text(19 * scale), styles.center, { color: c.buttonText }]}
          >
            {children}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.cloud, { backgroundColor: c.surface }, style]}>
      <View style={[styles.cloudName, { backgroundColor: nameColor ?? c.title }]}>
        <Text numberOfLines={1} style={[text(16), { color: '#FFFFFF' }]}>{name}</Text>
      </View>
      <Text style={[text(19), styles.center, { color: c.ink }]}>{children}</Text>
      <View style={[styles.tail, { borderTopColor: c.surface }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  calm: { paddingVertical: 14, paddingHorizontal: 12 },
  // Positions calées sur le dessin.
  biscuit: { width: '100%', alignSelf: 'center' },
  icing: { position: 'absolute', left: '9%', right: '9%', top: '32%', height: '42%', justifyContent: 'center' },
  biscuitImage: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  biscuitName: {
    position: 'absolute', left: '56%', width: '31%', top: '2%', height: '21%',
    alignItems: 'center', justifyContent: 'center',
  },
  cloud: {
    minHeight: 96, marginTop: 18, marginBottom: 22, borderRadius: 30,
    paddingHorizontal: 22, paddingTop: 26, paddingBottom: 22, justifyContent: 'center',
    boxShadow: '0px 7px 0px rgba(122, 27, 76, 0.18)',
  },
  cloudName: { position: 'absolute', left: 22, top: -17, borderRadius: 17, paddingHorizontal: 16, paddingVertical: 5 },
  tail: {
    position: 'absolute', bottom: -17, left: '50%', width: 0, height: 0,
    borderLeftWidth: 4, borderRightWidth: 24, borderTopWidth: 18,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
  },
});
