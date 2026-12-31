import { useIsFocused, useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../nuit/rn';
import { Cadre, useRetour } from '../components/mondes/Cadre';
import { Dico } from '../components/safe-place/Dico';
import { Ciel } from '../components/safe-place/PageViolette';

/** Le Dico doux, ouvert depuis le Terrarium. */
export function DicoDouxScreen() {
  const nav = useNavigation() as any;
  const ici = useIsFocused();
  const retour = () => nav.navigate('Jardin');
  useRetour(retour);
  return (
    <Cadre rapides>
      {ici && <StatusBar style="light" />}
      <View style={styles.page}>
        <Ciel />
        <Dico retour={retour} aller={(page, params) => nav.navigate(page, params)} />
      </View>
    </Cadre>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#5A4A94', overflow: 'hidden' },
});
