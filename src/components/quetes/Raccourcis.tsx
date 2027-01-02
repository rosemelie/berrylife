import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { FondImage, Taille } from '../boutons/FondImage';
import { Visuel } from '../boutons/visuels';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

/** Un tissu couché a sa propre image par largeur : étirer le tissu debout déformait la couture. */
const couche = (...sources: [number, number][]): Visuel[] => sources.map(([l, source]) => ({ l, h: 196, source, entiere: true }));
const COUCHES: Partial<Record<Tuile, Visuel[]>> = {
  focus: couche([380, require('../../../assets/pages/cf-p-escargot-large380.webp')], [476, require('../../../assets/pages/cf-p-escargot-large476.webp')], [620, require('../../../assets/pages/cf-p-escargot-large620.webp')]),
  idees: couche([380, require('../../../assets/pages/cf-p-coeurs-large380.webp')], [476, require('../../../assets/pages/cf-p-coeurs-large476.webp')], [620, require('../../../assets/pages/cf-p-coeurs-large620.webp')]),
};
const TUILES = {
  focus: { label: 'Mode focus', tissu: require('../../../assets/pages/cf-p-escargot.webp'), dessin: require('../../../assets/pages/cf-i-focus.webp') },
  idees: { label: 'Idées de pause', tissu: require('../../../assets/pages/cf-p-coeurs.webp'), dessin: require('../../../assets/pages/cf-i-idee.webp') },
  noter: { label: 'Ma liste\ndu jour', tissu: require('../../../assets/pages/cf-p-cloche.webp'), dessin: require('../../../assets/menu/quetes.webp') },
  routines: { label: 'Mes\nroutines', tissu: require('../../../assets/pages/cf-p-tel.webp'), dessin: require('../../../assets/pages/cf-i-dents.webp') },
  planning: { label: 'Mon\nplanning', tissu: require('../../../assets/pages/cf-p-lune.webp'), dessin: require('../../../assets/chambre/calendrier.webp') },
};
type Tuile = keyof typeof TUILES;
const GROUPES: { titre: string; tuiles: Tuile[] }[] = [
  { titre: 'Un coup de pouce', tuiles: ['focus', 'idees'] },
  { titre: 'M’organiser', tuiles: ['noter', 'routines', 'planning'] },
];

/** Les raccourcis de la page Quêtes, en deux groupes : ce qui aide maintenant, puis ce qui prépare. */
export function Raccourcis({ titre, ...actions }: Record<Tuile, () => void> & { /** La couleur du texte posé sur la page. */ titre: string }) {
  const { text } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  return (
    <>
      {GROUPES.map(g => {
        const couchees = g.tuiles.length === 2;
        return (
          <View key={g.titre} style={styles.groupe}>
            <Text accessibilityRole="header" style={[text(19, berryFonts.titre), { color: titre }]}>{g.titre}</Text>
            <View style={styles.rangee}>
              {g.tuiles.map(id => (
                <Pressable key={id} accessibilityRole="button" accessibilityLabel={TUILES[id].label.replace('\n', ' ')} onPress={actions[id]} onLayout={couchees ? ({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height }) : undefined} style={({ pressed }) => [styles.tuile, couchees && styles.couchee, pressed && styles.appui]}>
                  {couchees ? <FondImage visuels={COUCHES[id]!} taille={taille} /> : <Image source={TUILES[id].tissu} accessible={false} resizeMode="stretch" style={styles.plein} />}
                  <Image source={TUILES[id].dessin} accessible={false} resizeMode="contain" style={couchees ? styles.petit : styles.dessin} />
                  <View style={styles.mots}><Text style={[text(15, berryFonts.bouton), styles.mot, couchees && styles.aCote]}>{TUILES[id].label}</Text></View>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  groupe: { gap: 6, marginTop: 6 },
  rangee: { flexDirection: 'row', gap: 8 },
  tuile: { flex: 1, minWidth: 0, minHeight: 118, borderRadius: 18, overflow: 'hidden', alignItems: 'center', paddingTop: 12, paddingBottom: 9, paddingHorizontal: 8 },
  couchee: { flexDirection: 'row', minHeight: 72, gap: 8, paddingHorizontal: 14, paddingTop: 9 },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  dessin: { width: 56, height: 56 },
  petit: { width: 46, height: 46 },
  mots: { flex: 1, justifyContent: 'center' },
  mot: { color: c.texte, textAlign: 'center' },
  aCote: { textAlign: 'left' },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
});
