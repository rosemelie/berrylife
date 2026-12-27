import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Ajuste } from './Ajuste';
import { Choix, Coche } from './Champs';

const VALISE = { source: require('../../../assets/pages/val-ouverte.webp'), forme: 1170 / 1260 };
/** Chaque pièce de tissu : sa taille, et la place de son mot en parts du dessin. */
const PIECES = [
  { source: require('../../../assets/pages/val-0.webp'), l: 444, h: 324, mot: { left: '13%', right: '41%', top: '19%', height: '26%' } },
  { source: require('../../../assets/pages/val-1.webp'), l: 324, h: 324, mot: { left: '14%', right: '16%', top: '36%', height: '28%' } },
  { source: require('../../../assets/pages/val-2.webp'), l: 444, h: 324, mot: { left: '12%', right: '14%', top: '19%', height: '26%' } },
  { source: require('../../../assets/pages/val-3.webp'), l: 444, h: 324, coin: true, mot: { left: '16%', right: '14%', top: '20%', height: '60%' } },
  { source: require('../../../assets/pages/val-4.webp'), l: 444, h: 324, mot: { left: '12%', right: '13%', top: '19%', height: '26%' } },
  { source: require('../../../assets/pages/val-5.webp'), l: 444, h: 324, coin: true, mot: { left: '16%', right: '14%', top: '20%', height: '60%' } },
  { source: require('../../../assets/pages/val-6.webp'), l: 564, h: 204, mot: { left: '11%', right: '15%', top: '26%', height: '42%' } },
  { source: require('../../../assets/pages/val-7.webp'), l: 444, h: 324, mot: { left: '9%', right: '11%', top: '14%', height: '64%' } },
] as const;

function Piece({ rang, label, echelle, police }: { rang: number; label: string; echelle: number; police: number }) {
  const p = PIECES[rang];
  return (
    <View style={{ width: p.l * echelle, height: p.h * echelle }}>
      <Image source={p.source} accessible={false} resizeMode="stretch" style={styles.plein} />
      <View style={[styles.mot, 'coin' in p && styles.motCoin, p.mot]}>
        <Text style={[styles.lettres, !('coin' in p) && styles.centre, { fontSize: police, lineHeight: police * ('coin' in p ? 1.7 : 1.15) }]}>{label}</Text>
      </View>
    </View>
  );
}

/** La valise ouverte : ce qu'on a choisi est dedans. */
export function Valise({ options, choisis, titre, nom }: { options: Choix[]; choisis: string[]; titre: string; nom: string }) {
  const { text } = useBerryStyle();
  return (
    <Ajuste forme={VALISE.forme}>
      {(l, h) => {
        if (l < 160) return null;
        const e = (l / 1170) * (choisis.length > 3 ? 0.62 : 0.8);
        return (
          <>
            <Image source={VALISE.source} accessible={false} resizeMode="stretch" style={styles.plein} />
            <View style={[styles.nom, { left: l * 0.1, top: h * 0.1, maxWidth: l * 0.44 }]}>
              <Text numberOfLines={1} style={[text(12.5, berryFonts.bouton), { color: c.secondaire }]}>{titre}</Text>
              <Text numberOfLines={1} style={[text(17, berryFonts.titre), { color: c.titre }]}>{nom}</Text>
            </View>
            <View style={[styles.dedans, { left: l * 0.06, right: l * 0.06, top: h * 0.44, height: h * 0.44 }]}>
              {options.map((o, i) => choisis.includes(o.id) && <Piece key={o.id} rang={i} label={o.label} echelle={e} police={e * 42} />)}
            </View>
          </>
        );
      }}
    </Ajuste>
  );
}

/** Les pièces à mettre dans la valise. */
export function Pieces({ options, choisis, onToucher }: { options: Choix[]; choisis: string[]; onToucher: (id: string) => void }) {
  return (
    <View style={styles.pieces}>
      {options.map((o, i) => {
        const mis = choisis.includes(o.id);
        return (
          <Pressable key={o.id} accessibilityRole="checkbox" accessibilityLabel={o.label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(o.id)} style={({ pressed }) => pressed && styles.appui}>
            <View style={mis && styles.partie}><Piece rang={i} label={o.label} echelle={0.258} police={13.5} /></View>
            {mis && <Coche taille={24} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  mot: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  motCoin: { alignItems: 'flex-start' },
  lettres: { color: c.texte, fontFamily: berryFonts.bouton },
  centre: { textAlign: 'center' },
  nom: { position: 'absolute', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, backgroundColor: c.papier, transform: [{ rotate: '-3deg' }] },
  dedans: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', justifyContent: 'center' },
  pieces: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginHorizontal: -10 },
  partie: { opacity: 0.4 },
  appui: { opacity: 0.8 },
});
