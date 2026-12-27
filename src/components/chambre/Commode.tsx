import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { useMotBonbon } from '../quetes/bonbons';
import { BONBONS } from '../quetes/dessins';

const POUTRE = require('../../../assets/chambre/poutre.webp');
const BOCAL = require('../../../assets/chambre/bocal.webp');
const LAPIN = require('../../../assets/chambre/lapin.webp');
const CHAMPIGNON = require('../../../assets/chambre/champignon.webp');
const COMMODE = require('../../../assets/chambre/commode.webp');
const TIROIR = require('../../../assets/chambre/tiroir.webp');

const COULEURS = [BONBONS.bleu, BONBONS.rose, BONBONS.jaune, BONBONS.vert, BONBONS.lilas, BONBONS.peche];
/** Places des étoiles dans le bocal. Au-delà de 12, il est plein : le nombre exact est écrit à côté. */
const PLACES = [[20, 140], [50, 143], [80, 140], [104, 143], [34, 114], [64, 117], [94, 114], [20, 90], [50, 91], [80, 89], [104, 91], [62, 66]];
const RAYURES = Array.from({ length: 60 }, (_, i) => i);

/** Sous la chambre : le bocal du jour, posé sur la commode. Le contenu des tiroirs n'est pas encore décidé. */
export function Commode({ k, largeur, haut, bas, refaire }: { k: number; largeur: number; haut: number; bas: number; refaire: () => void }) {
  const { text, calm } = useBerryStyle();
  const mot = useMotBonbon();
  const { bonbonsCurrent: reste, bonbonsMax, hideIfLow, todayBasket } = useStore();
  const cache = hideIfLow && reste <= 2;
  // Le texte grand a besoin de place : la carte passe alors au-dessus du bocal.
  const police = text(15, berryFonts.bouton);
  const etroit = (police.fontSize ?? 15) > 17;
  const l = 390 * k;

  return (
    <View style={[styles.bas, { paddingTop: haut + Math.max(74, Math.min(96, 58 * k + 32)), paddingBottom: bas + 40, backgroundColor: calm ? '#FFF3F6' : '#FFDCE9' }]}>
      {!calm && (
        <>
          <View style={styles.rayures}>{RAYURES.map(i => <View key={i} style={[styles.rayure, { left: (14 + i * 40) * k, width: 20 * k }]} />)}</View>
          <Image source={POUTRE} accessible={false} resizeMode="stretch" style={[styles.poutre, { width: largeur, height: 40 * k }]} />
        </>
      )}
      <View style={{ width: l }}>
        <View style={[styles.pose, etroit && styles.empile, { paddingHorizontal: 24 * k }]}>
          <View
            accessible accessibilityRole="image" accessibilityLabel={cache ? 'Le bocal est presque vide' : `Le bocal : ${mot(reste)} sur ${bonbonsMax}`}
            style={[{ width: 152 * k, height: 192 * k, marginBottom: -8 * k }, etroit && styles.dessous]}
          >
            <Image source={BOCAL} accessible={false} resizeMode="stretch" style={styles.plein} />
            {PLACES.slice(0, Math.max(0, Math.min(12, reste))).map(([x, y], i) => (
              <Image key={i} source={imageNette(COULEURS[i % 6])} accessible={false} style={{ position: 'absolute', left: (x - 4) * k, top: y * k, width: 34 * k, height: 34 * k }} />
            ))}
          </View>
          <View style={[styles.droite, etroit && styles.large]}>
            <View style={styles.carte}>
              <Text style={[text(16, berryFonts.bouton), styles.texte]}>Mon énergie</Text>
              <Text style={[text(24, berryFonts.titre), styles.nombre]}>{cache ? 'doucement' : `${reste} sur ${bonbonsMax}`}</Text>
              <LienDiscret taille={15.5} label={todayBasket.length ? 'Refaire le point' : 'Faire le point'} onPress={refaire} />
            </View>
            {!calm && !etroit && (
              <View style={[styles.objets, { gap: 4 * k }]}>
                <Image source={LAPIN} accessible={false} resizeMode="contain" style={{ width: 40 * k, height: 67 * k }} />
                <Image source={CHAMPIGNON} accessible={false} resizeMode="contain" style={{ width: 80 * k, height: 70 * k }} />
              </View>
            )}
          </View>
        </View>
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.commode, { marginHorizontal: 14 * k, paddingTop: 36 * k, paddingHorizontal: 11 * k, paddingBottom: 14 * k, gap: 11 * k }]}>
          <Image source={COMMODE} accessible={false} resizeMode="stretch" style={{ position: 'absolute', left: -8 * k, right: -8 * k, top: -4 * k, width: 378 * k, height: 39 * k }} />
          {[0, 1, 2, 3].map(i => <Image key={i} source={TIROIR} accessible={false} resizeMode="stretch" style={{ width: '100%', height: 108 * k }} />)}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bas: { alignItems: 'center', overflow: 'hidden' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  rayures: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, pointerEvents: 'none' },
  rayure: { position: 'absolute', top: 0, bottom: 0, backgroundColor: '#FFD0E1' },
  poutre: { position: 'absolute', left: 0, top: 0 },
  pose: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, zIndex: 1 },
  empile: { flexDirection: 'column-reverse', alignItems: 'center' },
  dessous: { marginTop: 6 },
  droite: { flex: 1, alignSelf: 'stretch', justifyContent: 'space-between', gap: 6 },
  large: { flex: 0, alignSelf: 'center', minWidth: 230 },
  objets: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', marginBottom: -3 },
  carte: { alignItems: 'center', paddingHorizontal: 8, paddingTop: 11, borderRadius: 24, backgroundColor: c.blanc, boxShadow: '0px 5px 0px #F4B9D6' },
  texte: { color: c.texte, textAlign: 'center' },
  nombre: { color: c.titre, textAlign: 'center' },
  commode: { backgroundColor: c.blanc, borderRadius: 16, boxShadow: '0px 7px 0px #F0C6D8' },
});
