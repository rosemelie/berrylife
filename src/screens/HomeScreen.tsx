import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BoutonRond, BoutonSecondaire } from '../components/boutons';
import { Commode } from '../components/chambre/Commode';
import { Haut } from '../components/chambre/Haut';
import { FenetreReglages } from '../components/entree';
import { hasSignificantVariation } from '../data/accalmie';
import { useSansAnimation } from '../hooks/useSansAnimation';
import { useStore } from '../store/useStore';

/** L'accueil : la chambre du compagnon, puis le bocal et la commode en descendant. */
export function HomeScreen() {
  const nav = useNavigation() as any;
  const { newDayRefill, accalmieModeActive, scoreHistory, recordAccalmieVariationDetected, zeroEnergieMode } = useStore();
  const insets = useSafeAreaInsets();
  const sansAnimation = useSansAnimation();
  const defile = useRef<ScrollView>(null);
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [reglages, setReglages] = useState(false);

  // Recharge les bonbons si c'est un nouveau jour
  useEffect(() => { newDayRefill(); }, []);

  // Réamorce le compteur des 60 jours dès qu'une variation d'énergie réelle est observée (voir data/accalmie.ts).
  // Ici, car l'accueil est l'écran le plus visité.
  const variation = accalmieModeActive && hasSignificantVariation(scoreHistory);
  useEffect(() => { if (variation) recordAccalmieVariationDetected(); }, [variation]);

  // Le compagnon et sa bulle tiennent toujours sous les boutons du haut.
  const k = Math.min(page.l / 390, (page.h - insets.top) / 540, 1.6);
  const puis = (suite: () => void) => () => { setReglages(false); suite(); };

  return (
    <View style={styles.page} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && (
        <ScrollView ref={defile} showsVerticalScrollIndicator={false}>
          <Haut page={page} k={k} parler={() => nav.navigate('Compagnon')} descendre={() => defile.current?.scrollTo({ y: page.h, animated: !sansAnimation })} />
          <Commode k={Math.min(page.l / 390, 1.5)} largeur={page.l} haut={insets.top} bas={0} refaire={() => nav.navigate('Quête', { refaire: true })} />
        </ScrollView>
      )}
      <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={() => setReglages(true)} style={[styles.reglages, { top: insets.top + 8 }]} />
      <FenetreReglages visible={reglages} onFermer={() => setReglages(false)}>
        <View style={styles.options}>
          <BoutonSecondaire compact label="Besoin d’aide ?" onPress={puis(() => nav.navigate('Safe Place', { initialTab: 'crise' }))} style={styles.option} />
          {zeroEnergieMode && <BoutonSecondaire compact label="Mode Zéro Énergie" onPress={puis(() => nav.navigate('ZeroEnergie'))} style={styles.option} />}
          <BoutonSecondaire compact label="Tous les réglages" onPress={puis(() => nav.navigate('Paramètres'))} style={styles.option} />
        </View>
      </FenetreReglages>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFDCE9' },
  reglages: { position: 'absolute', right: 12, zIndex: 8 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: 130 },
});
