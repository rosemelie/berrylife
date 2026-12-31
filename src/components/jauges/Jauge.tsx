import React from 'react';
import { Platform, StyleSheet } from 'react-native';
import { Image, Pressable, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { CORPS_MAX } from '../../data/chips';
import { DESSINS_ECHELLE } from '../boutons/dessinsEchelle';
import { imageNette } from '../boutons/imageNette';
import { Curseur, useCurseur } from '../boutons/useCurseur';
import { JAUGES } from './dessins';
import { EtatJauge, NOMS } from './useJauges';

/** Le dessin de la barre, à sa taille. Les cases se partagent 300 de large. */
const BARRE = { l: 320, h: 60, cases: 300, gauche: 9, haut: 10.5, caseH: 36 };

export interface TailleJauge {
  /** La barre : largeur, et `e` pour les hauteurs. */
  l: number;
  e: number;
  curseur: { l: number; h: number; haut: number };
  /** Les pansements : largeur, hauteur, et d'un début à l'autre. */
  pansement: { l: number; h: number; pas: number };
}

const gaucheDe = (t: TailleJauge) => (t.l * BARRE.gauche) / BARRE.l;
const casesDe = (t: TailleJauge) => (t.l * BARRE.cases) / BARRE.l;

/** Le curseur du corps, enregistré quand on relâche. */
export function useCurseurCorps(taille: TailleJauge) {
  const valeur = useStore(s => s.energyPhysical);
  const regler = useStore(s => s.setEnergyGauge);
  const place = taille.curseur.l;
  return useCurseur({
    valeur, min: 0, max: CORPS_MAX, onChange: n => regler('energyPhysical', n),
    enValeur: x => (x - gaucheDe(taille) - place / 2) / ((casesDe(taille) - place) / CORPS_MAX),
  });
}

/** Une barre de cases, ou quatre pansements pour la douleur. Le corps et la douleur se règlent dessus. */
export function Jauge({ etat, taille, curseur }: { etat: EtatJauge; taille: TailleJauge; curseur: Curseur }) {
  const reglerDouleur = useStore(s => s.setEnergyGauge);
  const { nom, pleines, total, valeur, cache } = etat;
  if (cache) return null;

  if (nom === 'douleur') {
    const { l, h, pas } = taille.pansement;
    const changer = (n: number) => reglerDouleur('energyPain', Math.max(0, Math.min(total, n)));
    const zone = Math.max(44, h);
    return (
      <View accessible accessibilityLabel={NOMS[nom]} {...reglage(etat, changer)} style={{ width: pas * (total - 1) + l, height: h }}>
        {rangs(total).map(i => (
          <Image key={i} source={imageNette(JAUGES.pansements[i < pleines ? 1 : 0])} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: i * pas, top: 0, width: l, height: h }} />
        ))}
        {rangs(total).map(i => (
          // Retoucher le dernier rempli l'enlève.
          <Pressable key={i} testID={`pansement-${i + 1}`} accessible={false} tabIndex={-1} aria-hidden onPress={() => changer(i + 1 === pleines ? i : i + 1)} style={{ position: 'absolute', left: i * pas - (pas - l) / 2, top: (h - zone) / 2, width: pas, height: zone }} />
        ))}
      </View>
    );
  }

  const corps = nom === 'corps';
  const place = corps ? taille.curseur.l : 0;
  const gauche = gaucheDe(taille);
  const pas = (casesDe(taille) - place) / total;
  const haute = BARRE.h * taille.e;
  const zone = Math.max(48, haute);
  return (
    <View
      ref={corps ? curseur.ligne : undefined} collapsable={false}
      {...(corps ? { ...reglage(etat, curseur.regler), ...curseur.geste } : { accessibilityRole: 'image' as const })}
      accessible accessibilityLabel={corps ? NOMS[nom] : `${NOMS[nom]}, ${valeur}`}
      style={[{ width: taille.l, height: haute }, corps && styles.glisse]}
    >
      <Image source={imageNette(JAUGES.barres[nom])} accessible={false} resizeMode="stretch" style={styles.fond} />
      {rangs(total).map(i => (
        <Image
          key={i} source={imageNette(i < pleines ? JAUGES.cases[nom] : JAUGES.caseVide)} accessible={false} resizeMode="stretch"
          style={{ position: 'absolute', left: gauche + i * pas + (i < pleines ? 0 : place), top: BARRE.haut * taille.e, width: pas, height: BARRE.caseH * taille.e }}
        />
      ))}
      {corps && <Poignee x={gauche + pleines * pas} taille={taille.curseur} bout={pleines === 0 ? 'debut' : pleines === total ? 'fin' : 'curseur'} />}
      {corps && (
        <Pressable
          testID="barre-corps" accessible={false} tabIndex={-1} aria-hidden onPress={ev => curseur.toucher(ev.nativeEvent?.pageX)}
          style={[styles.glisse, { position: 'absolute', left: 0, right: 0, top: (haute - zone) / 2, height: zone }]}
        />
      )}
    </View>
  );
}

const BOUTS = ['debut', 'curseur', 'fin'] as const;

/** Le petit curseur. Les trois dessins restent chargés : ils changent sans clignoter. */
function Poignee({ x, taille, bout }: { x: number; taille: TailleJauge['curseur']; bout: (typeof BOUTS)[number] }) {
  const { calm } = useBerryStyle();
  const dessins = DESSINS_ECHELLE[calm ? 'overstimulated' : 'normal'];
  return BOUTS.map(b => (
    <Image key={b} source={imageNette(dessins[b])} accessible={false} resizeMode="stretch" style={[styles.poignee, { left: x, top: taille.haut, width: taille.l, height: taille.h, opacity: b === bout ? 1 : 0 }]} />
  ));
}

const rangs = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Un vrai réglage : lecteurs d'écran, et flèches du clavier sur le web. */
const reglage = ({ pleines, total, valeur }: EtatJauge, changer: (n: number) => void) => ({
  accessibilityRole: 'adjustable' as const,
  accessibilityValue: { min: 0, max: total, now: pleines, text: valeur },
  'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': pleines, 'aria-valuetext': valeur,
  accessibilityActions: [{ name: 'increment', label: 'Augmenter' }, { name: 'decrement', label: 'Diminuer' }],
  onAccessibilityAction: ({ nativeEvent }: { nativeEvent: { actionName: string } }) => {
    if (nativeEvent.actionName === 'increment') changer(pleines + 1);
    if (nativeEvent.actionName === 'decrement') changer(pleines - 1);
  },
  ...(Platform.OS === 'web' && { tabIndex: 0 as const, onKeyDown: (ev: { key: string; preventDefault: () => void }) => {
    const pas = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
    if (pas) { ev.preventDefault(); changer(pleines + pas); }
  } }),
});

const styles = StyleSheet.create({
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  poignee: { position: 'absolute', pointerEvents: 'none' },
  // Sur le web, le navigateur garde le défilement vertical et nous laisse le geste horizontal.
  glisse: { ...Platform.select({ web: { userSelect: 'none', touchAction: 'pan-y', cursor: 'pointer' } as object }) },
});
