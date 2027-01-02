import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { COULEUR_NOMBRE, DESSINS_ECHELLE } from './dessinsEchelle';

interface Props {
  valeur: number;
  min: number;
  /** Sans maximum, « plus » n'est jamais bloqué. */
  max?: number;
  onChange: (valeur: number) => void;
  /** Ce que l'on règle, lu par les lecteurs d'écran. */
  nom: string;
  /** Ce qui s'écrit au milieu, si ce n'est pas le nombre : « 08:00 », « XL ». */
  affichage?: string;
  /** Couleur du nombre, quand le fond est sombre. */
  couleur?: string;
  /** Un dessin à la place du nombre. */
  milieu?: React.ReactNode;
  /** Les mêmes boutons en petit, pour tenir dans une phrase. */
  petit?: boolean;
}

/** Deux boutons pour changer une valeur, un pas à la fois. */
export function MoinsPlus({ valeur, min, max = Infinity, onChange, nom, affichage = String(valeur), couleur, milieu, petit }: Props) {
  const { calm, text } = useBerryStyle();
  const mode = calm ? 'overstimulated' : 'normal';
  const bouton = (sens: 'moins' | 'plus') => {
    const dessin = DESSINS_ECHELLE[mode][sens];
    const bloque = sens === 'moins' ? valeur <= min : valeur >= max;
    return (
      <BoutonImage
        label={`${sens === 'moins' ? 'Moins' : 'Plus'} : ${nom}`}
        onPress={() => onChange(valeur + (sens === 'moins' ? -1 : 1))}
        disabled={bloque}
        visuels={bloque ? dessin.bloque : dessin.repos}
        visuelsAppuyes={dessin.appuye}
        style={petit ? styles.petit : styles.bouton}
      />
    );
  };
  return (
    <View style={styles.rangee}>
      {bouton('moins')}
      <View style={petit ? styles.ecartPetit : styles.ecart} />
      {milieu ?? <Text
        style={[text(affichage.length > 7 ? 23 : petit ? 26 : 30, berryFonts.bouton), petit ? styles.nombrePetit : styles.nombre, { color: couleur ?? COULEUR_NOMBRE[mode] }]}
        accessibilityLabel={`${nom} : ${affichage}`} accessibilityLiveRegion="polite"
      >
        {affichage}
      </Text>}
      <View style={petit ? styles.ecartPetit : styles.ecart} />
      {bouton('plus')}
    </View>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  bouton: { width: 60, height: 64, flexShrink: 0 },
  // Quand la place manque, ces écarts se resserrent avant le reste.
  ecart: { flexBasis: 34, flexShrink: 1, minWidth: 6 },
  nombre: { minWidth: 44, textAlign: 'center' },
  petit: { width: 40, height: 43, flexShrink: 0 },
  ecartPetit: { width: 6 },
  nombrePetit: { minWidth: 28, textAlign: 'center' },
});
