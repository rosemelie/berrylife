import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { BOITE, BoiteBonbons } from './BoiteBonbons';
import { useMotBonbon } from './bonbons';
import { DESSINS } from './dessins';

const FOND = [{ l: 361, h: 84, source: DESSINS.bandeBonbons }];

/** La phrase, puis les bonbons du jour dans leur boîte : on peut les attraper et les pousser, comme en Overstimulated. */
export function BandeBonbons({ onTenir }: { onTenir: (tenu: boolean) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { bonbonsCurrent: reste, hideIfLow } = useStore();
  const [taille, setTaille] = useState<Taille>();
  const [large, setLarge] = useState(0);
  // Réglage « Masquer si trop bas ».
  const cache = hideIfLow && reste <= 2;
  const phrase = cache ? 'Vas-y doucement aujourd’hui' : `Il te reste ${mot(reste)}`;
  const echelle = Math.min(1, large / BOITE.l);
  return (
    <View onLayout={e => setLarge(e.nativeEvent.layout.width)} style={styles.bloc}>
      <View style={styles.bande} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
        <FondImage visuels={FOND} taille={taille} />
        <Text accessibilityLiveRegion="polite" style={[text(17.5, berryFonts.bouton), styles.phrase]}>{phrase}</Text>
      </View>
      {!cache && reste > 0 && large > 0 && (
        <View style={{ width: BOITE.l * echelle, height: BOITE.h * echelle }}>
          <View style={[styles.boite, { transform: [{ scale: echelle }] }]}><BoiteBonbons nombre={reste} label={phrase} onTenir={onTenir} /></View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: 'center', gap: 8 },
  bande: { alignSelf: 'stretch', minHeight: 56, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 14 },
  phrase: { textAlign: 'center', color: c.texte },
  boite: { transformOrigin: '0% 0%', width: BOITE.l, height: BOITE.h },
});
