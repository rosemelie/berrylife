import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

export type Humeur = 'normal' | 'faim' | 'mange' | 'content' | 'pat';

const VISAGES = {
  normal: require('../../../assets/entree/cherie-normal.webp'),
  faim: require('../../../assets/entree/cherie-faim.webp'),
  mange: require('../../../assets/entree/cherie-mange.webp'),
  mange2: require('../../../assets/entree/cherie-mange-2.webp'),
  pat: require('../../../assets/entree/cherie-pat.webp'),
};
const SANS_BRAS = require('../../../assets/entree/cherie-sans-bras.webp');
type Visage = keyof typeof VISAGES;
/** Le saut de joie, du sol au plus haut : les bras se lèvent. */
const SAUT = [
  require('../../../assets/entree/cherie-saut-0.webp'),
  require('../../../assets/entree/cherie-saut-1.webp'),
  require('../../../assets/entree/cherie-saut-2.webp'),
  require('../../../assets/entree/cherie-saut-3.webp'),
  require('../../../assets/entree/cherie-saut-4.webp'),
  require('../../../assets/entree/cherie-saut-5.webp'),
];
const POSES = [0, 1, 2, 3, 4, 5, 4, 3, 2, 1];
const NB_SAUTS = 3;

// Rythmes de la maquette, en millisecondes.
export const MACHER = 170;
const POSE_SAUT = 55;
const ENTRE_CLINS = 4300;
const CLIN = 130;

/** La tête bouge seule : l'image est coupée sous la capuche, avec un petit recouvrement. */
const BAS_TETE = 0.635;
const HAUT_CORPS = 0.61;

interface Props {
  humeur: Humeur;
  /** Nombre de caresses reçues : à chaque nouvelle, la tête s'enfonce un peu. */
  caresses: number;
  sansAnimation: boolean;
  largeur: number;
  hauteur: number;
  /** Les mains sur les yeux, ou posées sur la feuille. Chérie est alors derrière le papier, coupée à `POSE_BAS`. */
  pose?: Pose;
}

export type Pose = 'yeux' | 'tient';
/** Où le papier la coupe, pour un dessin de 254 de large. */
export const POSE_BAS = { yeux: 290, tient: 267 };

/** Va-et-vient doux entre -1 et 1, en partant du repos. */
function useBalancement(periode: number, immobile: boolean) {
  const valeur = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (immobile) return;
    const vers = (toValue: number, part: number, easing: (t: number) => number) =>
      Animated.timing(valeur, { toValue, duration: periode * part, easing, useNativeDriver: false });
    const boucle = Animated.loop(Animated.sequence([
      vers(1, 0.25, Easing.out(Easing.sin)),
      vers(-1, 0.5, Easing.inOut(Easing.sin)),
      vers(0, 0.25, Easing.in(Easing.sin)),
    ]));
    boucle.start();
    return () => { boucle.stop(); valeur.setValue(0); };
  }, [immobile, periode, valeur]);
  return valeur;
}

/** Compte les battements tant que `actif` est vrai. */
export function useBattement(actif: boolean, ms: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!actif) return;
    setN(0);
    const m = setInterval(() => setN(v => v + 1), ms);
    return () => clearInterval(m);
  }, [actif, ms]);
  return actif ? n : 0;
}

/** À chaque caresse, la tête s'enfonce un peu puis remonte : 0 au repos, 1 en bas. */
export function useRebond(caresses: number, actif: boolean) {
  const appui = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!caresses || !actif) return;
    const animation = Animated.sequence([
      Animated.timing(appui, { toValue: 1, duration: 110, useNativeDriver: false }),
      Animated.timing(appui, { toValue: 0, duration: 200, useNativeDriver: false }),
    ]);
    animation.start();
    return () => { animation.stop(); appui.setValue(0); };
  }, [caresses, actif, appui]);
  return appui;
}

const BRAS = {
  yeux: 'M72 336Q24 280 78 180M182 336Q230 280 176 180',
  tient: 'M92 250Q74 254 58 266M162 250Q180 254 196 266',
};
const MAINS = { yeux: { x: 43, y: 166.4, rx: 33, ry: 35 }, tient: { x: 74, y: 267, rx: 24.5, ry: 25 } };

/** Les bras de la maquette. Les mains qui tiennent la feuille dépassent sur elle. */
function Bras({ pose, k }: { pose: Pose; k: number }) {
  const { x, ...main } = MAINS[pose];
  const h = pose === 'yeux' ? POSE_BAS.yeux : POSE_BAS.tient + 28;
  return (
    <View style={[styles.bras, { width: 254 * k, height: h * k }]}>
      <Svg width={254 * k} height={h * k} viewBox={`0 0 254 ${h}`}>
        <Path d={BRAS[pose]} fill="none" stroke="#D58A5C" strokeWidth={pose === 'yeux' ? 37 : 27} strokeLinecap="round" />
        <Path d={BRAS[pose]} fill="none" stroke="#FFCE9F" strokeWidth={pose === 'yeux' ? 31 : 22} strokeLinecap="round" />
        <G fill="#FFCE9F" stroke="#D58A5C" strokeWidth={pose === 'yeux' ? 3 : 2.5}>
          <Ellipse cx={127 - x} cy={main.y} rx={main.rx} ry={main.ry} />
          <Ellipse cx={127 + x} cy={main.y} rx={main.rx} ry={main.ry} />
        </G>
      </Svg>
    </View>
  );
}

/** Chérie : elle respire, cligne des yeux, mâche et saute de joie. */
export function Cherie({ humeur, caresses, sansAnimation, largeur, hauteur, pose }: Props) {
  const souffle = useBalancement(3000, sansAnimation);
  const balance = useBalancement(6000, sansAnimation);
  const mache = useBattement(humeur === 'mange' && !sansAnimation, MACHER);
  const saut = useBattement(humeur === 'content' && !sansAnimation, POSE_SAUT);

  const [clin, setClin] = useState(false);
  useEffect(() => {
    if (humeur !== 'normal' || sansAnimation) return;
    let fin: ReturnType<typeof setTimeout>;
    const m = setInterval(() => { setClin(true); fin = setTimeout(() => setClin(false), CLIN); }, ENTRE_CLINS);
    return () => { clearInterval(m); clearTimeout(fin); setClin(false); };
  }, [humeur, sansAnimation]);

  const appui = useRebond(caresses, !sansAnimation);
  const saute = humeur === 'content';
  const visage: Visage = humeur === 'mange' ? (mache % 2 ? 'mange2' : 'mange')
    : humeur === 'faim' ? 'faim'
      : humeur === 'pat' || clin ? 'pat' : 'normal';
  const poseSaut = saut < POSES.length * NB_SAUTS ? POSES[saut % POSES.length] : 0;
  const image = { position: 'absolute', left: 0, width: largeur, height: hauteur } as const;
  const k = largeur / 254;

  // Toutes les images restent chargées, pour changer sans clignoter.
  const corps = (
      <Animated.View
        style={[styles.corps, { left: 0, top: 0, width: largeur, height: hauteur }, {
          opacity: saute ? 0 : 1,
          transform: [
            { scaleX: souffle.interpolate({ inputRange: [-1, 1], outputRange: [0.994, 1.006] }) },
            { scaleY: souffle.interpolate({ inputRange: [-1, 1], outputRange: [1.008, 0.992] }) },
          ],
        }]}
      >
        <View style={[styles.coupe, { top: hauteur * HAUT_CORPS, bottom: 0 }]}>
          <Image source={pose ? SANS_BRAS : VISAGES.normal} accessible={false} resizeMode="stretch" style={[image, { top: -hauteur * HAUT_CORPS }]} />
        </View>
        <Animated.View
          style={[styles.coupe, styles.tete, {
            top: 0, height: hauteur * BAS_TETE,
            transform: [
              { translateY: appui.interpolate({ inputRange: [0, 1], outputRange: [0, 7 * k] }) },
              { rotate: balance.interpolate({ inputRange: [-1, 1], outputRange: ['-1deg', '1deg'] }) },
              { scaleY: appui.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] }) },
            ],
          }]}
        >
          {(Object.keys(VISAGES) as Visage[]).map(v => (
            <Image key={v} source={VISAGES[v]} accessible={false} resizeMode="stretch" style={[image, { top: 0, opacity: v === visage ? 1 : 0 }]} />
          ))}
        </Animated.View>
      </Animated.View>
  );
  return (
    <>
      {pose ? <View style={[styles.derriere, { left: -30, top: -30, width: largeur + 60, height: POSE_BAS[pose] * k + 30 }]}><View style={styles.decale}>{corps}</View></View> : corps}
      {SAUT.map((source, i) => (
        <Image
          key={i} source={source} accessible={false} resizeMode="stretch"
          style={[styles.saut, { left: -33.3 * k, top: -60 * k, width: 320 * k, height: 422 * k, opacity: saute && i === poseSaut ? 1 : 0 }]}
        />
      ))}
      {pose && <Bras pose={pose} k={k} />}
    </>
  );
}

const styles = StyleSheet.create({
  derriere: { position: 'absolute', overflow: 'hidden' },
  decale: { position: 'absolute', left: 30, top: 30 },
  corps: { position: 'absolute', transformOrigin: 'bottom' },
  coupe: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  tete: { transformOrigin: 'bottom' },
  saut: { position: 'absolute' },
  bras: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
});
