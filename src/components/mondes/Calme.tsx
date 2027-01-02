import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { LienDiscret } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { imageNette } from '../boutons/imageNette';
import { lavande, useTexteEnMots } from '../quetes/bonbons';
import { CALME, DESSINS, LIGNES } from '../quetes/dessins';
import { LARGEUR_MAX, useMesures, useRetour } from './Cadre';
import { BoutonReglages, Croix, EnTete } from './Tetes';

const NAPPE = { l: 1100, h: 376 };

interface Props {
  /** En haut : un titre, une flèche ou une croix. */
  entete?: string;
  retour?: () => void;
  fermer?: () => void;
  dessin: React.ReactNode;
  /** L'espace entre le dessin et le bas de la nappe. */
  bas: number;
  titre: string;
  phrase?: string;
  /** Le bouton ou les réponses. */
  children?: React.ReactNode;
  liens?: { label: string; onPress: () => void }[];
}

/** Le gabarit en Overstimulated : un seul dessin sur la nappe, un titre, une phrase, un bouton, des liens. */
export function GabaritCalme({ entete, retour, fermer, dessin, bas, titre, phrase, children, liens = [] }: Props) {
  const { text } = useBerryStyle();
  const { haut, width } = useMesures();
  const dire = useTexteEnMots();
  const moities = liens.length === 2 || liens.length === 3;
  const large = Math.max(NAPPE.l, width);
  // Un titre sur deux lignes : la nappe et le dessin descendent d'autant.
  const [plus, setPlus] = useState(0);
  return (
    <ScrollView style={[styles.page, styles.coupe]} contentContainerStyle={styles.contenu}>
      <View style={{ paddingTop: haut }}>
        <Image source={imageNette(DESSINS.nappe)} accessible={false} resizeMode="stretch" style={[styles.nappe, { top: haut + plus - 16, width: large, marginLeft: -large / 2 }]} />
        <View style={[styles.encoche, { height: haut + plus }]} />
        <View style={[styles.scene, { height: NAPPE.h + plus }]}>
          <View style={[styles.dessin, { bottom: bas }]}>{dessin}</View>
          {fermer ? <View style={styles.fermer}><Croix onPress={fermer} couleur={lavande.titre} /><BoutonReglages /></View> : <View onLayout={({ nativeEvent: { layout } }) => setPlus(Math.max(0, Math.round(layout.height - 48)))}><EnTete titre={entete} retour={retour} /></View>}
        </View>
      </View>
      <View style={styles.bloc}>
        <Text accessibilityRole={entete ? undefined : 'header'} accessibilityLiveRegion="polite" style={[text(27, berryFonts.titre), styles.titre]}>{dire(titre)}</Text>
        {!!phrase && <Text style={[text(16, berryFonts.bouton), styles.phrase]}>{dire(phrase)}</Text>}
        {children}
        {!!liens.length && (
          <View style={styles.liens}>
            {liens.map((l, i) => (
              <View key={l.label} style={moities && (i < 2 ? styles.moitie : styles.seul)}>
                <LienDiscret vagueEntiere taille={16.5} label={l.label} onPress={l.onPress} vague={CALME.vague} couleur={lavande.lien} />
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

/** « Tous les mondes », « Toutes les leçons », « Toutes les cartes » : toucher une ligne la choisit et revient. */
export function ListeCalme<T extends { id: string; nom: string }>({ titre, lignes, choisie, choisir, retour }: {
  titre: string; lignes: T[]; choisie: string; choisir: (ligne: T) => void; retour: () => void;
}) {
  const { text } = useBerryStyle();
  const { haut } = useMesures();
  const dire = useTexteEnMots();
  useRetour(retour);
  return (
    <ScrollView style={styles.page} contentContainerStyle={[styles.liste, { paddingTop: haut }]}>
      <View style={styles.enteteListe}>
        <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={retour} style={styles.fleche}>
          <Svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke={lavande.titre} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><Path d="M15 5l-7 7 7 7" /></Svg>
        </Pressable>
        <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titreListe]}>{titre}</Text>
        <BoutonReglages />
      </View>
      {lignes.map(l => (
        <BoutonImage key={l.id} label={dire(l.nom)} selected={l.id === choisie} onPress={() => { choisir(l); retour(); }} visuels={LIGNES.calme} style={styles.ligne}>
          <Text style={[text(17, berryFonts.bouton), styles.nomLigne]}>{dire(l.nom)}</Text>
        </BoutonImage>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: lavande.fond },
  contenu: { flexGrow: 1, paddingBottom: 40, overflow: 'hidden' },
  coupe: { overflow: 'hidden' },
  // Derrière l'heure du téléphone, la couleur de la nappe sans ses pois.
  encoche: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: '#F6C9D6' },
  nappe: { position: 'absolute', left: '50%', height: NAPPE.h, pointerEvents: 'none' },
  scene: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center' },
  dessin: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  fermer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48, paddingLeft: 12, paddingRight: 9 },
  bloc: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center', alignItems: 'center', gap: 4, paddingHorizontal: 20, paddingTop: 2 },
  titre: { textAlign: 'center', color: lavande.texte },
  phrase: { textAlign: 'center', color: lavande.doux },
  liens: { width: '100%', maxWidth: 342, marginTop: 13, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', columnGap: 12, rowGap: 9 },
  // Les deux premiers liens : chacun au milieu de sa moitié. Le troisième est seul dessous.
  seul: { width: '100%', alignItems: 'center' },
  moitie: { flexGrow: 1, flexBasis: 150, alignItems: 'center' },
  liste: { width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center', paddingHorizontal: 14, paddingBottom: 40, gap: 8 },
  enteteListe: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 6 },
  fleche: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  titreListe: { flex: 1, color: lavande.titre },
  ligne: { minHeight: 60, alignItems: 'flex-start', paddingHorizontal: 22, paddingTop: 9, paddingBottom: 14 },
  nomLigne: { color: lavande.texte },
});
/** La place du bouton, la même sur tous les écrans calmes. */
export const boutonCalme = { width: 305, maxWidth: '100%', marginTop: 12 } as const;
