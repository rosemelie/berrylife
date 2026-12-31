import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { useSansAnimation } from '../../hooks/useSansAnimation';

interface Props {
  ouvert: boolean;
  /** Le contenu a pris sa place : on peut défiler jusqu'à lui. */
  onPret: () => void;
  children: React.ReactNode;
}

/** Le contenu d'un tiroir, sous sa façade : il apparaît, puis se replie au même endroit. D'un coup en Overstimulated et sans animation. */
export function Ouverture({ ouvert, onPret, children }: Props) {
  const immobile = useSansAnimation();
  const t = useRef(new Animated.Value(ouvert ? 1 : 0)).current;
  const [present, setPresent] = useState(ouvert);
  const hauteur = useRef(0);
  const attendu = useRef(false);
  if (ouvert && !present) setPresent(true);

  useEffect(() => {
    attendu.current = ouvert;
    if (immobile) { t.setValue(ouvert ? 1 : 0); if (!ouvert) setPresent(false); return; }
    const a = Animated.timing(t, { toValue: ouvert ? 1 : 0, duration: ouvert ? 340 : 260, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    a.start(({ finished }) => { if (finished && !ouvert) setPresent(false); });
    return () => a.stop();
  }, [ouvert, immobile, t]);

  if (!present) return null;
  return (
    <Animated.View style={[{ opacity: t }, !ouvert && [styles.coupe, { height: t.interpolate({ inputRange: [0, 1], outputRange: [0, hauteur.current] }) }]]}>
      <View
        onLayout={e => {
          hauteur.current = e.nativeEvent.layout.height;
          if (!attendu.current) return;
          attendu.current = false;
          requestAnimationFrame(onPret);
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  coupe: { overflow: 'hidden', pointerEvents: 'none' },
});
