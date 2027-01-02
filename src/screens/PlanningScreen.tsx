import React, { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet } from 'react-native';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView, Text, View } from '../nuit/rn';
import { OngletsCarnet } from '../components/boutons/Onglets';
import { Demain } from '../components/commode/Demain';
import { Calendrier } from '../components/planning/Calendrier';
import { EnTete, useEncre } from '../components/planning/commun';
import { Semaine } from '../components/planning/Semaine';
import { useTexteCommode } from '../i18n/commode';
import { effectiveDateStr, useStore } from '../store/useStore';

export type OngletPlanning = 'demain' | 'semaine' | 'mois';
const ONGLETS = [{ id: 'demain', label: 'Demain' }, { id: 'semaine', label: 'Ma semaine' }, { id: 'mois', label: 'Calendrier' }] as const;

/** Tout ce qui se prévoit, au même endroit : demain, la semaine, le mois. */
export function PlanningScreen() {
  const nav = useNavigation() as any;
  const demande = (useRoute().params as { onglet?: OngletPlanning } | undefined)?.onglet;
  const visible = useIsFocused();
  const e = useEncre();
  const { jourLong } = useTexteCommode();
  const heure = useStore(s => s.bonbonResetHour);
  const [onglet, setOnglet] = useState<OngletPlanning>(demande ?? 'semaine');
  const [large, setLarge] = useState(0);
  // Chaque porte d'entrée ouvre son onglet, même si la page était déjà là.
  useEffect(() => { if (visible && demande) { setOnglet(demande); nav.setParams({ onglet: undefined }); } }, [visible, demande]);
  const mesurer = ({ nativeEvent: { layout } }: LayoutChangeEvent) => setLarge(layout.width);

  if (!visible) return null;
  return (
    <SafeAreaView edges={['top']} style={[styles.page, { backgroundColor: e.fond }]}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <EnTete titre="Mon planning" retour={() => nav.goBack()} />
        <OngletsCarnet label="Mon planning" options={ONGLETS} actif={onglet} onChange={setOnglet}>
          <View onLayout={mesurer} style={styles.feuille}>
            {onglet === 'demain' && (
              <>
                <Text style={[...e.t(15.5), styles.centre]}>{jourLong(effectiveDateStr(heure, 1))}</Text>
                {large > 0 && <Demain large={large} fermer={() => nav.goBack()} />}
              </>
            )}
            {onglet === 'semaine' && <Semaine />}
            {onglet === 'mois' && <Calendrier />}
          </View>
        </OngletsCarnet>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 10, paddingBottom: 30, gap: 12 },
  feuille: { gap: 12, marginHorizontal: -4 },
  centre: { textAlign: 'center' },
});
