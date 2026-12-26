import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

export type Humeur = 'normal' | 'faim' | 'mange' | 'content' | 'pat';

const VISAGES = {
  normal: require('../../../assets/entree/cherie-normal.webp'),
  faim: require('../../../assets/entree/cherie-faim.webp'),
  mange: require('../../../assets/entree/cherie-mange.webp'),
  mange2: require('../../../assets/entree/cherie-mange-2.webp'),
  pat: require('../../../assets/entree/cherie-pat.webp'),
};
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
}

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

/** Chérie : elle respire, cligne des yeux, mâche et saute de joie. */
export function Cherie({ humeur, caresses, sansAnimation, largeur, hauteur }: Props) {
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
  const pose = saut < POSES.length * NB_SAUTS ? POSES[saut % POSES.length] : 0;
  const image = { position: 'absolute', left: 0, width: largeur, height: hauteur } as const;
  const k = largeur / 254;

  // Toutes les images restent chargées, pour changer sans clignoter.
  return (
    <>
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.corps, {
          opacity: saute ? 0 : 1,
          transform: [
            { scaleX: souffle.interpolate({ inputRange: [-1, 1], outputRange: [0.994, 1.006] }) },
            { scaleY: souffle.interpolate({ inputRange: [-1, 1], outputRange: [1.008, 0.992] }) },
          ],
        }]}
      >
        <View style={[styles.coupe, { top: hauteur * HAUT_CORPS, bottom: 0 }]}>
          <Image source={VISAGES.normal} accessible={false} resizeMode="stretch" style={[image, { top: -hauteur * HAUT_CORPS }]} />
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
      {SAUT.map((source, i) => (
        <Image
          key={i} source={source} accessible={false} resizeMode="stretch"
          style={[styles.saut, { left: -33.3 * k, top: -60 * k, width: 320 * k, height: 422 * k, opacity: saute && i === pose ? 1 : 0 }]}
        />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  corps: { transformOrigin: 'bottom' },
  coupe: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  tete: { transformOrigin: 'bottom' },
  saut: { position: 'absolute' },
});
