import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { Fleche } from '../boutons';
import { espacesInsecables } from '../boutons/decouperTexte';
import { imageNette } from '../boutons/imageNette';
import { LARGEUR_MAX, useMesures } from '../mondes/Cadre';
import { BoutonReglages, Croix } from '../mondes/Tetes';
import { DECOR } from './dessins';

/** Les couleurs posées sur le violet. */
export const NUIT = { titre: '#FFFFFF', aide: '#E6DBFA', accent: '#FFE9A8', rond: '#FFF0C2' };
export const ENTETE = 48;

/** Les phrases des données, avec les apostrophes et les espaces de l'appli. Pas d'emoji à l'écran. */
export const joli = (texte: string) => espacesInsecables(texte.replace(/\s*⭐/g, '').replace(/'/g, '’'));

/** Le ciel, fixe derrière toutes les pages. */
export const Ciel = () => <LinearGradient colors={['#2F2B66', '#5A4A94', '#8A6FB5']} locations={[0, 0.6, 1]} style={[StyleSheet.absoluteFill, styles.decor]} />;

interface Props {
  titre?: string;
  retour?: () => void;
  fermer?: () => void;
  /** L'entrée a son grand ciel étoilé. */
  entree?: boolean;
  /** Sans les petites étoiles du ciel. */
  sansEtoiles?: boolean;
  /** Le menu du bas n'est pas là. */
  sansMenu?: boolean;
  /** La hauteur que peut prendre le contenu, sous le titre, sans défiler. */
  onHauteur?: (h: number) => void;
  children: React.ReactNode;
}

/** Autour de chaque page de la Safe Place : les étoiles, le haut de page, et le contenu qui défile si besoin. */
export function PageViolette({ titre, retour, fermer, entree, sansEtoiles, sansMenu, onHauteur, children }: Props) {
  const { text } = useBerryStyle();
  const { haut, width, k } = useMesures();
  const { bottom } = useSafeAreaInsets();
  const [tete, setTete] = useState(ENTETE);
  const [vue, setVue] = useState(0);
  // Le bord arrondi du menu passe par-dessus le bas de la page.
  const bas = sansMenu ? bottom + 14 : 16 * Math.min(width / 390, 1.35) + 8;
  const place = vue - haut - tete - bas;
  React.useEffect(() => { if (vue) onHauteur?.(place); }, [vue, place]);
  const ciel = entree ? { source: DECOR.etoilesEntree, h: 460 } : { source: DECOR.etoilesHaut, h: 60 };
  return (
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.etoiles, { height: ciel.h }, sansEtoiles && styles.cachees]}>
        {Array.from({ length: Math.ceil(width / 390) }, (_, i) => <Image key={i} source={imageNette(ciel.source)} accessible={false} style={{ width: 390, height: ciel.h }} />)}
      </View>
      <ScrollView
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={styles.page}
        onLayout={({ nativeEvent: { layout } }) => setVue(layout.height)}
        contentContainerStyle={[styles.contenu, { paddingTop: haut, paddingBottom: bas }]}
      >
        <View onLayout={({ nativeEvent: { layout } }) => setTete(layout.height)} style={[styles.entete, !retour && !fermer && styles.seul]}>
          {fermer && <Croix onPress={fermer} couleur={NUIT.titre} />}
          {retour && <Fleche sens="gauche" label="Retour" onPress={retour} style={styles.fleche} />}
          {titre ? <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titre]}>{titre}</Text> : <View style={styles.titre} />}
          <BoutonReglages />
        </View>
        <View style={[styles.colonne, { maxWidth: 390 * Math.max(1, k) }]}>{children}</View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  decor: { pointerEvents: 'none' },
  etoiles: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', overflow: 'hidden', pointerEvents: 'none' },
  cachees: { opacity: 0 },
  contenu: { flexGrow: 1 },
  entete: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center', minHeight: ENTETE, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 9 },
  seul: { paddingLeft: 22 },
  fleche: { width: 46, height: 49.5 },
  titre: { flex: 1, color: NUIT.titre },
  colonne: { flexGrow: 1, width: '100%', alignSelf: 'center' },
});
