import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTaillePage } from '../../hooks/useTaillePage';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Choix, Coche, useGrandesLettres } from './Champs';
import { ICONES } from './Questions';

/** Les tissus de la valise : un motif, et la couleur de sa couture. */
const TISSUS = [
  { motif: require('../../../assets/pages/tissu-0.webp'), fil: '#F4A861' },
  { motif: require('../../../assets/pages/tissu-1.webp'), fil: '#9CC6F2' },
  { motif: require('../../../assets/pages/tissu-2.webp'), fil: '#B7A0E6' },
  { motif: require('../../../assets/pages/tissu-3.webp'), fil: '#9ED07F' },
  { motif: require('../../../assets/pages/tissu-4.webp'), fil: '#F08D9B' },
  { motif: require('../../../assets/pages/tissu-5.webp'), fil: '#F7B7D9' },
];

interface Props {
  options: (Choix & { icone?: string })[];
  choisis: string[];
  onToucher: (id: string) => void;
  unique?: boolean;
  /** Réponses courtes : deux par ligne. */
  colonnes?: boolean;
  /** Le tissu de la première réponse : il tourne d'une question à l'autre. */
  depart?: number;
}

/** Des morceaux de tissu, une réponse cousue sur chacun. */
export function Tissus({ options, choisis, onToucher, unique, colonnes, depart = 0 }: Props) {
  const { text } = useBerryStyle();
  const grandes = useGrandesLettres();
  const { height } = useTaillePage();
  // Sur un petit écran, les morceaux se tassent pour que tout reste visible.
  const serre = height < 700;
  const deux = colonnes && !grandes;
  return (
    <View style={[styles.liste, serre && styles.listeSerree, deux && styles.grille]}>
      {options.map(({ id, label, icone }, i) => {
        const mis = choisis.includes(id);
        const { motif, fil } = TISSUS[(depart + i) % TISSUS.length];
        const hauteur = deux ? (serre ? 54 : 60) : serre ? 62 : 72;
        return (
          <Pressable
            key={id} accessibilityRole={unique ? 'radio' : 'checkbox'} accessibilityLabel={label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(id)}
            style={({ pressed }) => [styles.piece, deux && styles.moitie, mis && styles.choisie, pressed && styles.appui]}
          >
            <View style={[styles.tissu, serre && styles.tissuSerre, { minHeight: hauteur }]}>
              <Image source={motif} accessible={false} resizeMode="repeat" style={styles.motif} />
              <View style={[styles.cousu, { borderColor: fil }]}>
                {!!icone && <Image source={ICONES[icone]} accessible={false} resizeMode="contain" style={styles.icone} />}
                <Text style={[text(deux ? 14 : 13.5, berryFonts.bouton), styles.mot]}>{label}</Text>
              </View>
            </View>
            {mis && <Coche taille={27} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: 10, marginTop: 4, paddingBottom: 2 },
  listeSerree: { gap: 7, marginTop: 0 },
  grille: { flexDirection: 'row', flexWrap: 'wrap' },
  piece: { borderRadius: 18, boxShadow: '0px 4px 0px rgba(90, 60, 40, 0.18)' },
  moitie: { width: '48%', flexGrow: 1 },
  choisie: { outlineStyle: 'solid', outlineWidth: 3.5, outlineColor: '#D70007' },
  appui: { opacity: 0.8 },
  tissu: { flexGrow: 1, borderRadius: 18, overflow: 'hidden', padding: 7 },
  tissuSerre: { padding: 6 },
  motif: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  cousu: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, borderWidth: 2, borderStyle: 'dashed', backgroundColor: '#FFF9EE' },
  icone: { width: 34, height: 34 },
  mot: { flexShrink: 1, textAlign: 'center', color: c.texte },
});
