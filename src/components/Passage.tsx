import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { View } from '../nuit/rn';
import { useFocusEffect } from '@react-navigation/native';
import { useMouvementReduit } from '../hooks/useSansAnimation';

const CACHE = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

interface Props {
  /** Change à chaque page. */
  cle: string;
  children: React.ReactNode;
  /** La page n'a pas de fond : l'ancienne s'efface avant que la nouvelle se lise. */
  transparent?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** D'une page à l'autre sans coupure : la nouvelle apparaît pendant que l'ancienne s'efface, sans rien déplacer. */
export function Passage({ cle, children, transparent, style }: Props) {
  const immobile = useMouvementReduit();
  const t = useRef(new Animated.Value(1)).current;
  const derniers = useRef(children);
  const [pages, setPages] = useState<{ cle: string; avant: { cle: string; contenu: React.ReactNode } | null }>({ cle, avant: null });
  // Pendant le rendu : l'ancienne page ne disparaît jamais, même une image.
  if (pages.cle !== cle) setPages({ cle, avant: immobile ? null : { cle: pages.cle, contenu: derniers.current } });
  useEffect(() => { derniers.current = children; });

  const premiere = useRef(true);
  useLayoutEffect(() => {
    if (premiere.current) { premiere.current = false; return; }
    if (immobile) { t.setValue(1); return; }
    t.setValue(0);
    const a = Animated.timing(t, { toValue: 1, duration: 300, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    a.start(({ finished }) => { if (finished) setPages(p => ({ ...p, avant: null })); });
    return () => a.stop();
  }, [cle, immobile, t]);

  const { avant } = pages;
  const entre = t.interpolate({ inputRange: transparent ? [0, 0.3, 1] : [0, 0.75, 1], outputRange: transparent ? [0, 0, 1] : [0, 1, 1] });
  const sort = t.interpolate({ inputRange: transparent ? [0, 0.45, 1] : [0, 0.4, 1], outputRange: transparent ? [1, 0, 0] : [1, 1, 0] });
  return (
    <View style={[styles.place, style]}>
      {avant && avant.cle !== cle && <Animated.View key={avant.cle} {...CACHE} style={[styles.page, styles.sortie, { opacity: sort }]}>{avant.contenu}</Animated.View>}
      <Animated.View key={cle} style={[styles.page, { opacity: entre }]}>{children}</Animated.View>
    </View>
  );
}

/** Sur le web, un écran s'ouvre d'un coup : il apparaît ici en douceur. Le téléphone a sa propre animation. */
export function enDouceur<P extends object>(Ecran: React.ComponentType<P>) {
  if (Platform.OS !== 'web') return Ecran;
  return function EcranDoux(props: P) {
    const immobile = useMouvementReduit();
    const t = useRef(new Animated.Value(immobile ? 1 : 0)).current;
    useFocusEffect(useCallback(() => {
      if (immobile) { t.setValue(1); return; }
      t.setValue(0);
      const a = Animated.timing(t, { toValue: 1, duration: 320, easing: Easing.out(Easing.quad), useNativeDriver: false });
      a.start();
      return () => a.stop();
    }, [immobile, t]));
    return <Animated.View style={[styles.place, { opacity: t }]}><Ecran {...props} /></Animated.View>;
  };
}

const styles = StyleSheet.create({
  place: { flex: 1 },
  page: StyleSheet.absoluteFill,
  sortie: { pointerEvents: 'none' },
});
