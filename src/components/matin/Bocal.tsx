import React, { useEffect, useRef, useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { phraseDuMatin } from '../../data/ressentisDuJour';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonsPage } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { EtoilesTristes } from '../EtoilesTristes';
import { useMotBonbon } from '../quetes/bonbons';
import { BONBONS, DESSINS } from '../quetes/dessins';
import { Bulle } from './Bulle';
import { DecorPiqueNique, Page } from './DecorPiqueNique';
import { DECORS, ETOILES } from './dessins';

interface Props { page: Page; haut: number; bas: number; calme: boolean; choisis: string[]; suite: () => void }

/** Au-delà, le bocal est plein : le nombre exact reste écrit. */
const MAX = 22;
const BOCAL = { l: 240, h: 322 };
const CALMES = [BONBONS.bleu, BONBONS.rose, BONBONS.jaune, BONBONS.vert, BONBONS.lilas, BONBONS.peche];

/** Les bonbons du jour tombent dans le bocal. */
export function Bocal({ page, haut, bas, calme, choisis, suite }: Props) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const immobile = useSansAnimation();
  const { bonbonsCurrent: nombre, bonbonsMax, hideIfLow, companion, matin, scoreHistory } = useStore();
  const aPoser = Math.max(0, Math.min(MAX, nombre));
  const [poses, setPoses] = useState(0);
  const vus = immobile ? aPoser : Math.min(poses, aPoser);
  const fini = vus >= aPoser;

  useEffect(() => {
    if (fini) return;
    const m = setInterval(() => setPoses(n => n + 1), Math.max(100, Math.min(220, 2400 / aPoser)));
    return () => clearInterval(m);
  }, [fini, aPoser]);

  const cache = hideIfLow && estBas(nombre, bonbonsMax);
  const titre = !fini ? 'Ton bocal se remplit…' : cache ? 'Tout doux aujourd’hui' : `${mot(nombre)} pour aujourd’hui`;
  // Les premiers matins, on redit à quoi ça sert.
  const phrase = scoreHistory.length <= 2 ? `C’est ton énergie. Chaque tâche en prend, chaque pause en rend.` : phraseDuMatin(companion, choisis, matin?.nuit ?? null);
  const bouton = <BoutonsPage droite={{ label: 'Voir mes quêtes', onPress: suite }} />;

  if (calme) {
    const l = Math.min(238, page.l * 0.62, page.h * 0.34);
    return (
      <View style={styles.calme}>
      <ScrollView contentContainerStyle={[styles.centre, { paddingTop: haut + 66, paddingBottom: 12 }]}>
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>{titre}</Text>
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ width: l, height: (l * 142) / 116 }}>
          <Image source={imageNette(DESSINS.bocal)} style={styles.plein} resizeMode="stretch" accessible={false} />
          {Array.from({ length: vus }, (_, i) => {
            const rang = Math.floor(i / 5);
            return (
              <Image
                key={i} source={imageNette(CALMES[i % 6])} accessible={false}
                style={[styles.etoile, { width: l * 0.18, height: l * 0.18, left: l * (0.07 + (i % 5) * 0.165 + (rang % 2) * 0.03), bottom: l * (0.09 + rang * 0.155) }]}
              />
            );
          })}
        </View>
        {!cache && nombre < 0 && <EtoilesTristes nombre={-nombre} taille={40} />}
        <View style={styles.phrase}><Text style={[text(17, berryFonts.bouton), styles.texte]}>{phrase}</Text></View>
      </ScrollView>
      {bouton}
      </View>
    );
  }

  const k = Math.max(0.55, Math.min(1.5, page.l / 390, (page.h - haut - bas - 330) / BOCAL.h));
  return (
    <View style={styles.page}>
      <DecorPiqueNique page={page} />
      <Pressable accessible={false} tabIndex={-1} onPress={() => setPoses(MAX)} style={styles.page}>
        <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: haut + Math.min(78, page.h * 0.075), paddingBottom: 12 }]}>
          <Bulle titre="Ce matin" texte={titre} petit={fini ? phrase : undefined} />
          <View style={styles.espace} />
          {!cache && nombre < 0 && <EtoilesTristes nombre={-nombre} taille={46} />}
          <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.bocal, { width: BOCAL.l * k, height: BOCAL.h * k }]}>
            <Image source={DECORS.bocal} style={styles.plein} resizeMode="stretch" accessible={false} />
            {Array.from({ length: vus }, (_, i) => <Etoile key={i} i={i} k={k} immobile={immobile} />)}
          </View>
        </ScrollView>
        <View style={!fini && styles.cache}>{bouton}</View>
      </Pressable>
    </View>
  );
}

function Etoile({ i, k, immobile }: { i: number; k: number; immobile: boolean }) {
  const t = useRef(new Animated.Value(immobile ? 1 : 0)).current;
  useEffect(() => {
    if (immobile) { t.setValue(1); return; }
    const a = Animated.timing(t, { toValue: 1, duration: 500, easing: Easing.linear, useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [t, immobile]);
  const rang = Math.floor(i / 4);
  const place = i % 4;
  return (
    <Animated.View
      style={[styles.etoile, {
        width: 56 * k, height: 56 * k,
        left: ((rang % 2 ? 64 : 46) + place * (rang % 2 ? 44 : 46) - 28) * k, top: (277 - rang * 35 - 28) * k,
        opacity: t.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 0.5, 0.85, 0.92, 1], outputRange: [-330 * k, -130 * k, 0, -7 * k, 0] }) },
          { rotate: `${((i * 37) % 40) - 20}deg` },
        ],
      }]}
    >
      <Image source={ETOILES[i % 6]} style={styles.plein} accessible={false} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  plein: { width: '100%', height: '100%' },
  contenu: { flexGrow: 1 },
  espace: { flexGrow: 1, minHeight: 8 },
  bocal: { alignSelf: 'center' },
  cache: { opacity: 0, pointerEvents: 'none' },
  etoile: { position: 'absolute' },
  calme: { flex: 1, backgroundColor: '#FBDDE5' },
  centre: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 20, paddingHorizontal: 18 },
  titre: { textAlign: 'center', color: c.titre },
  phrase: { maxWidth: 340, paddingHorizontal: 22, paddingVertical: 16, borderRadius: 24, backgroundColor: c.blanc },
  texte: { textAlign: 'center', color: c.texte },
});
