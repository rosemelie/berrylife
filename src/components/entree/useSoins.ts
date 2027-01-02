import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import type { Humeur } from './Cherie';
import type { ContenuBol } from './FenetreReglages';
import { BOLS, VERRES } from './objets';
import type { Point } from './ObjetAGlisser';

type Soin = 'manger' | 'boire' | 'pat';
type Phrase = Soin | 'coucou' | 'demande' | 'merci' | 'fin' | 'plusSoif';
export const NIVEAU_MAX = 3;

interface Options {
  bol: ContenuBol;
  sansAnimation: boolean;
  /** Trajet de l'objet, de sa place jusqu'à la bouche. */
  cuillereABouche: Point;
  verreABouche: Point;
  /** Après la fête, on peut recommencer. Sinon le bol est rangé. */
  enBoucle?: boolean;
  /** Sans animation, montrer quand même la cuillère à la bouche un instant. */
  montrerCuillere?: boolean;
  /** Rien à lui donner à manger : elle ne le demande pas. */
  sansDemande?: boolean;
  /** De 0 à 3, à mesure que Chérie est choyée. */
  onNiveau?: (niveau: number) => void;
  onCaresse?: (numero: number) => void;
  onFete?: () => void;
}

/** S'occuper de Chérie : la nourrir, lui donner à boire, la caresser. Même jeu dans les deux modes. */
export function useSoins({ bol, sansAnimation, cuillereABouche, verreABouche, enBoucle, montrerCuillere, sansDemande, onNiveau, onCaresse, onFete }: Options) {
  const plat = BOLS[bol];
  const [humeur, setHumeur] = useState<Humeur>('normal');
  const { cherie } = useTexteEntree();
  const [dite, setDite] = useState<{ phrase: Phrase; encore?: boolean }>({ phrase: 'coucou' });
  const setPhrase = (phrase: Phrase, encore = false) => setDite({ phrase, encore });
  const mots = cherie[dite.phrase];
  const phrase = (typeof mots === 'string' ? mots : mots[bol]) + (dite.encore ? ` ${cherie.encore}` : '');
  const [niveau, setNiveau] = useState(0);
  const [occupe, setOccupe] = useState(false);
  const [cuillereVide, setCuillereVide] = useState(false);
  const [cuillereEnBouche, setCuillereEnBouche] = useState(false);
  const [gorgees, setGorgees] = useState(0);
  const [invite, setInvite] = useState(false);
  const [fini, setFini] = useState(false);
  const [caresses, setCaresses] = useState(0);

  const cuillere = useRef(new Animated.ValueXY()).current;
  const verre = useRef(new Animated.ValueXY()).current;
  const penche = useRef(new Animated.Value(0)).current;
  // Les minuteurs lisent l'état du moment, pas celui de l'appui.
  const suivi = useRef({ niveau: 0, occupe: false, bu: false, caresse: false, caresses: 0 }).current;
  const minuteurCaresse = useRef<ReturnType<typeof setTimeout>>(undefined);
  const minuteurs = useRef(new Set<ReturnType<typeof setTimeout>>()).current;

  const plusTard = (agir: () => void, ms: number) => {
    const m = setTimeout(() => { minuteurs.delete(m); agir(); }, ms);
    minuteurs.add(m);
    return m;
  };
  useEffect(() => () => minuteurs.forEach(clearTimeout), [minuteurs]);
  // Au retour du mode Overstimulated, la scène recommence au matin.
  useEffect(() => { onNiveau?.(0); }, [onNiveau]);

  const occuper = (oui: boolean) => { suivi.occupe = oui; setOccupe(oui); };

  const intacte = niveau === 0 && !occupe;
  useEffect(() => {
    if (!intacte || sansDemande) return;
    const m = setTimeout(() => { setDite({ phrase: 'demande' }); setInvite(true); }, 8000);
    return () => { clearTimeout(m); setInvite(false); };
  }, [intacte, bol, sansDemande]);

  const bouger = (objet: Animated.ValueXY, toValue: { x: number; y: number }, duree: number, fini?: () => void) =>
    Animated.timing(objet, {
      toValue, duration: sansAnimation ? 0 : duree, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start(({ finished }) => { if (finished) fini?.(); });
  const repos = { x: 0, y: 0 };

  const remercier = (soin: Soin) => {
    const n = ++suivi.niveau;
    setNiveau(n);
    onNiveau?.(n);
    if (n < NIVEAU_MAX) {
      setHumeur('normal');
      setPhrase(soin, n !== 2);
      occuper(false);
      return;
    }
    occuper(true);
    setHumeur('content');
    setPhrase('merci');
    onFete?.();
    plusTard(() => setHumeur('normal'), 1700);
    plusTard(() => {
      setPhrase('fin');
      if (enBoucle) {
        Object.assign(suivi, { niveau: 0, bu: false, caresse: false, caresses: 0 });
        setNiveau(0);
      } else {
        setFini(true);
      }
      occuper(false);
    }, 1900);
  };

  const libre = () => !suivi.occupe && suivi.niveau < NIVEAU_MAX;

  const nourrir = (glisse: boolean) => {
    if (!libre()) return;
    occuper(true);
    const manger = () => {
      setCuillereVide(true);
      setHumeur('mange');
      bouger(cuillere, repos, 480, () => setCuillereVide(false));
      plusTard(() => remercier('manger'), 1150);
    };
    if (glisse) return manger();
    setHumeur('faim');
    if (sansAnimation) {
      if (montrerCuillere) {
        setCuillereEnBouche(true);
        cuillere.setValue(cuillereABouche);
      }
      plusTard(() => { setCuillereEnBouche(false); manger(); }, montrerCuillere ? 700 : 400);
    } else bouger(cuillere, cuillereABouche, 600, manger);
  };

  const abreuver = (glisse: boolean) => {
    if (!libre()) return;
    occuper(true);
    setHumeur('faim');
    const pencher = (toValue: number) =>
      Animated.timing(penche, { toValue, duration: sansAnimation ? 0 : 250, useNativeDriver: false }).start();
    bouger(verre, verreABouche, glisse ? 140 : 400, () => {
      if (!sansAnimation) pencher(38);
      plusTard(() => setGorgees(g => (g + 1) % VERRES.length), 220);
      plusTard(() => {
        pencher(0);
        setHumeur('mange');
        bouger(verre, repos, 480);
        plusTard(() => {
          if (!suivi.bu) {
            suivi.bu = true;
            remercier('boire');
          } else {
            setHumeur('normal');
            setPhrase('plusSoif');
            occuper(false);
          }
        }, 620);
      }, 1020);
    });
  };

  const caresser = () => {
    if (suivi.occupe) return;
    const n = ++suivi.caresses;
    setHumeur('pat');
    setCaresses(n);
    onCaresse?.(n);
    clearTimeout(minuteurCaresse.current);
    minuteurCaresse.current = plusTard(() => {
      if (suivi.occupe) return;
      if (suivi.caresses >= 2 && !suivi.caresse && suivi.niveau < NIVEAU_MAX) {
        suivi.caresse = true;
        remercier('pat');
      } else {
        setHumeur('normal');
      }
    }, 650);
  };

  return {
    plat, humeur, setHumeur, phrase, invite, fini, caresses, cuillere, verre, penche, cuillereVide, cuillereEnBouche, gorgees, nourrir, abreuver, caresser,
    actif: !occupe && niveau < NIVEAU_MAX,
  };
}
