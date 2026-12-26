import React, { useMemo, useRef } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, ViewStyle } from 'react-native';

interface Point { x: number; y: number }

interface Props {
  label: string;
  /** Position de repos, taille, et point qui doit toucher la bouche (coordonnées écran). */
  rest: Point;
  size: { width: number; height: number };
  tip: Point;
  mouth: Point;
  /** Distance de la bouche à partir de laquelle Chérie ouvre la bouche. */
  reach: number;
  position: Animated.ValueXY;
  tilt?: Animated.Value;
  enabled: boolean;
  onNear: (near: boolean) => void;
  /** Donné à Chérie : en touchant l'objet, ou en le glissant jusqu'à elle. */
  onGive: () => void;
  still: boolean;
  children: React.ReactNode;
}

const TAP_DISTANCE = 8;

// Objet posé sur la nappe (cuillère, verre) que l'on touche ou que l'on glisse vers Chérie.
export function DraggableProp(props: Props) {
  const latest = useRef(props);
  latest.current = props;
  const near = useRef(false);

  const pan = useMemo(() => {
    const isNear = (dx: number, dy: number) => {
      const { rest, tip, mouth, reach } = latest.current;
      return Math.hypot(mouth.x - rest.x - tip.x - dx, mouth.y - rest.y - tip.y - dy) < reach;
    };
    const setNear = (value: boolean) => {
      if (near.current === value) return;
      near.current = value;
      latest.current.onNear(value);
    };
    const release = (dx: number, dy: number) => {
      const { enabled, position, still, onGive } = latest.current;
      if (!enabled) return;
      const given = Math.hypot(dx, dy) < TAP_DISTANCE || isNear(dx, dy);
      near.current = false;
      if (given) {
        onGive();
        return;
      }
      latest.current.onNear(false);
      Animated.timing(position, {
        toValue: { x: 0, y: 0 }, duration: still ? 0 : 480, easing: Easing.out(Easing.cubic), useNativeDriver: false,
      }).start();
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.enabled,
      onMoveShouldSetPanResponder: () => latest.current.enabled,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const { enabled, position } = latest.current;
        if (!enabled) return;
        position.setValue({ x: g.dx, y: g.dy });
        setNear(isNear(g.dx, g.dy));
      },
      onPanResponderRelease: (_, g) => release(g.dx, g.dy),
      onPanResponderTerminate: (_, g) => release(g.dx, g.dy),
    });
  }, []);

  const { rest, size, position, tilt, label, enabled, onGive } = props;
  const give = () => { if (enabled) onGive(); };
  // Le web n'envoie pas de « toucher » pour Entrée ou Espace sur une simple vue.
  const keyboard = Platform.OS === 'web'
    ? { tabIndex: 0, onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); give(); } } }
    : {};

  return (
    <Animated.View
      {...pan.panHandlers}
      {...(keyboard as object)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      onAccessibilityTap={give}
      style={[
        styles.prop,
        WEB_GRAB,
        {
          left: rest.x, top: rest.y, width: size.width, height: size.height,
          transform: [
            { translateX: position.x },
            { translateY: position.y },
            ...(tilt ? [{ rotate: tilt.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '38deg'] }) }] : []),
          ],
        },
      ]}
    >
      {props.children}
    </Animated.View>
  );
}

// Sans `touchAction`, le navigateur prend le glissement pour un défilement de page.
const WEB_GRAB = (Platform.OS === 'web' ? { touchAction: 'none', userSelect: 'none', cursor: 'grab' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  prop: { position: 'absolute', zIndex: 5 },
});
