import React from 'react';
import { StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  label: string;
  onPress: () => void;
  /** Bouton bloqué : on ne peut pas encore appuyer. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

function BoutonCousu({ label, onPress, disabled, style, variante }: Props & { variante: 'principal' | 'secondaire' }) {
  const { text } = useBerryStyle();
  const couleur = variante === 'principal' ? c.blanc : c.secondaire;
  return (
    <BoutonImage
      label={label}
      onPress={onPress}
      disabled={disabled}
      visuels={disabled ? VISUELS.bloque : VISUELS[variante]}
      visuelsAppuyes={VISUELS.appuye}
      style={[styles.bouton, style]}
    >
      {appuye => (
        <Text style={[text(18.5, berryFonts.bouton), styles.texte, { color: disabled ? c.bloque : appuye ? c.blanc : couleur }]}>
          {label}
        </Text>
      )}
    </BoutonImage>
  );
}

/** 1. L'action de la page. Devient framboise à l'appui. */
export const BoutonPrincipal = (props: Props) => <BoutonCousu {...props} variante="principal" />;

/** 2. Retour, Plus tard, Annuler. Devient framboise à l'appui. */
export const BoutonSecondaire = (props: Props) => <BoutonCousu {...props} variante="secondaire" />;

const styles = StyleSheet.create({
  // Le bas de l'image est une ombre : le texte est remonté pour rester au centre du tissu.
  bouton: { minWidth: 100, minHeight: 60, paddingHorizontal: 16, paddingTop: 9, paddingBottom: 15 },
  texte: { textAlign: 'center' },
});
