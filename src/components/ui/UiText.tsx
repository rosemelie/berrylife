import React from 'react';
import { Text, TextProps } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';

interface Props extends TextProps {
  variant?: 'title' | 'subtitle' | 'body' | 'small';
}

const SIZES = { title: 24, subtitle: 19, body: 17, small: 14.5 } as const;

export function UiText({ variant = 'body', style, ...rest }: Props) {
  const { c, text } = useBerryStyle();
  const isTitle = variant === 'title' || variant === 'subtitle';
  return (
    <Text
      accessibilityRole={isTitle ? 'header' : undefined}
      {...rest}
      style={[text(SIZES[variant]), { color: isTitle ? c.title : variant === 'small' ? c.inkSoft : c.ink }, style]}
    />
  );
}
