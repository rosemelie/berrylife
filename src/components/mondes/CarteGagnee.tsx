import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, ScrollView, Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BONBONS, Couleur } from '../quetes/dessins';
import { LARGEUR_MAX, useMesures } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { CarteMonde, FORME_CARTE } from './Carte';
import { BulleCompte, DecorDeJour, PLACES, Ruban } from './Collection';
import { DECOR } from './dessins';
import { COLLECTION, Monde } from './exemples';
import { Bulle } from './Tetes';

const AUTOUR: { couleur: Couleur; x: number; y: number }[] = [
  { couleur: 'rose', x: 41, y: 99 }, { couleur: 'bleu', x: 289, y: 86 }, { couleur: 'jaune', x: 312, y: 180 }, { couleur: 'vert', x: 299, y: 283 }, { couleur: 'lilas', x: 43, y: 312 },
];
const PHRASE = 'Le bruit te vide,\ndessiner te recharge.';

/** Écran 7. La carte du monde qu'on vient de finir. */
export function CarteGagnee({ monde, ranger, autreMonde }: { monde: Monde; ranger: () => void; autreMonde: () => void }) {
  const { text, calm } = useBerryStyle();
  const { k, haut } = useMesures();
  if (calm) {
    return (
      <GabaritCalme
        dessin={<CarteMonde monde={monde} finies={monde.total} largeur={194} taille={21} />} bas={55} titre="Une nouvelle carte" phrase={PHRASE}
        liens={[{ label: 'Un autre monde', onPress: autreMonde }]}
      >
        <BoutonLavande label="Ranger ma carte" onPress={ranger} style={boutonCalme} />
      </GabaritCalme>
    );
  }
  return (
    <View style={styles.page}>
      <DecorDeJour />
      <ScrollView contentContainerStyle={{ paddingTop: Math.max(haut, 14), paddingBottom: 30 }}>
        <View style={styles.colonne}>
          <View style={styles.haut}><BulleCompte nom={'Nouvelle carte\u00A0!'}>{'2 cartes gagnées sur\u00A010'}</BulleCompte></View>
          <View style={{ minHeight: 548 * k }}>
            <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.fond}>
              <Image source={imageNette(DECOR.classeurPetit)} accessible={false} resizeMode="stretch" style={{ width: 360 * k, height: '100%', minHeight: 548 * k }} />
              <View style={[styles.vide, { left: 76 * k, top: 40 * k, width: 113 * k, height: 158 * k }]} />
              {COLLECTION.slice(1, 4).map((m, i) => {
                const p = PLACES[i + 1];
                return <View key={m.id} style={[styles.pale, { left: (p.x - 63) * k, top: p.y * k, transform: [{ rotate: `${p.angle}deg` }] }]}><CarteMonde monde={{ ...m, finies: 0 }} largeur={127 * k} /></View>;
              })}
            </View>
            <View style={{ position: 'absolute', left: 50 * k, top: 53 * k, transform: [{ rotate: '-5deg' }] }}>
              <CarteMonde monde={monde} finies={monde.total} largeur={222 * k} taille={24 * k} />
            </View>
            <Ruban x={161} y={63} angle={-7} largeur={72} k={k} />
            {AUTOUR.map(b => <Image key={b.couleur} source={imageNette(BONBONS[b.couleur])} accessible={false} style={[styles.bonbon, { left: b.x * k - 17, top: b.y * k - 17 }]} />)}
            <View style={{ height: (53 + 222 * FORME_CARTE + 32) * k }} />
            <View style={styles.cherie}>
              <Image source={DECOR.cherieContente} accessible={false} style={[styles.saut, { width: 128 * k, height: 169 * k, left: -4 * k, top: -25 * k }]} />
              <Bulle papier nom="Chérie" style={[styles.bulle, { marginLeft: 103 * k }]}>
                <Text accessibilityRole="header" style={[text(16.5, berryFonts.titre), styles.rouge]}>Ce que tu as découvert</Text>
                <Text style={[text(15, berryFonts.bouton), styles.texte]}>{PHRASE}</Text>
              </Bulle>
            </View>
          </View>
          <BoutonPrincipal taille={17} label="Ranger ma carte" onPress={ranger} style={[styles.bouton, styles.ranger]} />
          <BoutonSecondaire taille={16} label="Choisir un autre monde" onPress={autreMonde} style={styles.bouton} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: '#A8D3FA' },
  colonne: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  haut: { minHeight: 64, paddingHorizontal: 66 },
  fond: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  vide: { position: 'absolute', borderWidth: 2.5, borderStyle: 'dashed', borderRadius: 10, borderColor: '#F8D3DF', transform: [{ rotate: '-1deg' }] },
  pale: { position: 'absolute', opacity: 0.5 },
  bonbon: { position: 'absolute', width: 34, height: 34 },
  cherie: { minHeight: 138, paddingBottom: 20 },
  saut: { position: 'absolute' },
  bulle: { marginRight: 12, minHeight: 121, paddingTop: 20, paddingBottom: 18, paddingHorizontal: 16, gap: 4 },
  rouge: { color: c.titre, textAlign: 'center' },
  texte: { color: c.texte, textAlign: 'center' },
  bouton: { alignSelf: 'center', width: 300, maxWidth: '92%' },
  ranger: { marginTop: 8, marginBottom: 9 },
});
