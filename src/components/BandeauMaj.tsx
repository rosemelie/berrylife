import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text, View } from '../nuit/rn';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../theme/berry';
import { mettreAJour, surveillerVersion } from '../web/miseAJour';
import { BoutonPrincipal, LienDiscret } from './boutons';

/** En haut de l'appli, seulement quand une nouvelle version sort pendant qu'on s'en sert. */
export function BandeauMaj() {
  const [prete, setPrete] = useState('');
  /** « Plus tard » vaut pour cette version : on ne redemande pas. */
  const [refusee, setRefusee] = useState('');
  const { text } = useBerryStyle();
  const { top } = useSafeAreaInsets();
  useEffect(() => surveillerVersion(setPrete), []);
  if (!prete || prete === refusee) return null;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.bandeau, { paddingTop: top + 12 }]}>
      <Text style={[text(16, berryFonts.bouton), styles.texte]}>Une nouvelle version est prête</Text>
      <View style={styles.boutons}>
        <LienDiscret label="Plus tard" onPress={() => setRefusee(prete)} />
        <BoutonPrincipal compact label="Mettre à jour" onPress={async () => { if (await mettreAJour() !== 'recharge') setPrete(''); }} style={styles.bouton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bandeau: { backgroundColor: c.papier, alignItems: 'center', gap: 6, paddingHorizontal: 18, paddingBottom: 10, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6' },
  texte: { color: c.texte, textAlign: 'center' },
  boutons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22 },
  bouton: { width: 180 },
});
