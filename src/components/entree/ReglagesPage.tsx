import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonRond } from '../boutons';
import { FenetreReglages } from './FenetreReglages';
import { Pause } from './Pause';

/** Le bouton rond en haut à droite. Il ouvre les Paramètres complets ; avant d'entrer dans l'application (`debut`),
    il ouvre la fenêtre rapide, et la pause a son propre bouton à gauche. */
export function ReglagesPage({ debut }: { debut?: boolean }) {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const [ouvert, setOuvert] = useState(false);
  const [pause, setPause] = useState(false);
  return (
    <>
      {debut && <BoutonRond petit icone="pause" label="Besoin d’une pause" onPress={() => setPause(true)} style={[styles.pause, { top: insets.top + 8 }]} />}
      <BoutonRond petit icone="reglages" label={debut ? 'Paramètres rapides' : 'Paramètres'} onPress={() => (debut ? setOuvert(true) : nav.navigate('Paramètres'))} style={[styles.rond, { top: insets.top + 8 }]} />
      {debut && <FenetreReglages visible={ouvert} onFermer={() => setOuvert(false)} />}
      {debut && <Pause visible={pause} onFermer={() => setPause(false)} />}
    </>
  );
}

const styles = StyleSheet.create({
  rond: { position: 'absolute', right: 12, zIndex: 8 },
  pause: { position: 'absolute', left: 12, zIndex: 8 },
});
