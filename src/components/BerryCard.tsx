import React from 'react';
import { ViewStyle, StyleSheet } from 'react-native';
import { View } from '../nuit/rn';
import { colors, radius, spacing, shadows } from '../theme';

interface Props {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'accent' | 'warning';
}

const variantBg: Record<'default' | 'accent' | 'warning', string> = {
  default: colors.surface,
  accent: colors.strawberryMilkshake,
  warning: colors.bananaSplit,
};

export function BerryCard({ children, style, variant = 'default' }: Props) {
  return (
    <View style={[styles.card, { backgroundColor: variantBg[variant] }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadows.soft,
  },
});
