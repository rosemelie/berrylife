import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { c, text } = useBerryStyle();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.link}>
      <Text style={[text(17), { color: c.title, textDecorationLine: 'underline', textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 46, paddingHorizontal: 14, justifyContent: 'center', alignSelf: 'center' },
});
