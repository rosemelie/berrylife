import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, ImageSourcePropType, PanResponder, Platform, StyleSheet, ViewStyle } from 'react-native';
import { Image, View } from '../../nuit/rn';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { imageNette } from '../boutons/imageNette';
import { BONBONS, COULEURS, DESSINS } from './dessins';
import { Bonbon, DANS_BOCAL, DANS_BOITE, Monde, pas, placer, poser } from './physique';

export const BOITE = { l: 336, h: 254 };
const ARRET = 0.12;
/** Cinq secondes après le dernier geste, tout s'arrête, même un tas mal posé. */
const REPOS = 300;
const PAS_MS = 1000 / 60;

interface Pose { place: Animated.ValueXY; angle: Animated.Value }

interface Props {
  nombre: number;
  /** La dette : des étoiles tristes à la place des bonbons. */
  triste?: boolean;
  /** Lu par les lecteurs d'écran. */
  label: string;
  /** La page ne défile pas pendant qu'on déplace un bonbon. */
  onTenir: (tenu: boolean) => void;
}

/** En dessous de zéro, on joue avec les étoiles tristes. */
const ETOILE_TRISTE = require('../../../assets/dessins/etoile-triste.png');
const BOCAL = { l: 152, h: 192 };
const DESSIN_BOCAL = require('../../../assets/chambre/bocal.webp');

/** La boîte de la page Quêtes. */
export const BoiteBonbons = ({ echelle = 1, ...p }: Props & { echelle?: number }) => <Bonbons {...p} monde={DANS_BOITE} taille={BOITE} fond={imageNette(DESSINS.boite)} echelle={echelle} />;

/** Le bocal de l'accueil : pareil, mais les bonbons retombent. La page défile encore quand on touche à côté d'un bonbon. */
export const BocalBonbons = (p: Props & { echelle: number }) => <Bonbons {...p} monde={DANS_BOCAL} taille={BOCAL} fond={DESSIN_BOCAL} defile />;

interface Dessin { monde: Monde; taille: { l: number; h: number }; fond: ImageSourcePropType; echelle: number; defile?: boolean }

/** On attrape les bonbons, ils se poussent. Rien ne bouge sans qu'on y touche, et ça ne dépense rien. */
function Bonbons({ nombre, triste, label, onTenir, monde, taille, fond, echelle, defile }: Props & Dessin) {
  const reduit = useMouvementReduit();
  const actuel = useRef({ reduit, onTenir, echelle });
  actuel.current = { reduit, onTenir, echelle };
  const bonbons = useRef<Bonbon[]>([]).current;
  const poses = useRef<Pose[]>([]).current;

  const moteur = useMemo(() => {
    let demande = 0;
    let dernier = 0;
    let calme = 0;
    let depuis = 0;
    let tenu: Bonbon | null = null;
    let decalage = { x: 0, y: 0 };
    const montrer = () => bonbons.forEach((b, i) => { poses[i]?.place.setValue({ x: b.x * actuel.current.echelle, y: b.y * actuel.current.echelle }); poses[i]?.angle.setValue(b.angle); });
    const tour = (temps: number) => {
      // Même vitesse sur un écran à 60 ou à 120 images par seconde.
      const n = Math.min(3, Math.floor((temps - dernier) / PAS_MS + 0.01));
      if (n > 0) {
        dernier = temps;
        let bouge = 0;
        for (let i = 0; i < n; i++) bouge = Math.max(bouge, pas(bonbons, monde.rayon(bonbons.length), !actuel.current.reduit, monde));
        montrer();
        calme = tenu || bouge > ARRET ? 0 : calme + n;
        depuis = tenu ? 0 : depuis + n;
      }
      demande = calme < 14 && depuis < REPOS ? requestAnimationFrame(tour) : 0;
    };
    const lancer = () => { calme = 0; depuis = 0; if (!demande) { dernier = performance.now() - PAS_MS; demande = requestAnimationFrame(tour); } };
    return {
      montrer, lancer,
      arreter: () => { cancelAnimationFrame(demande); demande = 0; },
      proche: (x: number, y: number) => bonbons.reduce<Bonbon | null>((mieux, b) => {
        const d = Math.hypot(b.x - x, b.y - y);
        return d < monde.prise && (!mieux || d < Math.hypot(mieux.x - x, mieux.y - y)) ? b : mieux;
      }, null),
      prendre(b: Bonbon, x: number, y: number) { tenu = b; decalage = { x, y }; b.cible = { x, y }; actuel.current.onTenir(true); lancer(); },
      suivre(dx: number, dy: number) { if (tenu) { tenu.cible = { x: decalage.x + dx, y: decalage.y + dy }; lancer(); } },
      lacher() { if (tenu) { tenu.cible = undefined; tenu = null; actuel.current.onTenir(false); if (actuel.current.reduit && monde.gravite) poser(bonbons, monde.rayon(bonbons.length), monde); lancer(); } },
    };
  }, [bonbons, poses, monde]);
  useEffect(() => moteur.arreter, [moteur]);

  // Quand le nombre change, seuls les bonbons en trop ou en plus bougent.
  if (bonbons.length !== nombre) placer(bonbons, nombre, monde);
  while (poses.length < nombre) {
    const b = bonbons[poses.length];
    poses.push({ place: new Animated.ValueXY({ x: b.x * echelle, y: b.y * echelle }), angle: new Animated.Value(b.angle) });
  }
  useEffect(() => { moteur.montrer(); }, [nombre, moteur, echelle]);

  const gestes = useMemo(() => {
    const point = (e: { nativeEvent: { locationX: number; locationY: number } }) => [e.nativeEvent.locationX / actuel.current.echelle, e.nativeEvent.locationY / actuel.current.echelle] as const;
    return PanResponder.create({
      onStartShouldSetPanResponder: e => !!moteur.proche(...point(e)),
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: e => { const [x, y] = point(e); const b = moteur.proche(x, y); if (b) moteur.prendre(b, x, y); },
      onPanResponderMove: (_, g) => moteur.suivre(g.dx / actuel.current.echelle, g.dy / actuel.current.echelle),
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

  const cote = (monde.rayon(nombre) * echelle * 62) / 27;
  const boite = { width: taille.l * echelle, height: taille.h * echelle };
  return (
    <View {...gestes.panHandlers} {...clavier} accessible accessibilityRole="image" accessibilityLabel={label} style={[boite, defile ? PRENABLE : SANS_DEFILER]}>
      <View style={styles.dessin}>
        <Image source={fond} resizeMode="stretch" style={boite} accessible={false} />
        {poses.slice(0, nombre).map(({ place, angle }, i) => (
          <Animated.View
            key={i}
            style={[defile && Platform.OS === 'web' && SANS_DEFILER, {
              position: 'absolute', left: -cote / 2, top: -cote / 2, width: cote, height: cote,
              transform: [{ translateX: place.x }, { translateY: place.y }, { rotate: angle.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] }) }],
            }]}
          >
            <Image source={triste ? ETOILE_TRISTE : imageNette(BONBONS[COULEURS[i % COULEURS.length]])} resizeMode="contain" style={styles.plein} accessible={false} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const SANS_DEFILER = (Platform.OS === 'web' ? { touchAction: 'none', userSelect: 'none', cursor: 'grab', pointerEvents: 'auto' } : {}) as ViewStyle;
const PRENABLE = (Platform.OS === 'web' ? { touchAction: 'pan-y', userSelect: 'none' } : {}) as ViewStyle;

const styles = StyleSheet.create({
  dessin: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  plein: { width: '100%', height: '100%' },
});
