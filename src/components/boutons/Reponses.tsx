import React from 'react';
import { StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** Plusieurs réponses possibles à la question. */
  multiple?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 4. Réponse importante : toute rouge quand elle est choisie. Carrée si elle porte un dessin. */
export function ReponseImportante({ label, selected, onPress, disabled, multiple, dessin, style }: Props & { dessin?: React.ReactNode }) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage
      label={label}
      role={multiple ? 'checkbox' : 'radio'}
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      visuels={dessin ? VISUELS.importanteCarree : VISUELS.importante}
      visuelsChoisis={dessin ? VISUELS.importanteCarreeChoisie : VISUELS.importanteChoisie}
      style={[dessin ? styles.carree : styles.importante, disabled && styles.bloquee, style]}
    >
      {dessin}
      <Text style={[text(dessin ? 14 : 18.5, berryFonts.bouton), styles.texte, { color: selected ? c.blanc : c.texte }]}>{label}</Text>
    </BoutonImage>
  );
}

/** 5. Réponse secondaire : reste blanche, avec un bord rouge quand elle est choisie. */
export function ReponseSecondaire({ label, selected, onPress, disabled, multiple, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage
      label={label}
      role={multiple ? 'checkbox' : 'radio'}
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      visuels={VISUELS.reponse}
      visuelsChoisis={VISUELS.reponseChoisie}
      style={[styles.secondaire, disabled && styles.bloquee, style]}
    >
      <Text style={[text(17, berryFonts.bouton), styles.texte, { color: selected ? c.titre : c.texte }]}>{label}</Text>
    </BoutonImage>
  );
}

/** 6. Petite étiquette : le mot est entouré au crayon rouge quand il est choisi. */
export function Etiquette({ label, selected, onPress, disabled, style }: Omit<Props, 'multiple'>) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage
      label={label}
      role="checkbox"
      selected={selected}
      disabled={disabled}
      onPress={onPress}
      visuels={VISUELS.etiquette}
      visuelsChoisis={VISUELS.etiquetteChoisie}
      style={[styles.etiquette, disabled && styles.bloquee, style]}
    >
      <Text style={[text(16, berryFonts.bouton), styles.texte, { color: selected ? c.titre : c.texte }]}>{label}</Text>
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  texte: { textAlign: 'center' },
  importante: { minWidth: 110, minHeight: 66, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 16 },
  carree: { minWidth: 96, minHeight: 100, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 17, gap: 2 },
  secondaire: { minWidth: 100, minHeight: 54, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 13 },
  etiquette: { minWidth: 84, minHeight: 46, paddingHorizontal: 18, paddingTop: 8, paddingBottom: 12 },
  bloquee: { opacity: 0.5 },
});
