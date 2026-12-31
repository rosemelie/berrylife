import React, { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { useGrandTexte, useMesures } from '../mondes/Cadre';
import { Bulle } from '../mondes/Tetes';
import { DECOR, ICONES, Icone, LIGNES, VAGUE_JAUNE } from './dessins';
import { joli, NUIT } from './PageViolette';

/** Un mot sur une seule ligne, dans une place fixe : il tient toujours en entier, même en très grand. */
export function useMotEntier() {
  const { text } = useBerryStyle();
  return (mot: string, taille: number, largeur: number) => {
    const police = text(taille, berryFonts.bouton);
    const fontSize = Math.min(police.fontSize ?? taille, largeur / (mot.length * (police.fontFamily === berryFonts.dyslexia ? 0.78 : 0.57)));
    return { ...police, fontSize, lineHeight: Math.round(fontSize * 1.4), letterSpacing: 0 };
  };
}

/** L'action qui ouvre l'aide : la même partout. */
export const BoutonAide = ({ onPress }: { onPress: () => void }) =>
  <BoutonPrincipal taille={16.5} label="J’ai besoin d’aide maintenant" onPress={onPress} style={[styles.aide, useGrandTexte() && styles.aideGrande]} />;

export const Lien = (props: { label: string; onPress: () => void; taille?: number; style?: StyleProp<ViewStyle> }) =>
  <LienDiscret taille={16} vagueEntiere vague={VAGUE_JAUNE} couleur={NUIT.titre} {...props} />;

export const DessinIcone = ({ nom, cote = 60 }: { nom: Icone; cote?: number }) =>
  <Image source={imageNette(ICONES[nom])} accessible={false} style={{ width: cote, height: cote }} />;

/** Une ligne blanche : un dessin, un texte, et ce qui suit à droite. */
export function Ligne({ texte, label = texte.replace('\n', ' '), gauche, droite, choisie, role, onPress }: {
  texte: string; label?: string; gauche?: React.ReactNode; droite?: React.ReactNode; choisie?: boolean; role?: 'button' | 'checkbox'; onPress: () => void;
}) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage label={label} role={role} selected={role === 'checkbox' ? !!choisie : undefined} onPress={onPress} visuels={LIGNES.normale} visuelsChoisis={LIGNES.choisie} style={styles.ligne}>
      <View style={styles.dedans}>
        {gauche && <View style={styles.gauche}>{gauche}</View>}
        <Text style={[text(15, berryFonts.bouton), styles.texteLigne, { color: choisie ? c.titre : c.texte }]}>{texte}</Text>
        {droite && <View style={styles.droite}>{droite}</View>}
      </View>
    </BoutonImage>
  );
}

export const Case = ({ cochee }: { cochee: boolean }) => (
  <View style={styles.case}>
    <Image source={imageNette(DECOR.caseVide)} accessible={false} style={styles.case} />
    <Image source={imageNette(DECOR.caseCochee)} accessible={false} style={[styles.case, styles.dessus, !cochee && styles.cachee]} />
  </View>
);

/** La carte crème. */
export function Carte({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const [taille, setTaille] = useState<Taille>();
  return (
    <View onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })} style={[styles.carte, style]}>
      <FondImage visuels={VISUELS.messageCompagnon.slice(5)} taille={taille} />
      {children}
    </View>
  );
}

/** Duvet pose une question. */
export function DuvetDemande({ children }: { children: string }) {
  const { text } = useBerryStyle();
  const { k } = useMesures();
  const grand = useGrandTexte();
  return (
    <View style={styles.demande}>
      <Image source={imageNette(DECOR.duvetReveille)} accessible={false} style={{ width: 110 * k, height: 118 * k }} />
      <Bulle nom="Duvet" style={styles.bulle}>
        <Text accessibilityRole="header" style={[text(16.5, berryFonts.titre), styles.question]}>{joli(grand ? children.replace('\n', ' ') : children)}</Text>
      </Bulle>
    </View>
  );
}

const styles = StyleSheet.create({
  aide: { width: 350, maxWidth: '100%', alignSelf: 'center' },
  aideGrande: { minHeight: 76, paddingTop: 14, paddingBottom: 21 },
  ligne: { width: 360, maxWidth: '100%', minHeight: 58, alignSelf: 'center', alignItems: 'stretch', paddingLeft: 13, paddingRight: 13, paddingTop: 5, paddingBottom: 7 },
  dedans: { paddingLeft: 4, flexDirection: 'row', alignItems: 'center' },
  gauche: { marginLeft: -4, width: 36, alignItems: 'center', marginRight: 10 },
  texteLigne: { flex: 1, paddingVertical: 4 },
  droite: { width: 30, marginLeft: 6, alignItems: 'center' },
  case: { width: 30, height: 30 },
  dessus: { position: 'absolute', left: 0, top: 0 },
  cachee: { opacity: 0 },
  carte: { width: 350, maxWidth: '100%', alignSelf: 'center', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingTop: 14, paddingBottom: 18 },
  demande: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: 5, paddingRight: 18, marginTop: 5 },
  bulle: { flex: 1, paddingHorizontal: 20, marginLeft: -11, marginTop: 23, minHeight: 77, paddingTop: 18, paddingBottom: 14 },
  question: { color: c.titre, textAlign: 'center' },
});
