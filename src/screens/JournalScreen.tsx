import React, { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BoutonDessin, BoutonPrincipal, LienDiscret } from '../components/boutons';
import { ReglagesPage } from '../components/entree';
import { aujourdhui, direLeJour, estEcrit } from '../components/journal/jours';
import { Bulle } from '../components/matin/Bulle';
import { DecorPiqueNique } from '../components/matin/DecorPiqueNique';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const CARNET = require('../../assets/journal/carnet.webp');
const CRAYON = require('../../assets/journal/crayon.webp');
const CALENDRIER = require('../../assets/dessins/calend.webp');
const PAPILLON = require('../../assets/dessins/papi.webp');
const POUSSE = require('../../assets/journal/pousse.webp');

/** Le journal : le carnet du jour posé sur la nappe, et les pages de suivi. */
export function JournalScreen() {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const { calm, text } = useBerryStyle();
  const { journalEntries, pageCycle, pageGenre } = useStore();
  const [page, setPage] = useState({ l: 0, h: 0 });

  const jour = aujourdhui();
  const ecrit = estEcrit(journalEntries.find(e => e.date === jour));
  const avant = journalEntries.filter(e => e.date < jour && estEcrit(e)).map(e => e.date).sort().pop();
  const ouvrir = (date?: string) => nav.navigate('JournalEntry', { date });
  const h = Math.max(140, Math.min(420, page.h - insets.top - 505));

  return (
    <View style={[styles.page, { backgroundColor: calm ? '#FFF6F1' : '#8DC66A' }]} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && (
        <>
          {!calm && <DecorPiqueNique page={page} jour />}
          <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: insets.top + (calm ? 72 : Math.min(84, page.h * 0.095)) }]}>
            {calm
              ? <Text accessibilityRole="header" style={[text(22, berryFonts.titre), styles.date]}>{direLeJour(jour)}</Text>
              : <Bulle titre="Journal" texte={direLeJour(jour)} />}
            <View style={styles.espace} />
            <Pressable accessibilityRole="button" accessibilityLabel="Ouvrir le carnet" onPress={() => ouvrir()} style={({ pressed }) => [{ width: h * 0.84, height: h }, pressed && styles.appui]}>
              <Image source={CARNET} accessible={false} resizeMode="contain" style={styles.plein} />
              {!calm && <Image source={CRAYON} accessible={false} resizeMode="contain" style={[styles.crayon, { width: h * 0.22, height: h * 0.72, right: -h * 0.15 }]} />}
            </Pressable>
            <View style={styles.espace} />
            <BoutonPrincipal label={ecrit ? 'Continuer' : 'Écrire'} onPress={() => ouvrir()} style={styles.ecrire} />
            {avant && <View style={!calm && styles.pastille}><LienDiscret label="Relire" onPress={() => ouvrir(avant)} /></View>}
            <View style={styles.pages}>
              {pageCycle && <BoutonDessin petit label="Cycle" dessin={CALENDRIER} onPress={() => nav.navigate('CycleTracking')} style={styles.suivi} />}
              {pageGenre && <BoutonDessin petit label="Parcours" dessin={PAPILLON} onPress={() => nav.navigate('GenderJourney')} style={styles.suivi} />}
              <BoutonDessin petit label="Progrès" dessin={POUSSE} onPress={() => nav.navigate('Parcours')} style={styles.suivi} />
            </View>
          </ScrollView>
        </>
      )}
      <ReglagesPage />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  contenu: { flexGrow: 1, alignItems: 'center', paddingHorizontal: 12, paddingBottom: 34 },
  date: { textAlign: 'center', color: c.titre },
  espace: { flexGrow: 1, minHeight: 10, maxHeight: 60 },
  plein: { width: '100%', height: '100%' },
  crayon: { position: 'absolute', bottom: 0, transform: [{ rotate: '24deg' }], pointerEvents: 'none' },
  appui: { opacity: 0.85 },
  pages: { width: '100%', maxWidth: 520, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 8 },
  suivi: { minWidth: 164 },
  ecrire: { width: 245, marginTop: 4 },
  pastille: { marginVertical: 4, paddingHorizontal: 16, borderRadius: 24, backgroundColor: c.papier },
});
