import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useStore } from '../store/useStore';

// Vrai quand il faut éviter les mouvements : réglage « Sans animation », mode
// Overstimulated, ou réduction des animations demandée par l'appareil.
export function useStill() {
  const reduceAnimations = useStore(s => s.reduceAnimations);
  const calm = useStore(s => s.overstimulatedMode);
  const [system, setSystem] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (mounted) setSystem(v); });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setSystem);
    return () => { mounted = false; sub?.remove(); };
  }, []);

  return reduceAnimations || calm || system;
}
