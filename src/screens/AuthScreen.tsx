import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonRond, BoutonSecondaire } from '../components/boutons';
import { AccueilCalme, ContenuBol, FenetreConnexion, FenetreLangue, FenetreReglages, NIVEAU_MAX, ScenePiqueNique } from '../components/entree';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useSansAnimation } from '../hooks/useSansAnimation';
import { useTexteEntree } from '../hooks/useTexteEntree';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { berryPalettes } from '../theme/berry';

const MATIN = require('../../assets/entree/fond-matin.webp');
const JOUR = require('../../assets/entree/fond-jour.webp');
const NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');
const LOGO = require('../../assets/entree/logo.webp');
const CHERIE = require('../../assets/entree/cherie-normal.webp');

// Tailles de la maquette. La nappe commence vers y = 600 dans la scène comme dans le décor.
const LARGEUR = 390;
const BAS_SCENE = 770;
const BAS_CHERIE = 590;
// Entre le logo et la tête de Chérie, pour la bulle.
const PLACE_BULLE = 150;
const NAPPE = 600;
const DECOR = { l: 1370, h: 848 };

type Ouverte = 'langue' | 'reglages' | 'connexion' | null;

// Première page de l'app : Chérie, et les trois façons d'entrer. En Normal, on s'occupe
// d'elle au pique-nique et le jour se lève. En Overstimulated, voir AccueilCalme : rien ne bouge.
export function AuthScreen() {
  const store = useStore();
  const { calm, text } = useBerryStyle();
  const th = useTheme();
  // Le mode sombre n'est pas encore redessiné : mise en page simple sur le fond de nuit actuel.
  const simple = !calm && store.darkMode;
  const t = useTexteEntree();
  const sansAnimation = useSansAnimation();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [bas, setBas] = useState(0);
  const [niveau, setNiveau] = useState(0);
  const [bol, setBol] = useState<ContenuBol>('soupe');
  const [ouverte, setOuverte] = useState<Ouverte>(null);
  const jour = useRef(new Animated.Value(0)).current;
  const fermer = () => setOuverte(null);
  const noterNiveau = useCallback((n: number) => setNiveau(n), []);

  useEffect(() => {
    Animated.timing(jour, { toValue: niveau / NIVEAU_MAX, duration: sansAnimation ? 0 : 1400, useNativeDriver: false }).start();
  }, [niveau, sansAnimation, jour]);

  // Nouveau compte : création de profil complète.
  const inscrire = () => {
    store.setWantsAccount(true);
    store.setHasCompletedAuth(true);
  };
  // Sans compte : création de profil sans e-mail ni mot de passe.
  const sansCompte = () => {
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
  const hauteur = simple ? BAS_CHERIE : BAS_SCENE;
  // Une bulle de deux lignes. Si le texte est grand, la scène descend pour laisser voir le logo.
  const bulle = simple ? 0 : 55 + 2 * (text(20).lineHeight ?? 27);
  const k = Math.min(page.l / LARGEUR, place / hauteur, simple ? Infinity : (place - bulle) / (hauteur - PLACE_BULLE), 1.6);
  const descente = simple ? 0 : Math.max(0, bulle - PLACE_BULLE * k);
  const gauche = (page.l - LARGEUR * k) / 2;
  const haut = insets.top + (place - descente - hauteur * k) * (simple ? 0.5 : 0.8);
  const cadre = (x: number, y: number, width: number, height: number) =>
    ({ position: 'absolute', left: gauche + x * k, top: haut + y * k, width: width * k, height: height * k }) as const;

  // Le décor couvre toute la page, et sa nappe reste sous Chérie.
  const kDecor = Math.max(k, page.h / DECOR.h, page.l / DECOR.l);
  const decor = {
    position: 'absolute', width: DECOR.l * kDecor, height: DECOR.h * kDecor,
    left: (page.l - DECOR.l * kDecor) / 2,
    top: Math.min(0, Math.max(page.h - DECOR.h * kDecor, haut + descente + NAPPE * (k - kDecor))),
  } as const;

  return (
    <View
      style={[styles.page, { backgroundColor: calm ? berryPalettes.doux.page : simple ? th.bg : '#8DC66A' }]}
      onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}
    >
      {calm && page.l > 0 && (
        <AccueilCalme page={page} onInscription={inscrire} onConnexion={() => setOuverte('connexion')} onSansCompte={sansCompte} />
      )}
      {!calm && page.l > 0 && bas > 0 && (simple ? (
        <>
          <Image source={NUIT} accessible={false} resizeMode="cover" style={[StyleSheet.absoluteFill, styles.nuit]} />
          <Image source={LOGO} accessibilityLabel="Berry Life" resizeMode="contain" style={cadre(100, 62, 190, 146)} />
          <View style={[cadre(116, 558, 160, 22), styles.ombre]} />
          <Image source={CHERIE} accessibilityLabel="Chérie" resizeMode="stretch" style={cadre(82, 254, 226, 322)} />
        </>
      ) : (
        <>
          <Image source={MATIN} accessible={false} resizeMode="stretch" style={decor} />
          <Animated.Image source={JOUR} accessible={false} resizeMode="stretch" style={[decor, { opacity: jour }]} />
          <Image source={LOGO} accessibilityLabel="Berry Life" resizeMode="contain" style={cadre(109, 0, 172, 133)} />
          <ScenePiqueNique k={k} gauche={gauche} haut={haut + descente} bol={bol} onNiveau={noterNiveau} />
        </>
      ))}

      <BoutonRond petit={calm} texte={calm ? store.appLanguage.toUpperCase() : 'FR'} label={t.langueActuelle} onPress={() => setOuverte('langue')} style={[styles.coin, { left: calm ? 14 : 12, top: insets.top + (calm ? 14 : 8) }]} />
      <BoutonRond petit={calm} icone="reglages" label={t.reglages} onPress={() => setOuverte('reglages')} style={[styles.coin, { right: calm ? 14 : 12, top: insets.top + (calm ? 14 : 8) }]} />

      {!calm && <View
        onLayout={({ nativeEvent: { layout } }) => setBas(layout.height)}
        style={[simple ? styles.colonne : styles.rangee, { paddingBottom: insets.bottom + 10 }]}
      >
        <BoutonPrincipal compact={!simple} label="Inscription" onPress={inscrire} style={!simple && styles.entree} />
        <BoutonSecondaire compact={!simple} label="Connexion" onPress={() => setOuverte('connexion')} style={!simple && styles.entree} />
        <BoutonSecondaire compact={!simple} label="Sans compte" onPress={sansCompte} style={!simple && styles.entree} />
      </View>}

      <FenetreLangue visible={ouverte === 'langue'} onFermer={fermer} />
      <FenetreReglages visible={ouverte === 'reglages'} onFermer={fermer} bol={bol} onBol={setBol} />
      <FenetreConnexion visible={ouverte === 'connexion'} onFermer={fermer} onConnexion={connecter} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  nuit: { width: '100%', height: '100%' },
  ombre: { borderRadius: '50%', backgroundColor: 'rgba(122,27,76,0.12)' },
  coin: { position: 'absolute', zIndex: 8 },
  rangee: {
    position: 'absolute', bottom: 0, alignSelf: 'center', width: '100%', maxWidth: 520, zIndex: 7,
    paddingHorizontal: 6, paddingTop: 4, flexDirection: 'row', flexWrap: 'wrap', gap: 4,
  },
  entree: { flexGrow: 1 },
  colonne: { position: 'absolute', bottom: 0, alignSelf: 'center', width: 300, maxWidth: '92%', zIndex: 7, paddingTop: 22, gap: 8 },
});
