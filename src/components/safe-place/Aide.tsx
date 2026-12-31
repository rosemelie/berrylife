import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonSecondaire, ReponseSecondaire } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { VISUELS } from '../boutons/visuels';
import { useGrandTexte } from '../mondes/Cadre';
import { Icone } from './dessins';
import { Suggestion } from './donneesPlan';
import { Carte, DessinIcone, Lien } from './Elements';
import { joli, NUIT, PageViolette } from './PageViolette';
import { buildSuggestionPool, numeroDe, Plan, sendFeedback } from './usePlanDeCrise';

const ouvrir = (lien: string) => { Linking.openURL(lien).catch(() => { /* Pas de téléphone ici : le numéro reste écrit à l'écran. */ }); };

// Écrits en dur : ils marchent sans réseau.
const NUMEROS = [
  { numero: '15', mot: 'SAMU', lien: 'tel:15', label: 'Appeler le 15, SAMU' },
  { numero: '112', mot: 'urgences', lien: 'tel:112', label: 'Appeler le 112, urgences' },
  { numero: '114', mot: 'par SMS', lien: 'sms:114', label: 'Écrire au 114 par SMS, urgences' },
];

const iconeDe = ({ type, text }: Suggestion): Icone | undefined =>
  type === 'breathing' ? 'respirer' : type === 'contact' ? 'personnes' : /\beau\b/i.test(text) ? 'verre-eau' : undefined;

/** 1. « J'ai besoin d'aide ». Elle s'affiche tout de suite, même si le plan n'est pas encore lu. */
export function Aide({ plan, fermer, versPlan, respirer }: { plan: Plan; fermer: () => void; versPlan: () => void; respirer: () => void }) {
  const { text } = useBerryStyle();
  // Les coutures s'écartent avec les grandes lettres : le texte ne les touche jamais.
  const grand = useGrandTexte();
  const [pool, setPool] = useState(() => buildSuggestionPool(plan));
  const [idx, setIdx] = useState(0);
  const [merci, setMerci] = useState(false);
  // Le plan arrive après la page : sa première suggestion attend « Autre chose », et le contact se
  // place sous les numéros. Rien ne bouge sous le doigt.
  const dejaLu = useRef(plan.pret).current;
  const enAttente = useRef(false);
  useEffect(() => { if (plan.pret && !dejaLu) enAttente.current = true; }, [plan.pret, dejaLu]);

  const suggestion = pool[idx % pool.length];
  const autre = () => {
    if (enAttente.current) { enAttente.current = false; setPool(buildSuggestionPool(plan)); setIdx(0); return; }
    setIdx(i => (i + 1) % pool.length);
  };
  const prio = plan.personnes.find(p => p.isPriority);
  const numero = numeroDe(prio);
  const ecrire = () => { if (numero) ouvrir('sms:' + numero); };
  const { type } = suggestion;
  const startLabel = type === 'breathing' ? 'Commencer' : type === 'contact' && numero ? 'Écrire maintenant' : type === 'call3114' ? 'Appeler' : 'C’est fait';
  const commencer = () => {
    if (type === 'breathing') respirer();
    else if (type === 'contact' && numero) ecrire();
    else if (type === 'call3114') ouvrir('tel:3114');
    else autre();
  };
  const icone = iconeDe(suggestion);
  const phrase = text(18.5, berryFonts.titre);
  const contact = !!numero && prio && (
    <BoutonImage label={`Écrire à ${prio.prenom || prio.category}`} onPress={ecrire} visuels={VISUELS.secondaire} visuelsAppuyes={VISUELS.appuye} style={styles.contact}>
      {appuye => (
        <>
          <View style={styles.iconeContact}><DessinIcone nom="personnes" cote={37} /></View>
          <Text style={[text(17, berryFonts.bouton), styles.centre, { color: appuye ? c.blanc : c.texte }]}>Écrire à {prio.prenom || prio.category}</Text>
        </>
      )}
    </BoutonImage>
  );

  return (
    <PageViolette sansMenu fermer={fermer}>
      <View style={styles.colonne}>
        <Text accessibilityRole="header" style={[text(27, berryFonts.titre), styles.titre]}>Tu es là.</Text>
        <Text style={[text(16.5, berryFonts.bouton), styles.douce]}>C’est déjà beaucoup.</Text>

        <BoutonImage
          label="Appeler le 3114, numéro national de prévention du suicide, gratuit, jour et nuit"
          onPress={() => ouvrir('tel:3114')} visuels={VISUELS.principal} visuelsAppuyes={VISUELS.appuye} style={[styles.appel, grand && styles.appelGrand]}
        >
          <Text style={[text(24, berryFonts.titre), styles.blanc]}>Appeler le 3114</Text>
          <Text style={[text(14.5, berryFonts.bouton), styles.blanc]}>gratuit, jour et nuit</Text>
        </BoutonImage>

        <Carte style={styles.carte}>
          {/* La carte garde la place du texte le plus long : les numéros ne sautent pas quand on change. */}
          <View style={styles.suggestions}>
            {pool.map((s, i) => (
              <View key={i} aria-hidden={s !== suggestion} importantForAccessibility={s === suggestion ? 'auto' : 'no-hide-descendants'} accessibilityElementsHidden={s !== suggestion} style={[styles.suggestion, s !== suggestion && styles.fantome]}>
                {iconeDe(s) && <DessinIcone nom={iconeDe(s)!} cote={56} />}
                <Text style={[phrase, styles.phrase]}>{joli(s.text)}</Text>
              </View>
            ))}
          </View>
          <Text accessibilityLiveRegion="polite" style={styles.annonce}>{idx ? joli(suggestion.text) : ''}</Text>
          <View style={styles.boutons}>
            <BoutonSecondaire compact label={startLabel} onPress={commencer} style={[styles.bouton, grand && styles.boutonGrand]} />
            <BoutonSecondaire compact label="Autre chose" onPress={autre} style={[styles.bouton, grand && styles.boutonGrand]} />
          </View>
        </Carte>

        {dejaLu && contact}

        <View style={styles.numeros}>
          {NUMEROS.map(n => (
            <BoutonImage key={n.numero} label={n.label} onPress={() => ouvrir(n.lien)} visuels={VISUELS.reponse.slice(0, 1)} style={[styles.numero, grand && styles.numeroGrand]}>
              <Text style={[text(19, berryFonts.titre), { color: c.titre }]}>{n.numero}</Text>
              <Text style={[text(13.5, berryFonts.bouton), styles.centre, { color: c.texte }]}>{n.mot}</Text>
            </BoutonImage>
          ))}
        </View>
        {!dejaLu && contact}
        <Text style={[text(14.2, berryFonts.bouton), styles.explication]}>En danger ou blessé·e : le 15 ou le 112.</Text>
        <Text style={[text(14.2, berryFonts.bouton), styles.explication]}>Tu ne peux pas parler : le 114 par SMS.</Text>

        <View style={styles.avis}>
          {merci
            ? <Text accessibilityLiveRegion="polite" style={[text(16.5, berryFonts.titre), styles.merci]}>Merci</Text>
            : (
              <>
                <Text style={[text(15, berryFonts.bouton), styles.demande]}>Ça t’a aidé ?</Text>
                <View style={styles.ouiNon}>
                  {[true, false].map(oui => <ReponseSecondaire key={String(oui)} action compact label={oui ? 'Oui' : 'Non'} selected={false} onPress={() => { sendFeedback(oui); setMerci(true); }} style={styles.reponse} />)}
                </View>
              </>
            )}
        </View>
        <Lien label="Revenir à mon plan" onPress={versPlan} />
      </View>
    </PageViolette>
  );
}

const styles = StyleSheet.create({
  colonne: { flexGrow: 1, paddingHorizontal: 20, alignItems: 'center' },
  centre: { textAlign: 'center' },
  titre: { color: NUIT.titre, textAlign: 'center' },
  douce: { color: NUIT.aide, textAlign: 'center', marginTop: 2 },
  appel: { width: 350, maxWidth: '100%', minHeight: 94, marginTop: 19, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 24 },
  appelGrand: { minHeight: 120 },
  blanc: { color: c.blanc, textAlign: 'center' },
  carte: { marginTop: 24, minHeight: 156, paddingTop: 6, paddingBottom: 10, paddingHorizontal: 14 },
  suggestions: { width: '100%', flexGrow: 1, flexDirection: 'row' },
  // Toutes à la même place, l'une sur l'autre : la plus haute donne la hauteur.
  suggestion: { width: '100%', flexShrink: 0, marginRight: '-100%', alignItems: 'center', justifyContent: 'center' },
  fantome: { opacity: 0, pointerEvents: 'none' },
  phrase: { color: c.texte, textAlign: 'center', paddingHorizontal: 8 },
  annonce: { position: 'absolute', width: 1, height: 1, opacity: 0, overflow: 'hidden' },
  boutons: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 3 },
  bouton: { flexGrow: 1, flexBasis: 130, minHeight: 50, paddingTop: 5, paddingBottom: 10 },
  boutonGrand: { minHeight: 62, paddingTop: 9, paddingBottom: 14 },
  contact: { width: 350, maxWidth: '100%', minHeight: 56, marginTop: 17, paddingLeft: 58, paddingRight: 58, paddingTop: 7, paddingBottom: 12 },
  iconeContact: { position: 'absolute', left: 14, top: 0, bottom: 5, justifyContent: 'center' },
  numeros: { width: '100%', maxWidth: 354, marginTop: 17, flexDirection: 'row', gap: 4 },
  numero: { flex: 1, minHeight: 78, paddingHorizontal: 6, paddingTop: 7, paddingBottom: 15 },
  numeroGrand: { minHeight: 98 },
  explication: { color: NUIT.titre, textAlign: 'center', marginTop: 4 },
  avis: { minHeight: 82, marginTop: 19, alignItems: 'center', justifyContent: 'center' },
  demande: { color: NUIT.aide, textAlign: 'center' },
  merci: { color: NUIT.accent },
  ouiNon: { flexDirection: 'row', gap: 13, marginTop: 6 },
  reponse: { minWidth: 104, minHeight: 48, paddingTop: 7, paddingBottom: 11 },
});
