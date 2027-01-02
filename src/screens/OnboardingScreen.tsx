import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../nuit/rn';
import { BoutonSecondaire, BulleCompagnon, LienDiscret } from '../components/boutons';
import { Ajuste } from '../components/parcours/Ajuste';
import { PasserFil } from '../components/parcours/Champs';
import { useEspace } from '../components/parcours/Fil';
import { CherieDebout, PageParcours } from '../components/parcours/PageParcours';
import { Sachets } from '../components/parcours/Questions';
import { Tissus } from '../components/parcours/Tissus';
import { DESSINS_COMPAGNONS } from '../data/dessinsCompagnons';
import { NB_QUESTIONS, QUESTIONS, QUESTION_REGLAGES, REGLAGE, NOURRITURE_VISIBLE, Reponses, classement, confortsConseilles, premiers } from '../data/questionnaire';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useConforts } from '../hooks/useConforts';
import { useTaillePage } from '../hooks/useTaillePage';
import { QUESTIONNAIRE } from '../i18n/questionnaire';
import { CompanionKey, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** À partir de la question 7, les réponses sont cousues sur des tissus. */
const PREMIERE_TISSUS = 6;

/** Les dix questions, puis la rencontre avec le compagnon. Les réponses ne sont pas gardées. */
export function OnboardingScreen() {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const { height } = useTaillePage();
  const store = useStore();
  const { actif, changer } = useConforts();
  const t = QUESTIONNAIRE[store.appLanguage] ?? QUESTIONNAIRE.fr;
  const [n, setN] = useState(0);
  const [rep, setRep] = useState<Reponses>([]);
  /** Compagnon préféré à la main : égalité, ou « essayer » un autre. */
  const [choisi, setChoisi] = useState<CompanionKey>();
  const avecNom = (phrase: string) => { const nom = store.userName.trim(); return nom ? phrase.replace('@', () => nom) : phrase.replace(/,?[ \u00a0]?@/, ''); };

  const suivant = { label: t.suivant, onPress: () => setN(n + 1) };
  const retour = n > 0 ? { label: t.retour, onPress: () => setN(n - 1) } : undefined;
  const progres = { n: n + 1, total: NB_QUESTIONS, texte: t.question(n + 1, NB_QUESTIONS) };

  if (n < NB_QUESTIONS) {
    const { pts, max, icones } = QUESTIONS[n];
    const pris = rep[n] ?? [];
    const noter = (l: number[]) => { const suite = [...rep]; suite[n] = l; setRep(suite); setChoisi(undefined); };
    const passer = () => { noter([]); setN(n + 1); };
    const reglages = n === QUESTION_REGLAGES;
    const aide = reglages ? t.aides.reglages : max === 1 ? t.aides.un : max === 2 ? t.aides.deux : t.aides.tant;
    const label = pts > 0 ? t.nsp : t.rien;
    const { titre, options: toutes } = t.questions[n];
    const options = reglages && !NOURRITURE_VISIBLE ? toutes.filter((_, i) => i !== REGLAGE.nourriture) : toutes;
    const choix = options.map((texte, i) => ({ id: String(i), label: texte, icone: icones?.[i] }));
    // Au-delà du nombre permis, la plus ancienne réponse s’en va.
    const toucher = (id: string) => { const i = Number(id); noter(pris.includes(i) ? pris.filter(x => x !== i) : [...pris, i].slice(-max)); };
    // Les quatre dernières pages : les tissus de la valise, sur le pique-nique. En Overstimulated, le fil ne change pas.
    const tissus = !calm && n >= PREMIERE_TISSUS;
    return (
      <PageParcours cle={`q${n}`} titre={titre} aide={aide} papier={tissus ? 'feuille' : 'carte'} trajet="perles" lignes={calm ? 2 : tissus ? undefined : 3} decor={tissus ? 'pique' : 'nappe'} progres={progres} retour={retour} suivant={suivant}>
        {tissus
          ? <Tissus options={choix} choisis={pris.map(String)} onToucher={toucher} unique={max === 1} colonnes={choix.length > 6} depart={n - PREMIERE_TISSUS} />
          : <Sachets options={choix} choisis={pris.map(String)} onToucher={toucher} unique={max === 1} liste={!icones} />}
        {calm ? <PasserFil label={label} onPress={passer} /> : <View style={[styles.pastille, tissus && styles.sansPastille]}><LienDiscret label={label} onPress={passer} /></View>}
      </PageParcours>
    );
  }

  if (n === NB_QUESTIONS) return (
    <PageParcours cle="fin" titre={avecNom(t.merci)} papier="suite" bulle={`${avecNom(t.merci)} ${t.derniere}`} humeur="content" retour={retour} suivant={{ label: t.monCompagnon, onPress: () => setN(n + 1) }}>
      <Text style={[text(calm ? 19 : 17, berryFonts.bouton), calm ? [styles.douce, { marginTop: espace(50) }] : styles.phrase]}>{t.tout}</Text>
    </PageParcours>
  );

  const conseilles = () => confortsConseilles(store.userNeurodivergences, rep);
  const tete = premiers(rep);
  const cle = choisi ?? (tete.length === 1 ? tete[0] : undefined);
  const choix = (cles: CompanionKey[]) => (
    <View style={styles.autres}>
      {cles.map(k => <BoutonSecondaire key={k} compact label={DESSINS_COMPAGNONS[k].nom} onPress={() => setChoisi(k)} />)}
    </View>
  );

  if (!cle) return (
    <PageParcours cle="egalite" titre={t.egalite} papier="carte" trajet="perles" decor="nappe" retour={retour} suivant={{ label: t.suivant, onPress: () => setChoisi(tete[0]) }}>
      {choix(tete)}
    </PageParcours>
  );

  const { nom, corps } = DESSINS_COMPAGNONS[cle];
  const commencer = () => {
    conseilles().forEach(k => { if (!actif(k)) changer(k); });
    const coches = rep[QUESTION_REGLAGES] ?? [];
    // Une case cochée active le mode ; une case vide n’éteint rien.
    if (coches.includes(REGLAGE.accalmie)) { store.recordAccalmieVariationDetected(); store.setMoodFluctuationScore(5); }
    if (NOURRITURE_VISIBLE && coches.includes(REGLAGE.nourriture)) store.activerModeTca();
    store.setCompanion(cle);
    store.setHasOnboarded(true);
  };
  const dessin = cle === 'cherry'
    ? <CherieDebout humeur="content" />
    : corps
      ? <Ajuste forme={650 / 860} max={440} enBas>{() => <Image source={corps} accessibilityLabel={nom} resizeMode="contain" style={styles.compagnon} />}</Ajuste>
      : <View style={styles.sansDessin}><Text style={[text(17, berryFonts.bouton), styles.bientot]}>{t.sansDessin}</Text></View>;
  const autres = rep.some((r, i) => QUESTIONS[i].pts && r?.length) ? classement(rep).filter(k => k !== cle).slice(0, 2) : [];
  const aussi = autres.length > 0 && (
    <View style={styles.essayer}>
      <View style={styles.bientot}>
        <Text style={[text(16, berryFonts.bouton), styles.phrase]}>{t.essayer}</Text>
        <Text style={[text(14, berryFonts.bouton), styles.douce]}>{t.essayerAide}</Text>
        {choix(autres)}
      </View>
    </View>
  );
  return (
    <PageParcours
      cle={`rencontre-${cle}`} titre={`${t.voici} ${nom}`} aide={calm ? t.ton : undefined} papier="rien" trajet="compagnon"
      compagnon={cle} dessin={calm ? undefined : (
        // La bulle est posée juste au-dessus de sa tête, pas tout en haut de l'écran.
        <View style={styles.scene}>
          <View style={styles.rencontre}>
            <View style={styles.bulle}><BulleCompagnon entier compacte compagnon={DESSINS_COMPAGNONS[cle].bulle} nom={nom} texte={avecNom(t.rencontre[cle])} /></View>
            <View style={{ height: Math.max(170, Math.min(520, height * 0.4)), width: '100%' }}>{dessin}</View>
          </View>
          {aussi}
        </View>
      )}
      retour={retour} suivant={{ label: t.bonjour(nom), onPress: commencer }}
    >
      {calm && <><Text style={[text(17.5, berryFonts.bouton), styles.phrase]}>{avecNom(t.rencontre[cle])}</Text><View style={{ height: 150 + espace(280) }}>{dessin}</View>{aussi}</>}
    </PageParcours>
  );
}

const styles = StyleSheet.create({
  pastille: { alignSelf: 'center', marginTop: 14, paddingHorizontal: 18, paddingBottom: 4, borderRadius: 26, backgroundColor: c.papier },
  sansPastille: { marginTop: 0, backgroundColor: 'transparent' },
  compagnon: { width: '100%', height: '100%' },
  sansDessin: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  bientot: { textAlign: 'center', color: c.secondaire, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 26, backgroundColor: c.papier },
  autres: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 10 },
  essayer: { alignItems: 'center', paddingBottom: 6, paddingTop: 10 },
  rencontre: { flex: 1, justifyContent: 'flex-end' },
  bulle: { alignSelf: 'center', width: '100%', maxWidth: 400 },
  scene: { flex: 1, width: '100%' },
  douce: { textAlign: 'center', color: c.aide },
  phrase: { textAlign: 'center', color: c.texte },
});
