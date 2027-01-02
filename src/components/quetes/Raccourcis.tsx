import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

const TUILES = {
  noter: { label: 'Ma liste du jour', tissu: require('../../../assets/pages/cf-p-cloche.webp'), dessin: require('../../../assets/menu/quetes.webp') },
  routines: { label: 'Mes routines', tissu: require('../../../assets/pages/cf-p-tel.webp'), dessin: require('../../../assets/pages/cf-i-cloche.webp') },
  focus: { label: 'Mode focus', tissu: require('../../../assets/pages/cf-p-escargot.webp'), dessin: require('../../../assets/pages/cf-i-focus.webp') },
  idees: { label: 'Me faire du bien', tissu: require('../../../assets/pages/cf-p-coeurs.webp'), dessin: require('../../../assets/pages/cf-i-idee.webp') },
};
type Tuile = keyof typeof TUILES;

/** Les quatre raccourcis de la page Quêtes : un morceau de tissu et son dessin. */
export function Raccourcis(actions: Record<Tuile, () => void>) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.rangee}>
      {(Object.keys(TUILES) as Tuile[]).map(id => (
        <Pressable key={id} accessibilityRole="button" accessibilityLabel={TUILES[id].label} onPress={actions[id]} style={({ pressed }) => [styles.tuile, pressed && styles.appui]}>
          <Image source={TUILES[id].tissu} accessible={false} resizeMode="stretch" style={styles.plein} />
          <Image source={TUILES[id].dessin} accessible={false} resizeMode="contain" style={styles.dessin} />
          <View style={styles.mots}><Text style={[text(14.5, berryFonts.bouton), styles.mot]}>{TUILES[id].label}</Text></View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  rangee: { flexDirection: 'row', gap: 8 },
  tuile: { flex: 1, minWidth: 0, minHeight: 124, borderRadius: 18, overflow: 'hidden', alignItems: 'center', paddingTop: 12, paddingBottom: 9, paddingHorizontal: 8 },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  dessin: { width: 56, height: 56 },
  mots: { flex: 1, justifyContent: 'center' },
  mot: { color: c.texte, textAlign: 'center' },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
});
