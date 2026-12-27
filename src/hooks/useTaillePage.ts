import { useSyncExternalStore } from 'react';
import { Platform, useWindowDimensions } from 'react-native';

const ecouter = (prevenir: () => void) => {
  window.addEventListener('resize', prevenir);
  window.visualViewport?.addEventListener('resize', prevenir);
  return () => {
    window.removeEventListener('resize', prevenir);
    window.visualViewport?.removeEventListener('resize', prevenir);
  };
};
const largeur = () => document.documentElement.clientWidth;
const hauteur = () => document.documentElement.clientHeight;

function useTailleWeb() {
  return { width: useSyncExternalStore(ecouter, largeur, () => 390), height: useSyncExternalStore(ecouter, hauteur, () => 844) };
}

/**
 * La taille de la page. Sur le web, useWindowDimensions peut rester bloqué sur une mauvaise valeur
 * quand Safari zoome ou ouvre le clavier : on lit la page elle-même.
 */
export const useTaillePage: () => { width: number; height: number } = Platform.OS === 'web' ? useTailleWeb : useWindowDimensions;
