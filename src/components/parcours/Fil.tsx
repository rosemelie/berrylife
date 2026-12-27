import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { Cherie, Humeur } from '../entree/Cherie';
import { ZoneCaresse } from '../entree/objets';

export const LAINE = '#CF4450';
/** Le fil descend à cette distance du bord ; les listes y accrochent leurs ronds. */
export const X_FIL = 22;
const trait = { stroke: LAINE, strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const;

const tracer = (n: number, point: (i: number) => [number, number]) =>
  Array.from({ length: n + 1 }, (_, i) => point(i)).map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

/** Le fil de laine, en ligne presque droite. Il prend toute la place de son parent. */
export function LigneDeFil({ debout }: { debout?: boolean }) {
  const [t, setT] = useState({ l: 0, h: 0 });
  const long = debout ? t.h : t.l;
  const milieu = (debout ? t.l : t.h) / 2;
  const d = tracer(Math.ceil(long / 12), i => {
    const a = Math.min(long, i * 12);
    const b = milieu + 3 * Math.sin(a / 34) * Math.min(1, (long - a) / 40);
    return debout ? [b, a] : [a, b];
  });
  return (
    <View style={styles.plein} onLayout={({ nativeEvent: { layout } }) => setT({ l: layout.width, h: layout.height })}>
      {long > 0 && <Svg width={t.l} height={t.h}><Path d={d} {...trait} /></Svg>}
    </View>
  );
}

/** Où on en est : le fil avance, les pointillés montrent ce qui reste. */
export function FilDeProgres({ largeur, part, label }: { largeur: number; part: number; label: string }) {
  const y = (x: number) => 14 + 4 * Math.sin(x / 26);
  const chemin = (de: number, a: number) => tracer(Math.max(1, Math.ceil((a - de) / 6)), i => { const x = Math.min(a, de + i * 6); return [x, y(x)]; });
  const la = 8 + (largeur - 16) * part;
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={label} style={{ width: largeur, height: 28 }}>
      <Svg width={largeur} height={28}>
        {part < 1 && <Path d={chemin(la, largeur - 8)} {...trait} stroke="#EFC4CB" strokeDasharray="1 11" />}
        <Path d={chemin(0, la)} {...trait} />
        <Circle cx={la} cy={y(la)} r={7} fill={LAINE} />
      </Svg>
    </View>
  );
}

/** Chérie et sa pelote, dans la place qui reste en bas de la page. */
export function SceneFil({ humeur = 'normal' }: { humeur?: Humeur }) {
  const immobile = useMouvementReduit();
  const [t, setT] = useState({ l: 0, h: 0 });
  const [caresses, setCaresses] = useState(0);
  const sol = t.h - 10;
  const h = Math.min(sol - 8, 240);
  const l = h * 0.7;
  const r = h * 0.18;
  const pelote = { x: X_FIL + 40 + r, y: sol - r };
  const x = Math.min(t.l * 0.74, t.l - l / 2 - 4);
  const main = { x: x - l * 0.3, y: sol - h * 0.15 };
  const assez = h >= 96;
  return (
    <View style={styles.scene} onLayout={({ nativeEvent: { layout } }) => setT({ l: layout.width, h: layout.height })}>
      {t.h > 0 && (
        <Svg width={t.l} height={t.h} style={styles.plein}>
          {assez ? (
            <>
              <Ellipse cx={pelote.x} cy={sol} rx={r * 1.15} ry={5} fill="#EBDDD8" />
              <Ellipse cx={x} cy={sol} rx={l * 0.42} ry={6} fill="#EBDDD8" />
              <Path d={`M${X_FIL} 0C${X_FIL - 8} ${t.h * 0.3} ${X_FIL - 8} ${pelote.y - r} ${pelote.x} ${pelote.y - r + 2}`} {...trait} />
              <Circle cx={pelote.x} cy={pelote.y} r={r} fill={LAINE} />
              <Path
                transform={`translate(${pelote.x} ${pelote.y}) scale(${r / 38})`}
                d="M-30 -18Q-2 -26 24 -26M-35 -6Q-6 -18 33 -14M-20 30Q-24 4 0 -14M-6 36Q-12 12 14 -11M10 35Q4 16 28 -8M24 27Q18 16 36 2"
                stroke="#F3A9AF" strokeWidth={3} strokeLinecap="round" fill="none"
              />
              <Path d={`M${pelote.x + r * 0.5} ${sol - 3}C${pelote.x + r * 1.6} ${sol + 8} ${main.x - 26} ${sol + 6} ${main.x} ${main.y}`} {...trait} />
            </>
          ) : <Path d={`M${X_FIL} 0L${X_FIL} ${t.h}`} {...trait} />}
        </Svg>
      )}
      {assez && (
        <View style={{ position: 'absolute', left: x - l / 2, top: sol - h, width: l, height: h }}>
          <Cherie humeur={caresses % 2 ? 'pat' : humeur} caresses={caresses} sansAnimation={immobile} largeur={l} hauteur={h} />
          <ZoneCaresse style={styles.tete} pas={60} onCaresse={() => { setCaresses(n => n + 1); setTimeout(() => setCaresses(n => n + 1), 900); }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  plein: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  scene: { flexGrow: 1, flexBasis: 0, minHeight: 24, alignSelf: 'stretch' },
  tete: { position: 'absolute', left: 0, right: 0, top: 0, height: '58%' },
});
