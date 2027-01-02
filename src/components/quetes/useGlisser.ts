import { RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, NativeScrollEvent, NativeSyntheticEvent, Platform, ScrollView, View } from 'react-native';
import { Onglet, Quete } from './types';

interface Cadre { x: number; y: number; l: number; h: number }
export interface EnMain { quete: Quete; depuis: Onglet; gauche: number; largeur: number }
export type Glisser = ReturnType<typeof useGlisser>['geste'];

/** Autour d'un onglet, on accepte aussi de poser un peu à côté. */
const MARGE = 14;
/** Place gardée au-dessus des onglets quand la page remonte pour les montrer. */
const HAUT = 90;

const mesurer = (vue: View | null) => new Promise<Cadre | null>(donner => {
  if (!vue) return donner(null);
  vue.measureInWindow((x, y, l, h) => donner({ x, y, l, h }));
});

/** Maintenir une quête, puis la poser dans un onglet du carnet. */
export function useGlisser(deposer: (q: Quete, depuis: Onglet, vers: Onglet) => void) {
  const page = useRef<View>(null);
  const defilement = useRef<ScrollView>(null);
  const onglets = useRef<Partial<Record<Onglet, View | null>>>({});
  const position = useRef(new Animated.Value(0)).current;
  const decale = useRef(0);
  const zones = useRef<[Onglet, Cadre][]>([]);
  const depart = useRef(0);
  const tenue = useRef<{ quete: Quete; depuis: Onglet } | null>(null);
  const survolee = useRef<Onglet | null>(null);
  const [enMain, setEnMain] = useState<EnMain | null>(null);
  const [survol, setSurvol] = useState<Onglet | null>(null);
  const action = useRef(deposer);
  action.current = deposer;

  // Le navigateur prendrait sinon le geste pour un défilement ou un appui long.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const bloquer = (e: Event) => { if (tenue.current) e.preventDefault(); };
    document.addEventListener('touchmove', bloquer, { passive: false });
    document.addEventListener('contextmenu', bloquer);
    return () => { document.removeEventListener('touchmove', bloquer); document.removeEventListener('contextmenu', bloquer); };
  }, []);

  const geste = useMemo(() => {
    const viser = (vers: Onglet | null) => { if (vers !== survolee.current) { survolee.current = vers; setSurvol(vers); } };
    const lacher = () => { tenue.current = null; viser(null); setEnMain(null); };
    return {
      page, defilement, position,
      cadre: (id: Onglet) => (vue: View | null) => { onglets.current[id] = vue; },
      onScroll: (e: NativeSyntheticEvent<NativeScrollEvent>) => { decale.current = e.nativeEvent.contentOffset.y; },
      async prendre(quete: Quete, depuis: Onglet, ligne: RefObject<View | null>) {
        const prise = { quete, depuis };
        tenue.current = prise;
        const ids: Onglet[] = ['faire', 'coince', 'finies'];
        const [fond, place, ...cadres] = await Promise.all([page.current, ligne.current, ...ids.map(id => onglets.current[id] ?? null)].map(mesurer));
        if (tenue.current !== prise || !fond || !place) return;
        // Sur petit écran, les onglets sont parfois plus haut que l'écran : on les ramène.
        const ecart = (cadres[0]?.y ?? 0) - fond.y;
        // Déjà visibles, ou accrochés en haut : rien ne bouge.
        const trop = ecart >= -1 ? 0 : ecart - HAUT;
        const remonte = Math.min(decale.current, -trop);
        if (remonte > 0) defilement.current?.scrollTo({ y: decale.current - remonte, animated: false });
        zones.current = ids.flatMap((id, i) => { const c = cadres[i]; return c ? [[id, { ...c, y: c.y + remonte }] as [Onglet, Cadre]] : []; });
        depart.current = place.y - fond.y;
        position.setValue(depart.current);
        setEnMain({ quete, depuis, gauche: place.x - fond.x, largeur: place.l });
      },
      bouger(dy: number, x: number, y: number) {
        position.setValue(depart.current + dy);
        const sous = zones.current.find(([, c]) => x > c.x && x < c.x + c.l && y > c.y - MARGE && y < c.y + c.h + MARGE);
        viser(sous && sous[0] !== tenue.current?.depuis ? sous[0] : null);
      },
      poser() {
        const prise = tenue.current;
        const vers = survolee.current;
        lacher();
        if (prise && vers) action.current(prise.quete, prise.depuis, vers);
      },
      lacher,
    };
  }, [position]);

  // `geste` ne change jamais : un glissement en cours garde les mêmes fonctions.
  return { geste, enMain, survol };
}
