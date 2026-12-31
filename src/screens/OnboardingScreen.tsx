import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../nuit/rn';
import { LienDiscret } from '../components/boutons';
import { Ajuste } from '../components/parcours/Ajuste';
import { PasserFil } from '../components/parcours/Champs';
import { useEspace } from '../components/parcours/Fil';
import { CherieDebout, PageParcours } from '../components/parcours/PageParcours';
import { MotsNiveaux, Niveaux, Sachets } from '../components/parcours/Questions';
import { DESSINS_COMPAGNONS } from '../data/dessinsCompagnons';
import { CHOIX, NB_ECHELLES, NB_QUESTIONS, QUESTION_ENERGIE, Reponses, confortsConseilles, trouverCompagnon } from '../data/questionnaire';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useConforts } from '../hooks/useConforts';
import { QUESTIONNAIRE } from '../i18n/questionnaire';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** Les seize questions, puis la rencontre avec le compagnon. Les réponses ne sont pas gardées. */
export function OnboardingScreen() {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const store = useStore();
  const { actif, changer } = useConforts();
  const t = QUESTIONNAIRE[store.appLanguage] ?? QUESTIONNAIRE.fr;
  const [n, setN] = useState(0);
  const [rep, setRep] = useState<Reponses>({ echelles: [], choix: [] });
  const avecNom = (phrase: string) => { const nom = store.userName.trim(); return nom ? phrase.replace('@', () => nom) : phrase.replace(/,?[ \u00a0]?@/, ''); };

  const suivant = { label: t.suivant, onPress: () => setN(n + 1) };
  const retour = n > 0 ? { label: t.retour, onPress: () => setN(n - 1) } : undefined;
  const progres = { n: n + 1, total: NB_QUESTIONS, texte: t.question(n + 1, NB_QUESTIONS) };

  if (n < NB_ECHELLES) {
    const valeur = rep.echelles[n];
    const noter = (v?: number) => { const echelles = [...rep.echelles]; echelles[n] = v; setRep({ ...rep, echelles }); };
    const nsp = <LienDiscret label={t.nsp} onPress={() => { noter(undefined); setN(n + 1); }} />;
    const titre = t.phrases[n];
    return (
      <PageParcours cle={`q${n}`} titre={titre} papier="carte" trajet="ronds" lignes={3} progres={progres} retour={retour} suivant={suivant}>
        {!calm && <CherieDebout humeur="normal" max={340} />}
        <Niveaux titre={titre} niveaux={t.niveaux} valeur={valeur} onChange={noter} />
        {calm ? <><MotsNiveaux niveaux={t.niveaux} valeur={valeur} /><View style={{ marginTop: espace(28) }}>{nsp}</View></> : <View style={styles.papier}><MotsNiveaux niveaux={t.niveaux} valeur={valeur} />{nsp}</View>}
      </PageParcours>
    );
  }

  if (n < NB_QUESTIONS) {
    const q = n - NB_ECHELLES;
    const pris = rep.choix[q] ?? [];
    const noter = (l: number[]) => { const choix = [...rep.choix]; choix[q] = l; setRep({ ...rep, choix }); };
    const nsp = <LienDiscret label={t.nsp} onPress={() => { noter([]); setN(n + 1); }} />;
    const unique = q === QUESTION_ENERGIE;
    return (
      <PageParcours cle={`q${n}`} titre={t.choix[q].titre} aide={calm ? (unique ? t.une : t.plusieurs) : undefined} papier="carte" trajet="perles" lignes={calm ? 2 : 3} decor="nappe" progres={calm ? progres : { ...progres, texte: `${progres.texte} · ${unique ? t.uneCourt : t.plusieursCourt}` }} retour={retour} suivant={suivant}>
        <Sachets
          options={t.choix[q].options.map((label, i) => ({ id: String(i), label, icone: CHOIX[q][i].icone }))} choisis={pris.map(String)}
          onToucher={id => { const i = Number(id); noter(pris.includes(i) ? pris.filter(x => x !== i) : unique ? [i] : [...pris, i]); }}
          unique={unique}
        />
        {calm ? <PasserFil label={t.nsp} onPress={() => { noter([]); setN(n + 1); }} /> : <View style={styles.pastille}>{nsp}</View>}
      </PageParcours>
    );
  }

  if (n === NB_QUESTIONS) return (
    <PageParcours cle="fin" titre={avecNom(t.merci)} papier="suite" bulle={`${avecNom(t.merci)} ${t.derniere}`} humeur="content" retour={retour} suivant={{ label: t.monCompagnon, onPress: () => setN(n + 1) }}>
      <Text style={[text(calm ? 19 : 17, berryFonts.bouton), calm ? [styles.douce, { marginTop: espace(50) }] : styles.phrase]}>{t.tout}</Text>
    </PageParcours>
  );

  const cle = trouverCompagnon(rep);
  const { nom, corps } = DESSINS_COMPAGNONS[cle];
  const commencer = () => {
    const conseilles = confortsConseilles(store.userNeurodivergences, rep);
    conseilles.forEach(k => { if (!actif(k)) changer(k); });
    // Une réponse claire à la question des jauges l’emporte sur un ancien réglage.
    if (rep.choix[QUESTION_ENERGIE]?.length && !conseilles.includes('coeurs') && actif('coeurs')) changer('coeurs');
    store.setCompanion(cle);
    store.setHasOnboarded(true);
  };
  const dessin = cle === 'cherry'
    ? <CherieDebout humeur="content" />
    : corps
      ? <Ajuste forme={650 / 860} max={440} enBas>{() => <Image source={corps} accessibilityLabel={nom} resizeMode="contain" style={styles.compagnon} />}</Ajuste>
      : <View style={styles.sansDessin}><Text style={[text(17, berryFonts.bouton), styles.bientot]}>{t.olive}</Text></View>;
  return (
    <PageParcours
      cle="rencontre" titre={`${t.voici} ${nom}`} aide={calm ? t.ton : undefined} papier="rien" trajet="compagnon"
      compagnon={cle} bulle={avecNom(t.rencontre[cle])} dessin={calm ? undefined : dessin} suivant={{ label: t.bonjour(nom), onPress: commencer }}
    >
      {calm && <><Text style={[text(17.5, berryFonts.bouton), styles.phrase]}>{avecNom(t.rencontre[cle])}</Text><View style={{ height: 150 + espace(280) }}>{dessin}</View></>}
    </PageParcours>
  );
}

const styles = StyleSheet.create({
  papier: { gap: 2, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 10, borderRadius: 26, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  pastille: { alignSelf: 'center', marginTop: 14, paddingHorizontal: 18, paddingBottom: 4, borderRadius: 26, backgroundColor: c.papier },
  compagnon: { width: '100%', height: '100%' },
  sansDessin: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  bientot: { textAlign: 'center', color: c.secondaire, paddingHorizontal: 20, paddingVertical: 14, borderRadius: 26, backgroundColor: c.papier },
  douce: { textAlign: 'center', color: c.aide },
  phrase: { textAlign: 'center', color: c.texte },
});
