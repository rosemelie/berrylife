import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Dialog, RoundButton, StitchedButton, TextLink } from '../components/ui';
import { LoginDialog } from '../components/welcome/LoginDialog';
import { PicnicScene, SCENE } from '../components/welcome/PicnicScene';
import { QuickSettingsDialog } from '../components/welcome/QuickSettingsDialog';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useStill } from '../hooks/useStill';

const MATIN = require('../../assets/accueil/fond-matin.webp');
const JOUR = require('../../assets/accueil/fond-jour.webp');
const COLLINE = require('../../assets/accueil/colline.webp');
const LOGO = require('../../assets/accueil/logo.webp');
const CHERIE = require('../../assets/accueil/cherie-normal.webp');
const BACKDROP = { width: 1370, height: 848 };
const HILL = { width: 1200, height: 660, top: 598 };

interface Props {
  onSignup: () => void;
  onGuest: () => void;
  onLogin: (email: string) => void;
}

// Première page de l'app : Chérie au pique-nique, et les trois façons d'entrer.
export function WelcomeScreen({ onSignup, onGuest, onLogin }: Props) {
  const { calm, c, text } = useBerryStyle();
  const still = useStill();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [level, setLevel] = useState(0);
  const [open, setOpen] = useState<'langue' | 'reglages' | 'connexion' | null>(null);
  const day = useRef(new Animated.Value(0)).current;
  const close = () => setOpen(null);

  useEffect(() => {
    Animated.timing(day, { toValue: level / 3, duration: still ? 0 : 1400, useNativeDriver: false }).start();
  }, [level, still, day]);

  const { width, height } = size;
  const free = height - insets.top - insets.bottom;
  const k = Math.min(width / SCENE.width, free / SCENE.height, 1.6);
  const left = (width - SCENE.width * k) / 2;
  const top = insets.top + (free - SCENE.height * k) / 2;
  const at = (x: number, y: number, w: number, h: number) =>
    ({ position: 'absolute', left: left + x * k, top: top + y * k, width: w * k, height: h * k }) as const;

  const cover = Math.max(k, height / BACKDROP.height, width / BACKDROP.width);
  const backdrop = {
    position: 'absolute', width: BACKDROP.width * cover, height: BACKDROP.height * cover,
    left: (width - BACKDROP.width * cover) / 2, top: (height - BACKDROP.height * cover) / 2,
  } as const;
  const hill = Math.max(k, width / HILL.width);

  return (
    <View
      style={[styles.root, { backgroundColor: calm ? '#FFF3F6' : '#8DC66A' }]}
      onLayout={e => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
    >
      {width > 0 && (calm ? (
        <>
          <Image
            source={COLLINE} accessible={false} resizeMode="stretch"
            style={{
              position: 'absolute', width: HILL.width * hill, height: HILL.height * hill,
              left: (width - HILL.width * hill) / 2, top: top + HILL.top * k,
            }}
          />
          <Image source={LOGO} accessibilityLabel="Berry Life" resizeMode="contain" style={at(100, 62, 190, 146)} />
          <View style={[at(116, 558, 160, 22), styles.shadow]} />
          <Image source={CHERIE} accessibilityLabel="Chérie" resizeMode="stretch" style={at(82, 254, 226, 315)} />
        </>
      ) : (
        <>
          <Image source={MATIN} accessible={false} resizeMode="stretch" style={backdrop} />
          <Animated.Image source={JOUR} accessible={false} resizeMode="stretch" style={[backdrop, { opacity: day }]} />
          <Image source={LOGO} accessibilityLabel="Berry Life" resizeMode="contain" style={at(109, 0, 172, 133)} />
          <PicnicScene k={k} left={left} top={top} onLevel={setLevel} />
        </>
      ))}

      <View style={[styles.corner, { left: 12, top: insets.top + 12 }]}>
        <RoundButton label="Langue : français" onPress={() => setOpen('langue')}>
          <Text style={[text(14), { color: c.ink }]}>FR</Text>
        </RoundButton>
      </View>
      <View style={[styles.corner, { right: 12, top: insets.top + 12 }]}>
        <RoundButton label="Paramètres rapides" onPress={() => setOpen('reglages')}>
          <Ionicons name="options-outline" size={25} color={c.ink} />
        </RoundButton>
      </View>

      {calm ? (
        <View style={[styles.stack, { bottom: insets.bottom + 18 }]}>
          <StitchedButton label="Inscription" onPress={onSignup} />
          <StitchedButton label="Connexion" variant="secondary" onPress={() => setOpen('connexion')} />
          <TextLink label="Continuer sans compte" onPress={onGuest} />
        </View>
      ) : (
        <View style={[styles.bar, { bottom: insets.bottom + 12 }]}>
          <StitchedButton compact label="Inscription" onPress={onSignup} style={styles.entry} />
          <StitchedButton compact label="Connexion" variant="secondary" onPress={() => setOpen('connexion')} style={styles.entry} />
          <StitchedButton compact label="Sans compte" variant="secondary" onPress={onGuest} style={styles.entry} />
        </View>
      )}

      <Dialog title="Langue" visible={open === 'langue'} onClose={close}>
        <StitchedButton label="Français" onPress={close} />
        <StitchedButton label="English, bientôt" variant="secondary" onPress={close} disabled />
        <StitchedButton label="Español, pronto" variant="secondary" onPress={close} disabled />
      </Dialog>
      <QuickSettingsDialog visible={open === 'reglages'} onClose={close} />
      <LoginDialog visible={open === 'connexion'} onClose={close} onLogin={onLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  shadow: { borderRadius: '50%', backgroundColor: 'rgba(122, 27, 76, 0.12)' },
  corner: { position: 'absolute', zIndex: 8 },
  bar: {
    position: 'absolute', alignSelf: 'center', width: '98%', maxWidth: 520, zIndex: 7,
    flexDirection: 'row', flexWrap: 'wrap', gap: 4,
  },
  entry: { flexGrow: 1 },
  stack: { position: 'absolute', alignSelf: 'center', width: 294, gap: 12, zIndex: 7 },
});
