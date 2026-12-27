import React from 'react';
import { Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { SleepAnswer } from '../../data/chips';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { Bulle } from './Bulle';
import { DecorPiqueNique, Page } from './DecorPiqueNique';
import { LANTERNES, LUNES } from './dessins';
import { NUITS } from './ressentis';

interface Props {
  page: Page;
  haut: number;
  bas: number;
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
export function NuitNormale({ page, haut, bas, nuit, choisir, suite, passer }: Props) {
  const k = Math.min(page.l / 390, 1.5);
  return (
    <View style={styles.plein}>
      <DecorPiqueNique page={page} nuit />
      <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: haut + Math.min(78, page.h * 0.075), paddingBottom: bas + 18 }]}>
        <Bulle titre="Ta nuit" texte={nom(nuit) ?? 'Touche une lanterne'} />
        <View style={[styles.espace, { maxHeight: page.h * 0.14 }]} />
        <View style={{ width: page.l, height: 166 * k }}>
          <Svg width={page.l} height={80 * k} viewBox="0 0 390 80" preserveAspectRatio="none" style={styles.fil}>
            <Path d="M-5 18Q195 88 395 18" stroke="#E0A35E" strokeWidth={4} fill="none" />
          </Svg>
          <View accessibilityRole="radiogroup" accessibilityLabel="Ta nuit" style={{ width: 390 * k, height: 166 * k, alignSelf: 'center' }}>
            {NUITS.map(({ id, mot }, i) => (
              <Pressable
                key={id} accessibilityRole="radio" accessibilityLabel={mot} accessibilityState={{ checked: nuit === id }} aria-checked={nuit === id}
                onPress={() => choisir(id)} {...fleches(i, choisir)}
                style={({ pressed }) => [
                  styles.lanterne,
                  { left: LANTERNE[i].x * k, boxShadow: `0px 0px ${26 * k}px ${4 * k}px rgba(255,226,140,0.3)`, top: LANTERNE[i].y * k, width: 76 * k, height: 102 * k, borderRadius: 30 * k },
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
        <BoutonPrincipal label="Suite" onPress={suite} style={styles.bouton} />
        <LienDiscret label="Je passe" onPress={passer} couleur={c.blanc} style={styles.passer} />
      </ScrollView>
    </View>
  );
}

/** La même question en Overstimulated : une grande lune, cinq petites. */
export function NuitCalme({ page, haut, bas, nuit, choisir, suite, passer }: Props) {
  const { text } = useBerryStyle();
  const grande = Math.max(90, Math.min(200, page.h * 0.235));
  return (
    <ScrollView style={styles.plein} contentContainerStyle={[styles.contenu, styles.colonne, { paddingTop: haut + 62, paddingBottom: bas + 18 }]}>
      <Image source={LUNES[nuit ?? 'correct']} style={[styles.lune, { width: grande, height: grande }]} accessible={false} />
      <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>Ta nuit était…</Text>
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
      <BoutonPrincipal label="Suite" onPress={suite} style={styles.bouton} />
      <LienDiscret label="Je passe" onPress={passer} style={styles.passer} />
    </ScrollView>
  );
}

function Extremes({ couleur }: { couleur: string }) {
  const { text } = useBerryStyle();
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.extremes}>
      <Text style={[text(15, berryFonts.bouton), styles.extreme, { color: couleur }]}>pas du tout reposante</Text>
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
  lanterne: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  allumee: { backgroundColor: 'rgba(255,231,154,0.22)', boxShadow: '0px 0px 0px 4px #FFF3C4' },
  appui: { opacity: 0.75 },
  extremes: { width: '100%', maxWidth: 585, alignSelf: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginTop: 8 },
  extreme: { width: '34%', minWidth: 128, maxWidth: 170, textAlign: 'center' },
  bouton: { width: 245, alignSelf: 'center' },
  passer: { marginTop: 4 },
  lune: { alignSelf: 'center', marginBottom: 14 },
  titre: { textAlign: 'center', color: c.texte },
  reponse: { textAlign: 'center', color: c.titre, marginTop: 6, marginBottom: 14 },
  lunes: { flexDirection: 'row', justifyContent: 'space-between' },
  petite: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  petiteLune: { width: 48, height: 48 },
  choisie: { boxShadow: `0px 0px 0px 4px ${c.titre}` },
});
