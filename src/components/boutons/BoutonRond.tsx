import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text, View } from '../../nuit/rn';
import Svg, { Circle, Path } from 'react-native-svg';
import { NUIT } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { VISUELS } from './visuels';

const ICONES = {
  reglages: <><Path d="M3 8h9M18 8h3M3 16h3M12 16h9" /><Circle cx={15} cy={8} r={3} /><Circle cx={9} cy={16} r={3} /></>,
  pause: <Path d="M15 4a8.5 8.5 0 1 0 5 12A7 7 0 0 1 15 4Z" />,
  fermer: <Path d="M6 6l12 12M18 6L6 18" />,
  retour: <Path d="M15 5l-7 7 7 7" />,
  envoyer: <Path d="M4 12h15M13 6l6 6-6 6" />,
};

interface Props {
  icone?: keyof typeof ICONES;
  /** Deux lettres au lieu d'une icône, comme « FR ». */
  texte?: string;
  /** L'icône n'a pas de texte : ce nom est lu par les lecteurs d'écran. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** 46 points au lieu de 58. */
  petit?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** 10. Bouton rond : réglages, fermer, envoyer. */
export function BoutonRond({ icone, texte, label, onPress, disabled, petit, style }: Props) {
  const { text } = useBerryStyle();
  const nuit = useNuit();
  return (
    <BoutonImage
      label={label}
      onPress={onPress}
      disabled={disabled}
      visuels={VISUELS.rond}
      style={[styles.rond, petit && styles.petit, disabled && styles.bloque, style]}
    >
      {!!texte && <Text style={[text(petit ? 14 : 16, berryFonts.bouton), { color: c.texte }]}>{texte}</Text>}
      {icone && (
        // Le View garde l'icône devant l'image sur le web.
        <View>
          <Svg
            width={petit ? 21 : 25} height={petit ? 21 : 25} viewBox="0 0 24 24" fill="none"
            stroke={nuit ? NUIT.texte : icone === 'envoyer' ? c.titre : c.texte} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"
          >
            {ICONES[icone]}
          </Svg>
        </View>
      )}
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  rond: { width: 58, height: 60, paddingBottom: 6 },
  petit: { width: 46, height: 47.5, paddingBottom: 5 },
  bloque: { opacity: 0.5 },
});
