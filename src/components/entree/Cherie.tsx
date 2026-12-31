import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Image, View } from '../../nuit/rn';
import Svg, { ClipPath, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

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
  /** Les mains sur les yeux, baissées pour regarder, ou posées sur la feuille. Chérie est alors derrière le papier, coupée à `POSE_BAS`. */
  pose?: Pose;
}

export type Pose = 'yeux' | 'regarde' | 'tient';
/** Où le papier la coupe, pour un dessin de 254 de large. */
export const POSE_BAS = { yeux: 290, regarde: 290, tient: 267 };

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

const CONTOUR = '#BC6E46';

/** La feuille tenue : les bras passent derrière la collerette, seules les mains sont devant, posées sur le bord. */
function BrasTient({ k, devant }: { k: number; devant?: boolean }) {
  const h = POSE_BAS.tient + 28;
  return (
    <View style={[styles.bras, { width: 254 * k, height: h * k }]}>
      <Svg width={254 * k} height={h * k} viewBox={`0 0 254 ${h}`}>
        <Defs>
          <RadialGradient id="paume" cx="45%" cy="40%" r="68%">
            <Stop offset="0" stopColor="#FFDCB6" /><Stop offset="0.65" stopColor="#FED8AF" /><Stop offset="1" stopColor="#E9C197" />
          </RadialGradient>
        </Defs>
        {['', 'matrix(-1 0 0 1 254 0)'].map(cote => (
          <G key={cote} transform={cote || undefined}>
            {devant ? <Ellipse cx={53} cy={267} rx={24.5} ry={24.5} fill="url(#paume)" stroke={CONTOUR} strokeWidth={1.8} /> : (
              <>
                <Path d="M56 268L92 246" fill="none" stroke={CONTOUR} strokeWidth={30} strokeLinecap="round" />
                <Path d="M56 268L92 246" fill="none" stroke="#F8CA9C" strokeWidth={26.6} strokeLinecap="round" />
              </>
            )}
          </G>
        ))}
      </Svg>
    </View>
  );
}

// Relevé sur la maquette : de la main, le bras descend, plie au coude et rentre sous la collerette.
const BRAS_PLIE = 'M86 172C70 200 49 211 49.5 233C50 254 70 255 98 248';
/** Un des deux plans des bras pliés : derrière le corps, puis l'avant-bras et la main devant la tête. */
function BrasPlies({ k, devant, leve }: { k: number; devant?: boolean; leve: Animated.Value }) {
  const h = POSE_BAS.yeux;
  const n = devant ? 'devant' : 'derriere';
  const bras = (
    <G clipPath={devant ? `url(#coude-${n})` : undefined}>
      <Path d={BRAS_PLIE} fill="none" stroke={CONTOUR} strokeWidth={28} strokeLinecap="round" />
      <Path d={BRAS_PLIE} fill="none" stroke={`url(#peau-${n})`} strokeWidth={24.6} strokeLinecap="round" />
    </G>
  );
  const main = devant && <Ellipse cx={87.5} cy={167} rx={28} ry={28.5} fill={`url(#main-${n})`} stroke={CONTOUR} strokeWidth={1.8} />;
  return (
    <Animated.View style={[styles.bras, { width: 254 * k, height: h * k, opacity: leve.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: leve.interpolate({ inputRange: [0, 1], outputRange: [90 * k, 0] }) }] }]}>
      <Svg width={254 * k} height={h * k} viewBox={`0 0 254 ${h}`}>
        <Defs>
          <ClipPath id={`coude-${n}`}><Path d="M0 0H127V224H62.5V290H0Z" /></ClipPath>
          <LinearGradient id={`peau-${n}`} gradientUnits="userSpaceOnUse" x1={44} y1={196} x2={74} y2={256}>
            <Stop offset="0" stopColor="#FFCFA2" /><Stop offset="0.5" stopColor="#F6C899" /><Stop offset="1" stopColor="#E0B78D" />
          </LinearGradient>
          <RadialGradient id={`main-${n}`} gradientUnits="userSpaceOnUse" cx={84} cy={160} r={38}>
            <Stop offset="0" stopColor="#FFD9B0" /><Stop offset="0.65" stopColor="#FED6AB" /><Stop offset="1" stopColor="#E9C197" />
          </RadialGradient>
        </Defs>
        {bras}{main}
        <G transform="matrix(-1 0 0 1 254 0)">{bras}{main}</G>
      </Svg>
    </Animated.View>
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

  // Les mains montent sur les yeux, ou redescendent.
  const cachee = pose === 'yeux';
  const mains = useRef(new Animated.Value(cachee ? 1 : 0)).current;
  useEffect(() => {
    const a = Animated.timing(mains, { toValue: cachee ? 1 : 0, duration: sansAnimation ? 0 : 260, easing: Easing.out(Easing.quad), useNativeDriver: false });
    a.start();
    return () => a.stop();
  }, [cachee, sansAnimation, mains]);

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
          <Image source={pose && pose !== 'regarde' ? SANS_BRAS : VISAGES.normal} accessible={false} resizeMode="stretch" style={[image, { top: -hauteur * HAUT_CORPS }]} />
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
      {pose ? <View style={[styles.derriere, { left: -30, top: -30, width: largeur + 60, height: POSE_BAS[pose] * k + 30 }]}><View style={styles.decale}>{pose === 'tient' ? <BrasTient k={k} /> : <BrasPlies k={k} leve={mains} />}{corps}{pose !== 'tient' && <BrasPlies k={k} leve={mains} devant />}</View></View> : corps}
      {SAUT.map((source, i) => (
        <Image
          key={i} source={source} accessible={false} resizeMode="stretch"
          style={[styles.saut, { left: -33.3 * k, top: -60 * k, width: 320 * k, height: 422 * k, opacity: saute && i === poseSaut ? 1 : 0 }]}
        />
      ))}
      {pose === 'tient' && <BrasTient k={k} devant />}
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
