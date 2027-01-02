import React, { useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BOITE, BoiteBonbons } from './BoiteBonbons';
import { chiffre, useMotBonbon } from './bonbons';

/** Les bonbons du jour dans leur boîte : on peut les attraper et les pousser. L'étiquette est posée sur le bord, avec les mots de l'accueil. */
export function BandeBonbons({ onTenir }: { onTenir: (tenu: boolean) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow } = useStore();
  const [large, setLarge] = useState(0);
  // Réglage « Masquer si trop bas ».
  const cache = hideIfLow && estBas(reste, bonbonsMax);
  const boite = !cache && reste !== 0 && large > 0;
  const echelle = Math.min(1, large / BOITE.l);
  return (
    <View onLayout={e => setLarge(e.nativeEvent.layout.width)} style={styles.bloc}>
      <View accessible accessibilityLiveRegion="polite" style={[styles.etiquette, boite && styles.posee]}>
        <Text style={[text(19, berryFonts.bouton), styles.mots]}>
          {cache ? 'Vas-y doucement aujourd’hui' : <>Mon énergie  <Text style={[text(28, berryFonts.titre), styles.nombre]}>{`${chiffre(reste)}\u00A0sur\u00A0${bonbonsMax}`}</Text></>}
        </Text>
      </View>
      {boite && (
        <View style={{ width: BOITE.l * echelle, height: BOITE.h * echelle }}>
          <View style={[styles.boite, { transform: [{ scale: echelle }] }]}><BoiteBonbons nombre={Math.abs(reste)} triste={reste < 0} label={reste < 0 ? `Tu es à ${mot(reste)}` : `Il te reste ${mot(reste)}`} onTenir={onTenir} /></View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: 'center' },
  etiquette: { zIndex: 1, maxWidth: '94%', minHeight: 54, borderWidth: 3, borderColor: '#8A74B8', justifyContent: 'center', borderRadius: 27, paddingHorizontal: 22, paddingVertical: 5, backgroundColor: c.papier, boxShadow: '0px 4px 0px #8A74B8', pointerEvents: 'none' },
  // À cheval sur le bord de la boîte, sans couvrir les bonbons.
  posee: { marginBottom: -22 },
  mots: { textAlign: 'center', color: c.texte },
  nombre: { color: c.titre },
  boite: { transformOrigin: '0% 0%', width: BOITE.l, height: BOITE.h },
});
