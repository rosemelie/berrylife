import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { LienDiscret } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { lavande } from '../quetes/bonbons';
import { CALME as LAVANDE } from '../quetes/dessins';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { CALME, NORMAL } from './dessins';

/** Dans le tiroir « Conseils » : un seul conseil à la fois, et « Un autre » pour le suivant. */
export function Conseils() {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const [n, setN] = useState(0);
  const [taille, setTaille] = useState<Taille>();
  const [titre, texte, source] = t.faits[n % t.faits.length];
  return (
    <View style={styles.contenu}>
      <View accessible accessibilityLiveRegion="polite" style={styles.carte} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
        <FondImage visuels={(calm ? CALME : NORMAL).carte} taille={taille} />
        <Text style={[text(19, berryFonts.titre), { color: c.titre }]}>{titre}</Text>
        <Text style={[text(17, berryFonts.bouton), { color: c.texte }]}>{texte}</Text>
        <Text style={[text(13, berryFonts.bouton), styles.source]}>{source}</Text>
      </View>
      <View style={!calm && styles.pilule}>
        <LienDiscret label={t.unAutre} onPress={() => setN(i => i + 1)} {...(calm && { vague: LAVANDE.vague, couleur: lavande.lien })} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenu: { alignItems: 'center', gap: 10, paddingTop: 10, paddingBottom: 8 },
  carte: { alignSelf: 'stretch', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 20, gap: 4 },
  source: { color: '#6B4550', textAlign: 'right' },
  pilule: { borderRadius: 24, paddingHorizontal: 16, backgroundColor: c.papier },
});
