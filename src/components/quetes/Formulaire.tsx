import { Apparence } from '../../store/useStore';
import { COULEURS, useDessin } from '../planning/commun';
import React, { useState } from 'react';
import { ImageSourcePropType, StyleSheet, TextInputProps } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Image, Pressable, Text, TextInput, View } from '../../nuit/rn';
import { NUIT } from '../../nuit/couleurs';
import { useNuit } from '../../nuit/useNuit';
import { BONBON_WORDS } from '../../data/bonbonStades';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { MoinsPlus } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { lavande } from './bonbons';
import { BONBONS, LIGNES } from './dessins';
import { DEFAUT, PAR_TYPE } from './LigneQuete';
import { PRIORITES } from './priorites';
import { Genre, GENRES, Importance } from './types';

/** Un morceau de tissu et un dessin au crayon par genre, de la couleur de la quête dans la liste. */
export const TISSUS: Record<Genre, { tissu: ImageSourcePropType; dessin: ImageSourcePropType }> = {
  mission: { tissu: require('../../../assets/pages/cf-p-cloche.webp'), dessin: require('../../../assets/menu/quetes.webp') },
  routine: { tissu: require('../../../assets/pages/cf-p-tel.webp'), dessin: require('../../../assets/pages/cf-i-dents.webp') },
  attaque: { tissu: require('../../../assets/pages/cf-p-livre.webp'), dessin: require('../../../assets/quetes/radis-enrage.webp') },
  repos: { tissu: require('../../../assets/pages/cf-p-coeurs.webp'), dessin: require('../../../assets/pages/cf-i-lune.webp') },
};
const GRIS = require('../../../assets/pages/cf-p-gris.webp');
const ETOILE = 'M20 4.5Q21.6 4.5 22.6 6.8L26 14L34 15Q37.5 15.6 35 18.4L29 24.2L30.6 32.4Q31 35.8 27.8 34.4L20 30.2L12.2 34.4Q9 35.8 9.4 32.4L11 24.2L5 18.4Q2.5 15.6 6 15L14 14L17.4 6.8Q18.4 4.5 20 4.5Z';

/** Une question de la fenêtre, séparée de la suivante par une couture. */
export function Partie({ titre, premiere, children }: { titre?: string; premiere?: boolean; children: React.ReactNode }) {
  const { calm, text } = useBerryStyle();
  return (
    <View style={[styles.partie, !premiere && styles.couture, !premiere && calm && { borderColor: lavande.bord }]}>
      {!!titre && <Text accessibilityRole="header" style={[text(17.5, berryFonts.titre), styles.titre]}>{titre}</Text>}
      {children}
    </View>
  );
}

/** Le nom s'écrit dans la quête elle-même, comme elle sera dans la liste. `variation` : négatif, elle demande. */
export function NomQuete({ genre, variation, apparence, ...champ }: { genre?: Genre; variation: number; apparence?: Apparence } & Pick<TextInputProps, 'value' | 'onChangeText' | 'onSubmitEditing' | 'placeholder' | 'maxLength' | 'accessibilityLabel'>) {
  const { calm, text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const [vise, setVise] = useState(false);
  const style = (genre && PAR_TYPE[genre]) ?? DEFAUT;
  const monDessin = useDessin()(apparence?.dessin);
  const couleur = apparence?.couleur;
  return (
    <View style={styles.quete} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
      <FondImage visuels={calm ? LIGNES.calme : couleur ? COULEURS[couleur].ligne : LIGNES[style.ligne]} taille={taille} />
      <View style={styles.rond}><Image source={monDessin ?? imageNette(BONBONS[couleur ?? style.bonbon])} resizeMode="contain" style={styles.bonbon} accessible={false} /></View>
      <TextInput
        {...champ} returnKeyType="done" placeholderTextColor={lavande.doux}
        onFocus={() => setVise(true)} onBlur={() => setVise(false)}
        style={[text(18, berryFonts.bouton), styles.champ, vise && styles.champVise, SANS_CONTOUR]}
      />
      {!!variation && (
        <View style={styles.cout}>
          <Text style={[text(18, berryFonts.bouton), { color: variation > 0 ? '#2F6B1E' : '#5A2413' }]}>{variation > 0 ? '+' : '−'}{Math.abs(variation)}</Text>
          <Image source={imageNette(BONBONS.rose)} style={styles.petit} accessible={false} />
        </View>
      )}
    </View>
  );
}

/** Quatre morceaux de tissu : celui qui est choisi prend sa couleur. */
export function ChoixGenre({ genre, onChange }: { genre: Genre; onChange: (g: Genre) => void }) {
  const { calm, text } = useBerryStyle();
  const nuit = useNuit();
  const mots = BONBON_WORDS[useStore(s => s.bonbonVocabulary)];
  const aideDe = (g: (typeof GENRES)[number]) => (g.id === 'repos' ? g.aide + mots.plural : g.aide);
  return (
    <>
      <View style={styles.tissus} accessibilityRole="radiogroup" accessibilityLabel="Genre de quête">
        {GENRES.map(g => {
          const coche = genre === g.id;
          return (
            <Pressable
              key={g.id} accessibilityRole="radio" accessibilityLabel={`${g.label}, ${aideDe(g)}`} accessibilityState={{ checked: coche }} aria-checked={coche}
              onPress={() => onChange(g.id)} style={[styles.tissu, coche && styles.tissuChoisi, coche && { borderColor: calm ? lavande.lien : nuit ? '#F0609A' : c.titre }]}
            >
              <Image source={coche ? TISSUS[g.id].tissu : GRIS} accessible={false} resizeMode="stretch" style={styles.plein} />
              <Image source={TISSUS[g.id].dessin} accessible={false} resizeMode="contain" style={styles.dessin} />
              <Text numberOfLines={1} adjustsFontSizeToFit style={[text(14.5, berryFonts.bouton), styles.nomGenre]}>{g.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text accessibilityLiveRegion="polite" style={[text(15, berryFonts.bouton), styles.aide]}>{GENRES.filter(g => g.id === genre).map(g => `${g.label} : ${aideDe(g)}`)}</Text>
    </>
  );
}

/** Une à trois étoiles. La couleur et le mot changent avec elles. */
export function ChoixPriorite({ importance, onChange }: { importance: Importance; onChange: (i: Importance) => void }) {
  const { text } = useBerryStyle();
  const nuit = useNuit();
  const rang = Math.max(0, PRIORITES.findIndex(p => p.id === importance));
  const { label, couleur, fond, vif } = PRIORITES[rang];
  return (
    <View style={styles.priorite}>
      <MoinsPlus nom="Priorité" valeur={rang} min={0} max={2} affichage={label} onChange={i => onChange(PRIORITES[i].id)} milieu={
        <View style={styles.etoiles}>
          {PRIORITES.map((p, i) => (
            <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={p.label} onPress={() => onChange(p.id)} style={styles.etoile}>
              <Svg width={46} height={46} viewBox="0 0 40 40"><Path d={ETOILE} fill={i <= rang ? vif : nuit ? NUIT.creux : '#FFFDF8'} stroke={i <= rang ? '#5A2413' : '#C9A3AE'} strokeWidth={2.4} strokeLinejoin="round" /></Svg>
            </Pressable>
          ))}
        </View>
      } />
      <View style={[styles.mot, { backgroundColor: fond }]}><Text style={[text(16, berryFonts.titre), { color: couleur }]}>{label}</Text></View>
    </View>
  );
}

const SANS_CONTOUR = { outlineStyle: 'none' } as object;

const styles = StyleSheet.create({
  partie: { gap: 10 },
  couture: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6', paddingTop: 16, marginTop: 6 },
  titre: { color: c.titre, textAlign: 'center' },
  quete: { minHeight: 70, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 9, paddingRight: 16, paddingBottom: 6 },
  rond: { width: 46, height: 46, borderRadius: 23, backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  bonbon: { width: 35, height: 35 },
  champ: { position: 'relative', zIndex: 1, flex: 1, minWidth: 0, minHeight: 44, color: c.texte, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(70,21,28,0.3)' },
  champVise: { borderStyle: 'solid', borderColor: c.texte },
  cout: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  petit: { width: 25, height: 25 },
  tissus: { flexDirection: 'row', gap: 7, paddingTop: 5 },
  tissu: { flex: 1, minWidth: 0, height: 104, borderRadius: 16, borderWidth: 3, borderColor: 'transparent', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: 1 },
  tissuChoisi: { transform: [{ translateY: -5 }] },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  dessin: { width: 52, height: 52 },
  nomGenre: { color: c.texte, textAlign: 'center' },
  aide: { color: c.secondaire, textAlign: 'center' },
  priorite: { alignItems: 'center', gap: 6 },
  etoiles: { flexDirection: 'row' },
  etoile: { width: 48, height: 52, alignItems: 'center', justifyContent: 'center' },
  mot: { paddingHorizontal: 18, paddingVertical: 4, borderRadius: 14 },
});
