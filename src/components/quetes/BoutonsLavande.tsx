import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { BoutonImage } from '../boutons/BoutonImage';
import { lavande } from './bonbons';
import { CALME } from './dessins';

interface Props { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }

/** L'action de la page, en Overstimulated. */
export function BoutonLavande({ label, onPress, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage label={label} onPress={onPress} visuels={CALME.bouton} visuelsAppuyes={CALME.boutonAppuye} style={[styles.bouton, style]}>
      {appuye => <Text style={[text(20.5, berryFonts.bouton), styles.texte, appuye && styles.enfonce]}>{label}</Text>}
    </BoutonImage>
  );
}

export function ReponseLavande({ label, selected, onPress, style }: Props & { selected: boolean; compact?: boolean }) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage label={label} role="radio" selected={selected} onPress={onPress} visuels={CALME.reponse} visuelsChoisis={CALME.reponseChoisie} style={[styles.reponse, style]}>
      <Text style={[text(16, berryFonts.bouton), styles.texte, selected && styles.choisie]}>{label}</Text>
    </BoutonImage>
  );
}

export function AjouterLavande({ label, onPress, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage label={`Ajouter : ${label}`} onPress={onPress} visuels={CALME.ajouter} style={[styles.ajouter, style]}>
      <Text style={[text(17, berryFonts.bouton), styles.texte]}>{`+ ${label}`}</Text>
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  bouton: { minHeight: 66, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 15 },
  reponse: { minHeight: 54, paddingTop: 7, paddingBottom: 13 },
  ajouter: { minHeight: 54, paddingHorizontal: 22, paddingVertical: 10 },
  texte: { textAlign: 'center', color: lavande.bouton },
  choisie: { color: '#2E2340' },
  enfonce: { transform: [{ translateY: 3 }] },
});
