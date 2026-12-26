import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { Fabric, FabricImage } from './FabricImage';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  /** Version serrée, pour poser plusieurs boutons sur une ligne. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

const FABRICS: Record<'primary' | 'secondary', Fabric[]> = {
  primary: [
    { ratio: 366 / 174, source: require('../../../assets/couture/bouton-rouge-court.webp') },
    { ratio: 600 / 180, source: require('../../../assets/couture/bouton-rouge-moyen.webp') },
    { ratio: 846 / 192, source: require('../../../assets/couture/bouton-rouge-long.webp') },
  ],
  secondary: [
    { ratio: 366 / 174, source: require('../../../assets/couture/bouton-blanc-court.webp') },
    { ratio: 900 / 180, source: require('../../../assets/couture/bouton-blanc-long.webp') },
  ],
};

// Bouton principal de l'app : tissu cousu, ou pastille à plat en mode Overstimulated.
export function StitchedButton({ label, onPress, variant = 'primary', disabled, compact, style }: Props) {
  const { calm, c, text } = useBerryStyle();
  const primary = variant === 'primary';
  const flat: ViewStyle = {
    borderRadius: 30,
    backgroundColor: primary ? c.red : c.surface,
    boxShadow: `0px 5px 0px ${primary ? c.redShadow : c.shadow}`,
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        calm ? flat : styles.stitched,
        compact && styles.compact,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      {!calm && <FabricImage fabrics={FABRICS[variant]} />}
      <Text style={[text(compact ? 16 : 19), styles.label, { color: primary ? '#FFFFFF' : c.buttonText }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 60, paddingHorizontal: 22, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  // Le tissu a une ombre dessinée en bas : le texte est remonté pour rester centré.
  stitched: { paddingBottom: 15, borderRadius: 17 },
  compact: { minHeight: 56, paddingHorizontal: 9 },
  pressed: { transform: [{ translateY: 2 }] },
  disabled: { opacity: 0.5 },
  label: { textAlign: 'center' },
});
