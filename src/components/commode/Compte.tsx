import React, { useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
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

const signe = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
/** Le nombre, avec un vrai signe moins. */
const signeSeul = (n: number) => String(n).replace('-', '−');
const motDe = (id: string) => {
  const mot = QUESTIONS.flatMap(q => q.mots).find(m => m.id === id)?.mot ?? id;
  return mot.charAt(0).toUpperCase() + mot.slice(1);
};
/** Idées noires, crise de panique, shutdown… : jamais montrés ici. */
const sensible = (id: string) => !!findSpecialChip(id)?.actions.some(a => a.type === 'suggestion_avant_panier' || a.type === 'redirect_crise');

/** Dans le tiroir « D’où vient mon énergie » : ce qui a changé le bocal ce matin. Aucun conseil, aucun commentaire. */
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

/** Deux étapes : la place dans le bocal, puis ce qu'il y a dedans. Les ressentis se déplient. */
function Calcul({ matin }: { matin: Matin }) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const hideIfLow = useStore(s => s.hideIfLow);
  const [tout, setTout] = useState(false);
  const { reference, tailleBocal, restait, recharge, bonbonsDebut } = matin;

  // « Exténué·e » et « rayonnant·e » décident seuls de la taille du bocal : eux seuls ont compté.
  const seul = matin.force === 'force_minimum' ? 'extenuee' : matin.force === 'force_maximum' ? 'rayonnante' : null;
  const comptes = seul ? [] : matin.effets.filter(e => e.effet && !sensible(e.id)).sort((a, b) => Math.abs(b.effet) - Math.abs(a.effet));
  const somme = (effets: Matin['effets']) => effets.reduce((s, e) => s + e.effet, 0);
  // Les ressentis sensibles ne sont pas nommés, mais ils comptent aussi.
  const autres = seul ? 0 : somme(matin.effets) - somme(comptes);
  /** Un effet de 1 vaut un dixième du bocal habituel. */
  const places = (effet: number) => signe(Math.round(effet * reference) / 10).replace('.', t.virgule);
  const change = tailleBocal - reference;
  const exact = Math.round((somme(matin.effets) * reference) / 10);
  const arrete = !seul && Math.abs(exact - change) > 1;

  const nuit = NUITS.find(n => n.id === matin.nuit)?.mot;
  const avecNuit = recharge === undefined ? undefined : Math.round(restait + tailleBocal * recharge);
  const cache = hideIfLow && estBas(bonbonsDebut, tailleBocal);
  const fort = calm ? lavande.bouton : c.titre;
  const aDetailler = !!seul || comptes.length > 0 || autres !== 0;

  const details = aDetailler && (
    <>
      <LienDiscret label={tout ? t.cacherRessentis : t.voirRessentis} onPress={() => setTout(!tout)} style={styles.lien} {...(calm && { vague: LAVANDE.vague, couleur: lavande.lien })} />
      {tout && seul && <Rang nom={motDe(seul)} valeur={seul === 'extenuee' ? t.petitBocal : t.grandBocal} />}
      {tout && comptes.map(e => <Rang key={e.id} nom={motDe(e.id)} valeur={cache ? undefined : places(e.effet)} />)}
      {tout && autres !== 0 && <Rang nom={t.autresRessentis} valeur={cache ? undefined : places(autres)} />}
      {tout && arrete && !cache && <Text style={[text(17, berryFonts.bouton), styles.nom]}>{change < 0 ? t.jamaisMoins(tailleBocal) : t.jamaisPlus(tailleBocal)}</Text>}
    </>
  );

  return (
    <>
      {!cache && (
        <Carte>
          <Titre couleur={fort}>{t.laPlace}</Titre>
          <Rang nom={t.dHabitude} valeur={String(reference)} />
          <Rang nom={t.mesRessentis} valeur={signe(change)} />
          <Rang nom={t.aujourdhui} valeur={t.places(tailleBocal)} couleur={fort} />
          {details}
        </Carte>
      )}
      <Carte>
        {!cache && <Titre couleur={fort}>{t.dedans}</Titre>}
        {!cache && <Rang nom={t.restait} valeur={signeSeul(restait)} />}
        {!cache && avecNuit !== undefined && <Rang nom={nuit ? `${t.maNuit} (${nuit.toLowerCase()})` : t.maNuit} valeur={`+${avecNuit - restait}`} />}
        {!cache && avecNuit !== undefined && avecNuit > bonbonsDebut && (
          <Text style={[text(17, berryFonts.bouton), styles.nom]}>{t.tropPlein(avecNuit, tailleBocal)}</Text>
        )}
        <Rang nom={t.jeCommence} valeur={cache ? t.doucement : signeSeul(bonbonsDebut)} couleur={fort} />
        {cache && details}
      </Carte>
      {!cache && (
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.etoiles}>
          {Array.from({ length: Math.min(21, Math.max(0, bonbonsDebut)) }, (_, i) => <Image key={i} source={imageNette(COULEURS[i % COULEURS.length])} accessible={false} style={styles.etoile} />)}
        </View>
      )}
    </>
  );
}

function Titre({ children, couleur }: { children: string; couleur: string }) {
  const { text } = useBerryStyle();
  return <Text accessibilityRole="header" style={[text(19, berryFonts.titre), { color: couleur }]}>{children}</Text>;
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
  centre: { textAlign: 'center' },
  etoiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 4 },
  etoile: { width: 40, height: 40 },
  lien: { alignSelf: 'center' },
  bouton: { alignSelf: 'stretch' },
});
