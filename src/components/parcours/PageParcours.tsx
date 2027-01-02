import React, { useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Image, ScrollView, Text, View } from '../../nuit/rn';
import { useTaillePage } from '../../hooks/useTaillePage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DESSINS_COMPAGNONS } from '../../data/dessinsCompagnons';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useFondu } from '../../hooks/useFondu';
import { useMouvementReduit, useSansAnimation } from '../../hooks/useSansAnimation';
import type { CompanionKey } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonsPage, BulleCompagnon } from '../boutons';
import { ReglagesPage } from '../entree';
import { Passage } from '../Passage';
import { Cherie, Humeur, Pose, POSE_BAS } from '../entree/Cherie';
import { ZoneCaresse } from '../entree/objets';
import { DecorPiqueNique } from '../matin/DecorPiqueNique';
import { Ajuste } from './Ajuste';
import { Confettis } from './Confettis';
import { PageFil, Prise, Trajet, useEspace } from './Fil';
import { TexteContour } from './TexteContour';

const NAPPE = require('../../../assets/dessins/pn-nappe.webp');
const JOUR_NUIT = require('../../../assets/pages/stick-jn.webp');

interface Bouton { label: string; onPress: () => void }
interface Props {
  /** Change à chaque page. */
  cle: string;
  titre: string;
  aide?: string;
  /** `texte` est la phrase entière, `court` va dans un coin du papier. */
  progres?: { n: number; total: number; texte: string; court?: string };
  retour?: Bouton;
  suivant: Bouton;
  erreur?: string;
  children?: React.ReactNode;
  /** En Normal : une scène de la maquette, qui prend toute la page au-dessus des boutons. */
  scene?: React.ReactNode;
  /** Le dessin monte jusqu'en haut, derrière les deux boutons ronds. */
  dessinHaut?: boolean;
  // En Normal seulement.
  decor?: 'pique' | 'nappe' | 'jourNuit';
  /** Le dessin au-dessus du papier. Sans dessin, c'est Chérie, avec sa bulle. */
  dessin?: React.ReactNode;
  bulle?: string;
  /** Qui parle dans la bulle. */
  compagnon?: CompanionKey;
  humeur?: Humeur;
  /** Chérie est derrière le papier : elle se cache les yeux, ou tient la feuille. */
  pose?: Pose;
  /**
   * Le papier : `carte` en haut avec la question, `bois` bordée de bois, `ciel` le titre écrit sur le décor,
   * `grand` presque la moitié de la page : le titre y est à la hauteur de celui des scènes,
   * `suite` la bulle a déjà dit le titre, `rien` pas de papier,
   * `feuille` la question et ses réponses sur une seule feuille, sans dessin.
   */
  papier?: 'carte' | 'bois' | 'ciel' | 'grand' | 'suite' | 'rien' | 'feuille';
  titreRouge?: boolean;
  /** Le papier prend la hauteur de son texte, le dessin garde le reste. */
  court?: boolean;
  fete?: boolean;
  // En Overstimulated seulement.
  trajet?: Trajet;
  /** L'aide passe sous la réponse. */
  aideApres?: boolean;
  /** Lignes gardées pour le titre : ce qui suit reste à la même place d'une question à l'autre. */
  lignes?: number;
  /** Rien ne change de place d'un mode à l'autre : le décor fond, la question et les boutons restent. */
  stable?: boolean;
}

const LARGE = 560;

/** Une page de l'inscription ou du questionnaire : un décor, une question, deux boutons. */
export function PageParcours({
  cle, titre, aide, progres, retour, suivant, erreur, children, decor = 'pique', dessin, bulle, compagnon = 'cherry', humeur = 'normal', pose,
  papier = 'grand', titreRouge, court, fete, trajet = 'libre', aideApres, lignes, stable, scene, dessinHaut,
}: Props) {
  const { calm, text } = useBerryStyle();
  const insets = useSafeAreaInsets();
  const espace = useEspace();
  const immobile = useMouvementReduit();
  const [page, setPage] = useState({ l: 0, h: 0 });

  const fondu = useFondu(calm);
  const enNormal = { opacity: fondu.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) };

  // Sur un écran large, la bulle tient entre les deux boutons ronds : le dessin a plus de place.
  const bulleEnHaut = !!bulle && page.l >= 530;
  const fil = calm && !stable;

  const entete = { accessibilityRole: 'header', accessibilityLiveRegion: 'polite' } as const;
  const lAide = !!aide && <Text style={[text(fil ? 17 : 15, berryFonts.bouton), styles.aide]}>{aide}</Text>;
  const tailleTitre = text(fil ? (titre.length > 26 ? 26 : 30) : 22, berryFonts.titre);
  const reserve = lignes ? { minHeight: lignes * (tailleTitre.lineHeight ?? 30) + (aide && !fil ? 76 : aide ? 74 : 0) + (fil ? 0 : 44) } : undefined;
  // La planche des autocollants commence à 390 sur 762 : tous les papiers commencent là.
  const hautLibre = page.h - insets.top - insets.bottom - 84;
  const hautPapier = hautLibre - 390 * Math.min(page.l / 390, hautLibre / 762) - 6;
  // Un champ à remplir reste à la même hauteur d'une page à l'autre.
  const champFixe = papier === 'grand' && !stable && pose !== 'tient' ? { justifyContent: 'flex-start', paddingTop: espace(26) } as const : undefined;
  const grand = (tailleTitre.fontSize ?? 22) > 24;
  const question = (
    <>
      {progres && !fil && <Text style={[text(14, berryFonts.bouton), styles.aide, pose === 'tient' && styles.sousMains]}>{progres.texte}</Text>}
      <Text {...entete} style={[tailleTitre, styles.titre, (calm || titreRouge || pose === 'tient') && styles.titreRouge]}>{titre}</Text>
      {!(fil && aideApres) && lAide}
    </>
  );
  const dire = !!erreur && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[text(16.5, berryFonts.bouton), styles.erreur]}>{erreur}</Text>;
  const enHaut = papier === 'carte' || papier === 'bois' || papier === 'ciel';

  const normal = papier === 'feuille' ? (
    <View style={styles.pied}><View style={styles.feuille}><View style={styles.question}>{question}</View>{children}{dire}</View></View>
  ) : enHaut ? (
    <>
      {papier === 'ciel' ? (
        <View style={styles.ciel}>
          <Text style={[text(15, berryFonts.bouton), styles.aideCiel]}>{[aide, progres?.court].filter(Boolean).join(' · ')}</Text>
          <TexteContour titre contour="#3F78B8" style={[text(28, berryFonts.titre), styles.centre]}>{titre}</TexteContour>
        </View>
      ) : <View style={reserve}><View style={[styles.carte, styles.carteLarge, papier === 'bois' && styles.bois]}>{question}</View></View>}
      {children}
      {dire && <View style={styles.carte}>{dire}</View>}
    </>
  ) : (
    <>
      {!!bulle && <View style={styles.bulle}><BulleCompagnon key={bulle} entier compacte compagnon={DESSINS_COMPAGNONS[compagnon].bulle} nom={DESSINS_COMPAGNONS[compagnon].nom} texte={bulle} /></View>}
      {(papier === 'suite' || papier === 'rien') && <Text {...entete} style={styles.cache}>{titre}</Text>}
      {dessin ?? <CherieDebout humeur={humeur} pose={pose} />}
      {papier === 'rien' ? <>{children}{dire && <View style={styles.carte}>{dire}</View>}</> : (
        <View style={[styles.papier, { minHeight: papier === 'suite' || court ? 132 : hautPapier }, pose === 'tient' && styles.papierTenu]}>
          {papier !== 'suite' && <View style={[styles.question, champFixe && !grand && styles.questionFixe]}>{question}</View>}
          <View style={[styles.reponse, champFixe]}>{children}{dire}</View>
        </View>
      )}
    </>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.page, { backgroundColor: calm || stable ? '#FFF6F1' : decor === 'nappe' ? '#F79A9E' : '#8DC66A' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={({ nativeEvent: { layout } }) => { if (layout.width !== page.l || layout.height > page.h) setPage({ l: layout.width, h: layout.height }); }}
    >
      {page.l > 0 && (stable || !calm) && (
        <Animated.View style={[styles.couche, stable && enNormal]}>
          <Passage cle={decor}>
            {decor === 'pique' ? <DecorPiqueNique page={page} jour /> : <Image source={decor === 'nappe' ? NAPPE : JOUR_NUIT} accessible={false} resizeMode="cover" style={styles.fond} />}
          </Passage>
        </Animated.View>
      )}
      {fete && !calm && !immobile && <Confettis />}
      <Passage cle={cle} transparent={calm}>{scene && !calm ? <View style={[styles.scene, { marginTop: insets.top }]}>{scene}</View> : (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu}>
          {fil ? (
            <PageFil trajet={trajet} haut={insets.top} part={progres && progres.n / progres.total} label={progres?.texte}>
              <View style={[styles.colonne, { paddingTop: insets.top + 62 + espace(18) }]}>
                <View style={[styles.question, reserve]}>{question}</View>{children}{aideApres && lAide}{dire}
              </View>
              <Prise cle="place" style={styles.place} />
            </PageFil>
          ) : (
            <View style={[styles.normal, { paddingTop: insets.top + (bulleEnHaut || dessinHaut ? 10 : enHaut || papier === 'feuille' ? 52 : 62) }]}>
              {stable ? (
                <>
                  <View style={styles.reste}><Animated.View {...cacher(calm)} style={[styles.couche, enNormal]}>{dessin}</Animated.View></View>
                  <View style={[styles.papier, { minHeight: hautPapier }]}><View style={styles.question}>{question}</View><View style={[styles.reponse, champFixe]}>{children}{dire}</View></View>
                </>
              ) : normal}
            </View>
          )}
        </ScrollView>
      )}</Passage>
      <BoutonsPage gauche={retour} droite={suivant} style={fil && styles.boutonsFil} />
      <ReglagesPage debut />
    </KeyboardAvoidingView>
  );
}

/** Ce qui a fondu ne se lit plus. */
const cacher = (oui: boolean) => (oui ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const : {});

/** Chérie, debout dans la place qui reste. On peut lui caresser la tête. */
export function CherieDebout({ humeur, pose, max = 362 }: { humeur: Humeur; pose?: Pose; max?: number }) {
  const { height } = useTaillePage();
  const sansAnimation = useSansAnimation();
  const [caresses, setCaresses] = useState(0);
  const bas = pose ? POSE_BAS[pose] : 362;
  return (
    <Ajuste forme={254 / bas} max={(pose ? 310 : max) * Math.max(1, Math.min(1.5, height / 844))} enBas devant={!!pose}>
      {(l, h) => (
        <>
          {/* Son dessin descend derrière le papier : il ne doit pas prendre les appuis du champ. */}
          <View style={styles.sansAppui}><Cherie humeur={humeur} caresses={caresses} sansAnimation={sansAnimation} largeur={l} hauteur={(l / 254) * 362} pose={pose} /></View>
          <ZoneCaresse style={styles.tete} pas={60} onCaresse={() => setCaresses(n => n + 1)} />
        </>
      )}
    </Ajuste>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden', ...(Platform.OS === 'web' && { overflow: 'clip' as 'hidden' }) },
  sansAppui: { pointerEvents: 'none' },
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' },
  contenu: { flexGrow: 1 },
  normal: { flexGrow: 1, width: '100%', maxWidth: LARGE, alignSelf: 'center', paddingHorizontal: 14, paddingBottom: 6 },
  colonne: { width: '100%', maxWidth: LARGE, alignSelf: 'center', paddingHorizontal: 24, gap: 10 },
  place: { flexGrow: 1, minHeight: 54, pointerEvents: 'none' },
  centre: { textAlign: 'center' },
  titre: { textAlign: 'center', color: c.texte },
  titreRouge: { color: c.titre },
  aide: { textAlign: 'center', color: c.aide },
  reponse: { flexGrow: 1, justifyContent: 'space-evenly', gap: 8 },
  erreur: { textAlign: 'center', color: c.titre },
  // Lu par les lecteurs d'écran ; à l'image, la bulle le dit déjà.
  cache: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  bulle: { alignSelf: 'center', width: '100%', maxWidth: 400 },
  couche: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  scene: { flex: 1 },
  reste: { flexGrow: 1, flexBasis: 0, minHeight: 10 },
  question: { gap: 3 },
  // Les mains de Chérie sont posées là : la ligne garde sa place, et reste lue à voix haute.
  sousMains: { opacity: 0 },
  questionFixe: { minHeight: 82 },
  papier: { gap: 8, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, borderRadius: 28, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  pied: { flexGrow: 1, justifyContent: 'flex-end' },
  feuille: { width: '100%', maxWidth: 500, alignSelf: 'center', gap: 7, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, borderRadius: 28, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  // Les mains dépassent en haut de la feuille.
  papierTenu: { width: '100%', maxWidth: 336, alignSelf: 'center', gap: 2, paddingBottom: 6, borderRadius: 14, boxShadow: '0px 6px 0px #F0DCCB' },
  carte: { alignSelf: 'center', gap: 3, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  carteLarge: { width: '100%', maxWidth: 500 },
  bois: { borderRadius: 14, borderWidth: 3, borderColor: '#C97B43', backgroundColor: '#FFF6E2', boxShadow: '0px 4px 0px rgba(120, 66, 20, 0.35)' },
  ciel: { gap: 4, paddingHorizontal: 34, alignItems: 'center' },
  aideCiel: { textAlign: 'center', color: '#1D4775' },
  // Le fil descend jusqu'au bouton.
  boutonsFil: { marginTop: -10, pointerEvents: 'box-none' },
  tete: { position: 'absolute', left: 0, right: 0, top: 0, height: '58%' },
});
