import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { VISUELS } from '../boutons/visuels';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { BocalTerrarium } from './BocalTerrarium';
import { Cadre, useGrandTexte, useMesures } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { TERRARIUM } from './dessins';
import { ACCUEIL_TERRARIUM, avancee, IdPartie, MONDES, PARTIES, useMonde } from './exemples';
import { BoutonReglages, Bulle } from './Tetes';

const TITRE = 'Mon terrarium';

interface Page { choisi?: IdPartie; toucher: (partie: IdPartie) => void; expliquer: () => void; parcours: () => void; collection: () => void; dico: () => void }

/** La page du terrarium : elle ouvre les petits mondes et la collection. */
export function EcranTerrarium() {
  const nav = useNavigation() as any;
  const { calm } = useBerryStyle();
  const [choisi, setChoisi] = useState<IdPartie>();
  const page: Page = {
    choisi,
    toucher: id => setChoisi(id === choisi ? undefined : id),
    // Une partie après l'autre, puis on revient au début.
    expliquer: () => setChoisi(PARTIES[PARTIES.findIndex(p => p.id === choisi) + 1]?.id),
    parcours: () => nav.navigate('Mondes'),
    collection: () => nav.navigate('Collection'),
    dico: () => nav.navigate('DicoDoux'),
  };
  return (
    <Cadre options={fermer => <BoutonSecondaire compact label="L’ancien jardin" onPress={() => { fermer(); nav.navigate('AncienJardin'); }} />}>
      {calm ? <Calme {...page} /> : <Normale {...page} />}
    </Cadre>
  );
}

const explication = (choisi?: IdPartie) => PARTIES.find(p => p.id === choisi) ?? ACCUEIL_TERRARIUM;

/** La scène du croquis, sur un écran de 390 : du haut de Chérie au bas du bocal. */
const SCENE = { l: 390, h: 574, nappe: 500 };

function Normale({ choisi, toucher, parcours, collection, dico }: Page) {
  const { text } = useBerryStyle();
  const { width, height, haut } = useMesures();
  const grand = useGrandTexte();
  const [page, setPage] = useState(0);
  const [bas, setBas] = useState(0);
  const [papier, setPapier] = useState<Taille>();
  // C'est la scène qui rétrécit, jamais la bulle. En dessous de 0,6, la page défile.
  const e = Math.max(0.6, Math.min((page - bas - Math.max(0, haut - 2)) / SCENE.h, width / SCENE.l, 1.5));
  const hDecor = Math.max(height * 1.064, width / 1.6156);
  const lVichy = Math.max(600, width, (bas + 74 * e + 40) * 1.415);
  return (
    <View style={styles.page} onLayout={({ nativeEvent: { layout } }) => setPage(layout.height)}>
      <Image source={TERRARIUM.decor} accessible={false} style={{ position: 'absolute', left: (width - hDecor * 1.6156) / 2 - 15 * Math.min(1, (hDecor * 1.6156 - width) / 30), top: height - hDecor, width: hDecor * 1.6156, height: hDecor }} />
      <View style={styles.voile} />
      {page > 0 && (
        <ScrollView contentContainerStyle={[styles.contenu, { paddingTop: Math.max(0, haut - 2) }]}>
          <View style={{ width: SCENE.l * e, height: SCENE.h * e, opacity: bas ? 1 : 0 }}>
            <Image source={TERRARIUM.cherie} accessible={false} style={{ position: 'absolute', left: 18 * e, top: 0, width: 354 * e, height: 504.5 * e }} />
            <Image source={TERRARIUM.vichy} accessible={false} style={{ position: 'absolute', left: (SCENE.l * e - lVichy) / 2, top: SCENE.nappe * e, width: lVichy, height: lVichy * 0.7068 }} />
            <View style={{ position: 'absolute', left: 60 * e, top: 272 * e }}><BocalTerrarium mains largeur={270 * e} choisi={choisi} onToucher={toucher} /></View>
            <LivreDico e={e} marge={(width - SCENE.l * e) / 2} onPress={dico} />
          </View>
          <View onLayout={({ nativeEvent: { layout } }) => setBas(layout.height)} style={styles.bas}>
            <Bulle papier nom="Chérie" style={styles.bulle}>
              <Explication choisi={choisi} />
              <View style={styles.boutons}>
                <BoutonPrincipal compact label="Mon parcours" onPress={parcours} style={[styles.bouton, styles.parcours, grand && styles.grand]} />
                <BoutonSecondaire compact taille={14.5} label="Ma collection" onPress={collection} style={[styles.bouton, styles.collection, grand && styles.grand]} />
              </View>
            </Bulle>
          </View>
          <View style={[styles.entete, { top: haut }]}>
            <View onLayout={({ nativeEvent: { layout } }) => setPapier({ l: layout.width, h: layout.height })} style={styles.papier}>
              <FondImage visuels={VISUELS.papier} taille={papier} />
              <Text accessibilityRole="header" style={[text(19, berryFonts.titre), styles.titre]}>{TITRE}</Text>
            </View>
            <View style={styles.reglages}><BoutonReglages /></View>
          </View>
        </ScrollView>
      )}
    </View>
  );
}

/** Le bas et la gauche du livre dans la scène, à droite du bocal. */
const LIVRE = { x: 349, y: 558, bocal: 313, cote: 60 };

/** Le Dico doux, posé sur la nappe. Le livre rétrécit avec la scène, son étiquette reste lisible. */
function LivreDico({ e, marge, onPress }: { e: number; marge: number; onPress: () => void }) {
  const { text } = useBerryStyle();
  const grand = useGrandTexte();
  const [l, setL] = useState(76);
  // Jamais devant le bocal, jamais hors de l'écran.
  const left = Math.min(Math.max(LIVRE.x * e - l / 2, LIVRE.bocal * e), SCENE.l * e + marge - l - 1);
  const cote = LIVRE.cote * e;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel="Dico doux" onPress={onPress} onLayout={({ nativeEvent: { layout } }) => setL(layout.width)}
      style={({ pressed }) => [styles.livre, { left, bottom: (SCENE.h - LIVRE.y) * e - 12 }, pressed && styles.appuye]}
    >
      <View style={[styles.ombre, { width: cote * 0.8, height: 9 * e, top: cote * 0.8 }]} />
      <Image source={imageNette(TERRARIUM.dico)} accessible={false} style={{ width: cote, height: cote, transform: [{ rotate: '-5deg' }] }} />
      <View style={styles.etiquette}><Text style={[text(grand ? 11.5 : 12.5, berryFonts.bouton), styles.texte]}>{grand ? 'Dico\ndoux' : 'Dico doux'}</Text></View>
    </Pressable>
  );
}

/** Le texte de la bulle. Elle garde la place du plus long : rien ne saute quand on touche. */
function Explication({ choisi }: { choisi?: IdPartie }) {
  const { text } = useBerryStyle();
  const [hauteurs, setHauteurs] = useState<Record<string, number>>({});
  const police = [text(14.7, berryFonts.bouton), styles.texte];
  return (
    <View style={[styles.explication, { minHeight: Math.max(0, ...Object.values(hauteurs)) }]}>
      <Text accessibilityLiveRegion="polite" style={police}>{explication(choisi).bulle}</Text>
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.mesure}>
        {[ACCUEIL_TERRARIUM, ...PARTIES].map(({ titre, bulle }) => (
          <Text key={titre} onLayout={({ nativeEvent: { layout } }) => setHauteurs(h => (h[titre] === layout.height ? h : { ...h, [titre]: layout.height }))} style={[police, styles.fantome]}>{bulle}</Text>
        ))}
      </View>
    </View>
  );
}

function Calme({ choisi, toucher, expliquer, parcours, collection, dico }: Page) {
  const energie = useMonde(MONDES[0]);
  const { titre, phrase } = choisi ? explication(choisi) : { ...ACCUEIL_TERRARIUM, phrase: avancee(energie) };
  return (
    <GabaritCalme
      entete={TITRE} dessin={<BocalTerrarium largeur={242} choisi={choisi} onToucher={toucher} />} bas={41} titre={titre} phrase={phrase}
      liens={[{ label: 'Explique-moi', onPress: expliquer }, { label: 'Ma collection', onPress: collection }, { label: 'Dico doux', onPress: dico }]}
    >
      <BoutonLavande label="Mon parcours" onPress={parcours} style={boutonCalme} />
    </GabaritCalme>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', backgroundColor: '#BFDDF8' },
  voile: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#FFF6E6', opacity: 0.22 },
  contenu: { flexGrow: 1, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  entete: { position: 'absolute', left: 0, right: 0, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 62, pointerEvents: 'box-none' },
  papier: { minWidth: 206, minHeight: 41, paddingHorizontal: 16, paddingTop: 5, paddingBottom: 8, alignItems: 'center', justifyContent: 'center' },
  titre: { textAlign: 'center', color: c.titre },
  reglages: { position: 'absolute', right: 9, top: 0 },
  // La nappe du menu dépasse de 16 sur la page.
  bas: { width: '100%', maxWidth: 362, paddingHorizontal: 6, paddingTop: 4, paddingBottom: 18 },
  bulle: { paddingTop: 20, paddingBottom: 9, paddingHorizontal: 12, gap: 6 },
  explication: { width: '100%', maxWidth: 284, justifyContent: 'center' },
  texte: { textAlign: 'center', color: c.texte },
  mesure: { position: 'absolute', left: 0, right: 0, top: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' },
  fantome: { position: 'absolute', left: 0, right: 0 },
  livre: { position: 'absolute', minWidth: 44, minHeight: 44, alignItems: 'center' },
  appuye: { opacity: 0.75 },
  ombre: { position: 'absolute', borderRadius: 20, backgroundColor: '#6B1730', opacity: 0.16 },
  etiquette: { minWidth: 76, minHeight: 24, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 2, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF8', boxShadow: '0px 2px 0px #EFB3CB' },
  boutons: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  bouton: { minHeight: 50, paddingTop: 6, paddingBottom: 11 },
  // Un nom sur deux lignes garde de l'air autour de lui.
  grand: { paddingTop: 10, paddingBottom: 16, paddingHorizontal: 8, flexGrow: 1, flexBasis: 140 },
  parcours: { flexGrow: 180, flexBasis: 165 },
  collection: { flexGrow: 134, flexBasis: 125 },
});
