import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { useMotBonbon } from './bonbons';
import { BONBONS, Couleur, DESSINS } from './dessins';

const FOND = [{ l: 361, h: 84, source: DESSINS.bandeBonbons }];
/** Le tas dans le bocal, du bas vers le haut. */
const TAS: Couleur[][] = [['bleu', 'rose', 'jaune'], ['lilas', 'vert'], ['peche', 'bleu', 'rose'], ['jaune', 'lilas']];

/** Le bocal, la phrase, et une étoile par bonbon du jour. */
export function BandeBonbons() {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow } = useStore();
  const [taille, setTaille] = useState<Taille>();
  const [place, setPlace] = useState(258);
  // Réglage « Masquer si trop bas ».
  const cache = hideIfLow && reste <= 2;
  const phrase = cache ? 'Vas-y doucement aujourd’hui' : `Il te reste ${mot(reste)}`;
  const total = Math.max(bonbonsMax, reste);
  const parRang = total > 10 ? Math.ceil(total / 2) : 10;
  const cote = Math.min(total > 10 ? 21 : 25, place / parRang);
  let mis = 0;
  const tas = TAS.map(rang => rang.filter(() => mis++ < (cache ? 0 : reste)));
  return (
    <View
      accessible accessibilityLabel={phrase} style={styles.bande}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={FOND} taille={taille} />
      <View style={styles.bocal}>
        <Image source={imageNette(DESSINS.bocal)} style={styles.verre} accessible={false} />
        <View style={styles.tas}>
          {tas.map((rang, i) => (
            <View key={i} style={styles.rang}>
              {rang.map(couleur => <Image key={couleur} source={imageNette(BONBONS[couleur])} style={styles.dedans} accessible={false} />)}
            </View>
          ))}
        </View>
      </View>
      <View style={styles.droite} onLayout={e => setPlace(e.nativeEvent.layout.width)}>
        <Text style={[text(17.5, berryFonts.bouton), styles.phrase]}>{phrase}</Text>
        {!cache && (
          <View style={[styles.etoiles, { width: cote * parRang + 1 }]}>
            {Array.from({ length: total }, (_, i) => (
              <Image key={i} source={imageNette(i < reste ? BONBONS.rose : BONBONS.gris)} style={{ width: cote, height: cote }} accessible={false} />
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bande: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 13, paddingLeft: 14, paddingRight: 14, paddingTop: 8, paddingBottom: 14 },
  bocal: { width: 56, height: 69, marginTop: -14 },
  verre: { width: 56, height: 69 },
  tas: { position: 'absolute', left: 3, right: 3, bottom: 5, flexDirection: 'column-reverse' },
  rang: { flexDirection: 'row', justifyContent: 'center', marginTop: -3 },
  dedans: { width: 15.5, height: 15.5, marginHorizontal: -1 },
  droite: { flex: 1, gap: 4 },
  phrase: { color: c.texte },
  etoiles: { flexDirection: 'row', flexWrap: 'wrap' },
});
