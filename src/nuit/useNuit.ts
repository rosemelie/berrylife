import { useStore } from '../store/useStore';

/** Le mode sombre habille l'appli de nuit. Overstimulated garde sa propre palette. */
export const useNuit = () => useStore((s) => s.darkMode && !s.overstimulatedMode);
