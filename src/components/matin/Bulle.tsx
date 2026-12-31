import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { COMPAGNONS_BULLE } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { VISUELS } from '../boutons/visuels';

/** La bulle crème de la première page, avec un petit titre à la place du nom. */
export function Bulle({ titre, texte, petit }: { titre: string; texte: string; petit?: string }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const [tailleTitre, setTailleTitre] = useState<Taille>();
  return (
    <View style={styles.bulle} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
      <FondImage visuels={VISUELS.bulle} taille={taille} />
      <View style={styles.titre} onLayout={({ nativeEvent: { layout } }) => setTailleTitre({ l: layout.width, h: layout.height })}>
        <FondImage visuels={COMPAGNONS_BULLE.cherry.etiquette} taille={tailleTitre} />
        <Text accessibilityRole="header" style={[text(18, berryFonts.titre), { color: c.blanc }]}>{titre}</Text>
      </View>
      <View accessibilityLiveRegion="polite">
        <Text style={[text(20, berryFonts.bouton), styles.texte]}>{texte}</Text>
        {!!petit && <Text style={[text(16, berryFonts.bouton), styles.texte]}>{petit}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bulle: { width: '92%', maxWidth: 344, alignSelf: 'center', minHeight: 112, justifyContent: 'center', paddingTop: 34, paddingBottom: 26, paddingHorizontal: 32 },
  titre: {
    position: 'absolute', left: 22, top: -13, minWidth: 132, minHeight: 44, paddingHorizontal: 18, paddingBottom: 3,
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-4deg' }],
  },
  texte: { textAlign: 'center', color: c.bulle },
});
