import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  sens: 'gauche' | 'droite';
  /** `ronde` sur un fond chargé, `trait` sur un fond uni. */
  forme?: 'ronde' | 'trait';
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 11. Flèche avant / après. */
export function Fleche({ sens, forme = 'ronde', label, onPress, disabled, style }: Props) {
  const visuels = forme === 'ronde'
    ? (sens === 'gauche' ? VISUELS.flecheRondeGauche : VISUELS.flecheRondeDroite)
    : (sens === 'gauche' ? VISUELS.flecheTraitGauche : VISUELS.flecheTraitDroite);
  return (
    <BoutonImage
      label={label}
      onPress={onPress}
      disabled={disabled}
      visuels={visuels}
      style={[styles.fleche, disabled && styles.bloquee, style]}
    />
  );
}

const styles = StyleSheet.create({
  fleche: { width: 54, height: 58 },
  bloquee: { opacity: 0.35 },
});
