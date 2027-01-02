import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonRond, BoutonSecondaire } from '../components/boutons';
import { AccueilCalme, ContenuBol, EntreesCalmes, FenetreConnexion, FenetreLangue, FenetreReglages, PagePiqueNique } from '../components/entree';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useTexteEntree } from '../hooks/useTexteEntree';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { berryPalettes } from '../theme/berry';

const NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');
const LOGO = require('../../assets/entree/logo_nuit.webp');
const CHERIE = require('../../assets/entree/cherie-normal.webp');

// Tailles de la mise en page sombre.
const LARGEUR = 390;
const BAS_CHERIE = 590;

type Ouverte = 'langue' | 'reglages' | 'connexion' | null;

// Première page de l'app : Chérie à table, sa bulle sous le bol, et les trois façons d'entrer.
// Normal : PagePiqueNique. Overstimulated : AccueilCalme.
export function AuthScreen() {
  const store = useStore();
  const { calm } = useBerryStyle();
  const th = useTheme();
  // Le mode sombre n'est pas encore redessiné : mise en page simple sur le fond de nuit actuel.
  const simple = !calm && store.darkMode;
  const t = useTexteEntree();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [bas, setBas] = useState(0);
  const [bolChoisi, setBol] = useState<ContenuBol>('soupe');
  const discret = useStore(s => !!s.tcaModeDepuis);
  const bol: ContenuBol = discret ? 'etoiles' : bolChoisi;
  const [ouverte, setOuverte] = useState<Ouverte>(null);
  const fermer = () => setOuverte(null);

  // Après une déconnexion, le profil d'avant est encore là : sans ça, on sautait l'inscription.
  // Rien n'est effacé, le nouveau profil remplace l'ancien à la dernière page.
  const recommencer = () => {
    store.setHasProfileSetup(false);
    store.setHasOnboarded(false);
    store.setHasSeenAdaptationSuggestions(false);
  };
  // Nouveau compte : création de profil complète.
  const inscrire = () => {
    recommencer();
    store.setWantsAccount(true);
    store.setHasCompletedAuth(true);
  };
  // Sans compte : création de profil sans e-mail ni mot de passe. Un profil déjà fait est gardé.
  const sansCompte = () => {
    if (!store.userName.trim()) recommencer();
    store.setWantsAccount(false);
    store.setAuthEmail('');
    store.setHasCompletedAuth(true);
  };
  // Compte existant : on saute la création de profil et le questionnaire. Raccourci assumé,
  // il n'y a pas encore de serveur pour retrouver un vrai profil.
  const connecter = (email: string) => {
    store.setWantsAccount(true);
    store.setAuthEmail(email);
    store.setHasCompletedAuth(true);
    store.setHasProfileSetup(true);
    store.setHasOnboarded(true);
    store.setHasSeenAdaptationSuggestions(true);
  };

  const place = page.h - insets.top - bas;
  const k = Math.min(page.l / LARGEUR, place / BAS_CHERIE, 1.6);
  const gauche = (page.l - LARGEUR * k) / 2;
  const haut = insets.top + (place - BAS_CHERIE * k) * 0.5;
  const cadre = (x: number, y: number, width: number, height: number) =>
    ({ position: 'absolute', left: gauche + x * k, top: haut + y * k, width: width * k, height: height * k }) as const;

  return (
    <View
      style={[styles.page, { backgroundColor: calm ? berryPalettes.doux.page : simple ? th.bg : '#8DC66A' }]}
      onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}
    >
      {calm && page.l > 0 && (
        <AccueilCalme page={page} reserve={246}>
          <EntreesCalmes onInscription={inscrire} onConnexion={() => setOuverte('connexion')} onSansCompte={sansCompte} />
        </AccueilCalme>
      )}
      {!calm && !simple && page.l > 0 && (
        <PagePiqueNique page={page} bol={bol}>
          <View style={styles.rangee}>
            <BoutonPrincipal compact label={t.signup} onPress={inscrire} style={styles.entree} />
            <BoutonSecondaire compact label={t.login} onPress={() => setOuverte('connexion')} style={styles.entree} />
            <BoutonSecondaire compact label={t.guestCourt} onPress={sansCompte} style={styles.entree} />
          </View>
        </PagePiqueNique>
      )}
      {simple && page.l > 0 && bas > 0 && (
        <>
          <Image source={NUIT} accessible={false} resizeMode="cover" style={[StyleSheet.absoluteFill, styles.nuit]} />
          <Image source={LOGO} accessibilityLabel="Berry Life" resizeMode="contain" style={cadre(71, 84, 248, 120)} />
          <View style={[cadre(116, 558, 160, 22), styles.ombre]} />
          <Image source={CHERIE} accessibilityLabel="Chérie" resizeMode="stretch" style={cadre(82, 254, 226, 322)} />
        </>
      )}

      <BoutonRond petit={!simple} texte={store.appLanguage.toUpperCase()} label={t.langueActuelle} onPress={() => setOuverte('langue')} style={[styles.coin, { left: simple ? 12 : 14, top: insets.top + (simple ? 8 : 14) }]} />
      <BoutonRond petit={!simple} icone="reglages" label={t.reglages} onPress={() => setOuverte('reglages')} style={[styles.coin, { right: simple ? 12 : 14, top: insets.top + (simple ? 8 : 14) }]} />

      {simple && (
        <View onLayout={({ nativeEvent: { layout } }) => setBas(layout.height)} style={[styles.colonne, { paddingBottom: insets.bottom + 10 }]}>
          <BoutonPrincipal label={t.signup} onPress={inscrire} />
          <BoutonSecondaire label={t.login} onPress={() => setOuverte('connexion')} />
          <BoutonSecondaire label={t.guestCourt} onPress={sansCompte} />
        </View>
      )}

      <FenetreLangue visible={ouverte === 'langue'} onFermer={fermer} />
      <FenetreReglages visible={ouverte === 'reglages'} onFermer={fermer} bol={bol} onBol={discret ? undefined : setBol} />
      <FenetreConnexion visible={ouverte === 'connexion'} onFermer={fermer} onConnexion={connecter} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  nuit: { width: '100%', height: '100%' },
  ombre: { borderRadius: '50%', backgroundColor: 'rgba(122,27,76,0.12)' },
  coin: { position: 'absolute', zIndex: 8 },
  rangee: { alignSelf: 'center', width: '100%', maxWidth: 520, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  entree: { flexGrow: 1 },
  colonne: { position: 'absolute', bottom: 0, alignSelf: 'center', width: 300, maxWidth: '92%', zIndex: 7, paddingTop: 22, gap: 8 },
});
