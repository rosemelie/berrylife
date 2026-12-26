import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import { useStore } from '../store/useStore';

// Vrai quand la personne a demandé zéro mouvement : réglage « Sans animation » ou réglage du téléphone.
export function useMouvementReduit() {
  const reduit = useStore(s => s.reduceAnimations);
  const [systeme, setSysteme] = useState(false);

  useEffect(() => {
    let monte = true;
    AccessibilityInfo.isReduceMotionEnabled().then(v => { if (monte) setSysteme(v); });
    const abonnement = AccessibilityInfo.addEventListener('reduceMotionChanged', setSysteme);
    return () => { monte = false; abonnement?.remove(); };
  }, []);

  return reduit || systeme;
}

// Vrai aussi en Overstimulated, où rien ne bouge tout seul. Une petite réaction au toucher y reste
// possible : utiliser alors useMouvementReduit.
export function useSansAnimation() {
  const calme = useStore(s => s.overstimulatedMode);
  const reduit = useMouvementReduit();
  return calme || reduit;
}
