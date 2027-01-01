import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, View } from '../../nuit/rn';
import { useStore } from '../../store/useStore';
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
  const lecons = useStore(s => Math.min(5, s.lecons.finies.length));
  const pauses = useStore(s => Math.min(10, s.pauses));
  const herbes = useStore(s => s.herbes);
  // Le sol épaissit avec les pauses ; tout ce qui est posé dessus monte avec lui.
  const epais = 0.6 + 0.04 * pauses;
  const bas = { translateY: 62 * (1 - epais) * e };
  const pousse = { transformOrigin: '57% 75.5%', transform: [bas, { scale: 0.45 + 0.11 * lecons }] };
  const poses: Record<string, object> = {
    sol: { transformOrigin: '50% 95%', transform: [{ scaleY: epais }] },
    plante: pousse, coccinelle: pousse, moi: { transform: [bas] }, herbe: { transform: [bas] },
  };
  const cachees = [!herbes && 'herbe', !lecons && 'coccinelle'];
  const couche = (source: number, cle: string, pose = cle) => cachees.includes(cle) ? null : <Image key={cle} source={imageNette(source)} accessible={false} style={[styles.couche, poses[pose]]} />;
  return (
    <View style={{ width: largeur, height: CADRE.h * e }}>
      {COUCHES.map(n => couche(TERRARIUM[n], n))}
      {mains && couche(TERRARIUM.mains, 'mains')}
      {choisi && couche(TERRARIUM.choisi[choisi], 'choisi', choisi)}
      {ZONES.filter(z => !cachees.includes(z.id)).map(({ id, nom, zone }) => {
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
