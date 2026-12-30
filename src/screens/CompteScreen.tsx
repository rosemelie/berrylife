import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, Fleche, LienDiscret } from '../components/boutons';
import { FondImage, Taille } from '../components/boutons/FondImage';
import { imageNette } from '../components/boutons/imageNette';
import { CALME, COULEURS, NORMAL, TIROIR_OUVERT } from '../components/commode/dessins';
import { ReglagesPage } from '../components/entree';
import { NUITS, QUESTIONS } from '../components/matin/ressentis';
import { lavande } from '../components/quetes/bonbons';
import { BoutonLavande } from '../components/quetes/BoutonsLavande';
import { CALME as LAVANDE } from '../components/quetes/dessins';
import { findSpecialChip } from '../data/chips';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useTexteCommode } from '../i18n/commode';
import { effectiveDateStr, Matin, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const MAX = 4;
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const motDe = (id: string) => {
  const mot = QUESTIONS.flatMap(q => q.mots).find(m => m.id === id)?.mot ?? id;
  return mot.charAt(0).toUpperCase() + mot.slice(1);
};
/** Idées noires, crise de panique, shutdown… : jamais montrés ici. */
const sensible = (id: string) => !!findSpecialChip(id)?.actions.some(a => a.type === 'suggestion_avant_panier' || a.type === 'redirect_crise');

/** Le tiroir « Ce qui a compté » : ce qui a changé le bocal ce matin. Aucun conseil, aucun commentaire. */
export function CompteScreen() {
  const nav = useNavigation() as any;
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const { top, bottom } = useSafeAreaInsets();
  const { matin, bonbonResetHour } = useStore();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [titre, setTitre] = useState(46);
  const duJour = matin?.date === effectiveDateStr(bonbonResetHour) ? matin : null;
  const k = Math.min(page.l / 393, 1.3);
  const faireLePoint = () => nav.navigate('Main', { screen: 'Quête', params: { refaire: true } });

  return (
    <View style={[styles.page, { backgroundColor: calm ? lavande.fond : '#F9CFE0' }]} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && !calm && <Tiroir {...page} k={k} />}
      {page.l > 0 && (
        <ScrollView
          style={{ marginTop: top + 9 + titre, marginBottom: calm ? 0 : 96 * k }}
          contentContainerStyle={[styles.contenu, { width: 393 * k, paddingTop: Math.max(12, 120 * k - top - 9 - titre), paddingHorizontal: 32 * k, paddingBottom: bottom + 24 }]}
        >
          {duJour ? <Calcul matin={duJour} /> : (
            <>
              <Carte><Text style={[text(19, berryFonts.bouton), styles.centre, { color: c.texte }]}>{t.pasEncore}</Text></Carte>
              {calm ? <BoutonLavande label={t.faireLePoint} onPress={faireLePoint} style={styles.bouton} /> : <BoutonPrincipal label={t.faireLePoint} onPress={faireLePoint} style={styles.bouton} />}
            </>
          )}
        </ScrollView>
      )}
      <View onLayout={e => setTitre(e.nativeEvent.layout.height)} style={[styles.haut, { top: top + 9 }]}>
        <Fleche sens="gauche" forme="trait" label={t.retour} onPress={() => nav.goBack()} style={styles.fleche} />
        <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titre]}>{t.compte[0]}</Text>
      </View>
      <ReglagesPage />
    </View>
  );
}

function Calcul({ matin }: { matin: Matin }) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const hideIfLow = useStore(s => s.hideIfLow);
  const langue = useStore(s => s.appLanguage);
  const [tout, setTout] = useState(false);

  // « Exténué·e » et « rayonnant·e » décident seuls de la taille du bocal : eux seuls ont compté.
  const seul = matin.force === 'force_minimum' ? 'extenuee' : matin.force === 'force_maximum' ? 'rayonnante' : null;
  const comptes = seul ? [] : matin.effets.filter(e => e.effet && !sensible(e.id)).sort((a, b) => Math.abs(b.effet) - Math.abs(a.effet));
  const autres = comptes.length - MAX;
  const total = matin.effets.reduce((somme, e) => somme + e.effet, 0);
  const nuit = NUITS.find(n => n.id === matin.nuit)?.mot;
  const cache = hideIfLow && matin.bonbonsDebut <= 2;
  const fort = calm ? lavande.bouton : c.titre;
  const trait = [styles.trait, { borderColor: calm ? lavande.bord : '#F0A8C8' }];

  return (
    <>
      <Carte>
        {seul && <Rang nom={motDe(seul)} valeur={seul === 'extenuee' ? t.petitBocal : t.grandBocal} />}
        {comptes.slice(0, MAX).map(e => <Rang key={e.id} nom={motDe(e.id)} valeur={signe(e.effet)} />)}
        {autres > 0 && <Rang nom={t.autres(autres)} />}
        {nuit && <Rang nom={t.maNuit} valeur={nuit.toLowerCase()} />}
        <View style={trait} />
        <Rang nom={t.jeCommence} valeur={cache ? t.doucement : String(matin.bonbonsDebut)} couleur={fort} />
        {tout && (
          <>
            <View style={trait} />
            <Rang nom={t.bocalHabituel} valeur={String(matin.reference)} />
            {!seul && <Rang nom={t.totalEffets} valeur={signe(total)} />}
            <Rang nom={t.tailleBocal} valeur={String(matin.tailleBocal)} />
            <Rang nom={t.restait} valeur={String(matin.restait)} />
            <Rang nom={t.maNuit} valeur={`× ${matin.multiplicateur.toLocaleString(langue)}`} />
          </>
        )}
      </Carte>
      {!cache && (
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.etoiles}>
          {Array.from({ length: Math.min(21, matin.bonbonsDebut) }, (_, i) => <Image key={i} source={imageNette(COULEURS[i % COULEURS.length])} accessible={false} style={styles.etoile} />)}
        </View>
      )}
      <View style={!calm && styles.pilule}>
        <LienDiscret label={tout ? t.cacherCalcul : t.voirCalcul} onPress={() => setTout(!tout)} {...(calm && { vague: LAVANDE.vague, couleur: lavande.lien })} />
      </View>
    </>
  );
}

function Rang({ nom, valeur, couleur = c.texte }: { nom: string; valeur?: string; couleur?: string }) {
  const { text } = useBerryStyle();
  const police = text(18, berryFonts.bouton);
  return (
    <View accessible style={styles.rang}>
      <Text style={[police, styles.nom]}>{nom}</Text>
      {valeur !== undefined && <Text style={[police, styles.valeur, { color: couleur }]}>{valeur}</Text>}
    </View>
  );
}

function Carte({ children }: { children: React.ReactNode }) {
  const { calm } = useBerryStyle();
  const [taille, setTaille] = useState<Taille>();
  return (
    <View style={styles.carte} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
      <FondImage visuels={(calm ? CALME : NORMAL).carte} taille={taille} />
      {children}
    </View>
  );
}

/** Le tiroir ouvert, sans l'étirer : le fond part du haut, la façade reste en bas. */
function Tiroir({ l, h, k }: { l: number; h: number; k: number }) {
  const image = { position: 'absolute', width: 393 * k, height: 760 * k, left: (l - 393 * k) / 2 } as const;
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, styles.tiroir]}>
      <Image source={imageNette(TIROIR_OUVERT)} accessible={false} style={[image, { bottom: 0 }]} />
      <View style={[styles.coupe, { height: Math.min(h - 100 * k, 640 * k) }]}>
        <Image source={imageNette(TIROIR_OUVERT)} accessible={false} style={[image, { top: 0 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  tiroir: { overflow: 'hidden', pointerEvents: 'none' },
  coupe: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'hidden' },
  contenu: { alignSelf: 'center', alignItems: 'center', gap: 20 },
  carte: { alignSelf: 'stretch', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 26, gap: 14 },
  rang: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  nom: { flexShrink: 1, color: c.texte },
  valeur: { flexShrink: 1, textAlign: 'right' },
  trait: { borderTopWidth: 2, borderStyle: 'dashed' },
  centre: { textAlign: 'center' },
  etoiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  etoile: { width: 40, height: 40 },
  pilule: { borderRadius: 24, paddingHorizontal: 16, backgroundColor: c.papier },
  bouton: { alignSelf: 'stretch' },
  haut: { position: 'absolute', left: 8, right: 66, flexDirection: 'row', alignItems: 'center', gap: 8, zIndex: 7 },
  fleche: { width: 46, height: 46 },
  titre: { flex: 1, textAlign: 'center', color: c.titre },
});
