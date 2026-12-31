import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

interface Props {
  label: string;
  onPress: () => void;
  /** Bouton bloqué : on ne peut pas encore appuyer. */
  disabled?: boolean;
  /** Plus serré, quand plusieurs boutons partagent une ligne. */
  compact?: boolean;
  /** Taille du texte, si elle change. */
  taille?: number;
  style?: StyleProp<ViewStyle>;
}

function BoutonCousu({ label, onPress, disabled, compact, taille = compact ? 15.5 : 18.5, style, variante }: Props & { variante: 'principal' | 'secondaire' }) {
  const { text } = useBerryStyle();
  const couleur = variante === 'principal' ? c.blanc : c.secondaire;
  return (
    <BoutonImage
      label={label}
      onPress={onPress}
      disabled={disabled}
      visuels={disabled ? VISUELS.bloque : VISUELS[variante]}
      visuelsAppuyes={VISUELS.appuye}
      style={[styles.bouton, compact && styles.compact, style]}
    >
      {appuye => (
        <Text style={[text(taille, berryFonts.bouton), styles.texte, { color: disabled ? c.bloque : appuye ? c.blanc : couleur }]}>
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
  compact: { paddingHorizontal: 12 },
  texte: { textAlign: 'center' },
});
