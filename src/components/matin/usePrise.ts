import { useMemo, useRef } from 'react';
import { PanResponder, Platform } from 'react-native';

export interface GestesPrise {
  /** Position du doigt dans la fenêtre. */
  prendre: (id: string, x: number, y: number) => void;
  bouger: (x: number, y: number) => void;
  poser: () => void;
  lacher: () => void;
}

const BOUGE = 8;

/**
 * Prendre un aliment avec le doigt. `maintien` : temps d'appui avant de le tenir, pour laisser la liste défiler ;
 * sans lui, on le tient dès que le doigt bouge.
 */
export function usePrise(id: string, gestes: GestesPrise, onAppui: () => void, maintien = 0, bloque = false) {
  const actuel = useRef({ gestes, onAppui, bloque });
  actuel.current = { gestes, onAppui, bloque };
  /** Sur le web, un clic suit le geste : il ne doit pas compter en plus. */
  const vientDeGlisser = useRef(false);

  const panHandlers = useMemo(() => {
    let minuteur: ReturnType<typeof setTimeout> | undefined;
    let tenue = false;
    let bouge = false;
    const prendre = (x: number, y: number) => {
      if (actuel.current.bloque) return;
      tenue = true;
      vientDeGlisser.current = true;
      actuel.current.gestes.prendre(id, x, y);
    };
    const fin = () => { clearTimeout(minuteur); const avant = tenue; tenue = false; return avant; };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => !!maintien && !tenue,
      onShouldBlockNativeResponder: () => !maintien,
      onPanResponderGrant: (_, g) => {
        bouge = false;
        vientDeGlisser.current = false;
        clearTimeout(minuteur);
        if (maintien) minuteur = setTimeout(() => prendre(g.x0, g.y0), maintien);
      },
      onPanResponderMove: (_, g) => {
        if (tenue) return actuel.current.gestes.bouger(g.moveX, g.moveY);
        if (Math.hypot(g.dx, g.dy) < BOUGE) return;
        bouge = true;
        clearTimeout(minuteur);
        if (!maintien) prendre(g.moveX, g.moveY);
      },
      onPanResponderRelease: () => {
        if (fin()) return actuel.current.gestes.poser();
        if (!bouge && (Platform.OS !== 'web' || !maintien)) actuel.current.onAppui();
      },
      onPanResponderTerminate: () => { if (fin()) actuel.current.gestes.lacher(); },
    }).panHandlers;
  }, [id, maintien]);

  return { panHandlers, vientDeGlisser };
}
