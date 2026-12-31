import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, Platform, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

const PLANCHE = require('../../../assets/pages/planche.webp');
const L = 390;
const H = 762;

export interface Repere {
  /** Un point de l'écran, dans les mesures de la maquette. */
  vers: (x: number, y: number) => { x: number; y: number };
  /** À appeler au début de chaque geste : la page a pu bouger. */
  mesurer: () => void;
  /** Le doigt cache ce qu'il tient ; la souris, non. */
  tactile: () => boolean;
}

/** La page de la maquette, 390 de large, agrandie ou réduite d'un seul bloc pour remplir l'écran. */
export function Scene({ titre, aide, onSurvol, children }: { titre: string; aide: string; onSurvol?: (p: { x: number; y: number } | null) => void; children: (r: Repere) => React.ReactNode }) {
  const { text } = useBerryStyle();
  const [t, setT] = useState({ l: 0, h: 0 });
  const zone = useRef<View>(null);
  const origine = useRef({ x: 0, y: 0 });
  const doigt = useRef(Platform.OS !== 'web');
  const k = Math.min(t.l / L, t.h / H);
  const marge = (t.l - L * k) / 2;
  const actuel = useRef({ k, marge });
  actuel.current = { k, marge };
  const repere = useRef<Repere>({
    vers: (x, y) => ({ x: (x - origine.current.x - actuel.current.marge) / actuel.current.k, y: (y - origine.current.y) / actuel.current.k }),
    mesurer: () => zone.current?.measureInWindow((x, y) => { origine.current = { x, y }; }),
    tactile: () => doigt.current,
  }).current;
  // Sur le web, la souris ou le crayon qui survole la page.
  const survol = Platform.OS === 'web' && onSurvol ? {
    onPointerMove: (e: any) => { if (e.nativeEvent.pointerType !== 'touch') onSurvol(repere.vers(e.nativeEvent.clientX, e.nativeEvent.clientY)); },
    onPointerLeave: () => onSurvol(null),
  } : {};
  return (
    <View
      ref={zone} style={styles.zone} {...survol}
      onPointerDown={e => { doigt.current = e.nativeEvent.pointerType === 'touch'; }}
      onLayout={({ nativeEvent: { layout } }) => { setT({ l: layout.width, h: layout.height }); repere.mesurer(); }}
    >
      {k > 0 && (
        <View style={[styles.scene, { left: marge, transform: [{ scale: k }] }]}>
          <Image source={PLANCHE} accessible={false} resizeMode="stretch" style={styles.planche} />
          <View style={styles.question}>
            <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titre]}>{titre}</Text>
            <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), styles.aide]}>{aide}</Text>
          </View>
          {children(repere)}
        </View>
      )}
    </View>
  );
}

/** Quelques étoiles quand on pose quelque chose. */
export function Eclats({ x, y }: { x: number; y: number }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const a = Animated.timing(v, { toValue: 1, duration: 700, easing: Easing.out(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [v]);
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 2 * Math.PI;
        const de = (n: number) => v.interpolate({ inputRange: [0, 1], outputRange: [0, n] });
        return (
          <Animated.View key={i} style={[styles.eclat, { left: x - 11, top: y - 11, opacity: v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] }), transform: [{ translateX: de(Math.cos(a) * 92) }, { translateY: de(Math.sin(a) * 58) }] }]}>
            <Svg width={22} height={22} viewBox="0 0 20 20"><Path d="M10 0Q11 8 20 10Q11 12 10 20Q9 12 0 10Q9 8 10 0Z" fill={['#FFB52E', '#fff', '#FF7DB8'][i % 3]} /></Svg>
          </Animated.View>
        );
      })}
    </>
  );
}

const web = (style: object) => (Platform.OS === 'web' ? style : {}) as ViewStyle;
/** À glisser : le doigt ne fait ni défiler la page ni sélectionner le texte. */
export const A_GLISSER = web({ userSelect: 'none', WebkitTouchCallout: 'none', touchAction: 'none', cursor: 'grab' });

/** Ce qui se glisse se touche aussi au clavier et au lecteur d'écran. */
export const auClavier = (agir: () => void) => ({
  onAccessibilityTap: agir,
  ...(Platform.OS === 'web' ? {
    tabIndex: 0 as const,
    onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } },
    onClick: (e: any) => { if (e.nativeEvent?.detail === 0 || e.detail === 0) agir(); },
  } : {}),
});
export type Geste = GestureResponderEvent;

const styles = StyleSheet.create({
  zone: { flex: 1, overflow: 'visible' },
  scene: { position: 'absolute', top: 0, width: L, height: H, transformOrigin: 'top left' },
  planche: { position: 'absolute', left: 8, top: 404, width: 374, height: 362 },
  question: { position: 'absolute', left: 20, right: 20, top: 424 },
  titre: { textAlign: 'center', color: c.texte },
  aide: { textAlign: 'center', color: c.secondaire },
  eclat: { position: 'absolute', zIndex: 8, width: 22, height: 22, pointerEvents: 'none' },
});
