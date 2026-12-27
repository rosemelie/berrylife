import type { Confort } from '../data/questionnaire';
import { useStore } from '../store/useStore';

const REGLAGES = { cloche: 'notifMatin', escargot: 'reduceAnimations', coeurs: 'separateGaugesEnabled', tel: 'hapticFeedback' } as const;

/** Les six conforts, reliés aux réglages de l'application. */
export function useConforts() {
  const store = useStore();
  const actif = (cle: Confort) => (cle === 'lune' ? store.overstimulatedMode : cle === 'livre' ? store.dyslexiaFont : store[REGLAGES[cle]]);
  const changer = (cle: Confort) => {
    if (cle === 'lune') store.toggleOverstimulated();
    else if (cle === 'livre') store.toggleDyslexia();
    else store.toggle(REGLAGES[cle]);
  };
  return { actif, changer };
}
