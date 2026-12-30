import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { imageNette } from '../boutons/imageNette';
import { useMesures } from '../mondes/Cadre';
import { BONBONS } from '../quetes/dessins';
import { DECOR, ROUE } from './dessins';
import { WHEEL_EMOS } from './donneesEmotions';
import { Carte, Lien, useMotEntier } from './Elements';
import { joli, NUIT } from './PageViolette';
import { Roue } from './useRoue';

const COTE = 342;
const RAYON = 134;
const nomDe = (id: string | null) => WHEEL_EMOS.find(e => e.id === id)?.label ?? '';

/** 5. La roue. */
export function RoueEmotions({ roue, dico }: { roue: Roue; dico: () => void }) {
  const { text } = useBerryStyle();
  const { k } = useMesures();
  const rond = useMotEntier();
  const { wSel1, wSel2, wInt1, wInt2, wDisplayResult, wNoteText, wDesc } = roue;
  const place = (x: number, y: number, l: number, h: number) => ({ position: 'absolute' as const, left: x * k, top: y * k, width: l * k, height: h * k });
  const m = COTE / 2;
  return (
    <View style={styles.colonne}>
      <Text style={[text(15.3, berryFonts.bouton), styles.consigne]}>Touche une ou deux émotions.</Text>
      <View style={{ width: COTE * k, height: COTE * k, alignSelf: 'center' }}>
        <Image source={imageNette(DECOR.roueFond)} accessible={false} style={place(m - 144, m - 143, 288, 288)} />
        <View accessible={!!wSel1} accessibilityLabel={wSel2 ? `${nomDe(wSel1)} et ${nomDe(wSel2)}` : nomDe(wSel1)} style={[place(m - 62, m - 62, 124, 124), styles.centre]}>
          {!!wSel1 && <Text style={[rond(nomDe(wSel1), 14.5, 110 * k), styles.mot]}>{nomDe(wSel1)}</Text>}
          {!!wSel2 && <Text style={[rond('+', 14.5, 110 * k), styles.plus]}>+</Text>}
          {!!wSel2 && <Text style={[rond(nomDe(wSel2), 14.5, 110 * k), styles.mot]}>{nomDe(wSel2)}</Text>}
        </View>
        {WHEEL_EMOS.map(({ id, label }, i) => {
          const a = (i / WHEEL_EMOS.length) * 2 * Math.PI;
          const choisie = id === wSel1 || id === wSel2;
          return (
            <Pressable
              key={id} accessibilityRole="button" accessibilityLabel={choisie ? `${label}, choisie` : label} accessibilityState={{ selected: choisie }} aria-pressed={choisie}
              onPress={() => roue.wTap(id)}
              style={({ pressed }) => [place(m + RAYON * Math.sin(a) - 36, m - RAYON * Math.cos(a) - 36, 72, 74), styles.rond, choisie && styles.devant, pressed && styles.appuye]}
            >
              <Image source={imageNette(DECOR.roueContour)} accessible={false} style={[place(-6, -6, 84, 88), !choisie && styles.cache]} />
              <Image source={imageNette(ROUE[id])} accessible={false} style={place(0, 0, 72, 74)} />
              <Text style={[rond(label, 13, 58 * k), styles.mot]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.etoiles}>
        {!!wSel1 && <Etoiles nom={nomDe(wSel1)} valeur={wInt1} onChange={roue.setWInt1} pleine={BONBONS.bleu} />}
        {!!wSel2 && <Etoiles nom={nomDe(wSel2)} valeur={wInt2} onChange={roue.setWInt2} pleine={BONBONS.jaune} />}
      </View>
      {!!wDisplayResult && (
        <Carte style={styles.carte}>
          <View accessibilityLiveRegion="polite" style={styles.resultat}>
            <Text style={[text(20.5, berryFonts.titre), styles.titre]}>{joli(wDisplayResult)}</Text>
            {!!wNoteText && <Text style={[text(14, berryFonts.bouton), styles.note]}>{joli(wNoteText)}</Text>}
            {!!wDesc && <Text style={[text(14.8, berryFonts.bouton), styles.desc]}>{joli(wDesc)}</Text>}
          </View>
        </Carte>
      )}
      <View style={styles.liens}>
        {!!wSel1 && <Lien label="Recommencer" onPress={roue.wReset} />}
        <Lien label="Dico doux" onPress={dico} />
      </View>
    </View>
  );
}

function Etoiles({ nom, valeur, onChange, pleine }: { nom: string; valeur: number; onChange: (v: number) => void; pleine: typeof BONBONS.bleu }) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.rangee}>
      <Text style={[text(14.5, berryFonts.bouton), styles.nom]}>{nom}</Text>
      {[1, 2, 3, 4, 5].map(i => (
        <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${nom}, intensité ${i} sur 5`} accessibilityState={{ selected: valeur === i }} aria-pressed={valeur === i} onPress={() => onChange(i)} style={styles.zone}>
          <Image source={imageNette(i <= valeur ? pleine : BONBONS.gris)} accessible={false} style={styles.etoile} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  colonne: { flexGrow: 1 },
  consigne: { color: NUIT.aide, textAlign: 'center', marginTop: 5, marginBottom: 0, paddingHorizontal: 12 },
  centre: { alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  mot: { color: c.texte, textAlign: 'center' },
  plus: { color: c.titre },
  rond: { alignItems: 'center', justifyContent: 'center', paddingBottom: 3 },
  devant: { zIndex: 2 },
  appuye: { opacity: 0.8 },
  cache: { opacity: 0 },
  etoiles: { marginTop: -6 },
  // Les zones à toucher font 44 de haut : elles se recouvrent dans le vide entre les deux lignes.
  rangee: { flexDirection: 'row', alignItems: 'center', width: '100%', maxWidth: 390, alignSelf: 'center', height: 44, marginBottom: -10 },
  nom: { width: 118, marginRight: 10, textAlign: 'right', color: NUIT.titre },
  zone: { width: 34, height: 44, alignItems: 'center', justifyContent: 'center' },
  etoile: { width: 31, height: 31 },
  carte: { marginTop: 16, minHeight: 93 },
  resultat: { alignItems: 'center' },
  titre: { color: c.titre, textAlign: 'center' },
  note: { color: c.aide, textAlign: 'center' },
  desc: { color: c.texte, textAlign: 'center', marginTop: 3 },
  liens: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 76, marginTop: 2 },
});
