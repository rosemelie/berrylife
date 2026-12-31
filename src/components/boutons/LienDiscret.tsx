import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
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
  /** La vague garde sa taille et se coupe au bout du mot, au lieu de se tasser. */
  vagueEntiere?: boolean;
  taille?: number;
  style?: StyleProp<ViewStyle>;
}

/** 15. Lien discret, souligné d'une vague. */
export function LienDiscret({ label, onPress, disabled, vague = VISUELS.vague, couleur = c.titre, taille = 17.5, vagueEntiere, style }: Props) {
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
      <View style={vagueEntiere && styles.coupe}>
        <Image source={imageNette(vague[0].source)} style={[styles.vague, vagueEntiere && [styles.entiere, { minWidth: vague[0].l }]]} resizeMode="stretch" accessible={false} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lien: { alignSelf: 'center', minWidth: 44, minHeight: 46, justifyContent: 'center' },
  attenue: { opacity: 0.55 },
  texte: { textAlign: 'center', paddingHorizontal: 4 },
  coupe: { height: 12, overflow: 'hidden', marginHorizontal: 4 },
  // Hors du calcul de la largeur : c'est le mot qui la donne.
  entiere: { position: 'absolute', left: 0, top: 0 },
  vague: { width: '100%', height: 12 },
});
