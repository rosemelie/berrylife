import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useStore } from '../../store/useStore';
import { Cherie } from '../entree/Cherie';
import { ZoneCaresse } from '../entree/objets';

export const LAINE = '#CF424E';
type Point = [number, number];
interface Cadre { x: number; y: number; l: number; h: number; cx: number; cy: number; b: number }

/** Par où passe le fil : ce que la page lui donne à suivre. */
export type Trajet = 'libre' | 'champ' | 'roues' | 'accord' | 'corde' | 'perles' | 'lecture' | 'ouiNon' | 'maison' | 'ronds' | 'compagnon' | 'bandes';

/** Les marges de la maquette, plus serrées sur un petit écran ou avec de grandes lettres. */
export function useEspace() {
  const { height } = useTaillePage();
  const grandes = useStore(s => s.textSize === 'L' || s.textSize === 'XL');
  const f = Math.max(0.2, Math.min(1.25, (height - 520) / 324)) * (grandes ? 0.5 : 1);
  return (n: number) => Math.round(n * f);
}

const Prises = createContext<{ poser: (cle: string, vue: View | null) => void; mesurer: () => void } | null>(null);

/** Un endroit où le fil passe : à étaler sur une View. Hors d'Overstimulated, ne fait rien. */
export function usePrise(cle: string) {
  const prises = useContext(Prises);
  const ref = useCallback((vue: View | null) => { prises?.poser(cle, vue); }, [prises, cle]);
  return { ref, onLayout: prises?.mesurer };
}
/** La même chose, pour les éléments d'une liste. */
export function Prise({ cle, children, ...reste }: { cle: string } & React.ComponentProps<typeof View>) {
  return <View {...reste} {...usePrise(cle)}>{children}</View>;
}

/** Un fil presque droit, de haut en bas, pour les pages qui n'ont pas de trajet. */
export function LigneDeFil() {
  const [t, setT] = useState({ l: 0, h: 0 });
  const n = Math.ceil(t.h / 12);
  const d = Array.from({ length: n + 1 }, (_, i) => { const y = Math.min(t.h, i * 12); return `${i ? 'L' : 'M'}${(t.l / 2 + 3 * Math.sin(y / 34)).toFixed(1)} ${y}`; }).join('');
  return (
    <View style={styles.plein} onLayout={({ nativeEvent: { layout } }) => setT({ l: layout.width, h: layout.height })}>
      {t.h > 0 && <Svg width={t.l} height={t.h}><Path d={d} stroke={LAINE} strokeWidth={4.5} strokeLinecap="round" fill="none" /></Svg>}
    </View>
  );
}

const lisser = (p: Point[]) => p.slice(1).reduce((d, c, i) => {
  const b = p[i];
  const a = p[i - 1] ?? b;
  const e = p[i + 2] ?? c;
  const l = Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.36;
  const vers = (u: Point, w: Point, sens: number): Point => { const n = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1; return [((w[0] - u[0]) / n) * l * sens, ((w[1] - u[1]) / n) * l * sens]; };
  const [m, n] = [vers(a, c, 1), vers(b, e, -1)];
  return `${d}C${[b[0] + m[0], b[1] + m[1], c[0] + n[0], c[1] + n[1], c[0], c[1]].map(v => v.toFixed(1)).join(' ')}`;
}, `M${p[0].map(v => v.toFixed(1)).join(' ')}`);

const BRINS = [
  [[-0.62, -0.62], [0.1, -0.92], [0.78, -0.38]], [[-0.86, -0.3], [0.05, -0.72], [0.9, -0.05]], [[-0.93, 0.06], [-0.1, -0.42], [0.55, -0.08]],
  [[-0.5, 0.78], [-0.5, 0.02], [0.62, -0.02]], [[-0.05, 0.93], [-0.1, 0.3], [0.86, 0.22]], [[0.42, 0.82], [0.4, 0.52], [0.8, 0.45]],
];
interface Boule { x: number; y: number; r: number; s: number }
function Pelote({ x, y, r, s }: Boule) {
  const w = ([a, b]: number[]) => `${(x + s * a * r).toFixed(1)} ${(y + b * r).toFixed(1)}`;
  return (
    <>
      <Ellipse cx={x} cy={y + r} rx={r * 0.95} ry={r * 0.15} fill="#46151C" opacity={0.1} />
      <Circle cx={x} cy={y} r={r} fill={LAINE} />
      <Path d={BRINS.map(([a, b, d]) => `M${w(a)}Q${w(b)} ${w(d)}`).join('')} stroke="#EFA3A8" strokeWidth={Math.max(2.4, r * 0.068)} strokeLinecap="round" fill="none" />
    </>
  );
}

interface Mesure { trajet: Trajet; prises: Record<string, Cadre>; l: number; h: number }
interface Dessin { fil: string; reste: string; bout?: Point; pelote?: Boule; scene?: { x: number; y: number; l: number; h: number; sol: number; main: Point; brin: string } }

/** Le chemin de la maquette, dessiné autour de ce qui est vraiment sur la page. */
function tracer({ trajet, prises, l: W, h: H }: Mesure, haut: number, part?: number): Dessin {
  const suite = (nom: string) => Object.keys(prises).filter(k => k.startsWith(nom)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map(k => prises[k]);
  const place = prises.place ?? { y: H - 40, b: H };
  const sol = place.b - 14;
  const lune = haut + 31;
  const P: Point[] = [];
  let reste = '';
  let bout: Point | undefined;
  if (part !== undefined) {
    const [x0, x1] = [62, W - 76];
    const t = x0 + (x1 - x0) * part;
    const onde = (x: number) => lune + 5 * Math.sin((x - x0) / 13);
    for (let x = t; x > x0; x -= 10) P.push([x, onde(x)]);
    bout = [t, onde(t)];
    const apres: Point[] = [];
    for (let x = t + 13; x <= x1; x += 13) apres.push([x, onde(x)]);
    if (apres.length > 1) reste = lisser(apres);
  }
  P.push([31, lune], [17, lune + 47]);
  // G : le long du bord gauche. D : le long du bord droit.
  const G = (y: number) => { P.push([10 + (P.length % 2 ? 2 : -2), y]); };
  const D = (y: number) => { P.push([W - 12 + (P.length % 2 ? 2 : -3), y]); };
  const droite = (y: number, ...plus: number[]) => plus.forEach(n => D(y + n));
  const perles = (L: Cadre[], vague: number) => {
    P.push([13, L[0].cy - 40]);
    L.forEach((b, i) => { if (i) P.push([b.cx + (i % 2 ? vague : -vague), (L[i - 1].cy + b.cy) / 2]); P.push([b.cx, b.cy]); });
  };
  let cote: 'g' | 'd' = 'g';
  let fin: 'pelote' | 'petite' | 'coin' | 'bouton' = 'pelote';
  const points = suite('point');
  const [a, b] = points;
  if (!a) { if (trajet === 'compagnon') fin = 'coin'; G(lune + 169); G(Math.min(sol - 60, lune + 299)); }
  else if (trajet === 'champ') {
    const y = a.b;
    const pas = (W - 96) / 6;
    G(y - 60);
    P.push([20, y - 26], [48, y]);
    for (let i = 1; i < 6; i++) P.push([48 + i * pas, y + (i % 2 ? 2.5 : -2.5)]);
    P.push([W - 48, y]);
    droite(y, 44, 110);
    cote = 'd';
  } else if (trajet === 'roues') {
    const der = points[points.length - 1];
    G(a.cy - 80);
    P.push([13, a.cy - 20], [a.x + 30, a.cy], [(a.x + der.x + der.l) / 2, a.cy], [der.x + der.l - 30, a.cy]);
    droite(a.cy, 44, 125);
    cote = 'd';
  } else if (trajet === 'accord') {
    perles(points, 4);
    G(points[points.length - 1].cy + 70);
  } else if (trajet === 'perles') { perles(points, 7); fin = 'petite'; }
  else if (trajet === 'corde') {
    const rang = (y: number): Point[] => [[30, y], [W * 0.29, y + 13], [W / 2, y + 18], [W * 0.71, y + 13], [W - 30, y]];
    points.forEach(({ y }, i) => {
      P.push(i % 2 ? [W - 16, y - 20] : [12, y - (i ? 20 : 40)], ...(i % 2 ? rang(y).reverse() : rang(y)), i % 2 ? [11, y + 38] : [W - 11, y + 38]);
    });
    D(points[points.length - 1].y + 104);
    cote = 'd';
  } else if (trajet === 'lecture' && b) {
    G(a.y - 10);
    P.push([a.x + 20, a.cy], [a.x + a.l - 20, a.cy]);
    D((a.cy + b.cy) / 2);
    P.push([b.x + b.l - 20, b.cy], [b.x + 20, b.cy]);
    G(b.cy + 70);
  } else if (trajet === 'ouiNon' && b) {
    G(a.y - 40);
    P.push([14, a.y + 10], [a.x + 20, a.cy], [a.cx, a.cy], [(a.cx + b.cx) / 2, a.cy + 5], [b.cx, b.cy], [b.x + b.l - 20, b.cy]);
    droite(b.cy, 66, 130);
    cote = 'd';
  } else if (trajet === 'maison') {
    const y = a.b - a.h * 0.07;
    G(lune + 129);
    G(y - 110);
    P.push([26, y - 20], [W / 2 - 105, y], [W / 2 + 105, y]);
    D(y + 50);
    fin = 'bouton';
  } else if (trajet === 'ronds') {
    G(lune + 169);
    P.push([20, a.cy - 40]);
    points.forEach((r, i) => { if (i) P.push([(points[i - 1].cx + r.cx) / 2, r.cy + 6]); P.push([r.cx, r.cy]); });
    droite(a.cy, 52, 130);
    cote = 'd';
  } else if (trajet === 'bandes') {
    P.push([14, a.y - 40], [40, a.y + 4]);
    points.forEach((r, i) => P.push([i % 2 ? 48 : 40, r.b + 3]));
    P.push([13, points[points.length - 1].b + 34], [12, H - 30]);
    fin = 'bouton';
  }

  const dernier = () => P[P.length - 1];
  const arriver = ({ x, y, r, s }: Boule) => {
    if (y - r - dernier()[1] > 90) P.push([dernier()[0] + (s > 0 ? -2 : 2), y - r - 44]);
    P.push([x - s * r * 1.02, y - r * 1.12], [x - s * r * 0.1, y - r + 2.5], [x + s * r * 0.66, y - r * 0.7], [x + s * r * 0.94, y - r * 0.2]);
  };
  const libre = sol - place.y;
  if (fin === 'pelote' && libre < 120) fin = 'coin';
  if (fin === 'pelote') {
    const h = Math.min(236, libre - 6);
    const l = (h * 254) / 362;
    const s = cote === 'g' ? 1 : -1;
    const r = Math.max(24, h * 0.225);
    const milieu = W / 2 + s * h * 0.36;
    const pelote = { x: W / 2 - s * h * 0.42, y: sol - r, r, s };
    const main: Point = [milieu + s * l * -0.23, sol - h * 0.138];
    arriver(pelote);
    const brin = lisser([[pelote.x + s * r * 0.5, pelote.y + r * 0.55], [pelote.x + s * r * 1.05, sol - 3], [(pelote.x + s * r * 1.1 + main[0]) / 2, sol + 3], [main[0] - s * h * 0.075, sol - h * 0.05], main]);
    return { fil: lisser(P), reste, bout, pelote, scene: { x: milieu - l / 2, y: sol - h, l, h, sol, main, brin } };
  }
  if (fin === 'bouton') {
    const x = dernier()[0] > W / 2 ? 1 : -1;
    P.push([Math.min(dernier()[0], W - 30), H - 6], [W / 2 + x * 104, H + 26]);
    return { fil: lisser(P), reste, bout };
  }
  const r = fin === 'coin' ? 24 : 19;
  const lien = prises.lien;
  const pelote = { x: fin === 'coin' ? 44 : (a?.cx ?? 48) + 64, y: lien ? Math.min(sol - r + 4, lien.cy) : sol - r, r, s: 1 };
  if (fin === 'coin') arriver(pelote);
  else {
    const [x, y] = dernier();
    P.push([x + 4, Math.max(y + 18, pelote.y - 14)], [pelote.x - r - 10, pelote.y + r * 0.5], [pelote.x - r * 0.4, pelote.y + r * 0.5]);
  }
  return { fil: lisser(P), reste, bout, pelote };
}

/** La page Overstimulated : le fil part du bouton, suit la page et arrive à la pelote de Chérie. */
export function PageFil({ trajet, haut, part, label, children }: { trajet: Trajet; haut: number; part?: number; label?: string; children: React.ReactNode }) {
  const page = useRef<View>(null);
  const vues = useRef(new Map<string, View>()).current;
  const [mesure, setMesure] = useState<Mesure>();
  const actuel = useRef(trajet);
  actuel.current = trajet;

  const prises = useMemo(() => {
    let attente: ReturnType<typeof requestAnimationFrame> | undefined;
    const mesurer = () => {
      if (attente !== undefined) return;
      attente = requestAnimationFrame(() => {
        attente = undefined;
        const socle = page.current;
        if (!socle) return;
        const noms = [...vues.keys()];
        const lus: Record<string, Cadre> = {};
        let restants = noms.length;
        const fini = () => {
          if (--restants > 0) return;
          socle.measure((_x, _y, l, h) => {
            const m = { trajet: actuel.current, prises: lus, l, h };
            if (l > 0) setMesure(avant => (JSON.stringify(avant) === JSON.stringify(m) ? avant : m));
          });
        };
        const arrondi = (n: number) => Math.round(n * 2) / 2;
        noms.forEach(nom => {
          const vue = vues.get(nom);
          if (!vue) { fini(); return; }
          vue.measureLayout(socle, (x, y, l, h) => { lus[nom] = { x: arrondi(x), y: arrondi(y), l: arrondi(l), h: arrondi(h), cx: arrondi(x + l / 2), cy: arrondi(y + h / 2), b: arrondi(y + h) }; fini(); }, fini);
        });
      });
    };
    return { poser: (cle: string, vue: View | null) => { if (vue) vues.set(cle, vue); else vues.delete(cle); mesurer(); }, mesurer };
  }, [vues]);
  // Un titre plus long pousse le reste sans changer sa taille : on remesure à chaque rendu.
  useEffect(prises.mesurer);

  const d = mesure && tracer(mesure, haut, part);
  const trait = { stroke: LAINE, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;
  return (
    <Prises.Provider value={prises}>
      <View ref={page} onLayout={prises.mesurer} style={styles.page}>
        {d && mesure && (
          <Svg width={mesure.l} height={mesure.h} style={styles.fil}>
            {!!d.reste && <Path d={d.reste} stroke="#EDB9C4" strokeWidth={4} strokeLinecap="round" strokeDasharray="0.1 11" fill="none" />}
            <Path d={d.fil} {...trait} />
            {/* Les petits poils de la laine. */}
            <Path d={d.fil} {...trait} strokeLinecap="butt" strokeWidth={6.6} strokeDasharray="1.6 3.1 2.4 4.3" />
            {d.bout && <Circle cx={d.bout[0]} cy={d.bout[1]} r={7.5} fill={LAINE} />}
            {d.scene && <Path d={d.scene.brin} {...trait} />}
            {d.pelote && <Pelote {...d.pelote} />}
            {d.scene && <Ellipse cx={d.scene.x + d.scene.l / 2} cy={d.scene.sol - 1} rx={d.scene.l * 0.42} ry={d.scene.h * 0.036} fill="#46151C" opacity={0.1} />}
          </Svg>
        )}
        {label && <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={[styles.progres, { top: haut + 16 }]} />}
        {children}
        {d?.scene && <CherieAuFil {...d.scene} />}
      </View>
    </Prises.Provider>
  );
}

/** Chérie tient le bout du fil. On peut lui caresser la tête. */
function CherieAuFil({ x, y, l, h, main }: NonNullable<Dessin['scene']>) {
  const immobile = useMouvementReduit();
  const [caresses, setCaresses] = useState(0);
  return (
    <View style={[styles.cherie, styles.traverse, { left: x, top: y, width: l, height: h }]}>
      {/* Seule sa tête prend les caresses : le dessin déborde et ne doit pas bloquer une réponse. */}
      <View style={styles.sansAppui}><Cherie humeur={caresses % 2 ? 'normal' : 'pat'} caresses={caresses} sansAnimation={immobile} largeur={l} hauteur={h} /></View>
      <Svg width={l} height={h} style={styles.fil}>
        <Path d={`M${main[0] - x - h * 0.04} ${main[1] - y}q${h * 0.04} ${h * 0.028} ${h * 0.08} 0`} stroke={LAINE} strokeWidth={5} strokeLinecap="round" fill="none" />
      </Svg>
      <ZoneCaresse style={styles.tete} pas={60} onCaresse={() => { setCaresses(n => n + 1); setTimeout(() => setCaresses(n => n + 1), 900); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  page: { flexGrow: 1, width: '100%' },
  fil: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
  progres: { position: 'absolute', left: 62, right: 76, height: 30, pointerEvents: 'none' },
  sansAppui: { pointerEvents: 'none' },
  traverse: { pointerEvents: 'box-none' },
  cherie: { position: 'absolute' },
  tete: { position: 'absolute', left: 0, right: 0, top: 0, height: '58%' },
});
