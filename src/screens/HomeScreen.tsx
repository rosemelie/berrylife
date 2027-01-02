import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ScrollView, View } from '../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Commode } from '../components/chambre/Commode';
import { Haut } from '../components/chambre/Haut';
import { ReglagesPage } from '../components/entree';
import { hasSignificantVariation } from '../data/accalmie';
import { useSansAnimation } from '../hooks/useSansAnimation';
import { BoutonRond } from '../components/boutons';
import { useProchaine } from '../hooks/useProchaine';
import { GUIDE } from '../i18n/guide';
import { pointFait, useStore } from '../store/useStore';

/** L'accueil : la chambre du compagnon, puis le bocal et la commode en descendant. */
export function HomeScreen() {
  const nav = useNavigation() as any;
  const { newDayRefill, accalmieModeActive, scoreHistory, recordAccalmieVariationDetected, morningQuiz, appLanguage } = useStore();
  const fait = useStore(pointFait);
  const prochaine = useProchaine();
  const voirQuete = (quete?: number) => nav.navigate('Quête', { quete });
  // Une seule chose à faire, écrite en grand : d'abord le questionnaire, puis la prochaine quête.
  const maintenant = !fait ? { label: morningQuiz ? 'Dire comment je vais' : 'Préparer ma journée', onPress: () => voirQuete() }
    : prochaine ? { label: 'Ma prochaine quête', onPress: () => voirQuete(prochaine.id) } : undefined;
  const insets = useSafeAreaInsets();
  const sansAnimation = useSansAnimation();
  const defile = useRef<ScrollView>(null);
  const vue = useRef<View>(null);
  const position = useRef(0);
  const [tenu, setTenu] = useState(false);
  const [page, setPage] = useState({ l: 0, h: 0 });

  // Recharge les bonbons si c'est un nouveau jour
  useEffect(() => { newDayRefill(); }, []);

  // Réamorce le compteur des 60 jours dès qu'une variation d'énergie réelle est observée (voir data/accalmie.ts).
  // Ici, car l'accueil est l'écran le plus visité.
  const variation = accalmieModeActive && hasSignificantVariation(scoreHistory);
  useEffect(() => { if (variation) recordAccalmieVariationDetected(); }, [variation]);

  // Le compagnon et sa bulle tiennent toujours sous les boutons du haut.
  const k = Math.min(page.l / 390, (page.h - insets.top) / 540, 1.6);

  /** Amène la façade d'un tiroir juste sous le bouton des réglages. */
  const montrer = (tiroir: View) => vue.current?.measureInWindow((_, haut) => tiroir.measureInWindow((_x, y) => {
    defile.current?.scrollTo({ y: Math.max(0, position.current + y - haut - insets.top - 66), animated: !sansAnimation });
  }));

  return (
    <View ref={vue} collapsable={false} style={styles.page} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && (
        <ScrollView ref={defile} scrollEnabled={!tenu} scrollEventThrottle={16} onScroll={e => { position.current = e.nativeEvent.contentOffset.y; }} showsVerticalScrollIndicator={false}>
          <Haut maintenant={maintenant} page={page} k={k} parler={() => nav.navigate('Compagnon')} descendre={() => defile.current?.scrollTo({ y: page.h, animated: !sansAnimation })} calendrier={() => nav.navigate('Planning', { onglet: 'mois' })} />
          <Commode k={Math.min(page.l / 390, 1.5)} largeur={page.l} haut={insets.top} bas={0} refaire={() => nav.navigate('Quête', { refaire: true })} voirQuete={voirQuete} voirJauges={() => nav.navigate('Jauges')} montrer={montrer} onTenir={setTenu} />
        </ScrollView>
      )}
      <BoutonRond petit texte="?" label={(GUIDE[appLanguage] ?? GUIDE.fr).ouvrir} onPress={() => nav.navigate('Guide')} style={[styles.aide, { top: insets.top + 8 }]} />
      <ReglagesPage />
    </View>
  );
}

const styles = StyleSheet.create({
  aide: { position: 'absolute', left: 12, zIndex: 8 },
  page: { flex: 1, backgroundColor: '#FFDCE9' },
});
