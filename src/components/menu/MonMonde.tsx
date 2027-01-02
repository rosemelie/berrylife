import React from 'react';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaInsetsContext, useSafeAreaInsets } from 'react-native-safe-area-context';
import { View } from '../../nuit/rn';
import { Pastille } from '../boutons';

const PAGES = [{ id: 'Journal', label: 'Journal' }, { id: 'Jardin', label: 'Écosystème' }] as const;

/** « Mon monde » : le journal et l'écosystème, avec le choix entre les deux en haut. */
export function monMonde(page: (typeof PAGES)[number]['id'], Ecran: React.ComponentType) {
  return function MonMonde() {
    const nav = useNavigation() as any;
    const bords = useSafeAreaInsets();
    return (
      <View style={styles.page}>
        {/* La page commence sous le choix ; son décor, lui, monte jusqu'en haut. */}
        <SafeAreaInsetsContext.Provider value={{ ...bords, top: bords.top + 56 }}><Ecran /></SafeAreaInsetsContext.Provider>
        <View style={[styles.haut, { top: bords.top + 8 }]}>
          <Pastille label="Mon monde" egales options={PAGES} actif={page} onChange={id => { if (id !== page) nav.navigate(id); }} style={styles.choix} />
        </View>
      </View>
    );
  };
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  haut: { position: 'absolute', left: 0, right: 0, alignItems: 'center', zIndex: 8, pointerEvents: 'box-none' },
  choix: { width: 280 },
});
