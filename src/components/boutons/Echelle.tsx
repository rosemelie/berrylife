import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Image, ImageSourcePropType, PanResponder, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { COULEUR_NOMBRE, DESSINS_ECHELLE } from './dessinsEchelle';
import { imageNette } from './imageNette';

const MAX = 10;
const LARGEUR = 345;
const DEBUT = 17;
const PAS = 25.7;
/** Place laissée au curseur entre deux barres. */
const PLACE = 54;

const borner = (v: number, min: number) => Math.max(min, Math.min(MAX, v));

interface Props {
  /** Jusqu'à 10. */
  valeur: number;
  /** 0 sans précision. À 1, la première barre reste toujours remplie. */
  min?: 0 | 1;
  /** Appelé une fois, quand on relâche. */
  onChange: (valeur: number) => void;
  /** Ce que l'on demande, lu par les lecteurs d'écran. */
  question: string;
  gauche: string;
  droite: string;
  /** Couleurs du texte, quand le fond est sombre. */
  couleurNombre?: string;
  couleurMots?: string;
}

/** Une image cachée reste chargée : elle apparaît sans clignoter. */
function Dessin({ source, x, y, l, h, visible = true }: { source: ImageSourcePropType; x: number; y: number; l: number; h: number; visible?: boolean }) {
  return (
    <Image
      source={imageNette(source)} resizeMode="stretch" accessible={false}
      style={[styles.dessin, { left: x, top: y, width: l, height: h, opacity: visible ? 1 : 0 }]}
    />
  );
}

/** L'échelle jusqu'à 10 : on glisse le curseur, ou on touche un endroit de la ligne. */
export function Echelle({ valeur, min = 0, onChange, question, gauche, droite, couleurNombre, couleurMots }: Props) {
  const { calm, text } = useBerryStyle();
  const vibre = useStore(s => s.hapticFeedback) && !calm && Platform.OS !== 'web';
  const mode = calm ? 'overstimulated' : 'normal';
  const dessins = DESSINS_ECHELLE[mode];
  const [large, setLarge] = useState(0);
  // Pendant le geste, on montre la valeur visée. Elle n'est enregistrée qu'à la fin.
  const [visee, setVisee] = useState<number | null>(null);
  const v = borner(Math.round(visee ?? valeur), min);
  const k = Math.min(1, large / LARGEUR);

  const ligne = useRef<View>(null);
  const actuel = useRef({ valeur: v, min, k, vibre, onChange });
  actuel.current = { ...actuel.current, min, k, vibre, onChange };
  if (visee === null) actuel.current.valeur = v;

  const { geste, toucher, regler } = useMemo(() => {
    // `bord` : le bord gauche de la ligne dans la fenêtre, mesuré au début de chaque geste.
    let bord: number | null = null;
    let doigt = 0;
    let glisse = false;
    let finGlisse = 0;

    const viser = (n: number) => {
      if (n === actuel.current.valeur) return;
      actuel.current.valeur = n;
      setVisee(n);
      if (actuel.current.vibre) Haptics.selectionAsync();
    };
    const suivre = () => {
      if (bord !== null) viser(borner(Math.round(((doigt - bord) / (actuel.current.k || 1) - DEBUT - PLACE / 2) / PAS), actuel.current.min));
    };
    const enregistrer = () => {
      actuel.current.onChange(actuel.current.valeur);
      setVisee(null);
    };
    const mesurer = (ensuite: () => void) => {
      bord = null;
      ligne.current?.measureInWindow(x => { bord = x; suivre(); ensuite(); });
    };
    const finir = () => {
      glisse = false;
      finGlisse = Date.now();
      // Geste si rapide que la mesure n'est pas encore revenue : elle enregistrera elle-même.
      if (bord !== null) enregistrer();
    };

    const horizontal = (dx: number, dy: number) => Math.abs(dx) > 4 && Math.abs(dx) > Math.abs(dy);
    return {
      geste: PanResponder.create({
        // Un geste vertical reste à la page, qui défile. Un geste horizontal est pour le curseur.
        onMoveShouldSetPanResponder: (_, g) => horizontal(g.dx, g.dy),
        onMoveShouldSetPanResponderCapture: (_, g) => horizontal(g.dx, g.dy),
        onPanResponderGrant: (_, g) => {
          glisse = true;
          doigt = g.moveX || g.x0;
          mesurer(() => { if (!glisse) enregistrer(); });
        },
        onPanResponderMove: (_, g) => { doigt = g.moveX; suivre(); },
        onPanResponderTerminationRequest: () => false,
        onPanResponderRelease: finir,
        onPanResponderTerminate: finir,
      }).panHandlers,
      toucher: (x: number | undefined) => {
        // Le clavier et les lecteurs d'écran « touchent » sans position : ils ont leurs propres gestes.
        // Le navigateur envoie aussi un clic à la fin d'un glissement à la souris.
        if (!x || Date.now() - finGlisse < 300) return;
        doigt = x;
        mesurer(enregistrer);
      },
      regler: (n: number) => { viser(borner(n, actuel.current.min)); enregistrer(); },
    };
  }, []);

  // Sur le web, la page ne doit pas défiler non plus si le doigt descend en cours de route.
  const enGeste = visee !== null;
  useEffect(() => {
    if (Platform.OS !== 'web' || !enGeste) return;
    const bloquer = (e: Event) => { if (e.cancelable) e.preventDefault(); };
    document.addEventListener('touchmove', bloquer, { passive: false });
    return () => document.removeEventListener('touchmove', bloquer);
  }, [enGeste]);

  const x = DEBUT + PAS * v + PLACE / 2;
  const curseur = { x: (x - 24) * k, y: 8 * k, l: 48 * k, h: 70 * k };
  const nombre = text(24 * (k || 1), berryFonts.bouton);
  const mot = text(15.5 * (k || 1), berryFonts.bouton);
  const web = Platform.OS === 'web' && {
    onKeyDown: (e: { key: string; preventDefault: () => void }) => {
      const pas = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (pas) { e.preventDefault(); regler(v + pas); }
    },
  };

  return (
    <View style={styles.bloc} onLayout={e => setLarge(e.nativeEvent.layout.width)} {...geste}>
      <Pressable
        ref={ligne}
        accessibilityRole="adjustable"
        accessibilityLabel={question}
        accessibilityHint={`De ${gauche} à ${droite}`}
        accessibilityValue={{ min, max: MAX, now: v, text: `${v} sur ${MAX}` }}
        accessibilityActions={[{ name: 'increment', label: 'Augmenter' }, { name: 'decrement', label: 'Diminuer' }]}
        onAccessibilityAction={({ nativeEvent: { actionName } }) => {
          if (actionName === 'increment') regler(v + 1);
          if (actionName === 'decrement') regler(v - 1);
        }}
        aria-valuemin={min} aria-valuemax={MAX} aria-valuenow={v} aria-valuetext={`${v} sur ${MAX}`}
        onPress={e => toucher(e.nativeEvent?.pageX)}
        style={styles.ligne}
        {...web}
      >
        <Text style={[nombre, styles.nombre, { left: x * k - 30, color: couleurNombre ?? COULEUR_NOMBRE[mode] }]}>{v}</Text>
        <View style={[styles.dessins, { height: 86 * k, marginTop: nombre.lineHeight }]}>
          <Dessin source={dessins.support} x={0} y={0} l={LARGEUR * k} h={86 * k} />
          {dessins.barres.map((barre, i) => {
            const place = { x: (DEBUT + PAS * i + 2.35 + (i >= v ? PLACE : 0)) * k, y: 20 * k, l: 21 * k, h: 46 * k };
            return (
              <React.Fragment key={i}>
                <Dessin source={dessins.vide} {...place} visible={i >= v} />
                <Dessin source={barre} {...place} visible={i < v} />
              </React.Fragment>
            );
          })}
          <Dessin source={dessins.debut} {...curseur} visible={v === min} />
          <Dessin source={dessins.fin} {...curseur} visible={v === MAX} />
          <Dessin source={dessins.curseur} {...curseur} visible={v > min && v < MAX} />
        </View>
        <View style={styles.mots}>
          <Text style={[mot, styles.mot, { color: couleurMots ?? c.texte }]}>{gauche}</Text>
          <Text style={[mot, styles.mot, styles.motDroite, { color: couleurMots ?? c.texte }]}>{droite}</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { width: '100%', maxWidth: LARGEUR, alignSelf: 'center' },
  // Sur le web, le navigateur garde le défilement vertical et nous laisse le geste horizontal.
  ligne: { ...Platform.select({ web: { userSelect: 'none', touchAction: 'pan-y', cursor: 'pointer' } as object }) },
  nombre: { position: 'absolute', top: 0, width: 60, textAlign: 'center' },
  dessins: { pointerEvents: 'none' },
  dessin: { position: 'absolute' },
  mots: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingHorizontal: 8, marginTop: 5 },
  mot: { flexShrink: 1 },
  motDroite: { textAlign: 'right' },
});
