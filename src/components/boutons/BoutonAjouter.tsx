import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  /** Ce qu'on ajoute, sans le « + » : « Une quête ». */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 9. Ajouter quelque chose : cadre en pointillés. */
export function BoutonAjouter({ label, onPress, disabled, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage
      label={`Ajouter : ${label}`}
      onPress={onPress}
      disabled={disabled}
      visuels={VISUELS.ajouter}
      style={[styles.bouton, disabled && styles.bloque, style]}
    >
      <Text style={[text(18.5, berryFonts.bouton), styles.texte]}>{`+ ${label}`}</Text>
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  bouton: { minHeight: 60, paddingHorizontal: 22, paddingVertical: 12 },
  texte: { textAlign: 'center', color: c.ajouter },
  bloque: { opacity: 0.5 },
});
