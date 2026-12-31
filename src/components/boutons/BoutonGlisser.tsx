import { imageDeNuit } from '../../nuit/images';
import { useNuit } from '../../nuit/useNuit';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import * as Haptics from 'expo-haptics';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { berryFonts } from '../../theme/berry';
import { imageNette } from './imageNette';

const DESSINS = {
  normal: {
    glissiere: require('../../../assets/glisser/glissiere_normal.webp'),
    rond: require('../../../assets/glisser/rond_normal.webp'),
    fini: require('../../../assets/glisser/rond_fini_normal.webp'),
    fleche: require('../../../assets/glisser/fleche_normal.webp'),
    texte: '#A8000C',
  },
  calme: {
    glissiere: require('../../../assets/glisser/glissiere_overstimulated.webp'),
    rond: require('../../../assets/glisser/rond_overstimulated.webp'),
    fini: require('../../../assets/glisser/rond_fini_overstimulated.webp'),
    fleche: require('../../../assets/glisser/fleche_overstimulated.webp'),
    texte: '#41345A',
  },
};
const COURSE = 237;
const ASSEZ = 0.7 * COURSE;
/** En dessous, c'est un simple appui. */
const APPUI = 8;
const RETOUR = 200;
const FLECHES = [0.35, 0.65, 1];

interface Props {
  label: string;
  /** Appelé une seule fois. */
  onOuvrir: () => void;
}

/** On glisse le rond jusqu'au bout, ou on touche simplement le bouton. */
export function BoutonGlisser({ label, onOuvrir }: Props) {
  const { calm, text } = useBerryStyle();
  const immobile = useSansAnimation();
  const dyslexie = useStore(s => s.dyslexiaFont);
  const vibre = useStore(s => s.hapticFeedback) && !immobile;
  // Le bouton garde sa taille : le mot grandit jusqu'à la place qu'il a entre le rond et les flèches.
  const police = text(19, berryFonts.bouton);
  const mot = { ...police, fontSize: Math.min(police.fontSize ?? 19, dyslexie ? 19 : 22), letterSpacing: Math.min(police.letterSpacing ?? 0, 0.4) };
  const d = DESSINS[calm ? 'calme' : 'normal'];
  const nuit = useNuit();
  const x = useRef(new Animated.Value(0)).current;
  const lueur = useRef(new Animated.Value(0)).current;
  const [fini, setFini] = useState(false);
  const ouvert = useRef(false);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  // Les trois flèches s'allument doucement, l'une après l'autre.
  useEffect(() => {
    if (immobile || fini) return;
    const boucle = Animated.loop(Animated.timing(lueur, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: false }));
    boucle.start();
    return () => { boucle.stop(); lueur.setValue(0); };
  }, [immobile, fini, lueur]);

  const aller = (toValue: number, ensuite?: () => void) => {
    if (immobile) { x.setValue(toValue); ensuite?.(); return; }
    Animated.timing(x, { toValue, duration: RETOUR, easing: Easing.out(Easing.quad), useNativeDriver: false }).start(({ finished }) => { if (finished) ensuite?.(); });
  };
  const ouvrir = () => {
    if (ouvert.current) return;
    ouvert.current = true;
    if (vibre && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    // La coche reste visible un court instant.
    aller(COURSE, () => { setFini(true); minuteur.current = setTimeout(onOuvrir, 220); });
  };

  // Les gestes sont créés une fois, mais lisent toujours la dernière version.
  const actuel = useRef({ aller, ouvrir });
  actuel.current = { aller, ouvrir };
  const gestes = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !ouvert.current,
    onMoveShouldSetPanResponder: () => !ouvert.current,
    onPanResponderTerminationRequest: () => false,
    onPanResponderMove: (_, g) => { if (!ouvert.current) x.setValue(Math.max(0, Math.min(COURSE, g.dx))); },
    onPanResponderRelease: (_, g) => {
      if (Math.hypot(g.dx, g.dy) < APPUI || g.dx >= ASSEZ) actuel.current.ouvrir();
      else if (!ouvert.current) actuel.current.aller(0);
    },
    onPanResponderTerminate: () => { if (!ouvert.current) actuel.current.aller(0); },
  })).current;

  return (
    <View
      {...gestes.panHandlers}
      {...(Platform.OS === 'web' ? { tabIndex: 0, onKeyDown: (e: any) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); } } } : {}) as object}
      accessible accessibilityRole="button" accessibilityLabel={label} onAccessibilityTap={ouvrir}
      style={[styles.bouton, TOUCHER_WEB]}
    >
      <Image source={imageNette(d.glissiere)} accessible={false} resizeMode="stretch" style={styles.glissiere} />
      <Animated.View style={[styles.mot, ((police.fontSize ?? 19) > 20 || dyslexie) && styles.motLarge, { opacity: x.interpolate({ inputRange: [0, 90], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
        <Text aria-hidden numberOfLines={1} style={[mot, { color: d.texte }]}>{label}</Text>
      </Animated.View>
      {FLECHES.map((force, i) => (
        // Chaque flèche disparaît quand le rond passe dessus.
        <Animated.View key={i} style={[styles.fleche, { left: 227 + 15 * i, opacity: x.interpolate({ inputRange: [165 + 15 * i, 175 + 15 * i], outputRange: [1, 0], extrapolate: 'clamp' }) }]}>
          <Animated.Image
            source={imageNette(nuit ? imageDeNuit(d.fleche) : d.fleche)} accessible={false} resizeMode="stretch"
            style={[styles.plein, { opacity: immobile ? force : lueur.interpolate({ inputRange: [0, 0.12 + 0.14 * i, 0.26 + 0.14 * i, 0.5 + 0.14 * i, 1], outputRange: [force, force, i === 2 ? 0.45 : 1, force, force] }) }]}
          />
        </Animated.View>
      ))}
      <Animated.View style={[styles.rond, { transform: [{ translateX: x }] }]}>
        <Image source={imageNette(d.rond)} accessible={false} resizeMode="stretch" style={[styles.plein, { opacity: fini ? 0 : 1 }]} />
        <Image source={imageNette(d.fini)} accessible={false} resizeMode="stretch" style={[styles.plein, { opacity: fini ? 1 : 0 }]} />
      </Animated.View>
    </View>
  );
}

// Sans `touchAction`, le navigateur prend le glissement pour un défilement de page.
const TOUCHER_WEB = (Platform.OS === 'web' ? { touchAction: 'none', userSelect: 'none', cursor: 'pointer' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  bouton: { width: 300, height: 68, alignSelf: 'center' },
  glissiere: { position: 'absolute', left: 0, top: 0, width: 300, height: 68, pointerEvents: 'none' } as any,
  mot: { position: 'absolute', left: 62, right: 62, top: 0, height: 62, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  // Grand texte : centré entre le rond et les flèches.
  motLarge: { right: 76 },
  fleche: { position: 'absolute', top: 18, width: 18, height: 28, pointerEvents: 'none' },
  rond: { position: 'absolute', left: 1.5, top: 2, width: 60, height: 66, pointerEvents: 'none' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
