import React from 'react';
import { Image, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from './imageNette';
import { VISUELS, Visuel } from './visuels';

interface Props {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Une autre vague et sa couleur de texte. */
  vague?: Visuel[];
  couleur?: string;
  taille?: number;
  style?: StyleProp<ViewStyle>;
}

/** 15. Lien discret, souligné d'une vague. */
export function LienDiscret({ label, onPress, disabled, vague = VISUELS.vague, couleur = c.titre, taille = 17.5, style }: Props) {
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
      <Text style={[text(taille, berryFonts.bouton), styles.texte, { color: couleur }]}>{label}</Text>
      <Image source={imageNette(vague[0].source)} style={styles.vague} resizeMode="stretch" accessible={false} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lien: { alignSelf: 'center', minWidth: 44, minHeight: 46, justifyContent: 'center' },
  attenue: { opacity: 0.55 },
  texte: { textAlign: 'center', paddingHorizontal: 4 },
  vague: { width: '100%', height: 12 },
});
