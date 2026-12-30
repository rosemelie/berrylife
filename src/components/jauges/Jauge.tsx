import React from 'react';
import { Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { imageNette } from '../boutons/imageNette';
import { JAUGES } from './dessins';
import { EtatJauge, NOMS } from './useJauges';

/** Les tailles en Overstimulated. En Normal, tout est multiplié par `e`. */
const BARRE = { l: 320, h: 60, cases: 300, gauche: 9, haut: 10.5, caseH: 36 };

interface Props {
  etat: EtatJauge;
  e?: number;
  /** Les pansements : largeur, hauteur, et d'un début à l'autre. */
  pansement: { l: number; h: number; pas: number };
  /** Pendant « Changer » : toucher une case donne la nouvelle valeur. */
  onChange?: (valeur: number) => void;
}

/** Une barre de cases, ou quatre pansements pour la douleur. */
export function Jauge({ etat, e = 1, pansement, onChange }: Props) {
  const { nom, pleines, total, valeur, cache } = etat;
  if (cache) return null;
  const barre = nom !== 'douleur';
  const pas = barre ? (BARRE.cases / total) * e : pansement.pas;
  const l = barre ? pas : pansement.l;
  const h = barre ? BARRE.caseH * e : pansement.h;
  const gauche = barre ? BARRE.gauche * e : 0;
  const large = barre ? BARRE.l * e : pas * (total - 1) + l;
  const haute = barre ? BARRE.h * e : h;
  const rangs = Array.from({ length: total }, (_, i) => i);
  const image = (plein: boolean) => (nom === 'douleur' ? JAUGES.pansements[plein ? 1 : 0] : plein ? JAUGES.cases[nom] : JAUGES.caseVide);
  const changer = (v: number) => onChange?.(Math.max(0, Math.min(total, v)));
  const reglage = onChange && {
    accessibilityRole: 'adjustable' as const,
    accessibilityValue: { min: 0, max: total, now: pleines, text: valeur },
    'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': pleines, 'aria-valuetext': valeur,
    accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
    onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) => changer(pleines + (nativeEvent.actionName === 'increment' ? 1 : -1)),
    ...(Platform.OS === 'web' && { tabIndex: 0 as const, onKeyDown: (ev: any) => {
      const pasClavier = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[ev.key];
      if (pasClavier) { ev.preventDefault(); changer(pleines + pasClavier); }
    } }),
  };
  // Une zone à toucher fait au moins 44 de haut.
  const zone = Math.max(44, haute);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={onChange ? NOMS[nom] : `${NOMS[nom]}, ${valeur}`} {...reglage} style={{ width: large, height: haute }}>
      {nom !== 'douleur' && <Image source={imageNette(JAUGES.barres[nom])} accessible={false} resizeMode="stretch" style={styles.fond} />}
      {rangs.map(i => (
        <Image key={i} source={imageNette(image(i < pleines))} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: gauche + i * pas, top: barre ? BARRE.haut * e : 0, width: l, height: h }} />
      ))}
      {onChange && rangs.map(i => (
        // Retoucher la dernière pleine la vide.
        <Pressable key={i} testID={`case-${i + 1}`} accessible={false} tabIndex={-1} aria-hidden onPress={() => changer(i + 1 === pleines ? i : i + 1)} style={{ position: 'absolute', left: gauche + i * pas, top: (haute - zone) / 2, width: pas, height: zone }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
});
