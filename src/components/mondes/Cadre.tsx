import { useFocusEffect, useNavigation } from '@react-navigation/native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTaillePage } from '../../hooks/useTaillePage';
import { useStore } from '../../store/useStore';
import { PetitMessage } from '../boutons';
import { FenetreReglages } from '../entree/FenetreReglages';

const Page = createContext({ ouvrirReglages: () => {}, bientot: () => {} });
export const usePage = () => useContext(Page);

interface Props {
  children: React.ReactNode;
  /** Les réglages propres à une page. `fermer` ferme la fenêtre. */
  options?: (fermer: () => void) => React.ReactNode;
  /** La Safe Place garde la fenêtre rapide. Ailleurs, sans option propre, on ouvre les Paramètres complets. */
  rapides?: boolean;
}

/** Autour de chaque écran : les réglages et le message « Bientôt » restent quand on change de mode. */
export function Cadre({ children, options, rapides }: Props) {
  const nav = useNavigation<any>();
  const fenetre = rapides || !!options;
  const [reglages, setReglages] = useState(false);
  const [message, setMessage] = useState(false);
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { bottom } = useSafeAreaInsets();
  useEffect(() => () => clearTimeout(minuteur.current), []);
  const page = useMemo(() => ({
    ouvrirReglages: () => (fenetre ? setReglages(true) : nav.navigate('Paramètres')),
    bientot: () => {
      clearTimeout(minuteur.current);
      setMessage(true);
      minuteur.current = setTimeout(() => setMessage(false), 2500);
    },
  }), [fenetre, nav]);
  const fermer = () => setReglages(false);
  return (
    <Page.Provider value={page}>
      <View style={styles.page}>
        {children}
        {message && <View style={[styles.message, { bottom: bottom + 24 }]}><PetitMessage type="info">Bientôt</PetitMessage></View>}
        <FenetreReglages visible={reglages} onFermer={fermer}>{options?.(fermer)}</FenetreReglages>
      </View>
    </Page.Provider>
  );
}

/** Le bouton retour du téléphone fait comme la flèche ou la croix de la page. */
export function useRetour(retour: () => void) {
  const actuel = useRef(retour);
  actuel.current = retour;
  useFocusEffect(useCallback(() => {
    const abonnement = BackHandler.addEventListener('hardwareBackPress', () => { actuel.current(); return true; });
    return () => abonnement.remove();
  }, []));
}

export const LARGEUR_MAX = 480;

/** `k` : 1 sur un écran de 390 de large, comme les croquis. */
export function useMesures() {
  const { width, height } = useTaillePage();
  const haut = useSafeAreaInsets().top;
  const l = Math.min(width, LARGEUR_MAX);
  return { k: l / 390, l, width, height, haut };
}

/** Quand les lettres sont grandes, les cartes le sont aussi. */
export const useGrandTexte = () => useStore(s => s.textSize === 'L' || s.textSize === 'XL' || s.dyslexiaFont);

const styles = StyleSheet.create({
  page: { flex: 1 },
  message: { position: 'absolute', left: 16, right: 16, zIndex: 9, pointerEvents: 'none' },
});
