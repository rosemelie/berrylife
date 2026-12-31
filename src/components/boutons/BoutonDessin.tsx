import React from 'react';
import { ImageSourcePropType, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  label: string;
  /** Le dessin posé dans le rond jaune. */
  dessin: ImageSourcePropType;
  onPress: () => void;
  petit?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 8. Bouton avec un dessin dans un rond jaune, à gauche. */
export function BoutonDessin({ label, dessin, onPress, petit, disabled, style }: Props) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage
      label={label}
      onPress={onPress}
      disabled={disabled}
      visuels={petit ? VISUELS.dessinPetit : VISUELS.dessinGrand}
      style={[petit ? styles.petit : styles.grand, disabled && styles.bloque, style]}
    >
      <View style={petit ? styles.rondPetit : styles.rondGrand}>
        <Image source={dessin} style={styles.image} resizeMode="contain" accessible={false} />
      </View>
      <Text style={[text(petit ? 16 : 20, berryFonts.bouton), styles.texte]}>{label}</Text>
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  grand: { minWidth: 296, minHeight: 82, flexDirection: 'row', justifyContent: 'flex-start', paddingBottom: 9, paddingLeft: 12, paddingRight: 16 },
  petit: { minWidth: 160, minHeight: 68, flexDirection: 'row', justifyContent: 'flex-start', paddingBottom: 7, paddingLeft: 12, paddingRight: 10 },
  rondGrand: { width: 56, height: 54, marginRight: 26 },
  rondPetit: { width: 40, height: 40, marginRight: 14 },
  image: { width: '100%', height: '100%' },
  texte: { flexShrink: 1, color: c.texte },
  bloque: { opacity: 0.5 },
});
