import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

interface Props {
  label: string;
  onPress: () => void;
  children: React.ReactNode;
}

// Petit bouton rond des coins de page (langue, réglages…).
export function RoundButton({ label, onPress, children }: Props) {
  const { calm, c } = useBerryStyle();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: c.surface },
        calm ? { borderWidth: 2, borderColor: '#CDBFC4' } : { boxShadow: `0px 4px 0px ${c.shadow}` },
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
