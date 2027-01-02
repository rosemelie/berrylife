import React from 'react';
import { estBas } from '../../data/bonbonStades';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoiteBonbons } from './BoiteBonbons';
import { chiffre, useMotBonbon } from './bonbons';

/** Petite, pour que les quêtes arrivent vite à l'écran. */
const ECHELLE = 0.56;

/** Les bonbons du jour dans leur boîte : on peut les attraper et les pousser. L'énergie est écrite à côté, avec les mots de l'accueil. */
export function BandeBonbons({ onTenir }: { onTenir: (tenu: boolean) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow } = useStore();
  // Réglage « Masquer si trop bas ».
  const cache = hideIfLow && estBas(reste, bonbonsMax);
  const boite = !cache && reste !== 0;
  return (
    <View style={styles.bloc}>
      {boite && <BoiteBonbons echelle={ECHELLE} nombre={Math.abs(reste)} triste={reste < 0} label={reste < 0 ? `Tu es à ${mot(reste)}` : `Il te reste ${mot(reste)}`} onTenir={onTenir} />}
      <View accessible accessibilityLiveRegion="polite" style={[styles.etiquette, boite && styles.aCote]}>
        {cache ? <Text style={[text(18, berryFonts.bouton), styles.mots]}>Vas-y doucement aujourd’hui</Text> : (
          <>
            <Text style={[text(18, berryFonts.bouton), styles.mots]}>Mon énergie</Text>
            <Text style={[text(28, berryFonts.titre), styles.mots, styles.nombre]}>{`${chiffre(reste)}\u00A0sur\u00A0${bonbonsMax}`}</Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  etiquette: { flexShrink: 1, minHeight: 54, borderWidth: 3, borderColor: '#8A74B8', justifyContent: 'center', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: c.papier, boxShadow: '0px 4px 0px #8A74B8' },
  aCote: { flexGrow: 1, maxWidth: 200 },
  mots: { textAlign: 'center', color: c.texte },
  nombre: { color: c.titre },
});
