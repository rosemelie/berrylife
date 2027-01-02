import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import type { TexteInscription } from '../../i18n/inscription';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Case, FORMES, Rangement, rangerPiece, toutRanger, viser } from './casesValise';
import { Choix } from './Champs';
import { A_GLISSER, auClavier, Eclats, Repere, Scene } from './Scene';
import { Piece, rangDe, VALISE } from './Valise';

const CASE = 40;
/** Le coin en haut à gauche de la grille, dans la valise. */
const GRILLE = { x: 35, y: 178 };
const PLANCHE = [[18, 496], [145, 496], [242, 496], [18, 578], [137, 578], [256, 578], [190, 678], [48, 660]];
/** Avec le bloc TCA, la dernière rangée se serre pour lui faire une place. */
const PLANCHE_TCA = [...PLANCHE.slice(0, 6), [232, 678], [112, 660], [24, 660]];
const SUR_PLANCHE = 0.88;
/** « Je préfère ne pas le dire » se range seul. */
const SEUL = 7;
const taille = (i: number) => ({ l: (Math.max(...FORMES[i].map(f => f[0])) + 1) * CASE, h: (Math.max(...FORMES[i].map(f => f[1])) + 1) * CASE });

interface Props {
  titre: string; options: Choix[]; nom: string;
  choisis: string[]; range: Rangement; onChange: (choisis: string[], range: Rangement) => void;
  t: TexteInscription;
}
interface Tenue { i: number; x: number; y: number; cible: Case | null }

/** La valise à remplir : on glisse les pièces, elles s'emboîtent où on veut. */
export function SceneValise({ titre, options, nom, choisis, range, onChange, t }: Props) {
  const immobile = useMouvementReduit();
  const [message, setMessage] = useState(t.glisseParle);
  const [tenue, setTenue] = useState<Tenue | null>(null);
  const [eclat, setEclat] = useState<{ n: number; x: number; y: number } | null>(null);
  // Des réponses données sans la valise (Overstimulated, grandes lettres) : on leur trouve une place.
  // Les pièces sont comptées par leur dessin, pas par leur place dans la liste.
  const noms = new Map(options.map(o => [rangDe(o.id), o]));
  const planche = options.some(o => o.id === 'tca') ? PLANCHE_TCA : PLANCHE;
  const m = useMemo(() => {
    const ids = options.filter(o => choisis.includes(o.id)).map(o => rangDe(o.id));
    const mis: Rangement = {};
    ids.forEach(i => { if (range[i]) mis[i] = range[i]; });
    const manque = ids.filter(i => !mis[i]);
    return manque.length ? toutRanger(manque, mis) ?? toutRanger(ids, {}) ?? mis : mis;
  }, [options.length, choisis, range]);

  const garder = (n: Rangement) => onChange(options.filter(o => n[rangDe(o.id)]).map(o => o.id), n);
  const poser = (i: number, vise: Case | null) => {
    let avant = m;
    if (i === SEUL) avant = {}; else if (m[SEUL]) { avant = { ...m }; delete avant[SEUL]; }
    const { m: n, pousse } = rangerPiece(i, avant, vise);
    garder(n);
    setMessage(i === SEUL ? t.pasGrave : pousse ? t.pousse : t.rangeFait);
    if (n[i] && !immobile) { const { l, h } = taille(i); setEclat(e => ({ n: (e?.n ?? 0) + 1, x: GRILLE.x + n[i][0] * CASE + l / 2, y: GRILLE.y + n[i][1] * CASE + h / 2 })); }
  };
  const sortir = (i: number) => { const n = { ...m }; delete n[i]; garder(n); setMessage(t.glisseParle); };
  const basculer = (i: number) => (m[i] ? sortir(i) : poser(i, null));
  /** La case visée par la pièce tenue, ou rien hors de la valise. */
  const viseCase = (i: number, x: number, y: number): Case | null => {
    const { l, h } = taille(i);
    const cx = x + l / 2, cy = y + h / 2;
    return cy > 150 && cy < 402 && cx > 0 && cx < 390 ? [(x - GRILLE.x) / CASE, (y - GRILLE.y) / CASE] : null;
  };
  const gestes: Gestes = {
    lever: () => setMessage(t.poseOu),
    bouger: (i, x, y) => setTenue({ i, x, y, cible: viseCase(i, x, y) }),
    lacher: (i, x, y) => { setTenue(null); const v = viseCase(i, x, y); if (v) poser(i, v); else sortir(i); },
    annuler: () => setTenue(null),
    basculer,
  };
  const actions = useRef(gestes);
  actions.current = gestes;

  const ombre = tenue?.cible ? viser(tenue.i, tenue.i === SEUL ? {} : Object.fromEntries(Object.entries(m).filter(([j]) => Number(j) !== SEUL)), tenue.cible) : null;
  return (
    <Scene titre={titre} aide={message}>
      {repere => (
        <>
          <Image source={VALISE.source} accessible={false} resizeMode="stretch" style={styles.valise} />
          <View style={styles.etiquette}>
            <Text numberOfLines={1} style={styles.petit}>{t.valise}</Text>
            <Text numberOfLines={1} style={[styles.nom, nom.length > 9 && styles.nomLong]}>{nom || t.moi}</Text>
          </View>
          {tenue && ombre?.ou && FORMES[tenue.i].map(([a, b]) => (
            <View key={`${a}${b}`} style={[styles.ombre, ombre.pousse && styles.ombrePousse, { left: GRILLE.x + (ombre.ou![0] + a) * CASE, top: GRILLE.y + (ombre.ou![1] + b) * CASE }]} />
          ))}
          <View accessibilityLabel={titre} style={styles.toutes}>
            {[...noms].map(([i, o]) => (
              <PieceAGlisser key={o.id} i={i} label={o.label} planche={planche[i]} ou={m[i]} tenue={tenue?.i === i ? tenue : null} repere={repere} actions={actions} />
            ))}
          </View>
          {eclat && <Eclats key={eclat.n} x={eclat.x} y={eclat.y} />}
        </>
      )}
    </Scene>
  );
}

interface Gestes {
  lever: () => void;
  bouger: (i: number, x: number, y: number) => void;
  lacher: (i: number, x: number, y: number) => void;
  annuler: () => void;
  basculer: (i: number) => void;
}

function PieceAGlisser({ i, label, planche, ou, tenue, repere, actions }: { i: number; label: string; planche: number[]; ou?: Case; tenue: Tenue | null; repere: Repere; actions: React.RefObject<Gestes> }) {
  const immobile = useMouvementReduit();
  const { l, h } = taille(i);
  const x = ou ? GRILLE.x + ou[0] * CASE : planche[0];
  const y = ou ? GRILLE.y + ou[1] * CASE : planche[1];
  const z = ou ? 1 : SUR_PLANCHE;
  const place = useRef({ x, y, z });
  place.current = { x, y, z };
  const v = useRef({ x: new Animated.Value(x), y: new Animated.Value(y), z: new Animated.Value(z) }).current;
  const enMain = !!tenue;
  useEffect(() => {
    if (enMain) return;
    const a = Animated.parallel(([[v.x, x], [v.y, y], [v.z, z]] as const).map(([valeur, toValue]) =>
      Animated.timing(valeur, { toValue, duration: immobile ? 0 : 200, easing: Easing.out(Easing.back(1.2)), useNativeDriver: false })));
    a.start();
    return () => a.stop();
  }, [enMain, x, y, z, immobile, v]);

  const prise = useMemo(() => {
    let leve = false;
    let prisA = { x: 0, y: 0 };
    let ici = { x: 0, y: 0 };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { leve = false; repere.mesurer(); },
      onPanResponderMove: (_, g) => {
        const p = repere.vers(g.moveX, g.moveY);
        if (!leve) {
          if (Math.hypot(g.dx, g.dy) < 6) return;
          leve = true;
          const d = repere.vers(g.x0, g.y0);
          prisA = { x: (d.x - place.current.x) / place.current.z, y: (d.y - place.current.y) / place.current.z };
          [v.x, v.y, v.z].forEach(a => a.stopAnimation());
          v.z.setValue(1.04);
          actions.current.lever();
        }
        // Au doigt, la pièce passe un peu au-dessus, pour rester visible.
        ici = { x: p.x - prisA.x, y: p.y - prisA.y - (repere.tactile() ? 34 : 0) };
        v.x.setValue(ici.x);
        v.y.setValue(ici.y);
        actions.current.bouger(i, ici.x, ici.y);
      },
      onPanResponderRelease: () => { if (leve) actions.current.lacher(i, ici.x, ici.y); else actions.current.basculer(i); leve = false; },
      onPanResponderTerminate: () => { leve = false; actions.current.annuler(); },
    }).panHandlers;
  }, [i, repere, actions, v]);

  return (
    <Animated.View
      {...auClavier(() => actions.current.basculer(i))}
      accessible accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked: !!ou }} aria-checked={!!ou}
      style={[styles.piece, enMain && styles.enMain, { width: l, height: h, transform: [{ translateX: v.x }, { translateY: v.y }, { scale: v.z }] }]}
    >
      <View style={styles.dessin}><Piece rang={i} label={label} echelle={1 / 3} police={15.5} /></View>
      {/* On attrape la vraie forme de la pièce, pas son carré. */}
      {FORMES[i].map(([a, b]) => <View key={`${a}${b}`} {...prise} style={[styles.case, A_GLISSER, { left: a * CASE - 2, top: b * CASE - 2 }]} />)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  valise: { position: 'absolute', left: 0, top: 0, width: 390, height: 420, pointerEvents: 'none' },
  etiquette: { position: 'absolute', left: 46, top: 58, width: 156, paddingVertical: 7, paddingHorizontal: 8, alignItems: 'center', borderRadius: 14, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}`, transform: [{ rotate: '-3deg' }], pointerEvents: 'none' },
  petit: { fontFamily: berryFonts.bouton, fontSize: 14, lineHeight: 18, color: c.secondaire },
  nom: { fontFamily: berryFonts.titre, fontSize: 21, lineHeight: 27, color: c.titre },
  nomLong: { fontSize: 16 },
  toutes: { position: 'absolute', left: 0, top: 0, width: 390, height: 762, pointerEvents: 'box-none' },
  piece: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left', pointerEvents: 'box-none' },
  enMain: { zIndex: 5, opacity: 0.94 },
  dessin: { position: 'absolute', left: -14, top: -14, pointerEvents: 'none' },
  case: { position: 'absolute', width: CASE + 4, height: CASE + 4 },
  ombre: { position: 'absolute', width: CASE, height: CASE, borderRadius: 9, borderWidth: 2, borderColor: 'rgba(91,62,151,.55)', backgroundColor: 'rgba(122,91,181,.34)', pointerEvents: 'none' },
  ombrePousse: { borderColor: 'rgba(185,117,15,.8)', backgroundColor: 'rgba(255,190,60,.45)' },
});
