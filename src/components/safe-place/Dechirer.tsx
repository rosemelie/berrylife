import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { useMesures } from '../mondes/Cadre';
import { DECOR } from './dessins';
import { Lien } from './Elements';
import { NUIT, PageViolette } from './PageViolette';

const FEUILLE = { l: 330, h: 392 };
/** Une ligne rose tous les 36. */
const PAS = 36;

interface Props {
  /** Reste seulement en mémoire vive : jamais enregistré, jamais dans la console. */
  texte: string;
  onTexte: (t: string) => void;
  dechire: boolean;
  dechirer: () => void;
  effacer: () => void;
  retour: () => void;
}

/** 7 et 8. Écrire, puis déchirer. */
export function Dechirer({ texte, onTexte, dechire, dechirer, effacer, retour }: Props) {
  const { text } = useBerryStyle();
  // Les lignes de la feuille sont dessinées : l'écriture garde leur pas, à toutes les tailles.
  const ecriture = [text(17, berryFonts.bouton), styles.ecriture, { lineHeight: PAS }];
  return (
    <PageViolette titre="Déchirer" retour={retour}>
      <View style={styles.colonne}>
        {dechire ? (
          <>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[text(26, berryFonts.titre), styles.parti]}>C’est parti.</Text>
            <Morceaux texte={texte} ecriture={ecriture} />
            <View style={[styles.vide, styles.videDechire]} />
            <BoutonSecondaire taille={15.3} label="Écrire autre chose" onPress={effacer} style={styles.bouton} />
            <Lien label="Revenir à la Safe Place" onPress={retour} style={styles.lien} />
          </>
        ) : (
          <>
            <Text style={[text(16, berryFonts.bouton), styles.consigne]}>Écris ce qui te pèse, sans filtre.</Text>
            <Text style={[text(14.3, berryFonts.bouton), styles.promesse]}>Rien n’est enregistré, personne ne le lira.</Text>
            <View style={styles.feuille}>
              <Image source={imageNette(DECOR.feuille)} accessible={false} style={styles.fond} />
              <TextInput
                accessibilityLabel="Écris ce qui te pèse" multiline value={texte} onChangeText={onTexte} autoComplete="off" autoCorrect={false}
                placeholder="Ce que tu n’oses dire à personne…" placeholderTextColor="#80676F" style={[ecriture, styles.saisie]}
              />
              <Image source={imageNette(VISUELS.ruban[0].source)} accessible={false} resizeMode="stretch" style={styles.ruban} />
              <Image source={DECOR.crayon} accessible={false} style={styles.crayon} />
            </View>
            <View style={styles.vide} />
            <BoutonPrincipal taille={16.5} label="Déchirer" disabled={!texte.trim()} onPress={dechirer} style={styles.bouton} />
          </>
        )}
      </View>
    </PageViolette>
  );
}

const ECHELLE = 0.82;
/** Où finissent les deux moitiés du texte, dans la feuille entière : juste avant la déchirure. */
const COUPES = { gauche: 158, droite: 165 };

function Morceaux({ texte, ecriture }: { texte: string; ecriture: object }) {
  const { width } = useMesures();
  const immobile = useSansAnimation();
  const t = useRef(new Animated.Value(immobile ? 1 : 0)).current;
  useEffect(() => {
    if (immobile) { t.setValue(1); return; }
    const a = Animated.timing(t, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [immobile, t]);
  const e = Math.min(1, width / 390);
  // De la feuille entière aux deux morceaux écartés.
  const bouge = (sens: 1 | -1, depart: number, arrivee: number) => ({
    transform: [
      { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [depart * e, arrivee * e] }) },
      { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${9 * sens}deg`] }) },
      { scale: t.interpolate({ inputRange: [0, 1], outputRange: [e, ECHELLE * e] }) },
    ],
  });
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.morceaux}>
      <Animated.View style={[styles.morceau, { width: 180, marginLeft: -90 }, bouge(-1, -75, -106)]}>
        <Image source={imageNette(DECOR.feuilleGauche)} accessible={false} style={{ width: 180, height: FEUILLE.h }} />
        <View style={[styles.cadre, { left: 0, width: COUPES.gauche }]}><Text style={[ecriture, styles.saisie]}>{texte}</Text></View>
      </Animated.View>
      <Animated.View style={[styles.morceau, { width: 184, marginLeft: -92 }, bouge(1, 73, 103)]}>
        <Image source={imageNette(DECOR.feuilleDroite)} accessible={false} style={{ width: 184, height: FEUILLE.h }} />
        <View style={[styles.cadre, { left: COUPES.droite - 146, width: FEUILLE.l - COUPES.droite }]}><Text style={[ecriture, styles.saisie, { left: 28 - COUPES.droite }]}>{texte}</Text></View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  colonne: { flexGrow: 1, paddingTop: 18, paddingBottom: 6 },
  consigne: { color: NUIT.titre, textAlign: 'center', paddingHorizontal: 12 },
  promesse: { color: NUIT.aide, textAlign: 'center', marginTop: 4, paddingHorizontal: 12 },
  feuille: { width: FEUILLE.l, height: FEUILLE.h, alignSelf: 'center', marginTop: 26, transform: [{ rotate: '-1.2deg' }] },
  fond: { position: 'absolute', width: FEUILLE.l, height: FEUILLE.h },
  ecriture: { color: '#5C4A52' },
  saisie: { position: 'absolute', left: 28, top: PAS, width: 276, height: PAS * 9, padding: 0, paddingTop: 0, borderWidth: 0, textAlignVertical: 'top', overflow: 'hidden', outlineStyle: 'none' as never, outlineWidth: 0 },
  ruban: { position: 'absolute', left: 122, top: -11, width: 90, height: 30, transform: [{ rotate: '-2deg' }], pointerEvents: 'none' },
  crayon: { position: 'absolute', left: 257, top: 327, width: 92, height: 49.8, transform: [{ rotate: '18deg' }], pointerEvents: 'none' },
  vide: { flexGrow: 1, minHeight: 16, maxHeight: 86 },
  videDechire: { maxHeight: 130 },
  bouton: { width: 302, maxWidth: '90%', alignSelf: 'center' },
  lien: { marginTop: 2 },
  parti: { color: NUIT.titre, textAlign: 'center', marginTop: 8 },
  morceaux: { height: 392, marginTop: 48 },
  morceau: { position: 'absolute', left: '50%', top: 0, height: FEUILLE.h },
  cadre: { position: 'absolute', top: 0, height: FEUILLE.h - 20, overflow: 'hidden' },
});
