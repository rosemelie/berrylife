import React, { useState } from 'react';
import { ImageSourcePropType, Platform, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { COULEUR_NOMBRE, DESSINS_ECHELLE } from './dessinsEchelle';
import { imageNette } from './imageNette';
import { useCurseur } from './useCurseur';

const MAX = 10;
const LARGEUR = 345;
const DEBUT = 17;
const PAS = 25.7;
/** Place laissée au curseur entre deux barres. */
const PLACE = 54;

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
  const mode = calm ? 'overstimulated' : 'normal';
  const dessins = DESSINS_ECHELLE[mode];
  const [large, setLarge] = useState(0);
  const k = Math.min(1, large / LARGEUR);
  const { v, ligne, geste, toucher, regler } = useCurseur({
    valeur, min, max: MAX, onChange, enValeur: x => (x / (k || 1) - DEBUT - PLACE / 2) / PAS,
  });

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
