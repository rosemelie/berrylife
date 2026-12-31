import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, View } from '../../nuit/rn';
import { imageNette } from '../boutons/imageNette';
import { TERRARIUM } from './dessins';
import { IdPartie, PARTIES } from './exemples';

const CADRE = { l: 270, h: 302 };
/** De l'arrière vers l'avant. */
const COUCHES = ['fond', 'sol', 'plante', 'moi', 'herbe', 'coccinelle', 'devant'] as const;
/** Les grandes zones d'abord : la coccinelle passe devant la plante, et l'herbe devant le sol. */
const ZONES = [...PARTIES].sort((a, b) => b.zone.l * b.zone.h - a.zone.l * a.zone.h);

interface Props {
  largeur: number;
  /** La partie entourée. */
  choisi?: IdPartie;
  onToucher: (partie: IdPartie) => void;
  /** Les mains de Chérie sur le couvercle. */
  mains?: boolean;
}

/** Le bocal du terrarium : des dessins empilés, et une zone à toucher par partie. */
export function BocalTerrarium({ largeur, choisi, onToucher, mains }: Props) {
  const e = largeur / CADRE.l;
  const couche = (source: number, cle: string) => <Image key={cle} source={imageNette(source)} accessible={false} style={styles.couche} />;
  return (
    <View style={{ width: largeur, height: CADRE.h * e }}>
      {COUCHES.map(n => couche(TERRARIUM[n], n))}
      {mains && couche(TERRARIUM.mains, 'mains')}
      {choisi && couche(TERRARIUM.choisi[choisi], 'choisi')}
      {ZONES.map(({ id, nom, zone }) => {
        // Toujours au moins 44 à toucher, même quand le bocal est petit.
        const l = Math.max(44, zone.l * e);
        const h = Math.max(44, zone.h * e);
        return (
          <Pressable
            key={id} accessibilityRole="button" accessibilityLabel={nom} accessibilityState={{ selected: choisi === id }} aria-pressed={choisi === id}
            onPress={() => onToucher(id)}
            style={{ position: 'absolute', left: (zone.x + zone.l / 2) * e - l / 2, top: (zone.y + zone.h / 2) * e - h / 2, width: l, height: h }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  couche: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' },
});
