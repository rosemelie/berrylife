import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { useMouvementReduit } from '../hooks/useSansAnimation';
import { useStore } from '../store/useStore';

let fondre: (() => void) | null = null;

/** Passe d'un mode à l'autre en douceur : la page fond dans un voile, change, puis revient. */
export function changerMode() {
  if (fondre) fondre(); else useStore.getState().toggleOverstimulated();
}

/** Le voile, posé une seule fois au-dessus de l'application. */
export function VoileMode({ couleur }: { couleur: string }) {
  const immobile = useMouvementReduit();
  const voile = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let enCours = false;
    const vers = (toValue: number, duration: number) => Animated.timing(voile, { toValue, duration, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    const basculer = () => useStore.getState().toggleOverstimulated();
    fondre = immobile ? basculer : () => {
      if (enCours) return;
      enCours = true;
      vers(1, 150).start(() => { basculer(); enCours = false; vers(0, 320).start(); });
    };
    return () => { fondre = null; voile.stopAnimation(); voile.setValue(0); };
  }, [immobile, voile]);
  return <Animated.View style={[StyleSheet.absoluteFill, styles.voile, { backgroundColor: couleur, opacity: voile }]} />;
}

const styles = StyleSheet.create({ voile: { zIndex: 20, pointerEvents: 'none' } });
