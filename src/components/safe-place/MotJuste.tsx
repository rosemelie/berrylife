import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonImage } from '../boutons/BoutonImage';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { CARTES, DECOR, EMOTIONS } from './dessins';
import { EMO_DATA, LienEmotion } from './donneesEmotions';
import { BoutonAide, Carte, Lien, useMotEntier } from './Elements';
import type { Aller } from './pages';
import { joli, NUIT } from './PageViolette';

const CHOISIE = [{ l: 94, h: 104, source: DECOR.emotionChoisie }];
const LIENS: Record<Exclude<LienEmotion, 'aide'>, string> = { respirer: 'Respirer avec Duvet', dechirer: 'L’écrire, puis le déchirer' };
const CLES = Object.keys(EMO_DATA);

/** 6. Le mot juste : une émotion, puis une nuance. */
export function MotJuste({ aller }: { aller: Aller }) {
  const { text } = useBerryStyle();
  const [emotion, setEmotion] = useState<string | null>(null);
  const [nuance, setNuance] = useState<number | null>(null);
  const nuances = emotion ? EMO_DATA[emotion].nuances : [];
  const resultat = nuance === null ? undefined : nuances[nuance];
  return (
    <View style={styles.colonne}>
      <Text accessibilityRole="header" style={[text(18, berryFonts.titre), styles.question]}>Là, tu te sens…</Text>
      {[CLES.slice(0, 4), CLES.slice(4)].map((rangee, i) => (
        <View key={i} style={styles.rangee}>
          {rangee.map(id => <Visage key={id} id={id} choisie={id === emotion} onPress={() => { setEmotion(id); setNuance(null); }} />)}
        </View>
      ))}
      {!!emotion && (
        <>
          <Text accessibilityRole="header" style={[text(15.8, berryFonts.bouton), styles.exactement]}>Et plus exactement ?</Text>
          <View style={styles.nuances}>
            {nuances.map(({ n, court }, i) => (
              <BoutonImage key={n} role="radio" label={`${n}, ${court}`} selected={i === nuance} onPress={() => setNuance(i)} visuels={CARTES.normale} visuelsChoisis={CARTES.choisie} style={styles.nuance}>
                <Text style={[text(15.7, berryFonts.bouton), styles.centre, { color: i === nuance ? c.titre : c.texte }]}>{n}</Text>
                <Text style={[text(12.6, berryFonts.bouton), styles.centre, { color: c.aide }]}>{court}</Text>
              </BoutonImage>
            ))}
          </View>
        </>
      )}
      {!!resultat && (
        <Carte style={styles.carte}>
          <View accessibilityLiveRegion="polite" style={styles.resultat}>
            <Text style={[text(19.5, berryFonts.titre), styles.centre, { color: c.titre }]}>{resultat.n}</Text>
            <Text style={[text(15, berryFonts.bouton), styles.centre, { color: c.texte }]}>{joli(resultat.d)}</Text>
            <Text style={[text(15, berryFonts.bouton), styles.centre, { color: c.titre }]}>{joli(resultat.t)}</Text>
          </View>
        </Carte>
      )}
      {resultat?.lien === 'aide' && (
        <View style={styles.suite}>
          <Text style={[text(15, berryFonts.bouton), styles.centre, { color: NUIT.titre }]}>{joli('Si tu penses au suicide, le 3114 répond jour et nuit, gratuitement.')}</Text>
          <BoutonAide onPress={() => aller('aide')} />
        </View>
      )}
      {resultat?.lien && resultat.lien !== 'aide' && <Lien label={LIENS[resultat.lien]} onPress={() => aller(resultat.lien!)} style={styles.suite} />}
    </View>
  );
}

function Visage({ id, choisie, onPress }: { id: string; choisie: boolean; onPress: () => void }) {
  const mot = useMotEntier();
  const [taille, setTaille] = useState<Taille>();
  const { label } = EMO_DATA[id];
  return (
    <Pressable
      accessibilityRole="radio" accessibilityLabel={choisie ? `${label}, choisie` : label} accessibilityState={{ selected: choisie, checked: choisie }} aria-checked={choisie} onPress={onPress}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })} style={({ pressed }) => [styles.visage, pressed && styles.appuye]}
    >
      <FondImage visuels={CHOISIE} taille={taille} visible={choisie} />
      <Image source={imageNette(EMOTIONS[id])} accessible={false} style={styles.dessin} />
      <Text style={[mot(label, 14.3, (taille?.l ?? 93) - 16), styles.centre, { color: choisie ? c.titre : NUIT.titre }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  colonne: { paddingHorizontal: 9, paddingTop: 13 },
  centre: { textAlign: 'center' },
  question: { color: NUIT.titre, textAlign: 'center', marginBottom: 3 },
  rangee: { flexDirection: 'row', justifyContent: 'center', minHeight: 112 },
  visage: { flexGrow: 1, flexBasis: 0, maxWidth: 93, minHeight: 104, alignSelf: 'flex-start', alignItems: 'center', paddingTop: 7, paddingBottom: 10 },
  appuye: { opacity: 0.8 },
  dessin: { width: 66, height: 66 },
  exactement: { color: NUIT.titre, textAlign: 'center', marginTop: -2, marginBottom: 7 },
  nuances: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 4, rowGap: 4 },
  nuance: { flexGrow: 1, flexBasis: 150, maxWidth: 178, minHeight: 66, paddingHorizontal: 9, paddingTop: 6, paddingBottom: 10 },
  carte: { paddingHorizontal: 14, marginTop: 18, minHeight: 120 },
  resultat: { alignItems: 'center', gap: 9 },
  suite: { marginTop: 14, gap: 10, paddingHorizontal: 9 },
});
