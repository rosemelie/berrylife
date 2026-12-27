import React, { useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DESSINS_COMPAGNONS } from '../../data/dessinsCompagnons';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import type { CompanionKey } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, BulleCompagnon } from '../boutons';
import { ReglagesPage } from '../entree';
import { Cherie, Humeur } from '../entree/Cherie';
import { ZoneCaresse } from '../entree/objets';
import { DecorPiqueNique } from '../matin/DecorPiqueNique';
import { Ajuste } from './Ajuste';
import { FilDeProgres, LigneDeFil, SceneFil, X_FIL } from './Fil';

const NAPPE = require('../../../assets/dessins/pn-nappe.webp');
const JOUR_NUIT = require('../../../assets/pages/stick-jn.webp');

interface Bouton { label: string; onPress: () => void }
interface Props {
  /** Change à chaque page : on remonte en haut. */
  cle: string;
  titre: string;
  aide?: string;
  progres?: { n: number; total: number; texte: string };
  retour?: Bouton;
  suivant: Bouton;
  erreur?: string;
  children?: React.ReactNode;
  // En Normal seulement.
  decor?: 'pique' | 'nappe' | 'jourNuit';
  /** Le dessin au-dessus du papier. Sans dessin, c'est Chérie, avec sa bulle. */
  dessin?: React.ReactNode;
  bulle?: string;
  /** Qui parle dans la bulle. */
  compagnon?: CompanionKey;
  humeur?: Humeur;
  /** Le titre est écrit sur le décor, sans papier autour. */
  ouvert?: boolean;
  /** La bulle et le dessin disent tout. */
  sansPapier?: boolean;
  /** En Overstimulated : pas de Chérie en bas. */
  sansCherie?: boolean;
}

/** Une page de l'inscription ou du questionnaire : un décor, une question, deux boutons. */
export function PageParcours({ cle, titre, aide, progres, retour, suivant, erreur, children, decor = 'pique', dessin, bulle, compagnon = 'cherry', humeur = 'normal', ouvert, sansPapier, sansCherie }: Props) {
  const { calm, text } = useBerryStyle();
  const insets = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const rouleau = useRef<ScrollView>(null);
  useEffect(() => { rouleau.current?.scrollTo({ y: 0, animated: false }); }, [cle]);

  const question = (
    <>
      {progres && !calm && <Text style={[text(15, berryFonts.bouton), styles.numero]}>{progres.texte}</Text>}
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[text(calm ? 25 : 22, berryFonts.titre), styles.titre, calm && styles.titreCalme]}>{titre}</Text>
      {!!aide && <Text style={[text(16, berryFonts.bouton), styles.aide]}>{aide}</Text>}
    </>
  );
  const dire = !!erreur && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[text(16.5, berryFonts.bouton), styles.erreur]}>{erreur}</Text>;

  return (
    <KeyboardAvoidingView
      style={[styles.page, { backgroundColor: calm ? '#FFF6F1' : decor === 'nappe' ? '#F79A9E' : '#8DC66A' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      onLayout={({ nativeEvent: { layout } }) => { if (layout.width !== page.l || layout.height > page.h) setPage({ l: layout.width, h: layout.height }); }}
    >
      {!calm && page.l > 0 && (decor === 'pique'
        ? <DecorPiqueNique page={page} jour />
        : <Image source={decor === 'nappe' ? NAPPE : JOUR_NUIT} accessible={false} resizeMode="cover" style={styles.fond} />)}
      <ScrollView
        ref={rouleau} keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.contenu, calm ? styles.contenuCalme : styles.contenuNormal, { paddingTop: insets.top + (calm ? 74 : 62) }]}
      >
        {calm ? (
          <>
            <View style={[styles.colonne, sansCherie && styles.reste]}>
              <View style={styles.bord}><LigneDeFil debout /></View>
              {question}{children}{dire}
            </View>
            {!sansCherie && <SceneFil humeur={humeur} />}
          </>
        ) : (
          <>
            {!!bulle && <View style={styles.bulle}><BulleCompagnon key={bulle} entier compacte compagnon={DESSINS_COMPAGNONS[compagnon].bulle} nom={DESSINS_COMPAGNONS[compagnon].nom} texte={bulle} /></View>}
            {ouvert ? <View style={styles.papierLeger}>{question}</View> : dessin ?? <CherieDebout humeur={humeur} />}
            {ouvert ? <>{children}{dire && <View style={styles.papierLeger}>{dire}</View>}</> : !sansPapier && <View style={styles.papier}>{question}{children}{dire}</View>}
          </>
        )}
      </ScrollView>
      <View style={[styles.boutons, { paddingBottom: insets.bottom + 14 }]}>
        {retour && <BoutonSecondaire {...retour} />}
        <BoutonPrincipal {...suivant} style={styles.suivant} />
      </View>
      {calm && progres && page.l > 0 && (
        <View style={[styles.progres, { top: insets.top + 17 }]}>
          <FilDeProgres largeur={Math.min(420, page.l - 124)} part={progres.n / progres.total} label={progres.texte} />
        </View>
      )}
      <ReglagesPage debut />
    </KeyboardAvoidingView>
  );
}

/** Chérie, debout dans la place qui reste. On peut lui caresser la tête. */
export function CherieDebout({ humeur }: { humeur: Humeur }) {
  const sansAnimation = useSansAnimation();
  const [caresses, setCaresses] = useState(0);
  return (
    <Ajuste forme={254 / 362} max={400} enBas>
      {(l, h) => (
        <>
          <Cherie humeur={humeur} caresses={caresses} sansAnimation={sansAnimation} largeur={l} hauteur={h} />
          <ZoneCaresse style={styles.tete} pas={60} onCaresse={() => setCaresses(n => n + 1)} />
        </>
      )}
    </Ajuste>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  fond: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none' },
  contenu: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  contenuNormal: { paddingHorizontal: 14, paddingBottom: 6 },
  contenuCalme: { paddingBottom: 0 },
  bord: { position: 'absolute', left: 0, width: X_FIL * 2, top: -30, bottom: 0, pointerEvents: 'none' },
  colonne: { paddingLeft: X_FIL + 20, paddingRight: 20, gap: 12 },
  reste: { flexGrow: 1 },
  numero: { textAlign: 'center', color: c.secondaire },
  titre: { textAlign: 'center', color: c.texte },
  titreCalme: { color: c.titre },
  aide: { textAlign: 'center', color: c.secondaire },
  erreur: { textAlign: 'center', color: c.titre },
  bulle: { alignSelf: 'center', width: '100%', maxWidth: 400 },
  papier: { gap: 8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 16, borderRadius: 28, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  papierLeger: { alignSelf: 'center', gap: 4, paddingHorizontal: 20, paddingVertical: 12, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 10 },
  suivant: { flexGrow: 1, maxWidth: 260 },
  progres: { position: 'absolute', left: 0, right: 0, alignItems: 'center', pointerEvents: 'none' },
  tete: { position: 'absolute', left: 0, right: 0, top: 0, height: '58%' },
});
