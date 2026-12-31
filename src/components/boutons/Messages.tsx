import React, { useState } from 'react';
import { ImageSourcePropType, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { espacesInsecables } from './decouperTexte';
import { FondImage, Taille } from './FondImage';
import { COMPAGNONS_BULLE, CompagnonBulle, VISUELS } from './visuels';

interface MessageCompagnonProps {
  compagnon: CompagnonBulle;
  /** Absente : `emoji` est affiché à la place. */
  tete?: ImageSourcePropType;
  emoji?: string;
  /** Autre nom que celui des couleurs choisies. */
  nom?: string;
  /** Couleur du nom sur un fond sombre. */
  couleurTexte?: string;
  children: string;
  style?: StyleProp<ViewStyle>;
}

/** 13. Message d'un compagnon : le nom dans sa couleur, puis une bulle crème (sans bulle en Overstimulated). */
export function MessageCompagnon({ compagnon, tete, emoji, nom, couleurTexte, children, style }: MessageCompagnonProps) {
  const { calm, text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  // D'abord la bonne largeur : une petite image agrandie aurait des bords grossiers.
  const papiers = VISUELS.messageCompagnon.filter(v => (v.l > 240) === (!!taille && taille.l > 240));
  const visuel = COMPAGNONS_BULLE[compagnon];
  return (
    <View style={[styles.ligne, style]}>
      <View style={styles.tete}>
        {tete
          ? <Image source={tete} style={styles.corps} resizeMode="contain" accessible={false} />
          : <Text aria-hidden style={styles.emoji}>{emoji}</Text>}
      </View>
      <View style={styles.texte}>
        <Text style={[text(15.5, berryFonts.titre), { color: couleurTexte ?? visuel.couleur }]}>{nom ?? visuel.nom}</Text>
        <View
          style={calm ? styles.sansBulle : styles.bulle}
          onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
        >
          {!calm && <FondImage visuels={papiers} taille={taille} />}
          <Text style={[text(16.5, berryFonts.bouton), { color: calm && couleurTexte ? couleurTexte : c.texte }]}>{espacesInsecables(children)}</Text>
        </View>
      </View>
    </View>
  );
}

/** 13 bis. Réponse de la personne, dans une pastille blanche à droite. */
export function MessageMoi({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  return (
    <View
      style={[styles.moi, style]}
      onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={VISUELS.messageMoi} taille={taille} />
      <Text style={[text(16.5, berryFonts.bouton), { color: c.texte }]}>{espacesInsecables(children)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', alignItems: 'flex-start', gap: 7 },
  // Seule la tête du dessin se voit : le reste dépasse sous le cadre.
  tete: { width: 46, height: 46, overflow: 'hidden' },
  corps: { width: 46, height: 66 },
  emoji: { fontSize: 32, lineHeight: 42, textAlign: 'center' },
  texte: { flex: 1 },
  bulle: { alignSelf: 'flex-start', minHeight: 54, minWidth: 60, justifyContent: 'center', paddingHorizontal: 18, paddingTop: 9, paddingBottom: 14 },
  sansBulle: { paddingTop: 2, paddingBottom: 6 },
  moi: { alignSelf: 'flex-end', maxWidth: '86%', minHeight: 54, justifyContent: 'center', paddingHorizontal: 18, paddingTop: 9, paddingBottom: 14 },
});
