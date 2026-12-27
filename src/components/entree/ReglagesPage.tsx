import React, { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../../store/useStore';
import { BoutonRond, BoutonSecondaire } from '../boutons';
import { FenetreReglages } from './FenetreReglages';
import { Pause } from './Pause';

/** Le bouton rond en haut à droite, et sa fenêtre de paramètres rapides. `debut` : avant d'entrer dans l'application, la pause a son propre bouton à gauche. */
export function ReglagesPage({ debut }: { debut?: boolean }) {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const zeroEnergieMode = useStore(s => s.zeroEnergieMode);
  const [ouvert, setOuvert] = useState(false);
  const [pause, setPause] = useState(false);
  const aller = (page: string, params?: object) => () => { setOuvert(false); nav.navigate(page, params); };
  // iOS n'ouvre pas une page pendant qu'une fenêtre se ferme.
  const reposer = () => { setOuvert(false); setTimeout(() => setPause(true), Platform.OS === 'ios' ? 400 : 0); };
  return (
    <>
      {debut && <BoutonRond petit icone="pause" label="Besoin d’une pause" onPress={() => setPause(true)} style={[styles.pause, { top: insets.top + 8 }]} />}
      <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={() => setOuvert(true)} style={[styles.rond, { top: insets.top + 8 }]} />
      <FenetreReglages visible={ouvert} onFermer={() => setOuvert(false)}>
        {!debut && (
          <View style={styles.options}>
            <BoutonSecondaire compact label="Besoin d’aide ?" onPress={aller('Main', { screen: 'Safe Place', params: { initialTab: 'crise' } })} style={styles.option} />
            <BoutonSecondaire compact label="Pause" onPress={reposer} style={styles.option} />
            {zeroEnergieMode && <BoutonSecondaire compact label="Mode Zéro Énergie" onPress={aller('Main', { screen: 'ZeroEnergie' })} style={styles.option} />}
            <BoutonSecondaire compact label="Tous les réglages" onPress={aller('Paramètres')} style={styles.option} />
          </View>
        )}
      </FenetreReglages>
      <Pause visible={pause} onFermer={() => setPause(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  rond: { position: 'absolute', right: 12, zIndex: 8 },
  pause: { position: 'absolute', left: 12, zIndex: 8 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: 130 },
});
