import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { BONBONS, Couleur, DESSINS } from '../quetes/dessins';
import { BOCAUX, DECOR, ICONES } from './dessins';
import { EtiquetteBlanche } from './Etiquettes';
import { IdMonde } from './exemples';

/** Le monde dans son bocal. */
export function BocalMonde({ monde, largeur, fini }: { monde: IdMonde; largeur: number; fini?: boolean }) {
  return (
    <View style={{ width: largeur, height: (largeur * 194) / 158 }}>
      <Image source={imageNette(BOCAUX[monde])} accessible={false} style={styles.plein} />
      {fini && <Image source={imageNette(VISUELS.coche[0].source)} accessible={false} style={[styles.coche, { width: largeur * 0.24, height: largeur * 0.208 }]} />}
    </View>
  );
}

type Place = [x: number, y: number];
/** Les places dans le bocal : centre du bonbon, en part de la largeur du bocal. */
const GROS: Record<number, Place[]> = { 1: [[0.5, 0.895]], 2: [[0.7, 0.9], [0.306, 0.905]], 3: [[0.292, 0.905], [0.67, 0.905], [0.47, 0.64]] };
const GROS_CALME: Record<number, Place[]> = { 1: [[0.5, 1]], 2: [[0.7, 1], [0.3, 1]], 3: [[0.3, 1], [0.71, 1], [0.5, 0.79]] };
const empiler = (rangs: { x: number[]; y: number }[]) => rangs.flatMap(({ x, y }) => x.map((v): Place => [v, y]));
const PETITS = empiler([
  { x: [0.228, 0.474, 0.725], y: 1.09 }, { x: [0.28, 0.53, 0.785], y: 0.885 }, { x: [0.228, 0.474, 0.725], y: 0.675 }, { x: [0.28, 0.53, 0.785], y: 0.466 },
]);
const PETITS_CALME = empiler([
  { x: [0.212, 0.41, 0.606, 0.792], y: 1.046 }, { x: [0.3, 0.508, 0.717], y: 0.869 }, { x: [0.212, 0.41, 0.606, 0.792], y: 0.69 }, { x: [0.3, 0.508, 0.717], y: 0.512 },
]);
const SUITE: Couleur[] = ['jaune', 'bleu', 'lilas', 'rose', 'vert', 'peche', 'bleu', 'lilas', 'jaune', 'vert', 'peche', 'rose'];
const SUITE_CALME: Couleur[] = ['jaune', 'vert', 'bleu', 'peche', 'rose', 'lilas', 'bleu', 'vert', 'peche', 'jaune', 'rose', 'lilas'];

/** Le bocal vide et ses bonbons. `gros` : pour quelques bonbons rangés. */
export function BocalBonbons({ largeur, couleurs, gros, deborde }: { largeur: number; couleurs: Couleur[]; gros?: boolean; deborde?: boolean }) {
  const { calm } = useBerryStyle();
  const grosses = gros && (calm ? GROS_CALME : GROS)[couleurs.length];
  const places = grosses || (calm ? PETITS_CALME : PETITS);
  const cote = largeur * (grosses ? (calm ? 0.275 : 0.376) : calm ? 0.224 : 0.272);
  const bonbon = (couleur: Couleur, [x, y]: Place, cle: string | number) => (
    <Image key={cle} source={imageNette(BONBONS[couleur])} accessible={false} style={{ position: 'absolute', width: cote, height: cote, left: x * largeur - cote / 2, top: y * largeur - cote / 2 }} />
  );
  return (
    <View style={{ width: largeur, height: (largeur * 142) / 116 }}>
      <Image source={imageNette(DESSINS.bocal)} accessible={false} style={styles.plein} />
      {couleurs.map((couleur, i) => bonbon(couleur, places[i], i))}
      {deborde && bonbon('bleu', [-0.055, 0.08], 'gauche')}
      {deborde && bonbon('rose', [1.045, 0.2], 'droite')}
    </View>
  );
}
export const couleursDuNiveau = (n: number, calme?: boolean) => (calme ? SUITE_CALME : SUITE).slice(0, n);

interface PropsChoix {
  nom: string; choisi: boolean; onPress: () => void; children: React.ReactNode;
  icone?: keyof typeof ICONES;
  /** Lu à la place du nom. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}

/** Un bocal à choisir et son étiquette. Choisi : cadre rouge cousu derrière. */
export function ChoixBocal({ nom, choisi, onPress, children, icone, label = nom, style }: PropsChoix) {
  const { text } = useBerryStyle();
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ selected: choisi, checked: choisi }} aria-checked={choisi} onPress={onPress} style={[styles.choix, style]}>
      {choisi && <View style={styles.cadre}><Image source={imageNette(DECOR.cadreChoisi)} accessible={false} resizeMode="stretch" style={styles.plein} /></View>}
      {children}
      <EtiquetteBlanche choisie={choisi} style={[styles.etiquette, !!icone && styles.avecIcone]}>
        {icone && <Image source={imageNette(ICONES[icone])} accessible={false} style={styles.icone} />}
        <Text style={[text(icone ? 13.5 : 12.8, berryFonts.bouton), styles.nom, choisi && styles.nomChoisi]}>{nom}</Text>
      </EtiquetteBlanche>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  plein: { width: '100%', height: '100%' },
  coche: { position: 'absolute', right: '-9%', top: '5%' },
  choix: { alignItems: 'center' },
  cadre: { position: 'absolute', left: -3, right: -3, top: -14, bottom: -15 },
  etiquette: { alignSelf: 'stretch', marginHorizontal: 6.5 },
  avecIcone: { marginTop: -8, minHeight: 48 },
  icone: { width: 31, height: 31, marginTop: -4, marginBottom: -3 },
  nom: { textAlign: 'center', color: c.texte },
  nomChoisi: { color: c.titre },
});
