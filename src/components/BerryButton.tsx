import React from 'react';
import { TouchableOpacity, ViewStyle, StyleSheet } from 'react-native';
import { colors, radius, spacing, shadows } from '../theme';
import { BerryText } from './BerryText';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  style?: ViewStyle;
}

const variantStyles: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.secondary },
  ghost: { backgroundColor: 'transparent', borderWidth: 2, borderColor: colors.primary },
  danger: { backgroundColor: colors.danger },
};

const textColors: Record<Variant, string> = {
  primary: colors.chantilly,
  secondary: colors.chocolateKisses,
  ghost: colors.primary,
  danger: colors.chantilly,
};

export function BerryButton({ label, onPress, variant = 'primary', disabled, style }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.base, variantStyles[variant], disabled && styles.disabled, style]}
      activeOpacity={0.8}
    >
      <BerryText variant="bodyBold" color={textColors[variant]}>
        {label}
      </BerryText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.sm + 4,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.full,
    alignItems: 'center',
    ...shadows.soft,
  },
  disabled: {
    opacity: 0.4,
  },
});
