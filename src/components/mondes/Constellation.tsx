import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { Fleche } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { BILLES, ETOILES } from '../safe-place/dessins';
import { NUIT } from '../safe-place/PageViolette';
import { CONSTELLATIONS } from './constellations';
import { avancee, LECONS, Monde } from './exemples';
import { useStore } from '../../store/useStore';

const CADRE = { l: 260, h: 150, bord: 22 };

/** La constellation d'un thème : une étoile s'allume par leçon finie. La toucher ouvre les leçons. */
export function Constellation({ monde, largeur, ouvrir, changer }: { monde: Monde; largeur: number; ouvrir: () => void; changer: (sens: 1 | -1) => void }) {
  const { text } = useBerryStyle();
  const faites = useStore(s => s.lecons.finies);
  const { nom, etoiles, traits } = CONSTELLATIONS[monde.id as keyof typeof CONSTELLATIONS];
  const lecons = LECONS[monde.id];
  const allumee = (i: number) => !!lecons?.[i] && faites.includes(lecons[i].id);
  const suivante = lecons?.findIndex((_, i) => !allumee(i)) ?? -1;
  const entiere = monde.finies >= monde.total;
  const e = Math.min(1.25, (largeur - 92 - CADRE.bord * 2) / CADRE.l);
  const l = (CADRE.l + CADRE.bord * 2) * e;
  const h = (CADRE.h + CADRE.bord * 2) * e;
  const xy = (i: number) => etoiles[i].map(v => (v + CADRE.bord) * e);
  return (
    <View style={styles.rangee}>
      <Fleche sens="gauche" label="Thème d’avant" onPress={() => changer(-1)} style={styles.fleche} />
      <Pressable accessibilityRole="button" accessibilityLabel={`${monde.nom}, constellation : ${nom}. ${avancee(monde)}. Ouvrir les leçons`} onPress={ouvrir} style={styles.toucher}>
        <Text style={[text(19, berryFonts.titre), styles.theme]}>{monde.nom}</Text>
        <Text style={[text(13.5, berryFonts.bouton), styles.nom]}>{nom[0].toUpperCase() + nom.slice(1)}</Text>
        <View style={{ width: l, height: h }}>
          <Svg width={l} height={h} style={StyleSheet.absoluteFill}>
            {traits.flatMap((t, j) => t.slice(1).map((b, i) => {
              const a = t[i], or = entiere || (allumee(a) && allumee(b));
              const [x1, y1] = xy(a), [x2, y2] = xy(b);
              return <Line key={`${j}-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={or ? '#FFD65C' : '#FFFFFF'} strokeOpacity={or ? 1 : 0.55} strokeWidth={or ? 4.5 : 2.6} strokeDasharray={or ? undefined : '0.5 7'} strokeLinecap="round" />;
            }))}
            {etoiles.map((_, i) => i >= monde.total && <Circle key={i} cx={xy(i)[0]} cy={xy(i)[1]} r={3.2} fill="#FFF1C4" />)}
            {suivante >= 0 && <Circle cx={xy(suivante)[0]} cy={xy(suivante)[1]} r={21 * e} fill="#FFFFFF" fillOpacity={0.18} />}
          </Svg>
          {etoiles.slice(0, monde.total).map((_, i) => {
            const t = (allumee(i) ? 38 : i === suivante ? 27 : 21) * e;
            const [x, y] = xy(i);
            return <Image key={i} source={imageNette(allumee(i) ? ETOILES.joie : BILLES.peur)} accessible={false} resizeMode="contain" style={{ position: 'absolute', left: x - t / 2, top: y - t * 0.55, width: t, height: t * 1.1 }} />;
          })}
        </View>
      </Pressable>
      <Fleche sens="droite" label="Thème d’après" onPress={() => changer(1)} style={styles.fleche} />
    </View>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fleche: { width: 46, height: 49.5 },
  toucher: { alignItems: 'center' },
  theme: { color: NUIT.titre, textAlign: 'center' },
  nom: { color: NUIT.accent, textAlign: 'center' },
});
