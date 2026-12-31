import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';

const COULEURS = ['#D70007', '#F4A3D2', '#FFD35C', '#8CC6FF', '#FFFFFF', '#7EC26A'];
const PAPIERS = Array.from({ length: 30 }, (_, i) => ({ x: (i * 137) % 386 / 390, retard: (i * 53) % 900, duree: 1900 + ((i * 71) % 1100), angle: (i * 47) % 360 }));

/** Des petits papiers qui tombent deux fois, puis plus rien. */
export function Confettis() {
  const { height } = useTaillePage();
  const chutes = useRef(PAPIERS.map(() => new Animated.Value(0))).current;
  useEffect(() => {
    const a = Animated.parallel(chutes.map((v, i) => Animated.sequence([
      Animated.delay(PAPIERS[i].retard),
      Animated.loop(Animated.timing(v, { toValue: 1, duration: PAPIERS[i].duree, easing: Easing.linear, useNativeDriver: false }), { iterations: 2 }),
    ])));
    a.start();
    return () => a.stop();
  }, [chutes]);
  return (
    <View aria-hidden style={styles.ciel}>
      {PAPIERS.map(({ x, angle }, i) => (
        <Animated.View
          key={i}
          style={[styles.papier, { left: `${x * 100}%`, backgroundColor: COULEURS[i % 6], transform: [
            { translateY: chutes[i].interpolate({ inputRange: [0, 1], outputRange: [-30, height + 20] }) },
            { rotate: chutes[i].interpolate({ inputRange: [0, 1], outputRange: [`${angle}deg`, `${angle + 540}deg`] }) },
          ] }]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ciel: { ...StyleSheet.absoluteFill, overflow: 'hidden', pointerEvents: 'none' },
  papier: { position: 'absolute', top: 0, width: 9, height: 14, borderRadius: 3 },
});
