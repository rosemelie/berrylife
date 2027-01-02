import { Text as TexteFonce, View as VueFixe } from 'react-native';
import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { BONBONS, DESSINS, Etat, MONSTRES } from './dessins';

export interface MonstreDuJour { espece: typeof MONSTRES[number]; humeur: string }

/** Il fond à mesure que les quêtes se finissent. */
export const etatDe = (vie: number): Etat =>
  (vie >= 1 ? 'enrage' : vie >= 0.5 ? 'coule' : vie >= 0.25 ? 'mou' : vie > 0 ? 'flaque' : 'doux');

const ETATS: Etat[] = ['enrage', 'coule', 'mou', 'flaque', 'doux'];

const BARRE = 272;
const HAUT = 42;
const SCENE = [{ l: 361, h: 220, source: DESSINS.scene }];

export function SceneMonstre({ monstre: { espece, humeur }, reste, total }: { monstre: MonstreDuJour; reste: number; total: number }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  const vie = reste / total;
  const nom = `${espece.nom} ${reste ? humeur : espece.fem ? 'calmée' : 'calmé'}`;
  const le = espece.fem ? 'la' : 'le';
  const aFaire = reste ? `${reste} ${reste > 1 ? 'quêtes' : 'quête'} pour ${le} calmer` : 'Tout est fait, bravo !';
  return (
    <View
      accessible accessibilityRole="image" accessibilityLabel={`${nom}. ${aFaire}`}
      style={styles.scene} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
    >
      <FondImage visuels={SCENE} taille={taille} />
      <ImageFixe sources={ETATS.map(e => imageNette(espece.dessins[e]))} montre={ETATS.indexOf(etatDe(vie))} resizeMode="cover" style={styles.legume} />
      <VueFixe style={styles.etiquette}><TexteFonce style={[text(19, berryFonts.titre), styles.nom]}>{nom}</TexteFonce></VueFixe>
      <View style={styles.barre}>
        <Image source={DESSINS.vieVide} accessible={false} resizeMode="stretch" style={styles.dessin} />
        {reste > 0 && <View style={[styles.plein, { width: 30 + (BARRE - 30) * vie }]}><Image source={DESSINS.viePleine} accessible={false} resizeMode="stretch" style={styles.dessin} /></View>}
        {/* La barre reste claire, de nuit aussi : son texte reste foncé. */}
        <TexteFonce style={[text(16, berryFonts.titre), styles.compte]}>{aFaire}</TexteFonce>
        <Image source={imageNette(BONBONS[reste ? 'jaune' : 'vert'])} accessible={false} style={styles.bonbon} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // La marge du bas est la place du légume.
  scene: { minHeight: 220, paddingTop: 7, paddingBottom: 150, alignItems: 'center' },
  legume: { position: 'absolute', bottom: -9, alignSelf: 'center', width: 228, height: 228 },
  // Fond blanc : le nom se lisait mal sur les rayons roses.
  etiquette: { backgroundColor: c.blanc, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 1 },
  nom: { color: '#7A0019', textAlign: 'center' },
  barre: { width: BARRE, height: HAUT, justifyContent: 'center', marginTop: 4 },
  dessin: { position: 'absolute', left: 0, top: 0, width: BARRE, height: HAUT },
  plein: { position: 'absolute', left: 0, top: 0, height: HAUT, overflow: 'hidden', borderTopRightRadius: 18, borderBottomRightRadius: 18 },
  compte: { alignSelf: 'center', textAlign: 'center', color: '#3A0A14', marginBottom: 3, paddingHorizontal: 10, borderRadius: 10, backgroundColor: '#FFFFFF' },
  bonbon: { position: 'absolute', left: -8, top: -2, width: 44, height: 44 },
});
