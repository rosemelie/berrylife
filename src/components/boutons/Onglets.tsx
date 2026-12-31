import React, { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from './BoutonImage';
import { FondImage, Taille } from './FondImage';
import { VISUELS, Visuel } from './visuels';

interface Props<T extends string> {
  /** Lu par les lecteurs d'écran : à quoi sert ce choix. */
  label: string;
  options: readonly { id: T; label: string }[];
  actif: T;
  onChange: (id: T) => void;
  style?: StyleProp<ViewStyle>;
}

/** 7. Onglets de carnet : quand une page s'ouvre dessous. */
export function OngletsCarnet<T extends string>({ label, options, actif, onChange, style, children }: Props<T> & { children: React.ReactNode }) {
  const { text } = useBerryStyle();
  return (
    <View style={style}>
      <View style={styles.onglets} accessibilityRole="tablist" accessibilityLabel={label}>
        {options.map(o => {
          const selected = o.id === actif;
          return (
            <BoutonImage
              key={o.id}
              label={o.label}
              role="tab"
              selected={selected}
              onPress={() => onChange(o.id)}
              visuels={VISUELS.onglet}
              visuelsChoisis={VISUELS.ongletActif}
              style={[styles.onglet, selected && styles.ongletActif]}
            >
              <Text style={[text(15.5, berryFonts.bouton), styles.texte, { color: selected ? c.titre : c.secondaire }]}>{o.label}</Text>
            </BoutonImage>
          );
        })}
      </View>
      <View style={styles.page}>{children}</View>
    </View>
  );
}

const RIEN: Visuel[] = [{ l: 1, h: 1, source: { uri: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==' } }];

/** 7 bis. Pastille : petit choix entre deux ou trois options. */
export function Pastille<T extends string>({ label, options, actif, onChange, egales, style }: Props<T> & { /** Des cases de même largeur. */ egales?: boolean }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  return (
    <View
      style={[styles.pastille, style]}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={VISUELS.pastilleFond} taille={taille} />
      {options.map(o => {
        const selected = o.id === actif;
        return (
          <BoutonImage
            key={o.id}
            label={o.label}
            role="tab"
            selected={selected}
            onPress={() => onChange(o.id)}
            visuels={RIEN}
            visuelsChoisis={VISUELS.pastilleCurseur}
            style={[styles.option, egales && styles.egale]}
          >
            <Text style={[text(15.5, berryFonts.bouton), styles.texte, { color: selected ? c.titre : c.secondaire }]}>{o.label}</Text>
          </BoutonImage>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  texte: { textAlign: 'center' },
  onglets: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 6, zIndex: 1 },
  onglet: { flex: 1, minHeight: 46, paddingHorizontal: 4, paddingVertical: 6 },
  ongletActif: { minHeight: 50 },
  page: {
    marginTop: -3, minHeight: 56, borderRadius: 20, padding: 16, backgroundColor: c.papier,
    boxShadow: `0px 5px 0px ${c.ombre}`,
  },
  pastille: { flexDirection: 'row', minHeight: 54, paddingHorizontal: 5, paddingTop: 3, paddingBottom: 7 },
  egale: { flexBasis: 0 },
  option: { flexGrow: 1, flexShrink: 1, flexBasis: 'auto', paddingHorizontal: 4, paddingTop: 5, paddingBottom: 8 },
});
