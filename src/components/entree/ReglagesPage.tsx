import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store/useStore';
import { BoutonRond, BoutonSecondaire } from '../boutons';
import { FenetreReglages } from './FenetreReglages';

/** Le bouton rond en haut à droite, et sa fenêtre de paramètres rapides. */
export function ReglagesPage() {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const zeroEnergieMode = useStore(s => s.zeroEnergieMode);
  const [ouvert, setOuvert] = useState(false);
  const aller = (page: string, params?: object) => () => { setOuvert(false); nav.navigate(page, params); };
  return (
    <>
      <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={() => setOuvert(true)} style={[styles.rond, { top: insets.top + 8 }]} />
      <FenetreReglages visible={ouvert} onFermer={() => setOuvert(false)}>
        <View style={styles.options}>
          <BoutonSecondaire compact label="Besoin d’aide ?" onPress={aller('Main', { screen: 'Safe Place', params: { initialTab: 'crise' } })} style={styles.option} />
          {zeroEnergieMode && <BoutonSecondaire compact label="Mode Zéro Énergie" onPress={aller('Main', { screen: 'ZeroEnergie' })} style={styles.option} />}
          <BoutonSecondaire compact label="Tous les réglages" onPress={aller('Paramètres')} style={styles.option} />
        </View>
      </FenetreReglages>
    </>
  );
}

const styles = StyleSheet.create({
  rond: { position: 'absolute', right: 12, zIndex: 8 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: 130 },
});
