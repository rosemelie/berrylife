import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Image, Text, View } from '../nuit/rn';
import Svg, { ClipPath, Defs, Image as ImageSvg, Path } from 'react-native-svg';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useMouvementReduit, useSansAnimation } from '../hooks/useSansAnimation';
import { berryFonts } from '../theme/berry';

const FOND = require('../../assets/chargement/fond.webp');
const TETE = require('../../assets/chargement/tete.webp');
const BLANC = require('../../assets/chargement/blanc.webp');

const DUREE = 2300;
const FORME = 688 / 699;
const CONTOUR = Array.from({ length: 16 }, (_, i) => ({ x: Math.cos((i / 8) * Math.PI) * 4.5, y: Math.sin((i / 8) * Math.PI) * 4.5 }));

/** La page de transition : la tête de Chérie se remplit, puis l'app apparaît. */
export function SplashScreen({ onContinue }: { onContinue: () => void }) {
  const { calm, text } = useBerryStyle();
  const plat = useSansAnimation();
  const reduit = useMouvementReduit();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [temps, setTemps] = useState(0);
  const fondu = useRef(new Animated.Value(1)).current;
  const bond = useRef(new Animated.Value(0)).current;
  const suite = useRef(onContinue);
  suite.current = onContinue;
  // Sans animation : la tête est déjà pleine, on attend juste un instant.
  const duree = reduit ? 700 : DUREE;
  const plein = reduit || temps >= duree;
  const prete = temps >= duree;

  useEffect(() => {
    const debut = Date.now();
    let image = 0;
    const avancer = () => {
      const t = Date.now() - debut;
      setTemps(t);
      if (t < duree) image = requestAnimationFrame(avancer);
    };
    image = requestAnimationFrame(avancer);
    return () => cancelAnimationFrame(image);
  }, [duree]);

  useEffect(() => {
    if (!prete) return;
    const a = Animated.sequence([
      plat ? Animated.delay(250) : Animated.timing(bond, { toValue: 1, duration: 450, easing: Easing.out(Easing.quad), useNativeDriver: false }),
      Animated.timing(fondu, { toValue: 0, duration: reduit ? 0 : 400, useNativeDriver: false }),
    ]);
    a.start(({ finished }) => { if (finished) suite.current(); });
    return () => a.stop();
  }, [prete, plat, reduit, bond, fondu]);

  const k = Math.max(0.8, Math.min(1.5, page.l / 390, page.h / 700));
  const l = (calm ? 170 : 204) * k;
  const h = l * FORME;
  // Le haut du remplissage : une petite vague, plate en Overstimulated.
  const niveau = 1 - (0.04 + 0.96 * Math.min(1, temps / duree));
  const vague = Array.from({ length: 15 }, (_, i) => `${(i / 14) * l} ${(niveau + (plat ? 0 : Math.sin(i * 0.9 + temps / 190) * 0.019)) * h}`);
  const mot = calm ? 'Un instant' : 'Chargement';
  const points = plat || plein ? 3 : Math.floor(temps / 330) % 4;
  const police = text((calm ? 27 : 33) * k, berryFonts.titre);
  const largeurFond = Math.max(page.l, (page.h * 860) / 1864);

  return (
    <Animated.View
      accessible accessibilityRole="progressbar" accessibilityLabel={`${mot}…`} accessibilityLiveRegion="polite"
      onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}
      style={[styles.page, { backgroundColor: calm ? '#FBDCE5' : '#F58DB5', opacity: fondu }]}
    >
      {!calm && page.l > 0 && (
        <Image source={FOND} accessible={false} resizeMode="stretch" style={[styles.fond, { width: largeurFond, height: (largeurFond * 1864) / 860 }]} />
      )}
      {page.l > 0 && (
        <>
          <Animated.View style={{
            width: l, height: h,
            transform: [
              { scale: bond.interpolate({ inputRange: [0, 0.4, 1], outputRange: [1, 1.09, 1] }) },
              { rotate: bond.interpolate({ inputRange: [0, 0.4, 1], outputRange: ['0deg', '-2deg', '0deg'] }) },
            ],
          }}>
            <Image source={BLANC} accessible={false} resizeMode="stretch" style={styles.plein} />
            <Image source={TETE} accessible={false} resizeMode="stretch" style={[styles.plein, { opacity: plein ? 1 : 0 }]} />
            {!plein && (
              <Svg width={l} height={h} style={styles.plein}>
                <Defs><ClipPath id="niveau"><Path d={`M${vague.join('L')}L${l} ${h}L0 ${h}Z`} /></ClipPath></Defs>
                <ImageSvg href={TETE} width={l} height={h} preserveAspectRatio="none" clipPath="url(#niveau)" />
              </Svg>
            )}
          </Animated.View>
          <View>
            {!calm && CONTOUR.map(({ x, y }, i) => (
              <Text key={i} style={[police, styles.contour, { left: x * k, top: y * k }]}>{mot}<Points n={points} /></Text>
            ))}
            <Text style={[police, { color: calm ? '#A8000C' : '#FFFFFF' }]}>{mot}<Points n={points} /></Text>
          </View>
        </>
      )}
    </Animated.View>
  );
}

/** Les points gardent leur place : le mot ne bouge pas. */
const Points = ({ n }: { n: number }) => <>{[0, 1, 2].map(i => <Text key={i} style={i >= n && styles.vide}>.</Text>)}</>;

const styles = StyleSheet.create({
  page: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 90, alignItems: 'center', justifyContent: 'center', gap: 20, overflow: 'hidden' },
  fond: { position: 'absolute', left: 0, top: 0 },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  contour: { position: 'absolute', color: '#7A1B4C' },
  vide: { color: 'transparent' },
});
