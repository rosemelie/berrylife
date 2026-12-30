import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { useMesures } from '../mondes/Cadre';
import { DECOR, Icone } from './dessins';
import { BoutonAide, DessinIcone, useMotEntier } from './Elements';
import { NUIT, PageViolette } from './PageViolette';
import { SCENE_ENTREE, SceneEntree } from './Scene';
import type { Aller, NomPage } from './pages';

const RONDS: { page: NomPage; nom: string; icone: Icone }[] = [
  { page: 'respirer', nom: 'Respirer', icone: 'respirer' },
  { page: 'emotions', nom: 'Émotions', icone: 'emotions' },
  { page: 'dechirer', nom: 'Déchirer', icone: 'dechirer' },
  { page: 'plan', nom: 'Mon plan', icone: 'plan' },
];

/** 0. L'entrée : Duvet, quatre choses à faire, et l'aide. */
export function Entree({ aller }: { aller: Aller }) {
  const { text } = useBerryStyle();
  const mot = useMotEntier();
  const { width } = useMesures();
  const [place, setPlace] = useState(0);
  const [bas, setBas] = useState(0);
  // C'est la scène qui rétrécit : le bouton d'aide se voit toujours sans défiler.
  const e = Math.max(0.2, Math.min((place - bas) / SCENE_ENTREE.h, width / SCENE_ENTREE.l, 1.5));
  return (
    <PageViolette entree titre="Safe Place" onHauteur={setPlace}>
      <View style={styles.vide} />
      <View style={[styles.scene, { opacity: place && bas ? 1 : 0 }]}><SceneEntree e={e} /></View>
      <View onLayout={({ nativeEvent: { layout } }) => setBas(layout.height)} style={styles.bas}>
        <Text style={[text(25, berryFonts.titre), styles.phrase]}>Je reste avec toi.</Text>
        <View style={styles.ronds}>
          {RONDS.map(({ page, nom, icone }) => (
            <Pressable key={page} accessibilityRole="button" accessibilityLabel={nom} onPress={() => aller(page)} style={({ pressed }) => [styles.bouton, pressed && styles.appuye]}>
              <View style={styles.rond}>
                <Image source={imageNette(DECOR.rond)} accessible={false} style={styles.fond} />
                <DessinIcone nom={icone} cote={38} />
              </View>
              <Text style={[mot(nom, 13.6, Math.min(92, (width - 24) / 4) - 4), styles.nom]}>{nom}</Text>
            </Pressable>
          ))}
        </View>
        <BoutonAide onPress={() => aller('aide')} />
      </View>
      <View style={styles.vide} />
    </PageViolette>
  );
}

const styles = StyleSheet.create({
  // Sur un grand téléphone, la place en trop se partage en haut et en bas.
  vide: { flexGrow: 1 },
  scene: { alignItems: 'center' },
  bas: { paddingHorizontal: 12, paddingBottom: 2 },
  phrase: { color: NUIT.titre, textAlign: 'center' },
  ronds: { flexDirection: 'row', justifyContent: 'center', marginTop: 9, marginBottom: 17 },
  bouton: { flexGrow: 1, flexBasis: 0, maxWidth: 92, minWidth: 44, alignItems: 'center' },
  appuye: { opacity: 0.75 },
  rond: { width: 66, height: 68, alignItems: 'center', justifyContent: 'center' },
  fond: { position: 'absolute', width: 66, height: 68 },
  nom: { color: NUIT.titre, textAlign: 'center', marginTop: -1 },
});
