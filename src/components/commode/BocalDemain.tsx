import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { lavande } from '../quetes/bonbons';
import { BONBONS } from '../quetes/dessins';
import { BOCAL, CALME, NORMAL } from './dessins';

const COULEURS = [BONBONS.rose, BONBONS.bleu, BONBONS.jaune, BONBONS.lilas, BONBONS.vert, BONBONS.peche];
/** Le bocal fait 74 sur 99. Dix étoiles au plus : le vrai nombre est écrit à côté. */
const PLACES = [[20, 78], [37, 79], [54, 78], [20, 61], [37, 61], [54, 61], [28, 44], [46, 44], [37, 53], [37, 70]];

/** « Demain, tu auras à peu près 7 bonbons ». */
export function BocalDemain({ nombre, nuitConnue, reste, apres }: {
  nombre: number; nuitConnue: boolean;
  /** Les bonbons d'aujourd'hui. Vide si la personne préfère ne pas voir un nombre bas. */
  reste?: number;
  /** Ce qu'il restera après les quêtes posées. Vide s'il n'y en a pas. */
  apres?: number;
}) {
  const { text, calm } = useBerryStyle();
  const { t, compter } = useTexteCommode();
  const [taille, setTaille] = useState<Taille>();
  return (
    <View accessible accessibilityLiveRegion="polite" style={styles.carte} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
      <FondImage visuels={(calm ? CALME : NORMAL).carteBocal} taille={taille} />
      <View aria-hidden style={styles.bocal}>
        <Image source={BOCAL} accessible={false} resizeMode="contain" style={styles.plein} />
        {PLACES.slice(0, Math.min(10, nombre)).map(([x, y], i) => (
          <Image key={i} source={imageNette(COULEURS[i % 6])} accessible={false} style={[styles.etoile, { left: x - 10, top: y - 10 }]} />
        ))}
      </View>
      <View style={styles.mots}>
        <Text style={[text(16.5, berryFonts.bouton), { color: lavande.doux }]}>{t.tuAuras}</Text>
        <Text style={[text(22, berryFonts.titre), { color: calm ? lavande.bouton : c.titre }]}>{t.aPeuPres(compter(nombre))}</Text>
        {nuitConnue && <Text style={[text(16.5, berryFonts.bouton), { color: lavande.doux }]}>{t.commeHier}</Text>}
        {reste !== undefined && <Text style={[text(15, berryFonts.bouton), { color: lavande.doux }]}>{t.pourquoi(reste, nombre)}</Text>}
        {apres !== undefined && <Text style={[text(16.5, berryFonts.bouton), { color: lavande.texte }]}>{t.ilRestera(compter(apres))}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { alignSelf: 'stretch', minHeight: 124, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 21, paddingRight: 14, paddingTop: 9, paddingBottom: 15 },
  bocal: { width: 74, height: 99 },
  plein: { position: 'absolute', width: '100%', height: '100%' },
  etoile: { position: 'absolute', width: 20, height: 20 },
  mots: { flex: 1, gap: 2 },
});
