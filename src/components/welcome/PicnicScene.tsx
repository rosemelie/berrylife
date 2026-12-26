import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStill } from '../../hooks/useStill';
import { SpeechBubble } from '../ui/SpeechBubble';
import { DraggableProp } from './DraggableProp';

type Mood = 'normal' | 'faim' | 'mange' | 'content' | 'pat';
type Treat = 'manger' | 'boire' | 'pat';

const CHERIE: Record<Mood, any> = {
  normal: require('../../../assets/accueil/cherie-normal.webp'),
  faim: require('../../../assets/accueil/cherie-faim.webp'),
  mange: require('../../../assets/accueil/cherie-mange.webp'),
  content: require('../../../assets/accueil/cherie-content.webp'),
  pat: require('../../../assets/accueil/cherie-pat.webp'),
};
const MOODS = Object.keys(CHERIE) as Mood[];
const VERRES = [
  require('../../../assets/accueil/verre-0.webp'),
  require('../../../assets/accueil/verre-1.webp'),
  require('../../../assets/accueil/verre-2.webp'),
];
const BOL = require('../../../assets/accueil/bol.webp');
const CUILLERE = require('../../../assets/accueil/cuillere.webp');
const CUILLERE_VIDE = require('../../../assets/accueil/cuillere-vide.webp');

const MERCIS: Record<Treat, string> = { manger: 'Miam !', boire: 'Glou glou !', pat: 'Hihi !' };
const LAST_LEVEL = 3;
const HEARTS = ['#FF7DB8', '#F0474D', '#FFFFFF'];

// Dessin de référence : 390 × 848, comme la maquette. Tout est multiplié par `k`.
export const SCENE = { width: 390, height: 848 };
const MOUTH = { x: 195, y: 442 };
const SPOON = { x: 176.5, y: 579, width: 133.5, height: 135.5 };
const GLASS = { x: 25.7, y: 642, width: 50, height: 74.7 };

interface Props {
  k: number;
  left: number;
  top: number;
  /** Monte de 0 à 3 à mesure que Chérie est choyée : le jour se lève. */
  onLevel: (level: number) => void;
}

// Le pique-nique : on nourrit Chérie, on lui donne à boire, on lui caresse la tête.
export function PicnicScene({ k, left, top, onLevel }: Props) {
  const still = useStill();
  const [mood, setMood] = useState<Mood>('normal');
  const [line, setLine] = useState('Coucou !\nContente de te voir !');
  const [level, setLevel] = useState(0);
  const [busy, setBusy] = useState(false);
  const [spoonEmpty, setSpoonEmpty] = useState(false);
  const [sips, setSips] = useState(0);
  const [hearts, setHearts] = useState<{ id: number; dx: number }[]>([]);

  const spoon = useRef(new Animated.ValueXY()).current;
  const glass = useRef(new Animated.ValueXY()).current;
  const tilt = useRef(new Animated.Value(0)).current;
  const breath = useRef(new Animated.Value(0)).current;
  const given = useRef({ boire: false, pat: false });
  const pats = useRef(0);
  const patTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => { timers.current.delete(t); fn(); }, ms);
    timers.current.add(t);
    return t;
  };
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  const untouched = level === 0 && !busy;
  useEffect(() => {
    if (!untouched) return;
    const t = setTimeout(() => setLine('Tu veux me faire goûter ?'), 4200);
    return () => clearTimeout(t);
  }, [untouched]);

  useEffect(() => {
    if (still) { breath.setValue(0); return; }
    const step = (toValue: number) =>
      Animated.timing(breath, { toValue, duration: 1700, easing: Easing.inOut(Easing.sin), useNativeDriver: false });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [still, breath]);

  const move = (value: Animated.ValueXY, to: { x: number; y: number }, duration: number, done?: () => void) =>
    Animated.timing(value, {
      toValue: to, duration: still ? 0 : duration, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start(({ finished }) => { if (finished) done?.(); });
  const home = { x: 0, y: 0 };

  const thank = (treat: Treat) => {
    const next = level + 1;
    setLevel(next);
    onLevel(next);
    if (next < LAST_LEVEL) {
      setMood('normal');
      setLine(MERCIS[treat] + (next === 2 ? '' : ' Encore !'));
      setBusy(false);
      return;
    }
    setBusy(true);
    setMood('content');
    setLine('Merci ! Trop bien !');
    later(() => {
      setMood('normal');
      setLine('Quand je mange, j’ai plein d’énergie !');
      setBusy(false);
    }, 1900);
  };

  const canGive = !busy && level < LAST_LEVEL;

  const feed = () => {
    if (!canGive) return;
    setBusy(true);
    setMood('faim');
    const toMouth = { x: (MOUTH.x - SPOON.x - 28) * k, y: (MOUTH.y - SPOON.y - 31) * k };
    move(spoon, toMouth, 500, () => {
      setSpoonEmpty(true);
      setMood('mange');
      move(spoon, home, 480, () => setSpoonEmpty(false));
      later(() => thank('manger'), 1150);
    });
  };

  const drink = () => {
    if (!canGive) return;
    setBusy(true);
    setMood('faim');
    const toMouth = { x: (MOUTH.x - GLASS.x - 40) * k, y: (MOUTH.y - GLASS.y - 8) * k };
    const tip = (toValue: number) => Animated.timing(tilt, { toValue, duration: still ? 0 : 200, useNativeDriver: false });
    move(glass, toMouth, 300, () => {
      tip(1).start();
      later(() => setSips(s => s + 1), 350);
      later(() => {
        tip(0).start();
        setMood('mange');
        move(glass, home, 480);
        later(() => {
          setSips(s => (s >= VERRES.length - 1 ? 0 : s));
          if (!given.current.boire) {
            given.current.boire = true;
            thank('boire');
          } else {
            setMood('normal');
            setLine('Plus soif !');
            setBusy(false);
          }
        }, 700);
      }, 1000);
    });
  };

  const pat = () => {
    if (busy) return;
    pats.current += 1;
    setMood('pat');
    if (!still) {
      const id = pats.current;
      setHearts(list => [...list, { id, dx: ((id * 37) % 90) - 45 }]);
      later(() => setHearts(list => list.filter(h => h.id !== id)), 1300);
    }
    clearTimeout(patTimer.current);
    patTimer.current = later(() => {
      if (pats.current >= 2 && !given.current.pat && level < LAST_LEVEL) {
        given.current.pat = true;
        thank('pat');
      } else {
        setMood('normal');
      }
    }, 650);
  };

  const box = (x: number, y: number, width: number, height: number) =>
    ({ position: 'absolute', left: left + x * k, top: top + y * k, width: width * k, height: height * k }) as const;
  const near = (isNear: boolean) => setMood(isNear ? 'faim' : 'normal');
  const target = { x: left + MOUTH.x * k, y: top + MOUTH.y * k };
  const bubbleWidth = Math.max(300, 372 * k);

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'box-none' }]}>
      <View style={[box(128, 603, 134, 24), styles.shadow]} />
      <Animated.View
        pointerEvents="none"
        style={[
          box(68.3, 260.7, 254, 354),
          styles.cherie,
          { transform: [{ scaleY: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 1.014] }) }] },
        ]}
      >
        {/* Toutes les expressions restent chargées, pour changer sans clignoter. */}
        {MOODS.map(m => (
          <Image key={m} source={CHERIE[m]} accessible={false} resizeMode="stretch" style={[styles.fill, { opacity: m === mood ? 1 : 0 }]} />
        ))}
      </Animated.View>
      <Pressable accessibilityRole="button" accessibilityLabel="Nourrir Chérie" onPress={feed} style={box(100, 375, 190, 235)} />
      <Pressable accessibilityRole="button" accessibilityLabel="Caresser la tête de Chérie" onPress={pat} style={box(96, 262, 198, 112)} />
      {hearts.map(h => <Heart key={h.id} color={HEARTS[h.id % 3]} size={26 * k} x={left + (182 + h.dx) * k} y={top + 262 * k} />)}

      <View style={[box(95.4, 591.7, 200.3, 174.3), { pointerEvents: 'none' }]}>
        <Image source={BOL} accessible={false} resizeMode="stretch" style={styles.fill} />
      </View>
      <DraggableProp
        label="Donner à manger à Chérie"
        rest={{ x: left + SPOON.x * k, y: top + SPOON.y * k }}
        size={{ width: SPOON.width * k, height: SPOON.height * k }}
        tip={{ x: 28 * k, y: 31 * k }}
        mouth={target}
        reach={115 * k}
        position={spoon}
        enabled={canGive}
        onNear={near}
        onGive={feed}
        still={still}
      >
        <Image source={CUILLERE} accessible={false} resizeMode="stretch" style={[styles.fill, { opacity: spoonEmpty ? 0 : 1 }]} />
        <Image source={CUILLERE_VIDE} accessible={false} resizeMode="stretch" style={[styles.fill, { opacity: spoonEmpty ? 1 : 0 }]} />
      </DraggableProp>
      <DraggableProp
        label="Donner à boire à Chérie"
        rest={{ x: left + GLASS.x * k, y: top + GLASS.y * k }}
        size={{ width: GLASS.width * k, height: GLASS.height * k }}
        tip={{ x: 40 * k, y: 8 * k }}
        mouth={target}
        reach={115 * k}
        position={glass}
        tilt={tilt}
        enabled={canGive}
        onNear={near}
        onGive={drink}
        still={still}
      >
        {VERRES.map((source, i) => (
          <Image key={i} source={source} accessible={false} resizeMode="stretch" style={[styles.fill, { opacity: i === sips ? 1 : 0 }]} />
        ))}
      </DraggableProp>

      {/* Accrochée par le bas : si la phrase est longue, la bulle grandit vers le haut. */}
      <View
        accessibilityLiveRegion="polite"
        style={{
          position: 'absolute', pointerEvents: 'none', bottom: '100%', marginBottom: -(top + 272 * k),
          left: left + (SCENE.width * k - bubbleWidth) / 2, width: bubbleWidth,
        }}
      >
        <SpeechBubble name="Chérie" scale={Math.min(1.4, Math.max(1, k))}>{line}</SpeechBubble>
      </View>
    </View>
  );
}

function Heart({ color, size, x, y }: { color: string; size: number; x: number; y: number }) {
  const rise = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(rise, { toValue: 1, duration: 1250, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, [rise]);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: y, zIndex: 6, pointerEvents: 'none',
        opacity: rise.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 1, 0] }),
        transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [0, -86] }) }],
      }}
    >
      <Ionicons name="heart" size={size} color={color} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  cherie: { transformOrigin: 'bottom' },
  shadow: { borderRadius: '50%', backgroundColor: 'rgba(122, 27, 76, 0.18)' },
});
