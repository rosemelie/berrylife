import React from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { berryFonts } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { VISUELS } from '../boutons/visuels';

const TEXTE = '#41345A';
const LIEN = '#6B5A90';

interface Props {
  onInscription: () => void;
  onConnexion: () => void;
  onSansCompte: () => void;
}

/** Les trois entrées en Overstimulated. Les deux boutons passent l'un sous l'autre s'ils manquent de place. */
export function EntreesCalmes({ onInscription, onConnexion, onSansCompte }: Props) {
  const t = useTexteEntree();
  return (
    <View>
      <View style={styles.rangee}>
        <Bouton label={t.signup} onPress={onInscription} plein />
        <Bouton label={t.login} onPress={onConnexion} />
      </View>
      <LienDiscret label={t.guest} onPress={onSansCompte} vague={VISUELS.vagueViolette} couleur={LIEN} style={styles.lien} />
    </View>
  );
}

function Bouton({ label, onPress, plein }: { label: string; onPress: () => void; plein?: boolean }) {
  const { text } = useBerryStyle();
  return (
    <BoutonImage label={label} onPress={onPress} visuels={plein ? VISUELS.violet : VISUELS.violetClair} visuelsAppuyes={VISUELS.violetAppuye} style={styles.bouton}>
      <Text style={[text(18.5, berryFonts.bouton), styles.texte]}>{label}</Text>
    </BoutonImage>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10, rowGap: 6 },
  // Le bas de l'image est une ombre : le texte est remonté pour rester au centre du tissu.
  bouton: { flexGrow: 1, minWidth: 150, minHeight: 60, paddingHorizontal: 10, paddingTop: 9, paddingBottom: 15 },
  texte: { textAlign: 'center', color: TEXTE },
  lien: { marginTop: 4 },
});
