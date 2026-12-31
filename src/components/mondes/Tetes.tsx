import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { NUIT } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonRond, Fleche } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { useMesures, usePage } from './Cadre';
import { DECOR } from './dessins';
import { EtiquetteRouge } from './Etiquettes';

export function BoutonReglages() {
  return <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={usePage().ouvrirReglages} />;
}

/** Le titre de la page, avec ou sans flèche retour, et les réglages. */
export function EnTete({ titre, retour }: { titre?: string; retour?: () => void }) {
  const { text } = useBerryStyle();
  return (
    <View style={[styles.entete, !!retour && styles.avecRetour]}>
      {retour && <Fleche sens="gauche" label="Retour" onPress={retour} style={styles.fleche} />}
      <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>{titre}</Text>
      <BoutonReglages />
    </View>
  );
}

export function Croix({ onPress, couleur = c.aide }: { onPress: () => void; couleur?: string }) {
  const nuit = useNuit();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Fermer" onPress={onPress} style={styles.croix}>
      <Svg width={26} height={26} viewBox="0 0 26 26" fill="none" stroke={nuit ? NUIT.texte : couleur} strokeWidth={4.6} strokeLinecap="round"><Path d="M5 5L21 21M21 5L5 21" /></Svg>
    </Pressable>
  );
}

/** En haut d'un exercice : la croix, où on en est, puis Chérie et sa question. `avance` va de 0 à 1. */
export function TeteExercice({ avance, question, fermer }: { avance: number; question: string; fermer: () => void }) {
  const { text } = useBerryStyle();
  const { k } = useMesures();
  const [barre, setBarre] = useState(0);
  const cent = Math.round(avance * 100);
  return (
    <>
      <View style={styles.rangeeBarre}>
        <Croix onPress={fermer} />
        <View
          accessible accessibilityRole="progressbar" accessibilityLabel="Avancée" accessibilityValue={{ min: 0, max: 100, now: cent }}
          onLayout={({ nativeEvent: { layout } }) => setBarre(layout.width)} style={styles.barre}
        >
          <Image source={imageNette(DECOR.barreVide)} accessible={false} resizeMode="stretch" style={{ width: barre, height: 24 }} />
          <View style={[styles.pleine, { width: barre * avance }]}>
            <Image source={imageNette(DECOR.barrePleine)} accessible={false} resizeMode="stretch" style={{ width: barre, height: 24 }} />
          </View>
        </View>
        <BoutonReglages />
      </View>
      <View style={[styles.cherie, { minHeight: 132 * k }]}>
        <Image source={DECOR.cherie} accessible={false} style={{ width: 92.5 * k, height: 132 * k }} />
        <Bulle nom="Chérie" style={styles.question}>
          <Text accessibilityRole="header" style={[text(18, berryFonts.titre), styles.rouge]}>{question}</Text>
        </Bulle>
      </View>
    </>
  );
}

/** Une bulle crème et son étiquette. `papier` : plus carrée. */
export function Bulle({ nom, papier, children, style }: { nom: string; papier?: boolean; children: React.ReactNode; style?: object }) {
  const [taille, setTaille] = useState<Taille>();
  const [hautNom, setHautNom] = useState(0);
  // Avec de grandes lettres, l'étiquette prend deux lignes : le texte descend d'autant.
  const deborde = Math.max(0, hautNom - 38);
  return (
    <View onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })} style={[styles.bulle, style]}>
      <FondImage visuels={papier ? VISUELS.messageCompagnon : VISUELS.bulle} taille={taille} />
      <View onLayout={({ nativeEvent: { layout } }) => setHautNom(layout.height)} style={styles.nom}><EtiquetteRouge>{nom}</EtiquetteRouge></View>
      {deborde > 0 && <View style={{ height: deborde }} />}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  entete: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 22, paddingRight: 9 },
  avecRetour: { paddingLeft: 14 },
  fleche: { width: 46, height: 49.5 },
  titre: { flex: 1, color: c.titre },
  croix: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rangeeBarre: { minHeight: 48, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 9 },
  barre: { flex: 1, height: 24, marginLeft: 3, marginRight: 13 },
  pleine: { position: 'absolute', left: 0, top: 0, height: 24, overflow: 'hidden', borderTopRightRadius: 9, borderBottomRightRadius: 9 },
  cherie: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 12, paddingRight: 17 },
  question: { flex: 1, marginLeft: -7, marginTop: 9, minHeight: 92, paddingTop: 20 },
  rouge: { color: c.titre, textAlign: 'center' },
  bulle: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 14 },
  nom: { position: 'absolute', left: 17, top: -14 },
});
