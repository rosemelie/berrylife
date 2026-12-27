import React, { useEffect, useRef, useState } from 'react';
import { Animated, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DESSINS_COMPAGNONS } from '../../data/dessinsCompagnons';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useFondu } from '../../hooks/useFondu';
import { useMouvementReduit, useSansAnimation } from '../../hooks/useSansAnimation';
import type { CompanionKey } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, BulleCompagnon } from '../boutons';
import { ReglagesPage } from '../entree';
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
  /** Change à chaque page : on remonte en haut. */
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
   * `ligne` le titre et le numéro côte à côte, `grand` presque la moitié de la page,
   * `suite` la bulle a déjà dit le titre, `rien` pas de papier.
   */
  papier?: 'carte' | 'bois' | 'ciel' | 'ligne' | 'grand' | 'suite' | 'rien';
  titreRouge?: boolean;
  fete?: boolean;
  // En Overstimulated seulement.
  trajet?: Trajet;
  /** L'aide passe sous la réponse. */
  aideApres?: boolean;
  /** Le titre commence plus haut (une longue page) ou plus bas. */
  depart?: 'haut' | 'bas';
  /** Rien ne change de place d'un mode à l'autre : le décor fond, la question et les boutons restent. */
  stable?: boolean;
}

const LARGE = 560;

/** Une page de l'inscription ou du questionnaire : un décor, une question, deux boutons. */
export function PageParcours({
  cle, titre, aide, progres, retour, suivant, erreur, children, decor = 'pique', dessin, bulle, compagnon = 'cherry', humeur = 'normal', pose,
  papier = 'grand', titreRouge, fete, trajet = 'libre', aideApres, depart, stable, scene, dessinHaut,
}: Props) {
  const { calm, text } = useBerryStyle();
  const insets = useSafeAreaInsets();
  const espace = useEspace();
  const immobile = useMouvementReduit();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const rouleau = useRef<ScrollView>(null);
  useEffect(() => { rouleau.current?.scrollTo({ y: 0, animated: false }); }, [cle]);

  const fondu = useFondu(calm);
  const enNormal = { opacity: fondu.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) };

  // Sur un écran large, la bulle tient entre les deux boutons ronds : le dessin a plus de place.
  const bulleEnHaut = !!bulle && page.l >= 530;
  const fil = calm && !stable;

  const entete = { accessibilityRole: 'header', accessibilityLiveRegion: 'polite' } as const;
  const lAide = !!aide && <Text style={[text(fil ? 17 : 15, berryFonts.bouton), styles.aide]}>{aide}</Text>;
  const question = papier === 'ligne' && !fil ? (
    <View style={styles.ligne}>
      <Text {...entete} style={[text(21, berryFonts.titre), styles.titreLigne]}>{titre}</Text>
      {progres?.court && <Text accessibilityLabel={progres.texte} style={[text(14, berryFonts.bouton), styles.aide]}>{progres.court}</Text>}
    </View>
  ) : (
    <>
      {progres && !fil && pose !== 'tient' && <Text style={[text(14, berryFonts.bouton), styles.aide]}>{progres.texte}</Text>}
      <Text {...entete} style={[text(fil ? (titre.length > 26 ? 26 : 30) : pose === 'tient' ? 21 : 22, berryFonts.titre), styles.titre, (calm || titreRouge || pose === 'tient') && styles.titreRouge]}>{titre}</Text>
      {!(fil && aideApres) && lAide}
    </>
  );
  const dire = !!erreur && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[text(16.5, berryFonts.bouton), styles.erreur]}>{erreur}</Text>;
  const enHaut = papier === 'carte' || papier === 'bois' || papier === 'ciel';

  const normal = enHaut ? (
    <>
      {papier === 'ciel' ? (
        <View style={styles.ciel}>
          <Text style={[text(15, berryFonts.bouton), styles.aideCiel]}>{[aide, progres?.court].filter(Boolean).join(' · ')}</Text>
          <TexteContour titre contour="#3F78B8" style={[text(28, berryFonts.titre), styles.centre]}>{titre}</TexteContour>
        </View>
      ) : <View style={[styles.carte, papier === 'bois' && styles.bois]}>{question}</View>}
      {children}
      {dire && <View style={styles.carte}>{dire}</View>}
    </>
  ) : (
    <>
      {!!bulle && <View style={styles.bulle}><BulleCompagnon key={bulle} entier compacte compagnon={DESSINS_COMPAGNONS[compagnon].bulle} nom={DESSINS_COMPAGNONS[compagnon].nom} texte={bulle} /></View>}
      {(papier === 'suite' || papier === 'rien') && <Text {...entete} style={styles.cache}>{titre}</Text>}
      {dessin ?? <CherieDebout humeur={humeur} pose={pose} />}
      {papier === 'rien' ? <>{children}{dire && <View style={styles.carte}>{dire}</View>}</> : (
        <View style={[styles.papier, papier === 'grand' && !!dessin && { minHeight: page.h * 0.4 }, pose === 'tient' && styles.papierTenu]}>
          {papier !== 'suite' && <View style={styles.question}>{question}</View>}
          {children}{dire}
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
      {stable && page.l > 0 && <Animated.View style={[styles.couche, enNormal]}><DecorPiqueNique page={page} jour /></Animated.View>}
      {!stable && !calm && page.l > 0 && (decor === 'pique'
        ? <DecorPiqueNique page={page} jour />
        : <Image source={decor === 'nappe' ? NAPPE : JOUR_NUIT} accessible={false} resizeMode="cover" style={styles.fond} />)}
      {fete && !calm && !immobile && <Confettis />}
      {scene && !calm ? <View style={[styles.scene, { marginTop: insets.top }]}>{scene}</View> : (
        <ScrollView ref={rouleau} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.contenu}>
          {fil ? (
            <PageFil trajet={trajet} haut={insets.top} part={progres && progres.n / progres.total} label={progres?.texte}>
              <View style={[styles.colonne, { paddingTop: insets.top + (depart === 'haut' ? 56 : 62) + espace(depart === 'haut' ? 4 : depart === 'bas' ? 100 : 18) }]}>
                {question}{children}{aideApres && lAide}{dire}
              </View>
              <Prise cle="place" style={styles.place} />
            </PageFil>
          ) : (
            <View style={[styles.normal, { paddingTop: insets.top + (bulleEnHaut || dessinHaut ? 10 : enHaut ? 52 : 62) }]}>
              {stable ? (
                <>
                  <View style={styles.reste}><Animated.View {...cacher(calm)} style={[styles.couche, enNormal]}>{dessin}</Animated.View></View>
                  <View style={[styles.papier, { minHeight: page.h * 0.4 }]}><View style={styles.question}>{question}</View>{children}{dire}</View>
                </>
              ) : normal}
            </View>
          )}
        </ScrollView>
      )}
      <View style={[styles.boutons, fil && styles.boutonsFil, { paddingBottom: insets.bottom + 14 }]}>
        {retour && <BoutonSecondaire {...retour} style={styles.retour} />}
        <BoutonPrincipal {...suivant} style={retour ? styles.suivant : styles.seul} />
      </View>
      <ReglagesPage debut />
    </KeyboardAvoidingView>
  );
}

/** Ce qui a fondu ne se lit plus. */
const cacher = (oui: boolean) => (oui ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const : {});

/** Chérie, debout dans la place qui reste. On peut lui caresser la tête. */
export function CherieDebout({ humeur, pose, max = 362 }: { humeur: Humeur; pose?: Pose; max?: number }) {
  const { height } = useWindowDimensions();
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
  ligne: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 10, paddingHorizontal: 8 },
  titreLigne: { color: c.texte },
  erreur: { textAlign: 'center', color: c.titre },
  // Lu par les lecteurs d'écran ; à l'image, la bulle le dit déjà.
  cache: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  bulle: { alignSelf: 'center', width: '100%', maxWidth: 400 },
  couche: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  scene: { flex: 1 },
  reste: { flexGrow: 1, flexBasis: 0, minHeight: 10 },
  question: { gap: 3 },
  papier: { gap: 8, justifyContent: 'space-evenly', paddingHorizontal: 16, paddingTop: 12, paddingBottom: 14, borderRadius: 28, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  // Les mains dépassent en haut de la feuille.
  papierTenu: { width: '100%', maxWidth: 336, alignSelf: 'center', gap: 2, paddingTop: 24, paddingBottom: 6, borderRadius: 14, boxShadow: '0px 6px 0px #F0DCCB' },
  carte: { alignSelf: 'center', gap: 3, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  bois: { borderRadius: 14, borderWidth: 3, borderColor: '#C97B43', backgroundColor: '#FFF6E2', boxShadow: '0px 4px 0px rgba(120, 66, 20, 0.35)' },
  ciel: { gap: 4, paddingHorizontal: 34, alignItems: 'center' },
  aideCiel: { textAlign: 'center', color: '#1D4775' },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 10 },
  // Le fil descend jusqu'au bouton.
  boutonsFil: { marginTop: -10, pointerEvents: 'box-none' },
  retour: { flexGrow: 1, flexBasis: 104, maxWidth: 190 },
  suivant: { flexGrow: 1.6, flexBasis: 168, maxWidth: 300 },
  seul: { flexGrow: 1, maxWidth: 280 },
  tete: { position: 'absolute', left: 0, right: 0, top: 0, height: '58%' },
});
