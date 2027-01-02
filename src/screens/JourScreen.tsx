import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonGlisser, BoutonRond } from '../components/boutons';
import { AccueilCalme, ContenuBol, FenetreLangue, FenetreReglages, PagePiqueNique } from '../components/entree';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useTexteEntree } from '../hooks/useTexteEntree';
import { TEXTE_JOUR } from '../i18n/jour';
import { pointFait, useStore } from '../store/useStore';
import { berryPalettes } from '../theme/berry';

/** La première page quand on est déjà inscrit·e : Chérie dit coucou, et un seul bouton pour commencer. */
export function JourScreen() {
  const nav = useNavigation<any>();
  const store = useStore();
  const { calm } = useBerryStyle();
  const simple = !calm && store.darkMode;
  const t = useTexteEntree();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [bolChoisi, setBol] = useState<ContenuBol>('soupe');
  const discret = useStore(s => !!s.tcaModeDepuis);
  const bol: ContenuBol = discret ? 'etoiles' : bolChoisi;
  const [ouverte, setOuverte] = useState<'langue' | 'reglages' | null>(null);
  const fermer = () => setOuverte(null);

  // La remise à zéro du jour d'abord : elle décide si les quêtes sont encore prêtes.
  const commencer = () => {
    useStore.getState().newDayRefill();
    nav.replace('Main', { screen: pointFait(useStore.getState()) ? 'Accueil' : 'Quête' });
  };

  const mots = TEXTE_JOUR[store.appLanguage] ?? TEXTE_JOUR.fr;
  const prenom = store.userName.trim();
  const phrase = mots.coucou(prenom.toLowerCase() === 'toi' ? '' : prenom, bol === 'soupe');
  const bouton = <BoutonGlisser label={mots.parti} onOuvrir={commencer} />;

  return (
    <View
      style={[styles.page, { backgroundColor: calm ? berryPalettes.doux.page : simple ? '#2A1030' : '#8DC66A' }]}
      onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}
    >
      {page.l > 0 && (calm
        ? <AccueilCalme page={page} phrase={phrase} reserve={212}>{bouton}</AccueilCalme>
        : <PagePiqueNique page={page} bol={bol} phrase={phrase} simple={simple}><View style={styles.bouton}>{bouton}</View></PagePiqueNique>
      )}

      <BoutonRond petit texte={store.appLanguage.toUpperCase()} label={t.langueActuelle} onPress={() => setOuverte('langue')} style={[styles.coin, { left: 14, top: insets.top + 14 }]} />
      <BoutonRond petit icone="reglages" label={t.reglages} onPress={() => setOuverte('reglages')} style={[styles.coin, { right: 14, top: insets.top + 14 }]} />
      <FenetreLangue visible={ouverte === 'langue'} onFermer={fermer} />
      <FenetreReglages visible={ouverte === 'reglages'} onFermer={fermer} bol={bol} onBol={simple || discret ? undefined : setBol} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  bouton: { paddingTop: 8, paddingBottom: 6 },
  coin: { position: 'absolute', zIndex: 8 },
});
