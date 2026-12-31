import React from 'react';
import { TextStyle, StyleSheet } from 'react-native';
import { Text } from '../nuit/rn';
import { colors, fonts, fontSizes } from '../theme';

type Variant = 'display' | 'heading' | 'subtitle' | 'body' | 'bodyBold' | 'caption';

interface Props {
  children: React.ReactNode;
  variant?: Variant;
  color?: string;
  style?: TextStyle;
}

const variantStyles: Record<Variant, TextStyle> = {
  display: { fontFamily: fonts.heading, fontSize: fontSizes.display, color: colors.text },
  heading: { fontFamily: fonts.heading, fontSize: fontSizes.xl, color: colors.text },
  subtitle: { fontFamily: fonts.subtitle, fontSize: fontSizes.md, color: colors.primary },
  body: { fontFamily: fonts.body, fontSize: fontSizes.md, color: colors.text },
  bodyBold: { fontFamily: fonts.bodyBold, fontSize: fontSizes.md, color: colors.text },
  caption: { fontFamily: fonts.body, fontSize: fontSizes.sm, color: colors.textMuted },
};

export function BerryText({ children, variant = 'body', color, style }: Props) {
  return (
    <Text style={[variantStyles[variant], color ? { color } : null, style]}>
      {children}
    </Text>
  );
}
