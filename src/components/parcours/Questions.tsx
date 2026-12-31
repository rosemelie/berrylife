import React from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Choix, Coche, ListeFil, useGrandesLettres } from './Champs';
import { LAINE, Prise, useEspace } from './Fil';

const VERRES = [
  [require('../../../assets/pages/ver-00.webp'), require('../../../assets/pages/ver-01.webp')],
  [require('../../../assets/pages/ver-10.webp'), require('../../../assets/pages/ver-11.webp')],
  [require('../../../assets/pages/ver-20.webp'), require('../../../assets/pages/ver-21.webp')],
  [require('../../../assets/pages/ver-30.webp'), require('../../../assets/pages/ver-31.webp')],
  [require('../../../assets/pages/ver-40.webp'), require('../../../assets/pages/ver-41.webp')],
];
const RONDS = [58, 50, 44, 50, 58];

/** De « jamais » à « toujours » : cinq verres en Normal, cinq ronds sur le fil en Overstimulated. */
export function Niveaux({ titre, niveaux, valeur, onChange }: { titre: string; niveaux: string[]; valeur?: number; onChange: (v?: number) => void }) {
  const { calm } = useBerryStyle();
  const espace = useEspace();
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={titre} style={[styles.niveaux, calm && [styles.niveauxCalmes, { marginTop: espace(138) }]]}>
      {niveaux.map((label, i) => {
        const choisi = valeur === i;
        return (
          <Pressable
            key={label} accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choisi }} aria-checked={choisi}
            onPress={() => onChange(choisi ? undefined : i)} style={({ pressed }) => [calm ? styles.place : styles.verre, choisi && !calm && styles.leve, pressed && styles.appui]}
          >
            {calm
              ? <Prise cle={`point${i}`} style={[styles.rond, { width: RONDS[i], height: RONDS[i], borderRadius: RONDS[i] / 2 }, choisi && styles.plein]} />
              : <ImageFixe sources={VERRES[i]} montre={choisi ? 1 : 0} style={styles.dessin} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** Les mots des deux bouts, et au milieu celui qu'on a choisi. */
export function MotsNiveaux({ niveaux, valeur }: { niveaux: string[]; valeur?: number }) {
  const { text } = useBerryStyle();
  const milieu = valeur !== undefined && valeur > 0 && valeur < 4 ? niveaux[valeur] : '';
  const mot = (label: string, choisi: boolean, style: object) => <Text style={[text(16, berryFonts.bouton), { color: choisi ? c.titre : c.aide }, style]}>{label}</Text>;
  return (
    <View style={styles.mots} aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {mot(niveaux[0], valeur === 0, {})}
      {mot(milieu, true, styles.milieu)}
      {mot(niveaux[4], valeur === 4, {})}
    </View>
  );
}

const SACS = [
  require('../../../assets/pages/sac-0.webp'), require('../../../assets/pages/sac-1.webp'),
  require('../../../assets/pages/sac-2.webp'), require('../../../assets/pages/sac-3.webp'),
];
const COULEUR_SAC = [0, 1, 1, 2, 3, 1];
const ICONES: Record<string, ImageSourcePropType> = {
  coeur: require('../../../assets/pages/ic-coeur.webp'), soleil: require('../../../assets/pages/ic-soleil.webp'), rire: require('../../../assets/pages/ic-rire.webp'),
  nuage: require('../../../assets/pages/ic-nuage.webp'), pousse: require('../../../assets/pages/ic-pousse.webp'), cle: require('../../../assets/pages/ic-cle.webp'),
  maison: require('../../../assets/pages/ic-maison.webp'), papillon: require('../../../assets/pages/ic-papillon.webp'), cadenas: require('../../../assets/pages/ic-cadenas.webp'),
  soleilnuage: require('../../../assets/pages/ic-soleilnuage.webp'), lune: require('../../../assets/pages/ic-lune.webp'), neutre: require('../../../assets/pages/ic-neutre.webp'),
  pluie: require('../../../assets/pages/ic-pluie.webp'), cerises: require('../../../assets/pages/ic-cerises.webp'), piles: require('../../../assets/pages/ic-piles.webp'),
  loupe: require('../../../assets/pages/ic-loupe.webp'), eclair: require('../../../assets/pages/ic-eclair.webp'), pile: require('../../../assets/pages/ic-pile.webp'),
  tourbillon: require('../../../assets/pages/ic-tourbillon.webp'),
};

/** Plusieurs réponses possibles : des sachets sur la nappe, ou une liste sur le fil. */
export function Sachets({ options, choisis, onToucher, unique }: { options: (Choix & { icone: string })[]; choisis: string[]; onToucher: (id: string) => void; unique?: boolean }) {
  const { calm } = useBerryStyle();
  const grandes = useGrandesLettres();
  const { height } = useTaillePage();
  // Les sachets prennent la hauteur de la nappe.
  const haut = Math.max(134, Math.min(200, (height - 345) / Math.ceil(options.length / 2) - 14));
  if (calm) return <ListeFil unique={unique} options={options} choisis={choisis} onToucher={onToucher} pas={options.length > 4 ? 74 : 90} />;
  if (grandes) return <View style={styles.papier}><ListeFil unique={unique} options={options} choisis={choisis} onToucher={onToucher} /></View>;
  return (
    <View style={styles.sacs}>
      {options.map(({ id, label, icone }, i) => {
        const mis = choisis.includes(id);
        return (
          <Pressable key={id} accessibilityRole={unique ? 'radio' : 'checkbox'} accessibilityLabel={label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(id)} style={({ pressed }) => [styles.sac, { minHeight: haut }, pressed && styles.appui]}>
            <Image source={SACS[COULEUR_SAC[i]]} accessible={false} resizeMode="stretch" style={styles.fond} />
            <Image source={ICONES[icone]} accessible={false} resizeMode="contain" style={styles.icone} />
            <Text style={styles.motSac}>{label}</Text>
            {mis && <Coche taille={34} />}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  appui: { opacity: 0.8 },
  niveaux: { flexDirection: 'row', justifyContent: 'center', alignSelf: 'center', width: '100%', maxWidth: 440, gap: 6 },
  niveauxCalmes: { alignItems: 'center', justifyContent: 'space-between', gap: 0, maxWidth: undefined },
  // Les verres passent devant les pieds de Chérie.
  verre: { flex: 1, maxWidth: 78, aspectRatio: 210 / 366, marginTop: -34, marginBottom: -6, zIndex: 2 },
  leve: { transform: [{ translateY: -10 }] },
  dessin: { width: '100%', height: '100%' },
  place: { minWidth: 44, minHeight: 58, alignItems: 'center', justifyContent: 'center' },
  rond: { borderWidth: 5, borderColor: LAINE, backgroundColor: c.blanc },
  plein: { backgroundColor: LAINE },
  mots: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 8 },
  milieu: { flexGrow: 1, textAlign: 'center' },
  papier: { marginTop: 12, paddingLeft: 10, paddingRight: 14, paddingVertical: 8, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  sacs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 14, maxWidth: 460, width: '100%', alignSelf: 'center' },
  sac: { width: '47.5%', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 12, paddingTop: 24, paddingBottom: 26 },
  icone: { width: 42, height: 42 },
  motSac: { fontFamily: berryFonts.bouton, fontSize: 16, lineHeight: 20, textAlign: 'center', color: c.texte },
});
