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

const CADRE = { l: 260, h: 150, bord: 18 };

/** La constellation d'un thème : une étoile s'allume par leçon finie. La toucher ouvre les leçons. */
export function Constellation({ monde, largeur, ouvrir, changer }: { monde: Monde; largeur: number; ouvrir: () => void; changer: (sens: 1 | -1) => void }) {
  const { text } = useBerryStyle();
  const faites = useStore(s => s.lecons.finies);
  const { nom, etoiles, traits } = CONSTELLATIONS[monde.id as keyof typeof CONSTELLATIONS];
  const lecons = LECONS[monde.id];
  const allumee = (i: number) => !!lecons?.[i] && faites.includes(lecons[i].id);
  const suivante = lecons?.findIndex((_, i) => !allumee(i)) ?? -1;
  const entiere = monde.finies >= monde.total;
  const e = Math.min(1, (largeur - 40 - CADRE.bord * 2) / CADRE.l);
  const l = (CADRE.l + CADRE.bord * 2) * e;
  const h = (CADRE.h + CADRE.bord * 2) * e;
  const xy = (i: number) => etoiles[i].map(v => (v + CADRE.bord) * e);
  // Le nom de la leçon suivante se pose du côté où il couvre le moins de traits.
  const dessous = suivante >= 0 && (etoiles[suivante][1] < CADRE.h * 0.2 || etoiles[suivante][1] > CADRE.h * 0.75);
  return (
    <View style={styles.bloc}>
      <View style={styles.rangee}>
        <Fleche sens="gauche" label="Thème d’avant" onPress={() => changer(-1)} style={styles.fleche} />
        <View accessibilityLiveRegion="polite" style={styles.noms}>
          <Text style={[text(20, berryFonts.titre), styles.theme]}>{monde.nom}</Text>
          <Text style={[text(13.5, berryFonts.bouton), styles.nom]}>{`${nom[0].toUpperCase()}${nom.slice(1)}, ${lecons ? `${monde.finies} étoile${monde.finies > 1 ? 's' : ''} sur ${monde.total}` : 'bientôt'}`}</Text>
        </View>
        <Fleche sens="droite" label="Thème d’après" onPress={() => changer(1)} style={styles.fleche} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${monde.nom}, constellation : ${nom}. ${avancee(monde)}. Ouvrir les leçons`} onPress={ouvrir} style={styles.toucher}>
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
          {lecons && suivante >= 0 && (
            <View style={[styles.suite, dessous ? { top: xy(suivante)[1] + 22 * e } : { bottom: h - xy(suivante)[1] + 22 * e }, xy(suivante)[0] > l * 0.7 ? { right: 0 } : xy(suivante)[0] < l * 0.3 ? { left: 0 } : { left: xy(suivante)[0], transform: [{ translateX: '-50%' }] }]}>
              <Text numberOfLines={1} style={[text(13, berryFonts.bouton), styles.theme]}>{lecons[suivante].nom}</Text>
            </View>
          )}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: 'center' },
  rangee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  fleche: { width: 44, height: 47.3 },
  noms: { minWidth: 214, paddingHorizontal: 6 },
  suite: { position: 'absolute', maxWidth: '75%', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 14, backgroundColor: 'rgba(47,43,102,0.78)' },
  toucher: { alignItems: 'center' },
  theme: { color: NUIT.titre, textAlign: 'center' },
  nom: { color: NUIT.accent, textAlign: 'center' },
});
