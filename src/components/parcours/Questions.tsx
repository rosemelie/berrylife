import React from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Choix, Coche, ListeFil, useGrandesLettres } from './Champs';

const SACS = [
  require('../../../assets/pages/sac-0.webp'), require('../../../assets/pages/sac-1.webp'),
  require('../../../assets/pages/sac-2.webp'), require('../../../assets/pages/sac-3.webp'),
];
const COULEUR_SAC = [0, 1, 1, 2, 3, 1];
export const ICONES: Record<string, ImageSourcePropType> = {
  coeur: require('../../../assets/pages/ic-coeur.webp'), soleil: require('../../../assets/pages/ic-soleil.webp'), rire: require('../../../assets/pages/ic-rire.webp'),
  nuage: require('../../../assets/pages/ic-nuage.webp'), pousse: require('../../../assets/pages/ic-pousse.webp'), cle: require('../../../assets/pages/ic-cle.webp'),
  maison: require('../../../assets/pages/ic-maison.webp'), papillon: require('../../../assets/pages/ic-papillon.webp'), cadenas: require('../../../assets/pages/ic-cadenas.webp'),
  soleilnuage: require('../../../assets/pages/ic-soleilnuage.webp'), lune: require('../../../assets/pages/ic-lune.webp'), neutre: require('../../../assets/pages/ic-neutre.webp'),
  pluie: require('../../../assets/pages/ic-pluie.webp'), cerises: require('../../../assets/pages/ic-cerises.webp'), piles: require('../../../assets/pages/ic-piles.webp'),
  loupe: require('../../../assets/pages/ic-loupe.webp'), eclair: require('../../../assets/pages/ic-eclair.webp'), pile: require('../../../assets/pages/ic-pile.webp'),
  tourbillon: require('../../../assets/pages/ic-tourbillon.webp'),
  cloche: require('../../../assets/pages/cf-i-cloche.webp'), escargot: require('../../../assets/pages/cf-i-escargot.webp'), coeurs: require('../../../assets/pages/cf-i-coeurs.webp'),
};

/** Plusieurs réponses possibles : des sachets sur la nappe, ou une liste sur le fil. */
export function Sachets({ options, choisis, onToucher, unique, liste }: { options: (Choix & { icone?: string })[]; choisis: string[]; onToucher: (id: string) => void; unique?: boolean; liste?: boolean }) {
  const { calm } = useBerryStyle();
  const grandes = useGrandesLettres();
  const { height } = useTaillePage();
  // Les sachets prennent la hauteur de la nappe.
  const haut = Math.max(134, Math.min(200, (height - 345) / Math.ceil(options.length / 2) - 14));
  if (calm) return <ListeFil unique={unique} options={options} choisis={choisis} onToucher={onToucher} pas={options.length > 4 ? 74 : 90} />;
  // Les réponses longues (messages, réglages) tiennent mieux en liste.
  if (grandes || liste) return <View style={styles.papier}><ListeFil unique={unique} options={options} choisis={choisis} onToucher={onToucher} /></View>;
  return (
    <View style={styles.sacs}>
      {options.map(({ id, label, icone }, i) => {
        const mis = choisis.includes(id);
        return (
          <Pressable key={id} accessibilityRole={unique ? 'radio' : 'checkbox'} accessibilityLabel={label} accessibilityState={{ checked: mis }} aria-checked={mis} onPress={() => onToucher(id)} style={({ pressed }) => [styles.sac, { minHeight: haut }, pressed && styles.appui]}>
            <Image source={SACS[COULEUR_SAC[i]]} accessible={false} resizeMode="stretch" style={styles.fond} />
            {!!icone && <Image source={ICONES[icone]} accessible={false} resizeMode="contain" style={styles.icone} />}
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
  papier: { marginTop: 12, paddingLeft: 10, paddingRight: 14, paddingVertical: 8, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  sacs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12, marginTop: 14, maxWidth: 460, width: '100%', alignSelf: 'center' },
  sac: { width: '47.5%', alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: 12, paddingTop: 24, paddingBottom: 38 },
  icone: { width: 42, height: 42 },
  motSac: { fontFamily: berryFonts.bouton, fontSize: 16, lineHeight: 20, textAlign: 'center', color: c.texte },
});
