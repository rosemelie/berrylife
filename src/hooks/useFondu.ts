import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useMouvementReduit } from './useSansAnimation';

/** 0 en Normal, 1 en Overstimulated, avec un passage doux entre les deux. */
export function useFondu(calm: boolean) {
  const immobile = useMouvementReduit();
  const fondu = useRef(new Animated.Value(calm ? 1 : 0)).current;
  useEffect(() => {
    const toValue = calm ? 1 : 0;
    if (immobile) { fondu.setValue(toValue); return; }
    const a = Animated.timing(fondu, { toValue, duration: 420, easing: Easing.inOut(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [calm, immobile, fondu]);
  return fondu;
}
