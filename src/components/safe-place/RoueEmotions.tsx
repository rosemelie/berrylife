import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../../nuit/rn';
import { EmotionRoue, NOMS_ROUE } from '../../data/roue-emotions';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { COMPAGNONS_BULLE } from '../boutons/visuels';
import { useMesures } from '../mondes/Cadre';
import { BARRES, BILLES, ETOILES, TIP } from './dessins';
import { WHEEL_EMOS } from './donneesEmotions';
import { Carte, Lien, useMotEntier } from './Elements';
import { Lune } from './Lune';
import { joli, NUIT } from './PageViolette';
import { Roue } from './useRoue';

/** La couleur de chaque bille. */
const COULEURS: Record<EmotionRoue, string> = {
  joie: '#FFD75E', tristesse: '#90B4EE', degout: '#A6D77D', peur: '#C6A6EE', colere: '#F58B8F', anxiete: '#FFB86A',
  envie: '#BFE18A', ennui: '#B9C0DC', embarras: '#F7A9C8', confiance: '#8FD7C1', surprise: '#FEC989', calme: '#A9DCF0',
};
/** Sur le croquis, la scène va de 178 à 562. */
const HAUT = 178;
const SCENE = { l: 390, h: 384 };
const CENTRE = { x: 195, y: 358 - HAUT };
const OVALE = { x: 149, y: 158 };

const carre = (k: number, x: number, y: number, rayon: number) =>
  ({ position: 'absolute' as const, left: (x - rayon) * k, top: (y - rayon) * k, width: rayon * 2 * k, height: rayon * 2 * k, borderRadius: rayon * k });

/** 5. La roue : une lune, douze billes, et le mot trouvé. */
export function RoueEmotions({ roue, aide }: { roue: Roue; aide: () => void }) {
  const { text } = useBerryStyle();
  const { k } = useMesures();
  const { wSel1, wSel2, wInt1, wInt2, eclipse, resultat } = roue;
  const lecture = [text(15, berryFonts.bouton), styles.lecture];
  // Interligne 22 sur le croquis : il grandit avec les lettres.
  const interligne = { lineHeight: Math.max(22, text(15, berryFonts.bouton).lineHeight ?? 22) };
  return (
    <View style={styles.colonne}>
      <Text style={[text(15, berryFonts.bouton), styles.consigne]}>Touche une ou deux émotions.</Text>
      <View style={{ width: SCENE.l * k, height: SCENE.h * k, alignSelf: 'center' }}>
        <View style={[carre(k, 195, 366 - HAUT, 128), styles.halo, { opacity: 0.06 }]} />
        <View style={[carre(k, 195, 366 - HAUT, 108), styles.halo, { opacity: 0.09 }]} />
        <Lune titre={resultat?.titre} x={103} y={274 - HAUT} k={k} />
        {WHEEL_EMOS.map((emo, i) => {
          const id = emo.id as EmotionRoue;
          const a = (i / WHEEL_EMOS.length) * 2 * Math.PI;
          return <Emotion key={id} id={id} x={CENTRE.x + OVALE.x * Math.sin(a)} y={CENTRE.y - OVALE.y * Math.cos(a)} k={k} choisie={id === wSel1 || id === wSel2} onPress={() => roue.wTap(id)} />;
        })}
      </View>
      {/* Tout le résultat est annoncé d'un coup, quand il change. */}
      <Text accessibilityLiveRegion="polite" style={styles.annonce}>{resultat ? [resultat.titre, resultat.note, resultat.definition].filter(Boolean).map(t => joli(t!)).join('. ') : ''}</Text>
      <View style={styles.jauges}>
        {wSel1 && <Jauge id={wSel1} valeur={wInt1} onChange={roue.setWInt1} />}
        {wSel2 && !eclipse && <Jauge id={wSel2} valeur={wInt2} onChange={roue.setWInt2} />}
      </View>
      {resultat && (
        <>
          <Carte style={styles.carte}>
            {!!resultat.note && <Text style={[text(13.5, berryFonts.bouton), styles.note]}>{joli(resultat.note)}</Text>}
            <Text style={[text(15.5, berryFonts.bouton), styles.definition]}>{joli(resultat.definition)}</Text>
            <Text style={[lecture, interligne]}>{joli(resultat.description)}</Text>
          </Carte>
          <CarteTip><Text style={[lecture, interligne, styles.centre]}>{joli(resultat.berryTip)}</Text></CarteTip>
          {resultat.proposerAide && <Lien label="Besoin d’aide ?" onPress={aide} style={styles.aide} />}
          <Lien label="Recommencer" onPress={roue.wReset} style={styles.recommencer} />
        </>
      )}
    </View>
  );
}

function Emotion({ id, x, y, k, choisie, onPress }: { id: EmotionRoue; x: number; y: number; k: number; choisie: boolean; onPress: () => void }) {
  const mot = useMotEntier();
  const immobile = useSansAnimation();
  const nom = NOMS_ROUE[id];
  const t = useRef(new Animated.Value(choisie ? 1 : 0)).current;
  useEffect(() => {
    if (immobile) { t.setValue(choisie ? 1 : 0); return; }
    const a = Animated.timing(t, { toValue: choisie ? 1 : 0, duration: 150, useNativeDriver: Platform.OS !== 'web' });
    a.start();
    return () => a.stop();
  }, [choisie, immobile, t]);
  // La zone à toucher garde sa place : la bille, puis son nom. L'étoile dépasse autour.
  const L = 74, H = 66;
  const cx = L / 2, cy = 22;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={choisie ? `${nom}, choisie` : nom} accessibilityState={{ selected: choisie }} aria-pressed={choisie} onPress={onPress}
      style={({ pressed }) => [{ position: 'absolute', left: (x - cx) * k, top: (y - cy) * k, width: L * k, height: H * k }, choisie && styles.devant, pressed && styles.appuye]}
    >
      <Image source={imageNette(BILLES[id])} accessible={false} style={{ position: 'absolute', left: (cx - 18) * k, top: (cy - 18) * k, width: 36 * k, height: 40 * k }} />
      <Animated.View style={[styles.etoile, { opacity: t, transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }]}>
        <View style={[carre(k, cx, cy, 42), { backgroundColor: COULEURS[id], opacity: 0.22 }]} />
        <View style={[carre(k, cx, cy, 32), { backgroundColor: COULEURS[id], opacity: 0.25 }]} />
        <Image source={imageNette(ETOILES[id])} accessible={false} style={{ position: 'absolute', left: (cx - 36) * k, top: (cy - 36) * k, width: 72 * k, height: 76 * k }} />
      </Animated.View>
      <View style={[styles.nom, { top: (cy + (choisie ? 41 : 28)) * k - 20 }]}>
        <Text style={[mot(nom, choisie ? 14.5 : 12.5, 78 * k), { color: choisie ? NUIT.accent : NUIT.titre }]}>{nom}</Text>
      </View>
    </Pressable>
  );
}

function Jauge({ id, valeur, onChange }: { id: EmotionRoue; valeur: number; onChange: (v: number) => void }) {
  const mot = useMotEntier();
  const nom = NOMS_ROUE[id];
  return (
    <View style={styles.rangee}>
      <Text style={[mot(nom, 15, 112), styles.nomJauge]}>{nom}</Text>
      {[1, 2, 3, 4, 5].map(i => (
        <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${nom}, niveau ${i} sur 5`} accessibilityState={{ selected: valeur === i }} aria-pressed={valeur === i} onPress={() => onChange(i)} style={styles.zone}>
          <View style={styles.vide} />
          <Image source={imageNette(BARRES[id])} accessible={false} style={[styles.barre, i > valeur && styles.cachee]} />
        </Pressable>
      ))}
    </View>
  );
}

/** La petite carte jaune, avec son étiquette posée sur le bord. */
function CarteTip({ children }: { children: React.ReactNode }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const [carte, setCarte] = useState<Taille>();
  return (
    <View onLayout={({ nativeEvent: { layout } }) => setCarte({ l: layout.width, h: layout.height })} style={styles.tip}>
      <FondImage visuels={TIP} taille={carte} />
      <View style={styles.couture} />
      <View onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })} style={styles.etiquette}>
        <FondImage visuels={COMPAGNONS_BULLE.berry.etiquette} taille={taille} />
        <Text accessibilityRole="header" style={[text(17, berryFonts.titre), styles.nomTip]}>Berry Tip</Text>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  colonne: { flexGrow: 1 },
  consigne: { color: NUIT.aide, textAlign: 'center', marginTop: -2, marginBottom: 6, paddingHorizontal: 12 },
  halo: { backgroundColor: NUIT.rond, pointerEvents: 'none' },
  devant: { zIndex: 2 },
  appuye: { opacity: 0.8 },
  etoile: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  nom: { position: 'absolute', left: -20, right: -20, height: 40, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  annonce: { position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' },
  // Les zones à toucher font 44 de haut : elles se recouvrent dans le vide entre les deux lignes.
  jauges: { width: 390, maxWidth: '100%', alignSelf: 'center', marginTop: 4, paddingBottom: 11 },
  rangee: { flexDirection: 'row', alignItems: 'center', height: 44, marginBottom: -11 },
  nomJauge: { width: 122, marginRight: 15, textAlign: 'right', color: NUIT.titre },
  zone: { width: 39, height: 44, alignItems: 'center', justifyContent: 'center' },
  vide: { width: 33, height: 14, borderRadius: 7, backgroundColor: '#FFFFFF', opacity: 0.2 },
  barre: { position: 'absolute', left: 0, top: 12, width: 39, height: 20 },
  cachee: { opacity: 0 },
  carte: { alignItems: 'stretch', paddingHorizontal: 24, paddingTop: 19, paddingBottom: 26 },
  note: { color: c.aide, textAlign: 'center', marginBottom: 3 },
  definition: { color: c.titre, textAlign: 'center', marginBottom: 8 },
  lecture: { color: c.texte },
  centre: { textAlign: 'center' },
  tip: {
    width: 350, maxWidth: '94%', minHeight: 100, alignSelf: 'center', justifyContent: 'center', marginTop: 34, paddingHorizontal: 26, paddingTop: 28, paddingBottom: 26,
  },
  couture: { position: 'absolute', left: 8, right: 8, top: 8, bottom: 12, borderRadius: 17, borderWidth: 2, borderStyle: 'dashed', borderColor: '#E0B45C', pointerEvents: 'none' },
  etiquette: { position: 'absolute', alignSelf: 'center', top: -19, minWidth: 122, minHeight: 38, paddingHorizontal: 20, paddingBottom: 3, alignItems: 'center', justifyContent: 'center' },
  nomTip: { color: c.blanc, textAlign: 'center' },
  aide: { marginTop: 14 },
  recommencer: { marginTop: 14 },
});
