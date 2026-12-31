import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { phrasesDeCherie } from '../../i18n/authScreen';
import { BulleCherie } from './BulleCherie';
import type { ContenuBol } from './FenetreReglages';
import { ScenePiqueNique } from './ScenePiqueNique';
import { NIVEAU_MAX } from './useSoins';

const DECORS = {
  matin: { fond: require('../../../assets/entree/fond-matin.webp'), herbe: require('../../../assets/jour/herbe-matin.webp'), nappe: require('../../../assets/jour/nappe-matin.webp') },
  jour: { fond: require('../../../assets/entree/fond-jour.webp'), herbe: require('../../../assets/jour/herbe-jour.webp'), nappe: require('../../../assets/jour/nappe-jour.webp') },
};
const NUIT = require('../../../assets/fonds/fond-nuit-maximalist.png');
const DESSIN_LOGO = require('../../../assets/entree/logo.webp');
const DESSIN_LOGO_NUIT = require('../../../assets/entree/logo_nuit.webp');
const CHERIE = require('../../../assets/entree/cherie-normal.webp');

const DECOR = { l: 1370, h: 848 };
// L'herbe cache la nappe d'origine du décor : une nappe à part est posée plus haut.
const HERBE = { x: 402, y: 485, l: 566, h: 363 };
const NAPPE = { x: -313, l: 626, h: 415, coin: 80, etire: 1.15 };
// Dans la scène, sur 390 de large : le haut de la capuche, le bas du bol, le bord du fond de la nappe.
const SCENE = { l: 390, tete: 267.6, bol: 759.7, nappe: 573 };
/** Taille de la scène quand il y a la place, par point de largeur d'écran. */
const TAILLE_SCENE = 0.894 / 393;
const TAILLE_MAX = 1.45;
/** Plus petit que ça (téléphone couché), on ne montre pas Chérie. */
const TAILLE_MIN = 0.2;
/** Le logo prend le ciel qui reste au-dessus de la capuche, entre les deux boutons ronds (`coins`). */
const LOGO = { forme: 1219 / 590, min: 88, max: 128, coins: 132 };
const LOGO_HAUT = 8;

interface Props {
  page: { l: number; h: number };
  bol: ContenuBol;
  /** Une phrase fixe. Sinon la bulle suit ce que Chérie dit quand on s'occupe d'elle. */
  phrase?: string;
  /** Mode sombre, pas encore redessiné : Chérie toute seule sur le fond de nuit. */
  simple?: boolean;
  /** Les boutons, sous la bulle. */
  children: React.ReactNode;
}

/** Le pique-nique en Normal. On place en partant du bas : boutons, bulle, bol. Seule la scène rétrécit. */
export function PagePiqueNique({ page, bol, phrase, simple, children }: Props) {
  const t = useTexteEntree();
  const sansAnimation = useSansAnimation();
  const insets = useSafeAreaInsets();
  const [bas, setBas] = useState(0);
  const [niveau, setNiveau] = useState(0);
  const [dite, setDite] = useState(t.cherie.coucou);
  const jour = useRef(new Animated.Value(0)).current;
  const noterNiveau = useCallback((n: number) => setNiveau(n), []);

  useEffect(() => {
    Animated.timing(jour, { toValue: niveau / NIVEAU_MAX, duration: sansAnimation ? 0 : 1400, useNativeDriver: false }).start();
  }, [niveau, sansAnimation, jour]);

  const hautLogo = insets.top + LOGO_HAUT;
  const basBol = page.h - bas - 6;
  const kMax = Math.min(page.l * TAILLE_SCENE, TAILLE_MAX);
  const ciel = basBol - (SCENE.bol - SCENE.tete) * kMax - 6 - hautLogo;
  const logo = Math.min(Math.max(LOGO.min, Math.min(ciel, LOGO.max)), (page.l - LOGO.coins) / LOGO.forme);
  const basLogo = hautLogo + logo;
  const k = Math.max(0, Math.min(kMax, (basBol - basLogo - 4) / (SCENE.bol - SCENE.tete)));
  const haut = basBol - SCENE.bol * k;
  const gauche = (page.l - SCENE.l * k) / 2;

  const kDecor = Math.max(page.h / DECOR.h, page.l / DECOR.l);
  const hautDecor = page.h - DECOR.h * kDecor;
  const gaucheDecor = (page.l - DECOR.l * kDecor) / 2;
  const hautNappe = haut + (SCENE.nappe - NAPPE.coin * NAPPE.etire) * k;
  const cadre = {
    fond: { left: gaucheDecor, top: hautDecor, width: DECOR.l * kDecor, height: DECOR.h * kDecor },
    herbe: { left: gaucheDecor + HERBE.x * kDecor, top: hautDecor + HERBE.y * kDecor, width: HERBE.l * kDecor, height: HERBE.h * kDecor },
    nappe: { left: page.l / 2 + NAPPE.x * k, top: hautNappe, width: NAPPE.l * k, height: Math.max(NAPPE.h * NAPPE.etire * k, page.h - hautNappe) },
  };
  const hauteurSimple = Math.max(0, Math.min(basBol - basLogo - 10, 420));

  return (
    <>
      {bas > 0 && (simple ? (
        <>
          <Image source={NUIT} accessible={false} resizeMode="cover" style={styles.plein} />
          <Image source={CHERIE} accessibilityLabel="Chérie" resizeMode="contain" style={{ position: 'absolute', top: basBol - hauteurSimple, width: page.l, height: hauteurSimple }} />
        </>
      ) : (
        <>
          <Decor {...DECORS.matin} cadre={cadre} />
          <Animated.View style={[styles.plein, styles.intouchable, { opacity: jour }]}><Decor {...DECORS.jour} cadre={cadre} /></Animated.View>
          {k > TAILLE_MIN && <ScenePiqueNique k={k} gauche={gauche} haut={haut} bol={bol} onNiveau={noterNiveau} onPhrase={setDite} />}
        </>
      ))}
      <View style={[styles.logo, { top: hautLogo }]}>
        <Image source={simple ? DESSIN_LOGO_NUIT : DESSIN_LOGO} accessibilityLabel="Berry Life" resizeMode="stretch" style={{ width: logo * LOGO.forme, height: logo }} />
      </View>
      <View onLayout={({ nativeEvent: { layout } }) => setBas(layout.height)} style={[styles.bas, { paddingBottom: insets.bottom }]}>
        <BulleCherie texte={phrase ?? dite} phrases={phrase ? undefined : phrasesDeCherie(t, bol)} />
        {children}
      </View>
    </>
  );
}

function Decor({ fond, herbe, nappe, cadre }: { fond: any; herbe: any; nappe: any; cadre: Record<'fond' | 'herbe' | 'nappe', object> }) {
  return (
    <>
      <Image source={fond} accessible={false} resizeMode="stretch" style={[styles.libre, cadre.fond]} />
      <Image source={herbe} accessible={false} resizeMode="stretch" style={[styles.libre, cadre.herbe]} />
      <Image source={nappe} accessible={false} resizeMode="stretch" style={[styles.libre, cadre.nappe]} />
    </>
  );
}

const styles = StyleSheet.create({
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  libre: { position: 'absolute' },
  intouchable: { pointerEvents: 'none' },
  logo: { position: 'absolute', alignSelf: 'center', pointerEvents: 'none' },
  bas: { position: 'absolute', bottom: 0, alignSelf: 'center', width: '100%', zIndex: 7, pointerEvents: 'box-none' },
});
