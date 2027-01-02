import React, { useRef, useState } from 'react';
import { estBas } from '../../data/bonbonStades';
import { detteMax } from '../../data/chips';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../../nuit/rn';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { imageNette } from '../boutons/imageNette';
import { BocalDemain } from './BocalDemain';
import { ChoisirQuetes } from './ChoisirQuetes';
import { Cuillere } from './Cuillere';
import { CALME, NAPPE, NORMAL } from './dessins';
import { estimer, MOMENTS, quetesConnues, remplir, variationDe } from './preparation';
import { Fenetre } from '../entree/Fenetre';
import { lavande } from '../quetes/bonbons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { CALME as LAVANDE } from '../quetes/dessins';
import { Quete, SaisieQuete } from '../quetes/types';
import { getAccalmiePhase } from '../../data/accalmie';
import { isJeuneDay } from '../../data/jeune';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useTexteCommode } from '../../i18n/commode';
import { effectiveDateStr, Moment, QuetePreparee, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

/** Dans le tiroir « Demain » : le bocal à peu près, et une cuillère par moment de la journée. Tout est gardé au fur et à mesure. */
export function Demain({ large, fermer }: { large: number; fermer: () => void }) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const s = useStore();
  const [hauteur, setHauteur] = useState(0);
  const [pour] = useState(() => effectiveDateStr(s.bonbonResetHour, 1));
  const [ouvert, setOuvert] = useState<Moment | null>(null);
  const [nuitTenue, setNuitTenue] = useState(false);
  /** Les quêtes déjà posées, ou créées ici : elles restent dans la liste même décochées. */
  const posees = s.preparations.find(p => p.pour === pour)?.quetes ?? [];
  const [creees, setCreees] = useState<Quete[]>(() => posees.map(({ moment, auto, ...q }) => q));
  const vues = useRef<number[]>([]);

  const variation = (q: Quete) => variationDe(q, s.reglesModeActive, s.sickModeActive);
  const nuit = s.derniereNuit?.date === effectiveDateStr(s.bonbonResetHour) ? s.derniereNuit.recharge : undefined;
  const bocal = estimer(s.bonbonsReference, s.bonbonsCurrent, nuit);
  const connues = quetesConnues(
    [...s.todayBasket, ...creees],
    s.accalmieModeActive ? getAccalmiePhase(s.scoreHistory) : null,
    s.jeuneModeActive && isJeuneDay(s.jeuneStartDate, s.jeuneEndDate, new Date(Date.now() + 86400000)),
    !!s.tcaModeDepuis,
  );
  const poser = (quetes: QuetePreparee[]) => s.preparer(pour, quetes);

  const basculer = (moment: Moment) => (q: Quete) =>
    poser(posees.some(p => p.id === q.id) ? posees.filter(p => p.id !== q.id) : [...posees, { ...q, moment }]);
  const creer = (moment: Moment) => ({ nom, cout = 0, gain = 0, importance = 'neutre', genre = 'routine', apparence }: SaisieQuete) => {
    const q: Quete = { id: Date.now(), type: genre, label: nom, icon: 'sparkles', cost: genre === 'repos' ? 0 : cout, priority: importance, ...(genre === 'repos' && { reward: gain }) };
    setCreees(avant => [q, ...avant]);
    if (apparence) s.setApparence(q.id, apparence);
    poser([...posees, { ...q, moment }]);
  };
  const enleverNuit = () => { setNuitTenue(false); s.setNuitPreparee(false); poser(posees.filter(q => q.moment !== 'nuit')); };
  const remplirPourMoi = () => {
    const proposer = (dejaVues: number[]) => remplir({ posees, quetes: connues, bocal, variation, dejaVues });
    const suite = proposer(vues.current);
    const autos = suite.filter(q => q.auto).map(q => q.id);
    // Tout a été montré : on repart du début.
    vues.current = autos.some(id => !vues.current.includes(id)) ? [...vues.current, ...autos] : autos;
    poser(suite);
  };

  const k = Math.min(large / 393, 1.3);
  const moments = s.nuitPreparee ? MOMENTS : MOMENTS.slice(0, 3);
  // Avec la nuit, ou si « Après-midi » ne tient pas sur l'étiquette : deux rangées, pour bien voir les cuillères et les noms.
  const police = text(17, berryFonts.titre).fontSize ?? 17;
  const motLong = police * (s.dyslexiaFont ? 8.2 : 5.3) + (s.letterSpacing ? 5 : 0);
  const parRangee = moments.length === 3 && motLong + 8 <= (large - 28) / 3 ? 3 : 2;
  const largeur = 112 * k;
  const visible = largeur * 1.6;
  const rangees = Array.from({ length: Math.ceil(moments.length / parRangee) }, (_, i) => moments.slice(i * parRangee, (i + 1) * parRangee));

  const debut: Record<string, number> = {};
  const couts: Record<string, number> = {};
  let rang = 0;
  for (const m of moments) {
    debut[m] = rang;
    couts[m] = posees.filter(q => q.moment === m).reduce((somme, q) => somme + Math.max(0, -variation(q)), 0);
    rang += Math.min(6, couts[m]);
  }
  const lien = calm ? { vague: LAVANDE.vague, couleur: lavande.lien } : {};

  return (
    <View style={[styles.contenu, { width: large, backgroundColor: calm ? lavande.fond : '#F8BFC2' }]} onLayout={e => setHauteur(e.nativeEvent.layout.height)}>
      {!calm && <Nappe l={large} h={hauteur} />}
      <BocalDemain
        nombre={bocal} reste={s.hideIfLow && estBas(s.bonbonsCurrent, s.bonbonsMax) ? undefined : s.bonbonsCurrent}
        apres={posees.length ? Math.max(-detteMax(s.bonbonsReference), Math.min(s.bonbonsReference, bocal + posees.reduce((somme, q) => somme + variation(q), 0))) : undefined}
      />
      <View style={[styles.aide, !calm && styles.papier]}>
        <Text style={[text(19, berryFonts.titre), styles.centre, { color: calm ? lavande.bouton : c.titre }]}>{t.question}</Text>
        <Text style={[text(16, berryFonts.bouton), styles.centre, { color: lavande.texte }]}>{rang ? t.aideBonbons : t.aide}</Text>
      </View>
      <View style={styles.cuilleres}>
        {rangees.map((rangee, i) => (
          <View key={i} style={[styles.rangee, rangee.length < parRangee && { width: '50%', alignSelf: 'center' }]}>
            {rangee.map(m => (
              <Cuillere
                key={m} moment={m} quetes={posees.filter(q => q.moment === m)} cout={couts[m]} couleur={debut[m]}
                largeur={largeur} visible={visible} ouvrir={() => setOuvert(m)}
                enlever={m === 'nuit' ? enleverNuit : undefined} confirmer={m === 'nuit' ? () => setNuitTenue(true) : undefined}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.nuit}>
        {!s.nuitPreparee && (
          <BoutonImage label={t.ajouterNuit} onPress={() => s.setNuitPreparee(true)} visuels={(calm ? CALME : NORMAL).plusNuit} style={styles.plusNuit}>
            <Text style={[text(17, berryFonts.bouton), { color: calm ? lavande.bouton : c.titre }]}>{t.ajouterNuit}</Text>
          </BoutonImage>
        )}
      </View>
      {calm ? <BoutonLavande label={t.pret} onPress={fermer} style={styles.pret} /> : <BoutonPrincipal label={t.pret} onPress={fermer} style={styles.pret} />}
      <View style={!calm && styles.pilule}><LienDiscret label={t.remplis} onPress={remplirPourMoi} {...lien} /></View>
      {!!posees.length && <View style={!calm && styles.pilule}><LienDiscret taille={15.5} label={t.aujourdhuiPlutot} onPress={() => { s.recevoirPreparation(pour); fermer(); }} {...lien} /></View>}

      {ouvert && (
        <ChoisirQuetes
          moment={ouvert} quetes={connues.filter(q => !posees.some(p => p.id === q.id && p.moment !== ouvert))}
          choisie={id => posees.some(p => p.id === id)} basculer={basculer(ouvert)} variation={variation}
          coutDuJour={cout => Math.round(cout * (s.reglesModeActive ? 1.5 : 1))} gainDuJour={gain => gain * (s.sickModeActive ? 2 : 1)} creer={creer(ouvert)} fermer={() => setOuvert(null)}
        />
      )}
      <Fenetre titre={t.moments.nuit} visible={nuitTenue} onFermer={() => setNuitTenue(false)}>
        {calm ? <BoutonLavande label={t.enleverNuit} onPress={enleverNuit} /> : <BoutonPrincipal label={t.enleverNuit} onPress={enleverNuit} />}
      </Fenetre>
    </View>
  );
}

/** Les carreaux font 66 : on pose les morceaux tous les 330 et 726, et le dessin se suit. */
function Nappe({ l, h }: { l: number; h: number }) {
  const morceaux = [];
  for (let y = 0; y < h; y += 726) for (let x = 0; x < l; x += 330) morceaux.push({ x, y });
  return (
    <View aria-hidden style={[StyleSheet.absoluteFill, styles.nappe]}>
      {morceaux.map(({ x, y }) => <Image key={`${x}-${y}`} source={imageNette(NAPPE)} accessible={false} style={[styles.morceau, { left: x, top: y }]} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  nappe: { overflow: 'hidden', pointerEvents: 'none' },
  morceau: { position: 'absolute', width: 393, height: 760 },
  contenu: { alignItems: 'center', paddingHorizontal: 8, paddingTop: 10, paddingBottom: 16, borderRadius: 22, overflow: 'hidden' },
  aide: { alignSelf: 'stretch', marginTop: 10, gap: 2, paddingHorizontal: 12 },
  papier: { borderRadius: 20, paddingVertical: 10, backgroundColor: c.papier },
  centre: { textAlign: 'center' },
  cuilleres: { alignSelf: 'stretch', marginTop: 14, gap: 14 },
  rangee: { flexDirection: 'row', gap: 4 },
  nuit: { minHeight: 60, justifyContent: 'center', marginTop: 6 },
  plusNuit: { minWidth: 150, minHeight: 46, paddingHorizontal: 20 },
  pret: { width: '78%', minHeight: 62 },
  pilule: { marginTop: 8, borderRadius: 24, paddingHorizontal: 16, backgroundColor: c.papier },
});
