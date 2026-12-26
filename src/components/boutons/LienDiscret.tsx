import React from 'react';
import { Image, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from './imageNette';
import { VISUELS } from './visuels';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 15. Lien discret, souligné d'une vague. */
export function LienDiscret({ label, onPress, disabled, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.lien, (pressed || disabled) && styles.attenue, style]}
    >
      <Text style={[text(17.5, berryFonts.bouton), styles.texte]}>{label}</Text>
      <Image source={imageNette(VISUELS.vague[0].source)} style={styles.vague} resizeMode="stretch" accessible={false} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lien: { alignSelf: 'center', minWidth: 44, minHeight: 46, justifyContent: 'center' },
  attenue: { opacity: 0.55 },
  texte: { color: c.titre, textAlign: 'center', paddingHorizontal: 4 },
  vague: { width: '100%', height: 12 },
});
