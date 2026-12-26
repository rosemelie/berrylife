import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useStore } from '../store/useStore';

// Vrai quand rien ne doit bouger : mode Overstimulated, réglage « moins d'animations »,
// ou réglage du téléphone.
export function useSansAnimation() {
  const calme = useStore(s => s.overstimulatedMode);
  const reduit = useStore(s => s.reduceAnimations);
  const [systeme, setSysteme] = useState(false);

  useEffect(() => {
    let monte = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (monte) setSysteme(v); });
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', setSysteme);
    return () => { monte = false; abonnement?.remove(); };
  }, []);

  return calme || reduit || systeme;
}
