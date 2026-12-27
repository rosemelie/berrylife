import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Confort } from '../../data/questionnaire';
import { CONFORTS } from '../../data/questionnaire';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Ajuste } from './Ajuste';
import { Coche } from './Champs';

export const DESSINS_CONFORT: Record<Confort | 'cadenas', ImageSourcePropType> = {
  cloche: require('../../../assets/pages/cf-i-cloche.webp'), lune: require('../../../assets/pages/cf-i-lune.webp'), escargot: require('../../../assets/pages/cf-i-escargot.webp'),
  coeurs: require('../../../assets/pages/cf-i-coeurs.webp'), tel: require('../../../assets/pages/cf-i-tel.webp'), livre: require('../../../assets/pages/cf-i-livre.webp'),
  cadenas: require('../../../assets/pages/cf-i-cadenas.webp'),
};
const BANDES: Record<Confort | 'gris', ImageSourcePropType> = {
  cloche: require('../../../assets/pages/cf-l-cloche.webp'), lune: require('../../../assets/pages/cf-l-lune.webp'), escargot: require('../../../assets/pages/cf-l-escargot.webp'),
  coeurs: require('../../../assets/pages/cf-l-coeurs.webp'), tel: require('../../../assets/pages/cf-l-tel.webp'), livre: require('../../../assets/pages/cf-l-livre.webp'),
  gris: require('../../../assets/pages/cf-l-gris.webp'),
};
const CASES: Record<Confort | 'gris', ImageSourcePropType> = {
  cloche: require('../../../assets/pages/cf-p-cloche.webp'), lune: require('../../../assets/pages/cf-p-lune.webp'), escargot: require('../../../assets/pages/cf-p-escargot.webp'),
  coeurs: require('../../../assets/pages/cf-p-coeurs.webp'), tel: require('../../../assets/pages/cf-p-tel.webp'), livre: require('../../../assets/pages/cf-p-livre.webp'),
  gris: require('../../../assets/pages/cf-p-gris.webp'),
};
const CADRE = require('../../../assets/pages/cf-cadre.webp');
const VERT = '#3E8E2F';

interface BandeProps {
  bande: Confort | 'gris';
  dessin: ImageSourcePropType;
  titre: string;
  aide?: string;
  /** Un réglage qui s'allume et s'éteint. Sinon, la bande ouvre une page. */
  actif?: boolean;
  onPress: () => void;
}

/** Une bande de couleur avec son dessin. */
export function Bande({ bande, dessin, titre, aide, actif, onPress }: BandeProps) {
  const { text } = useBerryStyle();
  const reglage = actif !== undefined;
  return (
    <Pressable
      accessibilityRole={reglage ? 'switch' : 'button'} accessibilityLabel={aide ? `${titre}. ${aide}` : titre}
      {...(reglage && { accessibilityState: { checked: actif }, 'aria-checked': actif })}
      onPress={onPress} style={({ pressed }) => [styles.bande, pressed && styles.appui]}
    >
      <Image source={BANDES[bande]} accessible={false} resizeMode="stretch" style={styles.plein} />
      <View style={styles.boite}><Image source={dessin} accessible={false} resizeMode="contain" style={[styles.petitDessin, actif === false && styles.eteint]} /></View>
      <View style={styles.textes}>
        <Text style={[text(17, berryFonts.bouton), { color: c.texte }]}>{titre}</Text>
        {!!aide && <Text style={[text(14.5, berryFonts.bouton), { color: c.secondaire }]}>{aide}</Text>}
      </View>
      {reglage && <View style={styles.marque}>{actif && <Coche taille={30} couleur={VERT} style={styles.aSaPlace} />}</View>}
    </Pressable>
  );
}

interface Props { textes: Record<Confort, string[]>; actif: (cle: Confort) => boolean; changer: (cle: Confort) => void }

/** Les conforts, l'un sous l'autre. */
export function BandesConfort({ textes, actif, changer }: Props) {
  return (
    <View style={styles.bandes}>
      {CONFORTS.map(cle => <Bande key={cle} bande={actif(cle) ? cle : 'gris'} dessin={DESSINS_CONFORT[cle]} titre={textes[cle][0]} aide={textes[cle][1]} actif={actif(cle)} onPress={() => changer(cle)} />)}
    </View>
  );
}

/** Les conforts comme six carrés de tissu dans un cadre. */
export function CadreConfort({ textes, actif, changer }: Props) {
  return (
    <Ajuste forme={692 / 1108} max={600}>
      {(l, h) => (
        <>
          <Image source={CADRE} accessible={false} resizeMode="stretch" style={styles.plein} />
          <View style={[styles.cases, { left: l * 0.052, right: l * 0.052, top: h * 0.033, bottom: h * 0.033 }]}>
            {CONFORTS.map(cle => {
              const mis = actif(cle);
              const police = Math.min(16, l * 0.05);
              return (
                <Pressable
                  key={cle} accessibilityRole="switch" accessibilityLabel={`${textes[cle][0]}. ${textes[cle][1]}`} accessibilityState={{ checked: mis }} aria-checked={mis}
                  onPress={() => changer(cle)} style={({ pressed }) => [styles.case, pressed && styles.appui]}
                >
                  <Image source={CASES[mis ? cle : 'gris']} accessible={false} resizeMode="stretch" style={styles.plein} />
                  <Image source={DESSINS_CONFORT[cle]} accessible={false} resizeMode="contain" style={[{ width: l * 0.21, height: l * 0.21 }, !mis && styles.eteint]} />
                  <Text style={[styles.motCase, { fontSize: police, lineHeight: police * 1.2 }]}>{textes[cle][0]}</Text>
                  {mis && <Coche taille={30} couleur={VERT} style={styles.coin} />}
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </Ajuste>
  );
}

const styles = StyleSheet.create({
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  appui: { opacity: 0.8 },
  eteint: { opacity: 0.4 },
  bandes: { gap: 8 },
  bande: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 12, paddingRight: 14, paddingTop: 9, paddingBottom: 13 },
  boite: { width: 52, height: 52, borderRadius: 15, backgroundColor: c.papier, alignItems: 'center', justifyContent: 'center' },
  petitDessin: { width: 42, height: 42 },
  textes: { flex: 1 },
  marque: { width: 30, height: 30 },
  aSaPlace: { right: 0, top: 0 },
  cases: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' },
  case: { width: '49.6%', height: '33%', alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: '3%' },
  motCase: { fontFamily: berryFonts.bouton, textAlign: 'center', color: c.texte },
  coin: { right: 6, top: 6 },
});
