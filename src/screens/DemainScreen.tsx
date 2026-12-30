import React, { useRef, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, Fleche, LienDiscret } from '../components/boutons';
import { BoutonImage } from '../components/boutons/BoutonImage';
import { imageNette } from '../components/boutons/imageNette';
import { BocalDemain } from '../components/commode/BocalDemain';
import { ChoisirQuetes } from '../components/commode/ChoisirQuetes';
import { Cuillere } from '../components/commode/Cuillere';
import { CALME, NAPPE, NORMAL } from '../components/commode/dessins';
import { estimer, MOMENTS, quetesConnues, remplir, variationDe } from '../components/commode/preparation';
import { ReglagesPage } from '../components/entree';
import { Fenetre } from '../components/entree/Fenetre';
import { lavande } from '../components/quetes/bonbons';
import { BoutonLavande } from '../components/quetes/BoutonsLavande';
import { CALME as LAVANDE } from '../components/quetes/dessins';
import { Quete, SaisieQuete } from '../components/quetes/types';
import { getAccalmiePhase } from '../data/accalmie';
import { isJeuneDay } from '../data/jeune';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useTexteCommode } from '../i18n/commode';
import { effectiveDateStr, Moment, QuetePreparee, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** Le tiroir « Demain » : le bocal à peu près, et une cuillère par moment de la journée. Tout est gardé au fur et à mesure. */
export function DemainScreen() {
  const nav = useNavigation() as any;
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const { top, bottom } = useSafeAreaInsets();
  const s = useStore();
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [pour] = useState(() => effectiveDateStr(s.bonbonResetHour, 1));
  const [ouvert, setOuvert] = useState<Moment | null>(null);
  const [nuitTenue, setNuitTenue] = useState(false);
  /** Les quêtes déjà posées, ou créées ici : elles restent dans la liste même décochées. */
  const posees = s.preparations.find(p => p.pour === pour)?.quetes ?? [];
  const [creees, setCreees] = useState<Quete[]>(() => posees.map(({ moment, auto, ...q }) => q));
  const vues = useRef<number[]>([]);

  const variation = (q: Quete) => variationDe(q, s.reglesModeActive, s.sickModeActive);
  const nuit = s.derniereNuit?.date === effectiveDateStr(s.bonbonResetHour) ? s.derniereNuit.multiplicateur : undefined;
  const bocal = estimer(s.bonbonsReference, s.bonbonsCurrent, nuit);
  const connues = quetesConnues(
    [...s.todayBasket, ...creees],
    s.accalmieModeActive ? getAccalmiePhase(s.scoreHistory) : null,
    s.jeuneModeActive && isJeuneDay(s.jeuneStartDate, s.jeuneEndDate, new Date(Date.now() + 86400000)),
  );
  const poser = (quetes: QuetePreparee[]) => s.preparer(pour, quetes);

  const basculer = (moment: Moment) => (q: Quete) =>
    poser(posees.some(p => p.id === q.id) ? posees.filter(p => p.id !== q.id) : [...posees, { ...q, moment }]);
  const creer = (moment: Moment) => ({ nom, cout = 1, importance = 'neutre', genre = 'routine' }: SaisieQuete) => {
    const q: Quete = { id: Date.now(), type: genre, label: nom, icon: 'sparkles', cost: genre === 'repos' ? 0 : cout, priority: importance };
    setCreees(avant => [q, ...avant]);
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

  const k = Math.min(page.l / 393, 1.3);
  const large = 393 * k;
  const moments = s.nuitPreparee ? MOMENTS : MOMENTS.slice(0, 3);
  // Avec la nuit, ou si « Après-midi » ne tient pas sur l'étiquette : deux rangées, pour bien voir les cuillères et les noms.
  const police = text(17, berryFonts.titre).fontSize ?? 17;
  const motLong = police * (s.dyslexiaFont ? 8.2 : 5.3) + (s.letterSpacing ? 5 : 0);
  const parRangee = moments.length === 3 && motLong + 16 <= (large - 20) / 3 ? 3 : 2;
  const largeur = 112 * k;
  // Le manche raccourcit sur un petit écran, pour que les boutons restent en vue.
  const visible = parRangee === 2 ? largeur * 1.6 : Math.max(largeur * 1.6, Math.min(largeur * 2.03, page.h - top - bottom - 590));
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
    <View style={[styles.page, { backgroundColor: calm ? lavande.fond : '#F8BFC2' }]} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && !calm && <Nappe {...page} />}
      {page.l > 0 && (
        <ScrollView contentContainerStyle={[styles.contenu, { width: large, minHeight: page.h, paddingTop: top + 68, paddingBottom: bottom + 18 }]}>
          <BocalDemain
            nombre={bocal} nuitConnue={nuit !== undefined} reste={s.hideIfLow && s.bonbonsCurrent <= 2 ? undefined : s.bonbonsCurrent}
            apres={posees.length ? Math.max(0, Math.min(bocal, bocal + posees.reduce((somme, q) => somme + variation(q), 0))) : undefined}
          />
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
          {calm ? <BoutonLavande label={t.pret} onPress={() => nav.goBack()} style={styles.pret} /> : <BoutonPrincipal label={t.pret} onPress={() => nav.goBack()} style={styles.pret} />}
          <View style={!calm && styles.pilule}><LienDiscret label={t.remplis} onPress={remplirPourMoi} {...lien} /></View>
        </ScrollView>
      )}

      {/* Sans fond, les cuillères passeraient derrière le titre en défilant. */}
      {calm && <View style={[styles.bandeau, { height: top + 60 }]} />}
      <View style={[styles.haut, { top: top + 9 }]}>
        <Fleche sens="gauche" forme="trait" label={t.retour} onPress={() => nav.goBack()} style={[styles.fleche, !calm && styles.blanc]} />
        <View style={[styles.titre, !calm && styles.blanc]}>
          <Text accessibilityRole="header" numberOfLines={1} style={[text(23, berryFonts.titre), { color: c.titre }]}>{t.demain[0]}</Text>
        </View>
      </View>
      <ReglagesPage />

      {ouvert && (
        <ChoisirQuetes
          moment={ouvert} quetes={connues.filter(q => !posees.some(p => p.id === q.id && p.moment !== ouvert))}
          choisie={id => posees.some(p => p.id === id)} basculer={basculer(ouvert)} variation={variation}
          coutDuJour={cout => Math.round(cout * (s.reglesModeActive ? 1.5 : 1))} creer={creer(ouvert)} fermer={() => setOuvert(null)}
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
  page: { flex: 1 },
  nappe: { overflow: 'hidden', pointerEvents: 'none' },
  morceau: { position: 'absolute', width: 393, height: 760 },
  contenu: { alignSelf: 'center', alignItems: 'center', paddingHorizontal: 10 },
  cuilleres: { alignSelf: 'stretch', flexGrow: 1, justifyContent: 'center', marginTop: 14, gap: 14 },
  rangee: { flexDirection: 'row', gap: 6 },
  nuit: { minHeight: 60, justifyContent: 'center', marginTop: 6 },
  plusNuit: { minWidth: 150, minHeight: 46, paddingHorizontal: 20 },
  pret: { width: '78%', minHeight: 62 },
  pilule: { marginTop: 8, borderRadius: 24, paddingHorizontal: 16, backgroundColor: c.papier },
  haut: { position: 'absolute', left: 8, right: 66, flexDirection: 'row', gap: 8, zIndex: 7 },
  bandeau: { position: 'absolute', left: 0, right: 0, top: 0, zIndex: 6, backgroundColor: lavande.fond },
  fleche: { width: 46, height: 46 },
  titre: { flex: 1, height: 46, alignItems: 'center', justifyContent: 'center' },
  blanc: { borderRadius: 23, backgroundColor: c.papier },
});
