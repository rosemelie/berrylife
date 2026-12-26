import React, { useState } from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { UiText } from './UiText';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

export function TextField({ label, error, onFocus, onBlur, ...rest }: Props) {
  const { c, text } = useBerryStyle();
  const [focused, setFocused] = useState(false);
  const { lineHeight: _lineHeight, ...inputText } = text(18);
  return (
    <View style={styles.wrap}>
      <UiText>{label}</UiText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={c.placeholder}
        {...rest}
        onFocus={e => { setFocused(true); onFocus?.(e); }}
        onBlur={e => { setFocused(false); onBlur?.(e); }}
        style={[
          styles.input,
          inputText,
          { color: c.ink, borderColor: focused || error ? c.red : c.border, outlineWidth: 0 },
        ]}
      />
      {error && <UiText variant="small" accessibilityRole="alert" style={{ color: c.title }}>{error}</UiText>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  input: { height: 60, borderWidth: 3, borderRadius: 30, paddingHorizontal: 22, backgroundColor: '#FFFFFF' },
});
