import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { Fabric, FabricImage } from './FabricImage';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

const OFF: Fabric[] = [
  { ratio: 444 / 204, source: require('../../../assets/couture/choix-blanc-court.webp') },
  { ratio: 780 / 204, source: require('../../../assets/couture/choix-blanc-long.webp') },
];
const ON: Fabric[] = [
  { ratio: 444 / 204, source: require('../../../assets/couture/choix-rouge-court.webp') },
  { ratio: 780 / 204, source: require('../../../assets/couture/choix-rouge-long.webp') },
];

// Étiquette de réponse : blanche, rouge une fois choisie.
export function ChoiceLabel({ label, selected, onPress, style }: Props) {
  const { calm, c, text } = useBerryStyle();
  const flat: ViewStyle = {
    borderRadius: 20,
    borderWidth: 2,
    borderColor: selected ? c.red : c.border,
    backgroundColor: selected ? c.red : c.surface,
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      aria-pressed={selected}
      onPress={onPress}
      style={({ pressed }) => [styles.base, calm ? flat : styles.stitched, pressed && styles.pressed, style]}
    >
      {!calm && <FabricImage fabrics={selected ? ON : OFF} />}
      <Text style={[text(18), styles.label, { color: selected ? '#FFFFFF' : c.ink }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 68, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  stitched: { paddingBottom: 16, borderRadius: 18 },
  pressed: { transform: [{ translateY: 2 }] },
  label: { textAlign: 'center' },
});
