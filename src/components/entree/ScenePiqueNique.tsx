import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { BulleCompagnon } from '../boutons';
import { Cherie } from './Cherie';
import type { ContenuBol } from './FenetreReglages';
import { CUILLERE_VIDE, Dessin, VERRES, ZoneCaresse } from './objets';
import { ObjetAGlisser } from './ObjetAGlisser';
import { useSoins } from './useSoins';

const VAPEURS = [
  { source: require('../../../assets/entree/vapeur-1.webp'), x: 95.4, l: 25 },
  { source: require('../../../assets/entree/vapeur-2.webp'), x: 120.4, l: 28.3 },
];
const COEUR = 'M13 23Q2 15 3 8Q5 2 10 5Q12 6 13 9Q14 6 16 5Q21 2 23 8Q24 15 13 23Z';
const ECLAT = 'M13 0Q14.3 10.4 26 13Q14.3 15.6 13 26Q11.7 15.6 0 13Q11.7 10.4 13 0Z';
const COULEURS_COEUR = ['#FF7DB8', '#F0474D', '#FFFFFF'];
const COULEURS_ECLAT = ['#FFB52E', '#FFFFFF', '#FA9157'];

// Positions de la maquette, sur 390 de large. Tout est multiplié par `k`.
const BOUCHE = { x: 195, y: 442 };
const CUILLERE = { x: 176.5, y: 579, width: 133.5, height: 135.5 };
/** La bulle descend sur la nappe quand le bol est rangé. */
const BULLE_EN_BAS = 482;
const VERRE = { x: 25.7, y: 642, width: 50, height: 74.7 };

interface Envolee { id: number; duree: number; forme: string; couleur: string; x: number; y: number; dx: number; dy: number }

interface Props {
  k: number;
  gauche: number;
  haut: number;
  bol: ContenuBol;
  /** De 0 à 3, à mesure que Chérie est choyée : le jour se lève. */
  onNiveau: (niveau: number) => void;
}

/** Le pique-nique : on nourrit Chérie, on lui donne à boire, on lui caresse la tête. */
export function ScenePiqueNique({ k, gauche, haut, bol, onNiveau }: Props) {
  const sansAnimation = useSansAnimation();
  const appel = useRef(new Animated.Value(0)).current;
  const rangement = useRef(new Animated.Value(0)).current;
  const [envolees, setEnvolees] = useState<Envolee[]>([]);
  const numero = useRef(0);
  const minuteurs = useRef(new Set<ReturnType<typeof setTimeout>>()).current;
  useEffect(() => () => minuteurs.forEach(clearTimeout), [minuteurs]);

  const envoler = (nouvelles: Omit<Envolee, 'id'>[]) => {
    if (sansAnimation) return;
    const avecId = nouvelles.map(e => ({ ...e, id: ++numero.current }));
    setEnvolees(l => [...l, ...avecId]);
    const m = setTimeout(() => {
      minuteurs.delete(m);
      setEnvolees(l => l.filter(e => !avecId.some(a => a.id === e.id)));
    }, 1300);
    minuteurs.add(m);
  };

  const {
    plat, humeur, setHumeur, phrase, invite, fini, caresses, actif, cuillere, verre, penche, cuillereVide, gorgees, nourrir, abreuver, caresser,
  } = useSoins({
    bol, sansAnimation, onNiveau,
    cuillereABouche: { x: (BOUCHE.x - CUILLERE.x - 28) * k, y: (BOUCHE.y - CUILLERE.y - 31) * k },
    verreABouche: { x: (BOUCHE.x - VERRE.x - 38) * k, y: (BOUCHE.y - VERRE.y - 8) * k },
    onCaresse: n => envoler([{ duree: 1300, forme: COEUR, couleur: COULEURS_COEUR[n % 3], x: 182 + ((n * 37) % 90) - 45, y: 262, dx: ((n * 23) % 50) - 25, dy: -86 }]),
    onFete: () => envoler(Array.from({ length: 14 }, (_, i) => {
      const angle = (i / 14) * 2 * Math.PI;
      return { forme: ECLAT, couleur: COULEURS_ECLAT[i % 3], duree: 1000, x: 183, y: 390, dx: Math.cos(angle) * 165, dy: Math.sin(angle) * 165 };
    })),
  });

  // La cuillère puis le verre se dandinent pour inviter à jouer.
  useEffect(() => {
    if (!invite || sansAnimation) return;
    const boucle = Animated.loop(Animated.timing(appel, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: false }));
    boucle.start();
    return () => { boucle.stop(); appel.setValue(0); };
  }, [invite, sansAnimation, appel]);

  useEffect(() => {
    if (!fini) return;
    Animated.timing(rangement, {
      toValue: 1, duration: sansAnimation ? 0 : 400, easing: Easing.inOut(Easing.quad), useNativeDriver: false,
    }).start();
  }, [fini, sansAnimation, rangement]);

  const cadre = (x: number, y: number, width: number, height: number) =>
    ({ position: 'absolute', left: gauche + x * k, top: haut + y * k, width: width * k, height: height * k }) as const;
  const range = rangement.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const commun = {
    bouche: { x: gauche + BOUCHE.x * k, y: haut + BOUCHE.y * k },
    portee: 115 * k,
    actif,
    onProche: (proche: boolean) => setHumeur(proche ? 'faim' : 'normal'),
    sansAnimation,
  };

  return (
    <View style={styles.calque}>
      <View style={[cadre(128, 603, 134, 24), styles.ombre]} />
      <View style={[cadre(68.3, 260.7, 254, 362), styles.decor]}>
        <Cherie humeur={humeur} caresses={caresses} sansAnimation={sansAnimation} largeur={254 * k} hauteur={362 * k} />
      </View>
      <ZoneCaresse style={cadre(96, 262, 198, 130)} pas={62 * k} onCaresse={caresser} />

      <Animated.View style={[fini ? styles.calqueRange : styles.calque, { opacity: range }]}>
        <View style={[cadre(95.4, 591.7, 200.3, 174.3), styles.decor]}><Dessin source={plat.bol} visible /></View>
        {bol === 'soupe' && VAPEURS.map((v, i) => (
          <Vapeur key={i} source={v.source} style={cadre(v.x, 591.7, v.l, 53.3)} k={k} retard={i * 1700} immobile={sansAnimation || fini} />
        ))}
        <ObjetAGlisser
          {...commun}
          label={plat.donner}
          repos={{ x: gauche + CUILLERE.x * k, y: haut + CUILLERE.y * k }}
          taille={{ width: CUILLERE.width * k, height: CUILLERE.height * k }}
          bout={{ x: 28 * k, y: 31 * k }}
          position={cuillere}
          angle={appel.interpolate({ inputRange: [0, 0.6, 0.7, 0.8, 0.9, 1], outputRange: [0, 0, -7, 6, -3, 0] })}
          pivot={`${28 * k}px ${31 * k}px`}
          onDonner={nourrir}
        >
          <Dessin source={plat.cuillere} visible={!cuillereVide} />
          <Dessin source={CUILLERE_VIDE} visible={cuillereVide} />
        </ObjetAGlisser>
        <ObjetAGlisser
          {...commun}
          label="Donner à boire à Chérie"
          repos={{ x: gauche + VERRE.x * k, y: haut + VERRE.y * k }}
          taille={{ width: VERRE.width * k, height: VERRE.height * k }}
          bout={{ x: 40 * k, y: 8 * k }}
          position={verre}
          angle={Animated.add(penche, appel.interpolate({ inputRange: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 1], outputRange: [0, 0, -7, 6, -3, 0, 0] }))}
          pivot={`${25 * k}px ${8 * k}px`}
          onDonner={abreuver}
        >
          {VERRES.map((source, i) => <Dessin key={i} source={source} visible={i === gorgees} />)}
        </ObjetAGlisser>
      </Animated.View>

      {/* Accrochée par le bas : si la phrase est longue, la bulle grandit vers le haut. */}
      <Animated.View
        style={[styles.bulle, {
          bottom: '100%', marginBottom: -(haut + 288 * k),
          transform: [{ translateY: rangement.interpolate({ inputRange: [0, 1], outputRange: [0, BULLE_EN_BAS * k] }) }],
        }]}
      >
        <BulleCompagnon compacte compagnon="cherry" texte={phrase} />
      </Animated.View>
      {envolees.map(e => <Envol key={e.id} {...e} x={gauche + e.x * k} y={haut + e.y * k} k={k} />)}
    </View>
  );
}

/** La soupe fume : chaque volute monte et s'efface doucement. */
function Vapeur({ source, style, k, retard, immobile }: { source: any; style: object; k: number; retard: number; immobile: boolean }) {
  const t = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (immobile) return;
    const vers = (toValue: number) =>
      Animated.timing(t, { toValue, duration: 1700, easing: Easing.inOut(Easing.ease), useNativeDriver: false });
    const boucle = Animated.loop(Animated.sequence(retard ? [vers(0), vers(1)] : [vers(1), vers(0)]));
    t.setValue(retard ? 1 : 0);
    boucle.start();
    return () => { boucle.stop(); t.setValue(1); };
  }, [immobile, retard, t]);
  return (
    <Animated.View
      style={[style, styles.decor, {
        opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.9] }),
        transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [5 * k, -4 * k] }) }],
      }]}
    >
      <Dessin source={source} visible />
    </Animated.View>
  );
}

function Envol({ duree, forme, couleur, x, y, dx, dy, k }: Envolee & { k: number }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(t, { toValue: 1, duration: duree, easing: Easing.out(Easing.quad), useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [t, duree]);
  const vers = (d: number) => t.interpolate({ inputRange: [0, 1], outputRange: [0, d * k] });
  return (
    <Animated.View
      style={[styles.envol, {
        left: x, top: y,
        opacity: t.interpolate({ inputRange: [0, 0.15, 0.6, 1], outputRange: [0, 1, 1, 0] }),
        transform: [
          { translateX: vers(dx) }, { translateY: vers(dy) },
          { scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.15] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', forme === ECLAT ? '60deg' : '0deg'] }) },
        ],
      }]}
    >
      <Svg width={26 * k} height={26 * k} viewBox="0 0 26 26"><Path d={forme} fill={couleur} /></Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Laisse passer le doigt vers ce qui est dessous (à écrire ici : sur le web, « box-none » ne marche pas en ligne).
  calque: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  calqueRange: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  decor: { pointerEvents: 'none' },
  ombre: { borderRadius: '50%', backgroundColor: 'rgba(122,27,76,0.18)', pointerEvents: 'none' },
  bulle: { position: 'absolute', left: 14, right: 14, zIndex: 4, pointerEvents: 'box-none' },
  envol: { position: 'absolute', zIndex: 6, pointerEvents: 'none' },
});
