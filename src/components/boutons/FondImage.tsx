import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { imageNette } from './imageNette';
import { Visuel } from './visuels';

export interface Taille { l: number; h: number }

interface Props {
  visuels: Visuel[];
  taille?: Taille;
  /** Une image cachée reste chargée : elle apparaît sans clignoter à l'appui. */
  visible?: boolean;
}

const ecart = (v: Visuel, t: Taille) => Math.abs(Math.log((v.l / v.h) / (t.l / t.h)));

/** Dessin étiré derrière un bouton : on prend l'image dont la forme est la plus proche. */
export function FondImage({ visuels, taille, visible = true }: Props) {
  if (!taille) return null;
  const proche = visuels.reduce((a, b) => (ecart(b, taille) < ecart(a, taille) ? b : a));
  return (
    <View style={[StyleSheet.absoluteFill, styles.fond, { opacity: visible ? 1 : 0 }]}>
      <Image source={proche.entiere ? proche.source : imageNette(proche.source)} style={styles.image} resizeMode="stretch" accessible={false} />
    </View>
  );
}

const styles = StyleSheet.create({
  fond: { pointerEvents: 'none' },
  image: { width: '100%', height: '100%' },
});
