import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Platform, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useStore } from '../../store/useStore';

interface Options {
  valeur: number;
  min: number;
  max: number;
  /** Appelé une fois, quand on relâche. */
  onChange: (valeur: number) => void;
  /** Transforme une place sur la ligne, depuis son bord gauche, en valeur. */
  enValeur: (x: number) => number;
}

/**
 * Les gestes d'un curseur : on le glisse, ou on touche un endroit de la ligne.
 * Un geste vertical fait défiler la page et ne change jamais la valeur.
 */
export function useCurseur({ valeur, min, max, onChange, enValeur }: Options) {
  const calm = useStore(s => s.overstimulatedMode);
  const vibre = useStore(s => s.hapticFeedback) && !calm && Platform.OS !== 'web';
  const borner = (n: number) => Math.max(min, Math.min(max, Math.round(n)));
  // Pendant le geste, on montre la valeur visée. Elle n'est enregistrée qu'à la fin.
  const [visee, setVisee] = useState<number | null>(null);
  const v = borner(visee ?? valeur);

  const ligne = useRef<View>(null);
  const actuel = useRef({ valeur: v, borner, enValeur, vibre, onChange });
  actuel.current = { ...actuel.current, borner, enValeur, vibre, onChange };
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
      if (bord !== null) viser(actuel.current.borner(actuel.current.enValeur(doigt - bord)));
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
      regler: (n: number) => { viser(actuel.current.borner(n)); enregistrer(); },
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

  return { v, ligne, geste, toucher, regler };
}
export type Curseur = ReturnType<typeof useCurseur>;
