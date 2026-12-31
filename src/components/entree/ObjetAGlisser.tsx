import React, { useMemo, useRef } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, ViewStyle } from 'react-native';
import { View } from '../../nuit/rn';

export interface Point { x: number; y: number }

interface Props {
  label: string;
  /** Position de repos, et point de l'objet qui doit toucher la bouche. */
  repos: Point;
  taille: { width: number; height: number };
  bout: Point;
  bouche: Point;
  /** Distance à partir de laquelle Chérie ouvre la bouche. */
  portee: number;
  position: Animated.ValueXY;
  /** Rotation en degrés, autour de `pivot`. */
  angle: Animated.AnimatedInterpolation<number>;
  pivot: string;
  actif: boolean;
  onProche: (proche: boolean) => void;
  /** Donné à Chérie. `glisse` : l'objet est déjà près d'elle, sinon il vient de sa place. */
  onDonner: (glisse: boolean) => void;
  sansAnimation: boolean;
  /** Position du bout pendant le geste, puis rien une fois lâché. */
  onBouge?: (bout: Point | null) => void;
  /** Faux tant que l'objet ne peut pas être donné en le glissant (cuillère encore vide). */
  pret?: () => boolean;
  children: React.ReactNode;
}

const DISTANCE_APPUI = 8;
/** Tout près de la bouche, pas besoin de lâcher (part de `portee`). */
const CONTACT = 30 / 115;
/** Zone à toucher minimale, même quand le dessin est plus petit. */
const CIBLE = 48;

/** Le web n'envoie pas d'appui pour Entrée ou Espace sur une simple vue. */
export const clavierWeb = (agir: () => void) => (Platform.OS === 'web'
  ? { tabIndex: 0, onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(); } } }
  : {}) as object;

/** Cuillère ou verre : on le touche, ou on le glisse vers Chérie. */
export function ObjetAGlisser(props: Props) {
  const actuel = useRef(props);
  actuel.current = props;
  const proche = useRef(false);

  const gestes = useMemo(() => {
    // 1 à la limite où Chérie ouvre la bouche, 0 sur la bouche.
    const distance = (dx: number, dy: number) => {
      const { repos, bout, bouche, portee, pret } = actuel.current;
      if (pret && !pret()) return Infinity;
      return Math.hypot(bouche.x - repos.x - bout.x - dx, bouche.y - repos.y - bout.y - dy) / portee;
    };
    const lacher = (dx: number, dy: number) => {
      const { actif, position, sansAnimation, onDonner, onProche, onBouge } = actuel.current;
      if (!actif) return;
      proche.current = false;
      const donne = distance(dx, dy) < 1;
      onBouge?.(null);
      if (donne) return onDonner(true);
      if (Math.hypot(dx, dy) < DISTANCE_APPUI) return onDonner(false);
      onProche(false);
      Animated.timing(position, {
        toValue: { x: 0, y: 0 }, duration: sansAnimation ? 0 : 480, easing: Easing.out(Easing.cubic), useNativeDriver: false,
      }).start();
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => actuel.current.actif,
      onMoveShouldSetPanResponder: () => actuel.current.actif,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const { actif, position, onProche, onDonner, onBouge, repos, bout } = actuel.current;
        if (!actif) return;
        position.setValue({ x: g.dx, y: g.dy });
        onBouge?.({ x: repos.x + bout.x + g.dx, y: repos.y + bout.y + g.dy });
        const d = distance(g.dx, g.dy);
        if (d < CONTACT) { onBouge?.(null); proche.current = false; return onDonner(true); }
        const maintenant = d < 1;
        if (maintenant !== proche.current) { proche.current = maintenant; onProche(maintenant); }
      },
      onPanResponderRelease: (_, g) => lacher(g.dx, g.dy),
      onPanResponderTerminate: (_, g) => lacher(g.dx, g.dy),
    });
  }, []);

  const { repos, taille, position, angle, pivot, label, actif, onDonner } = props;
  const marge = { x: Math.min(0, (taille.width - CIBLE) / 2), y: Math.min(0, (taille.height - CIBLE) / 2) };
  const donner = () => { if (actif) onDonner(false); };

  return (
    <Animated.View
      {...gestes.panHandlers}
      {...clavierWeb(donner)}
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      onAccessibilityTap={donner}
      style={[
        styles.objet,
        GLISSER_WEB,
        {
          left: repos.x, top: repos.y, width: taille.width, height: taille.height,
          transform: [{ translateX: position.x }, { translateY: position.y }],
        },
      ]}
    >
      <View style={{ position: 'absolute', left: marge.x, right: marge.x, top: marge.y, bottom: marge.y }} />
      <Animated.View
        style={[StyleSheet.absoluteFill, {
          transformOrigin: pivot,
          transform: [{ rotate: angle.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) }],
        }]}
      >
        {props.children}
      </Animated.View>
    </Animated.View>
  );
}

// Sans `touchAction`, le navigateur prend le glissement pour un défilement de page.
export const GLISSER_WEB = (Platform.OS === 'web' ? { touchAction: 'none', userSelect: 'none', cursor: 'grab' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  objet: { position: 'absolute', zIndex: 5 },
});
