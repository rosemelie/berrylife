import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { DESSINS, Etat, MONSTRES } from './dessins';

export interface MonstreDuJour { espece: typeof MONSTRES[number]; humeur: string }

/** Il fond à mesure que les quêtes se finissent. */
export const etatDe = (vie: number): Etat =>
  (vie >= 1 ? 'enrage' : vie >= 0.5 ? 'coule' : vie >= 0.25 ? 'mou' : vie > 0 ? 'flaque' : 'doux');

const ETATS: Etat[] = ['enrage', 'coule', 'mou', 'flaque', 'doux'];

const SCENE = [{ l: 361, h: 220, source: DESSINS.scene }];

export function SceneMonstre({ monstre: { espece, humeur }, reste, total }: { monstre: MonstreDuJour; reste: number; total: number }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const vie = reste / total;
  const nom = `${espece.nom} ${reste ? humeur : espece.fem ? 'calmée' : 'calmé'}`;
  return (
    <View
      accessible accessibilityRole="image" accessibilityLabel={`${nom}, vie ${reste} sur ${total}`}
      style={styles.scene} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={SCENE} taille={taille} />
      <ImageFixe sources={ETATS.map(e => imageNette(espece.dessins[e]))} montre={ETATS.indexOf(etatDe(vie))} resizeMode="cover" style={styles.legume} />
      <Text style={[text(19, berryFonts.titre), styles.nom]}>{nom}</Text>
      <View style={styles.barre}>
        <Text style={[text(14, berryFonts.bouton), styles.vie]}>VIE</Text>
        <View style={styles.jauge}>
          <View style={[styles.plein, { width: `${vie * 100}%` }]}><View style={styles.reflet} /></View>
          <Text style={[text(14, berryFonts.bouton), styles.compte]}>{reste}/{total}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // La marge du bas est la place du légume.
  scene: { minHeight: 220, paddingTop: 7, paddingBottom: 150, alignItems: 'center' },
  legume: { position: 'absolute', bottom: -9, alignSelf: 'center', width: 228, height: 228 },
  nom: { color: c.secondaire, textAlign: 'center' },
  barre: { width: 248, maxWidth: '90%', minHeight: 29, flexDirection: 'row', alignItems: 'stretch', padding: 5, borderRadius: 4, backgroundColor: c.texte },
  vie: { minWidth: 44, textAlign: 'center', color: c.blanc },
  jauge: { flex: 1, borderRadius: 2, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#7C4450' },
  plein: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#DB2546' },
  reflet: { height: '34%', backgroundColor: '#F0607E' },
  compte: { textAlign: 'center', color: c.blanc, textShadowColor: c.texte, textShadowRadius: 3, textShadowOffset: { width: 0, height: 1 } },
});
