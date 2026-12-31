import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Easing } from 'react-native';
import { View, Text } from '../nuit/rn';

// Habillage visuel du Panier du jour (brief "Chaudron" v2) — traduit le résultat de
// taille_bocal_aujourdhui en un rendu silencieux (niveau + couleur du liquide), jamais
// en chiffre. Construit en Views/Animated pur (pas de react-native-svg ni reanimated :
// formes simples, pas besoin d'un moteur de path/spring dédié — voir AGENTS.md).
interface CauldronProps {
  fillRatio: number; // 0..1 — niveau visuel du liquide dans le chaudron
  liquidColor: string;
  glow: boolean; // potion nettement positive — halo + étincelles
  locked: boolean; // un chip force_minimum/force_maximum_defi écrase le niveau
  dark: boolean;
  reduceAnimations?: boolean;
}

// Une valeur 0→1 en boucle, avec un délai de départ propre à chaque instance — le délai vit
// dans la config de Animated.timing plutôt que dans une fenêtre d'interpolation partagée
// (delay + durée pouvait dépasser 1 et casser la contrainte "monotonically non-decreasing"
// des inputRange).
function useLoopedValue(duration: number, delayMs: number, enabled: boolean) {
  const value = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!enabled) return;
    value.setValue(0);
    const loop = Animated.loop(
      Animated.timing(value, { toValue: 1, duration, delay: delayMs, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, duration, delayMs]);
  return value;
}

function Bubble({ delayMs, left, size, enabled }: { delayMs: number; left: number; size: number; enabled: boolean }) {
  const anim = useLoopedValue(2600, delayMs, enabled);
  const opacity = anim.interpolate({ inputRange: [0, 0.15, 0.9, 1], outputRange: [0, 0.9, 0, 0] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  return <Animated.View style={[styles.bubble, { left, width: size, height: size, opacity, transform: [{ translateY }] }]} />;
}

function SteamPuff({ delayMs, left, enabled }: { delayMs: number; left: number; enabled: boolean }) {
  const anim = useLoopedValue(3400, delayMs, enabled);
  const opacity = anim.interpolate({ inputRange: [0, 0.2, 0.9, 1], outputRange: [0, 0.7, 0, 0] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -58] });
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.3] });
  return <Animated.View style={[styles.steamPuff, { left, opacity, transform: [{ translateY }, { scale }] }]} />;
}

function Sparkle({ delayMs, left, icon, enabled }: { delayMs: number; left: string; icon: string; enabled: boolean }) {
  const anim = useLoopedValue(2800, delayMs, enabled);
  const opacity = anim.interpolate({ inputRange: [0, 0.08, 0.35, 1], outputRange: [0, 1, 0, 0] });
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [6, -40] });
  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '50deg'] });
  return <Animated.Text style={[styles.sparkleTxt, { left, opacity, transform: [{ translateY }, { rotate }] }] as any}>{icon}</Animated.Text>;
}

export function Cauldron({ fillRatio, liquidColor, glow, locked, dark, reduceAnimations }: CauldronProps) {
  const fillAnim = useRef(new Animated.Value(fillRatio)).current;
  const animsEnabled = !reduceAnimations;
  const sparklesEnabled = animsEnabled && glow;

  useEffect(() => {
    Animated.timing(fillAnim, { toValue: fillRatio, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [fillRatio]);

  const outline = dark ? '#050208' : '#2c0c11';
  const potBody = dark ? '#402A7E' : '#6b2732';
  const band = dark ? '#2D1D58' : '#46151C';
  const liquidShine = 'rgba(255,255,255,0.4)';

  const liquidHeight = fillAnim.interpolate({ inputRange: [0, 1], outputRange: [4, 92] });

  return (
    <View style={styles.wrap}>
      {glow && (
        <View style={styles.sparkleRow} pointerEvents="none">
          <Sparkle delayMs={0} left="20%" icon="✨" enabled={sparklesEnabled} />
          <Sparkle delayMs={900} left="48%" icon="⭐" enabled={sparklesEnabled} />
          <Sparkle delayMs={1700} left="72%" icon="✨" enabled={sparklesEnabled} />
        </View>
      )}

      <View
        style={[
          styles.outer,
          glow && { shadowColor: liquidColor, shadowOpacity: 0.6, shadowRadius: 24, shadowOffset: { width: 0, height: 0 } },
        ]}
      >
        <View style={[styles.handleLoop, styles.handleLeft, { borderColor: outline }]}>
          <View style={[styles.handleHole, { backgroundColor: dark ? '#0A0613' : '#FCFAF6' }]} />
        </View>
        <View style={[styles.handleLoop, styles.handleRight, { borderColor: outline }]}>
          <View style={[styles.handleHole, { backgroundColor: dark ? '#0A0613' : '#FCFAF6' }]} />
        </View>

        <View style={[styles.foot, styles.footLeft, { backgroundColor: potBody, borderColor: outline }]} />
        <View style={[styles.foot, styles.footRight, { backgroundColor: potBody, borderColor: outline }]} />

        <View
          style={[
            styles.pot,
            { backgroundColor: potBody, borderColor: outline },
            locked && { borderColor: liquidColor, borderWidth: 4 },
          ]}
        />

        <View style={[styles.rim, { backgroundColor: band, borderColor: outline }]} />

        <View style={styles.liquidClip}>
          <Animated.View style={[styles.liquid, { height: liquidHeight, backgroundColor: liquidColor }]}>
            <View style={[styles.liquidSurface, { backgroundColor: liquidShine }]} />
          </Animated.View>
          {animsEnabled && (
            <>
              <Bubble delayMs={0} left={18} size={6} enabled={animsEnabled} />
              <Bubble delayMs={300} left={46} size={4} enabled={animsEnabled} />
              <Bubble delayMs={700} left={78} size={6} enabled={animsEnabled} />
              <Bubble delayMs={1100} left={108} size={5} enabled={animsEnabled} />
            </>
          )}
        </View>

        {animsEnabled && (
          <View style={styles.steamWrap} pointerEvents="none">
            <SteamPuff delayMs={0} left={8} enabled={animsEnabled} />
            <SteamPuff delayMs={1100} left={26} enabled={animsEnabled} />
            <SteamPuff delayMs={2200} left={42} enabled={animsEnabled} />
          </View>
        )}

        <View style={[styles.berrySticker, { borderColor: outline }]}>
          <Text style={styles.berryEmoji}>🫐</Text>
        </View>
      </View>
    </View>
  );
}

const OUTER_SIZE = 210;

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingTop: 20 },
  sparkleRow: { position: 'absolute', top: -6, left: 0, right: 0, height: 50, zIndex: 6 },
  sparkleTxt: { position: 'absolute', fontSize: 14 },

  outer: { width: OUTER_SIZE, height: OUTER_SIZE, position: 'relative' },

  handleLoop: {
    position: 'absolute', top: 58, width: 26, height: 30, borderRadius: 15, borderWidth: 5,
  },
  handleHole: { position: 'absolute', inset: 2, borderRadius: 15 } as any,
  handleLeft: { left: -6 },
  handleRight: { right: -6 },

  foot: { position: 'absolute', bottom: 2, width: 14, height: 19, borderRadius: 4, borderWidth: 4 },
  footLeft: { left: 38, transform: [{ rotate: '-9deg' }] },
  footRight: { right: 38, transform: [{ rotate: '9deg' }] },

  pot: {
    position: 'absolute', bottom: 22, left: 12, right: 12, height: 136,
    borderRadius: 70, borderTopLeftRadius: 12, borderTopRightRadius: 12,
    borderWidth: 5,
  },

  rim: {
    position: 'absolute', top: 16, left: '50%', marginLeft: -84, width: 168, height: 38,
    borderRadius: 19, borderWidth: 5,
  },

  liquidClip: {
    position: 'absolute', top: 22, left: '50%', marginLeft: -72, width: 144, height: 26,
    borderRadius: 13, overflow: 'hidden', zIndex: 3,
  },
  liquid: { position: 'absolute', bottom: -6, left: 0, right: 0, borderTopLeftRadius: 40, borderTopRightRadius: 40 },
  liquidSurface: { position: 'absolute', top: 0, left: -6, right: -6, height: 8, borderRadius: 20, opacity: 0.6 },
  bubble: { position: 'absolute', bottom: 0, borderRadius: 99, backgroundColor: 'rgba(255,255,255,0.5)' },

  steamWrap: { position: 'absolute', top: 0, left: '50%', marginLeft: -30, width: 60, height: 60, zIndex: 2 },
  steamPuff: {
    position: 'absolute', bottom: 0, width: 11, height: 20, borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },

  berrySticker: {
    position: 'absolute', bottom: 40, right: 26, width: 26, height: 26, borderRadius: 13,
    backgroundColor: '#F25EE1', borderWidth: 3, alignItems: 'center', justifyContent: 'center',
    transform: [{ rotate: '-8deg' }], zIndex: 2,
  },
  berryEmoji: { fontSize: 12 },
});
