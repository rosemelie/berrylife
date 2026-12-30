import React from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { imageNette } from '../boutons/imageNette';
import { DECOR } from './dessins';
import { NUIT } from './PageViolette';

/** Un dessin placé comme sur le croquis : `x` et `y` dans la scène, `e` son échelle. */
const place = (e: number, x: number, y: number, l: number, h: number) => ({ position: 'absolute' as const, left: x * e, top: y * e, width: l * e, height: h * e });

function Halo({ e, x, y, rayon, force }: { e: number; x: number; y: number; rayon: number; force: number }) {
  return <View style={[place(e, x - rayon, y - rayon, rayon * 2, rayon * 2), { borderRadius: rayon * e, backgroundColor: NUIT.rond, opacity: force }]} />;
}

/** La hauteur des scènes sur le croquis, et combien est vide en haut. */
export const SCENE_ENTREE = { l: 390, h: 416 };
export const SCENE_RESPIRER = { l: 390, h: 306 };

/** Duvet dort sur son nuage, sous la lune. La scène commence à 92 du haut du croquis. */
export function SceneEntree({ e }: { e: number }) {
  return (
    <View style={[styles.scene, { width: SCENE_ENTREE.l * e, height: SCENE_ENTREE.h * e }]}>
      <Halo e={e} x={195} y={238} rayon={176} force={0.07} />
      <Halo e={e} x={195} y={238} rayon={146} force={0.08} />
      <Image source={imageNette(DECOR.lune)} accessible={false} style={place(e, 277, 19, 80, 80)} />
      <Image source={imageNette(DECOR.nuage)} accessible={false} style={place(e, 17, 288, 360, 120)} />
      <Image source={imageNette(DECOR.duvetEndormi)} accessible={false} style={place(e, 55, 86, 280, 300)} />
    </View>
  );
}

const POINTS = 56;

/** Duvet respire. Le nuage et les cercles ne bougent pas. La scène commence à 190 du haut du croquis. */
export function SceneRespirer({ e, souffle }: { e: number; souffle: Animated.Value }) {
  return (
    <View style={[styles.scene, { width: SCENE_RESPIRER.l * e, height: SCENE_RESPIRER.h * e }]}>
      <Halo e={e} x={195} y={152} rayon={150} force={0.07} />
      <Halo e={e} x={195} y={152} rayon={126} force={0.09} />
      {Array.from({ length: POINTS }, (_, i) => {
        const a = (i / POINTS) * 2 * Math.PI;
        return <View key={i} style={[place(e, 195 + 150 * Math.cos(a) - 2.5, 152 + 150 * Math.sin(a) - 1.25, 5, 2.5), styles.point, { transform: [{ rotate: `${a + Math.PI / 2}rad` }] }]} />;
      })}
      <Image source={imageNette(DECOR.nuage)} accessible={false} style={place(e, 30, 189, 333, 111)} />
      <Animated.Image source={imageNette(DECOR.duvetEndormi)} accessible={false} style={[place(e, 69, 6, 252, 270), styles.duvet, { transform: [{ scale: souffle }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  scene: { alignSelf: 'center', pointerEvents: 'none' },
  point: { borderRadius: 2, backgroundColor: NUIT.accent, opacity: 0.75 },
  // Duvet reste posé sur son nuage.
  duvet: { transformOrigin: '50% 85%' },
});
