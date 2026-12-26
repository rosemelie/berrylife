import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { UiText } from './UiText';

interface Props {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

// Réglage oui/non : toute la ligne se touche, pas seulement l'interrupteur.
export function ToggleRow({ label, hint, value, onChange }: Props) {
  const { c } = useBerryStyle();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      aria-checked={value}
      onPress={() => onChange(!value)}
      style={styles.row}
    >
      <View style={styles.texts}>
        <UiText>{label}</UiText>
        {hint && <UiText variant="small">{hint}</UiText>}
      </View>
      <View style={[styles.track, { backgroundColor: value ? c.switchOn : c.switchOff }]}>
        <View style={[styles.knob, value && styles.knobOn]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 58, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 14 },
  texts: { flex: 1 },
  track: { width: 56, height: 32, borderRadius: 16, padding: 4 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
  knobOn: { transform: [{ translateX: 24 }] },
});
