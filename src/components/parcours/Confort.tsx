import React from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import type { Confort } from '../../data/questionnaire';
import { CONFORTS } from '../../data/questionnaire';
import { ImageFixe } from '../ImageFixe';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Ajuste } from './Ajuste';
import { Coche } from './Champs';
import { Prise } from './Fil';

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
  /** Le dessin est un personnage : on n'en montre que la tête. */
  tete?: boolean;
  titre: string;
  aide?: string;
  /** Un réglage qui s'allume et s'éteint. Sinon, la bande ouvre une page. */
  actif?: boolean;
  onPress: () => void;
}

/** Une bande de couleur avec son dessin. */
export function TeteSeule({ source, cote }: { source: ImageSourcePropType; cote: number }) {
  return <View style={{ width: cote, height: cote, overflow: 'hidden' }}><Image source={source} accessible={false} resizeMode="contain" style={{ width: cote, height: cote * 1.39 }} /></View>;
}

export function Bande({ bande, dessin, tete, titre, aide, actif, onPress }: BandeProps) {
  const { text } = useBerryStyle();
  const reglage = actif !== undefined;
  return (
    <Pressable
      accessibilityRole={reglage ? 'switch' : 'button'} accessibilityLabel={aide ? `${titre}. ${aide}` : titre}
      {...(reglage && { accessibilityState: { checked: actif }, 'aria-checked': actif })}
      onPress={onPress} style={({ pressed }) => [styles.bande, pressed && styles.appui]}
    >
      <Image source={BANDES[bande]} accessible={false} resizeMode="stretch" style={styles.plein} />
      <View style={styles.boite}>{tete ? <TeteSeule source={dessin} cote={46} /> : <Image source={dessin} accessible={false} resizeMode="contain" style={[styles.petitDessin, actif === false && styles.eteint]} />}</View>
      <View style={styles.textes}>
        <Text style={[text(17, berryFonts.bouton), { color: c.texte }]}>{titre}</Text>
        {!!aide && <Text style={[text(14.5, berryFonts.bouton), { color: c.secondaire }]}>{aide}</Text>}
      </View>
      {reglage && <View style={styles.marque}>{actif && <Coche taille={30} couleur={VERT} style={styles.aSaPlace} />}</View>}
    </Pressable>
  );
}

interface Props { textes: Record<Confort, string[]>; groupes: { actifs: string; inactifs: string }; actif: (cle: Confort) => boolean; changer: (cle: Confort) => void }

/** Les conforts, l'un sous l'autre. */
export function BandesConfort({ textes, groupes, actif, changer }: Props) {
  const { text } = useBerryStyle();
  const rang = (oui: boolean) => CONFORTS.filter(cle => actif(cle) === oui);
  const nom = (label: string, couleur: string) => <Text key={label} accessibilityRole="header" style={[text(15.5, berryFonts.bouton), styles.groupe, { color: couleur }]}>{label}</Text>;
  const bande = (n: number) => (cle: Confort, i: number) => (
    <Prise key={cle} cle={`point${n + i}`}>
      <Bande bande={actif(cle) ? cle : 'gris'} dessin={DESSINS_CONFORT[cle]} titre={textes[cle][0]} aide={textes[cle][1]} actif={actif(cle)} onPress={() => changer(cle)} />
    </Prise>
  );
  const [oui, non] = [rang(true), rang(false)];
  return (
    <View style={styles.bandes}>
      {[oui.length > 0 && nom(groupes.actifs, '#2F6E17'), ...oui.map(bande(0)), non.length > 0 && nom(groupes.inactifs, c.aide), ...non.map(bande(oui.length))]}
    </View>
  );
}

/** Les conforts comme six carrés de tissu dans un cadre. */
export function CadreConfort({ textes, actif, changer }: Omit<Props, 'groupes'>) {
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
                  <ImageFixe sources={[CASES.gris, CASES[cle]]} montre={mis ? 1 : 0} resizeMode="stretch" style={styles.plein} />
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
  eteint: { opacity: 0.45, filter: 'grayscale(1)' },
  groupe: { paddingLeft: 34 },
  bandes: { gap: 6 },
  bande: { minHeight: 74, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 12, paddingRight: 14, paddingTop: 9, paddingBottom: 13 },
  boite: { width: 52, height: 52, borderRadius: 15, backgroundColor: c.papier, alignItems: 'center', justifyContent: 'center' },
  petitDessin: { width: 42, height: 42 },
  textes: { flex: 1 },
  marque: { width: 30, height: 30 },
  aSaPlace: { right: 0, top: 0 },
  cases: { position: 'absolute', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignContent: 'space-between' },
  case: { width: '49.6%', height: '33%', alignItems: 'center', justifyContent: 'center', gap: 2, paddingHorizontal: '6%' },
  motCase: { fontFamily: berryFonts.bouton, textAlign: 'center', color: c.texte },
  coin: { right: 6, top: 6 },
});
