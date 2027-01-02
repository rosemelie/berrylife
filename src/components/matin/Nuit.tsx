import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { SleepAnswer } from '../../data/chips';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonsPage } from '../boutons';
import { Bulle } from './Bulle';
import { DecorPiqueNique, Page } from './DecorPiqueNique';
import { LANTERNES, LUNES } from './dessins';
import { NUITS } from './ressentis';

interface Props {
  page: Page;
  haut: number;
  nuit: SleepAnswer | null;
  choisir: (nuit: SleepAnswer) => void;
  suite: () => void;
  passer: () => void;
}

const nom = (nuit: SleepAnswer | null) => NUITS.find(n => n.id === nuit)?.mot;

/** Au clavier, les flèches changent de réponse, comme pour tout groupe de choix. */
function fleches(i: number, choisir: Props['choisir']) {
  if (Platform.OS !== 'web') return {};
  return {
    onKeyDown: (e: any) => {
      const pas = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!pas) return;
      e.preventDefault();
      const j = (i + pas + NUITS.length) % NUITS.length;
      choisir(NUITS[j].id);
      e.currentTarget.parentElement?.querySelectorAll('[role="radio"]')[j]?.focus();
    },
  };
}

const LANTERNE = [{ x: 7, y: 22 }, { x: 81, y: 46 }, { x: 157, y: 56 }, { x: 233, y: 46 }, { x: 308, y: 22 }];

/** « Ta nuit » en Normal : cinq lanternes, de la lune fine à la pleine lune. */
export function NuitNormale({ page, haut, nuit, choisir, suite, passer }: Props) {
  const k = Math.min(page.l / 390, 1.5);
  return (
    <View style={styles.plein}>
      <DecorPiqueNique page={page} nuit />
      <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: haut + 78, paddingBottom: 8 }]}>
        <Bulle titre="Ta nuit" texte={nom(nuit) ?? 'Comment as-tu dormi ?'} petit={nuit ? undefined : 'Touche une lanterne.'} />
        <View style={[styles.espace, { maxHeight: page.h * 0.14 }]} />
        <View style={{ width: page.l, height: 166 * k }}>
          <Svg width={page.l} height={80 * k} viewBox="0 0 390 80" preserveAspectRatio="none" style={styles.fil}>
            <Path d="M-5 18Q195 88 395 18" stroke="#E0A35E" strokeWidth={4} fill="none" />
          </Svg>
          {/* La lueur est un dessin rond : une ombre laissait un carré sombre derrière chaque lanterne. */}
          <Svg width={390 * k} height={190 * k} viewBox="0 0 390 190" style={styles.lueurs}>
            <Defs>
              <RadialGradient id="lueur">
                <Stop offset="0" stopColor="#FFE28C" stopOpacity={0.55} />
                <Stop offset="0.5" stopColor="#FFE28C" stopOpacity={0.3} />
                <Stop offset="1" stopColor="#FFE28C" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            {LANTERNE.map(({ x, y }) => <Circle key={x} cx={x + 38} cy={y + 58} r={62} fill="url(#lueur)" />)}
          </Svg>
          <View accessibilityRole="radiogroup" accessibilityLabel="Ta nuit" style={{ width: 390 * k, height: 166 * k, alignSelf: 'center' }}>
            {NUITS.map(({ id, mot }, i) => (
              <Pressable
                key={id} accessibilityRole="radio" accessibilityLabel={mot} accessibilityState={{ checked: nuit === id }} aria-checked={nuit === id}
                onPress={() => choisir(id)} {...fleches(i, choisir)}
                style={({ pressed }) => [
                  styles.lanterne,
                  { left: LANTERNE[i].x * k, top: LANTERNE[i].y * k, width: 76 * k, height: 102 * k, borderRadius: 30 * k },
                  nuit === id && styles.allumee, pressed && styles.appui,
                ]}
              >
                <Image source={LANTERNES[id]} style={{ width: 72 * k, height: 93.6 * k }} accessible={false} />
              </Pressable>
            ))}
          </View>
        </View>
        <Extremes couleur="#FFF3E6" />
        <View style={styles.espace2} />
      </ScrollView>
      <BoutonsPage gauche={{ label: 'Je passe', onPress: passer }} droite={{ label: 'Suite', onPress: suite }} />
    </View>
  );
}

/** La même question en Overstimulated : une grande lune, cinq petites. */
export function NuitCalme({ page, haut, nuit, choisir, suite, passer }: Props) {
  const { text } = useBerryStyle();
  const grande = Math.max(90, Math.min(200, page.h * 0.235));
  return (
    <View style={styles.plein}>
      <ScrollView style={styles.plein} contentContainerStyle={[styles.contenu, styles.colonne, { paddingTop: haut + 62, paddingBottom: 8 }]}>
        <ImageFixe sources={NUITS.map(n => LUNES[n.id])} montre={NUITS.findIndex(n => n.id === (nuit ?? 'correct'))} resizeMode="cover" style={[styles.lune, { width: grande, height: grande }]} />
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>Comment as-tu dormi ?</Text>
        <Text accessibilityLiveRegion="polite" style={[text(22, berryFonts.bouton), styles.reponse]}>{nom(nuit) ?? 'Touche une lune.'}</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Ta nuit" style={styles.lunes}>
          {NUITS.map(({ id, mot }, i) => (
            <Pressable
              key={id} accessibilityRole="radio" accessibilityLabel={mot} accessibilityState={{ checked: nuit === id }} aria-checked={nuit === id}
              onPress={() => choisir(id)} {...fleches(i, choisir)}
              style={({ pressed }) => [styles.petite, nuit === id && styles.choisie, pressed && styles.appui]}
            >
              <Image source={LUNES[id]} style={styles.petiteLune} accessible={false} />
            </Pressable>
          ))}
        </View>
        <Extremes couleur="#7A3A5C" />
        <View style={styles.espace2} />
      </ScrollView>
      <BoutonsPage gauche={{ label: 'Je passe', onPress: passer }} droite={{ label: 'Suite', onPress: suite }} />
    </View>
  );
}

function Extremes({ couleur }: { couleur: string }) {
  const { text } = useBerryStyle();
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.extremes}>
      <Text style={[text(15, berryFonts.bouton), styles.extreme, { color: couleur }]}>{'pas du tout\nreposante'}</Text>
      <Text style={[text(15, berryFonts.bouton), styles.extreme, { color: couleur }]}>{'très\nreposante'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { flex: 1 },
  contenu: { flexGrow: 1 },
  colonne: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 18 },
  espace: { flexGrow: 1, minHeight: 12, },
  espace2: { flexGrow: 1, minHeight: 20 },
  fil: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
  lueurs: { position: 'absolute', top: 0, alignSelf: 'center', overflow: 'visible', pointerEvents: 'none' },
  lanterne: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  allumee: { backgroundColor: 'rgba(255,231,154,0.22)', boxShadow: '0px 0px 0px 4px #FFF3C4' },
  appui: { opacity: 0.75 },
  extremes: { width: '100%', maxWidth: 585, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginTop: 8 },
  extreme: { width: '34%', minWidth: 128, maxWidth: 170, textAlign: 'center' },
  lune: { alignSelf: 'center', marginBottom: 14 },
  titre: { textAlign: 'center', color: c.texte },
  reponse: { textAlign: 'center', color: c.titre, marginTop: 6, marginBottom: 14 },
  lunes: { flexDirection: 'row', justifyContent: 'space-between' },
  petite: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  petiteLune: { width: 48, height: 48 },
  choisie: { boxShadow: `0px 0px 0px 4px ${c.titre}` },
});
