import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Image, PanResponder, Platform, StyleSheet, View, ViewStyle } from 'react-native';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { imageNette } from '../boutons/imageNette';
import { BONBONS, COULEURS, DESSINS } from './dessins';
import { Bonbon, pas, placer, rayonPour } from './physique';

export const BOITE = { l: 336, h: 254 };
/** On attrape le bonbon le plus proche, jusqu'à cette distance de son centre. */
const PRISE = 44;
const ARRET = 0.12;
const PAS_MS = 1000 / 60;

interface Pose { place: Animated.ValueXY; angle: Animated.Value }

interface Props {
  nombre: number;
  /** Lu par les lecteurs d'écran. */
  label: string;
  /** La page ne défile pas pendant qu'on déplace un bonbon. */
  onTenir: (tenu: boolean) => void;
}

/** La boîte : on attrape les bonbons, ils se poussent. Rien ne bouge sans qu'on y touche, et ça ne dépense rien. */
export function BoiteBonbons({ nombre, label, onTenir }: Props) {
  const reduit = useMouvementReduit();
  const actuel = useRef({ reduit, onTenir });
  actuel.current = { reduit, onTenir };
  const bonbons = useRef<Bonbon[]>([]).current;
  const poses = useRef<Pose[]>([]).current;

  const moteur = useMemo(() => {
    let demande = 0;
    let dernier = 0;
    let calme = 0;
    let tenu: Bonbon | null = null;
    let decalage = { x: 0, y: 0 };
    const montrer = () => bonbons.forEach((b, i) => { poses[i]?.place.setValue({ x: b.x, y: b.y }); poses[i]?.angle.setValue(b.angle); });
    const tour = (temps: number) => {
      // Même vitesse sur un écran à 60 ou à 120 images par seconde.
      const n = Math.min(3, Math.floor((temps - dernier) / PAS_MS + 0.01));
      if (n > 0) {
        dernier = temps;
        let bouge = 0;
        for (let i = 0; i < n; i++) bouge = Math.max(bouge, pas(bonbons, rayonPour(bonbons.length), !actuel.current.reduit));
        montrer();
        calme = tenu || bouge > ARRET ? 0 : calme + n;
      }
      demande = calme < 14 ? requestAnimationFrame(tour) : 0;
    };
    const lancer = () => { calme = 0; if (!demande) { dernier = performance.now() - PAS_MS; demande = requestAnimationFrame(tour); } };
    return {
      montrer, lancer,
      arreter: () => { cancelAnimationFrame(demande); demande = 0; },
      proche: (x: number, y: number) => bonbons.reduce<Bonbon | null>((mieux, b) => {
        const d = Math.hypot(b.x - x, b.y - y);
        return d < PRISE && (!mieux || d < Math.hypot(mieux.x - x, mieux.y - y)) ? b : mieux;
      }, null),
      prendre(b: Bonbon, x: number, y: number) { tenu = b; decalage = { x, y }; b.cible = { x, y }; actuel.current.onTenir(true); lancer(); },
      suivre(dx: number, dy: number) { if (tenu) { tenu.cible = { x: decalage.x + dx, y: decalage.y + dy }; lancer(); } },
      lacher() { if (tenu) { tenu.cible = undefined; tenu = null; actuel.current.onTenir(false); lancer(); } },
    };
  }, [bonbons, poses]);
  useEffect(() => moteur.arreter, [moteur]);

  // Quand le nombre change, seuls les bonbons en trop ou en plus bougent.
  if (bonbons.length !== nombre) placer(bonbons, nombre);
  while (poses.length < nombre) {
    const b = bonbons[poses.length];
    poses.push({ place: new Animated.ValueXY({ x: b.x, y: b.y }), angle: new Animated.Value(b.angle) });
  }
  useEffect(() => { moteur.montrer(); }, [nombre, moteur]);

  const gestes = useMemo(() => {
    const point = (e: { nativeEvent: { locationX: number; locationY: number } }) => [e.nativeEvent.locationX, e.nativeEvent.locationY] as const;
    return PanResponder.create({
      onStartShouldSetPanResponder: e => !!moteur.proche(...point(e)),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => { const [x, y] = point(e); const b = moteur.proche(x, y); if (b) moteur.prendre(b, x, y); },
      onPanResponderMove: (_, g) => moteur.suivre(g.dx, g.dy),
      onPanResponderRelease: moteur.lacher,
      onPanResponderTerminate: moteur.lacher,
    });
  }, [moteur]);

  // Au clavier, les flèches poussent tous les bonbons.
  const clavier = Platform.OS === 'web' ? {
    tabIndex: 0,
    onKeyDown: (e: any) => {
      const sens = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key];
      if (!sens) return;
      e.preventDefault();
      if (reduit) bonbons.forEach(b => { b.x += sens[0] * 8; b.y += sens[1] * 8; });
      else bonbons.forEach(b => { b.vx += sens[0] * 3; b.vy += sens[1] * 3; });
      moteur.lancer();
    },
  } as object : {};

  const cote = (rayonPour(nombre) * 62) / 27;
  return (
    <View {...gestes.panHandlers} {...clavier} accessible accessibilityRole="image" accessibilityLabel={label} style={[styles.boite, SANS_DEFILER]}>
      <View style={styles.dessin}>
        <Image source={imageNette(DESSINS.boite)} style={styles.boite} accessible={false} />
        {poses.slice(0, nombre).map(({ place, angle }, i) => (
          <Animated.View
            key={i}
            style={{
              position: 'absolute', left: -cote / 2, top: -cote / 2, width: cote, height: cote,
              transform: [{ translateX: place.x }, { translateY: place.y }, { rotate: angle.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) }],
            }}
          >
            <Image source={imageNette(BONBONS[COULEURS[i % COULEURS.length]])} style={styles.plein} accessible={false} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const SANS_DEFILER = (Platform.OS === 'web' ? { touchAction: 'none', userSelect: 'none', cursor: 'grab' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  boite: { width: BOITE.l, height: BOITE.h },
  dessin: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  plein: { width: '100%', height: '100%' },
});
