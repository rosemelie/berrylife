import React, { useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { Image, StyleSheet, Text, View } from 'react-native';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { CALME, COULEURS, NORMAL } from './dessins';
import { NUITS, QUESTIONS } from '../matin/ressentis';
import { lavande } from '../quetes/bonbons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { CALME as LAVANDE } from '../quetes/dessins';
import { findSpecialChip } from '../../data/chips';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { effectiveDateStr, Matin, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

const MAX = 4;
const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
const motDe = (id: string) => {
  const mot = QUESTIONS.flatMap(q => q.mots).find(m => m.id === id)?.mot ?? id;
  return mot.charAt(0).toUpperCase() + mot.slice(1);
};
/** Idées noires, crise de panique, shutdown… : jamais montrés ici. */
const sensible = (id: string) => !!findSpecialChip(id)?.actions.some(a => a.type === 'suggestion_avant_panier' || a.type === 'redirect_crise');

/** Dans le tiroir « Ce qui a compté » : ce qui a changé le bocal ce matin. Aucun conseil, aucun commentaire. */
export function Compte({ faireLePoint }: { faireLePoint: () => void }) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const { matin, bonbonResetHour } = useStore();
  const duJour = matin?.date === effectiveDateStr(bonbonResetHour) ? matin : null;
  return (
    <View style={styles.contenu}>
      {duJour ? <Calcul matin={duJour} /> : (
        <>
          <Carte><Text style={[text(19, berryFonts.bouton), styles.centre, { color: c.texte }]}>{t.pasEncore}</Text></Carte>
          {calm ? <BoutonLavande label={t.faireLePoint} onPress={faireLePoint} style={styles.bouton} /> : <BoutonPrincipal label={t.faireLePoint} onPress={faireLePoint} style={styles.bouton} />}
        </>
      )}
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
  const cache = hideIfLow && estBas(matin.bonbonsDebut, matin.tailleBocal);
  const fort = calm ? lavande.bouton : c.titre;
  const trait = [styles.trait, { borderColor: calm ? lavande.bord : '#F0A8C8' }];

  return (
    <>
      <Carte>
        {seul && <Rang nom={motDe(seul)} valeur={seul === 'extenuee' ? t.petitBocal : t.grandBocal} />}
        {comptes.slice(0, MAX).map(e => <Rang key={e.id} nom={motDe(e.id)} valeur={`${signe(e.effet * 10)}\u00A0%`} />)}
        {autres > 0 && <Rang nom={t.autres(autres)} />}
        {nuit && <Rang nom={t.maNuit} valeur={nuit.toLowerCase()} />}
        <View style={trait} />
        <Rang nom={t.jeCommence} valeur={cache ? t.doucement : String(matin.bonbonsDebut)} couleur={fort} />
        {tout && (
          <>
            <View style={trait} />
            <Rang nom={t.bocalHabituel} valeur={String(matin.reference)} />
            {!seul && <Rang nom={t.totalEffets} valeur={`${signe(total * 10)}\u00A0%`} />}
            <Rang nom={t.tailleBocal} valeur={String(matin.tailleBocal)} />
            <Rang nom={t.restait} valeur={String(matin.restait)} />
            {matin.recharge !== undefined && <Rang nom={t.maNuit} valeur={`+\u00A0${Math.round(matin.recharge * 100)}\u00A0%`} />}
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

const styles = StyleSheet.create({
  contenu: { alignItems: 'center', gap: 16, paddingTop: 10, paddingBottom: 8 },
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
});
