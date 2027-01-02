import React, { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SleepAnswer, sOpposent } from '../../data/chips';
import { DESSINS_COMPAGNONS } from '../../data/dessinsCompagnons';
import { useStore } from '../../store/useStore';
import { BoutonPrincipal, BoutonRond, BoutonSecondaire, Fleche, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { FenetreReglages } from '../entree/FenetreReglages';
import { Passage } from '../Passage';
import { Bento } from './Bento';
import { Bocal } from './Bocal';
import { MotsCalme } from './MotsCalme';
import { NuitCalme, NuitNormale } from './Nuit';
import { accorder, deposer, Plateau } from './rangement';
import { MOT_AIDE, QUESTIONS } from './ressentis';
import { TexteAvant } from './TexteAvant';

type Ecran = 'Accueil' | 'Safe Place' | 'Paramètres' | 'ZeroEnergie';

interface Props {
  nuit: SleepAnswer | null;
  setNuit: (nuit: SleepAnswer | null) => void;
  /** Les ressentis choisis, tels que dans `data/chips.ts`. */
  choisis: string[];
  basculer: (id: string) => void;
  valider: () => void;
  /** Partir sans répondre, depuis la première question. */
  quitter: () => void;
  /** Le bocal est calculé : on le montre. */
  bocal: boolean;
  voirQuetes: () => void;
  /** Avant de continuer : proposer un moment calme. */
  proposer: boolean;
  fermerProposition: (suite: 'continuer' | 'respirer' | 'calme' | null) => void;
  aider: () => void;
  aller: (page: Ecran) => void;
}

/** Le point du matin : ma nuit, ce que je ressens, puis le bocal du jour. */
export function PointDuMatin(p: Props) {
  const { nuit, setNuit, choisis, valider, quitter } = p;
  const { overstimulatedMode: calme, bonbonVocabulary, tcaModeDepuis, tracksPeriods, companion } = useStore();
  const { top: haut, bottom: bas } = useSafeAreaInsets();
  const [page, setPage] = useState({ l: 0, h: 0 });
  /** 0 : la nuit. Ensuite, les questions du bento. */
  const [etape, setEtape] = useState(0);
  const [reglages, setReglages] = useState(false);
  /** « idées noires » touché : l'aide est proposée, sans quitter le panier. */
  const [aide, setAide] = useState(false);
  const { text } = useBerryStyle();
  const [plateau, setPlateau] = useState<Plateau>({});

  /** Pourquoi un ressenti vient de disparaître : son contraire a été choisi. */
  const [avis, setAvis] = useState<string | null>(null);
  useEffect(() => setAvis(null), [etape]);

  const cle = choisis.join();
  useEffect(() => setPlateau(avant => accorder(avant, cle ? cle.split(',') : [])), [cle]);

  const retour = useCallback(() => setEtape(e => Math.max(0, e - 1)), []);
  useEffect(() => {
    if (p.bocal) return;
    const abonnement = BackHandler.addEventListener('hardwareBackPress', () => { if (etape) retour(); else quitter(); return true; });
    return () => abonnement.remove();
  }, [etape, p.bocal, retour, quitter]);

  const questions = QUESTIONS.map(q => (tracksPeriods ? q : { ...q, mots: q.mots.filter(m => m.id !== 'menstruation') }));
  const nomDe = (id: string) => questions.flatMap(q => q.mots).find(m => m.id === id)?.mot ?? id;
  const toucher = (id: string) => {
    if (id === MOT_AIDE && !choisis.includes(id)) setAide(true);
    const retires = choisis.includes(id) ? [] : choisis.filter(x => sOpposent(x, id));
    setAvis(retires.length > 1 ? 'J’ai enlevé les mots contraires.' : retires.length ? `« ${nomDe(retires[0])} » enlevé : c’est le contraire.` : null);
    p.basculer(id);
  };
  // Qui a choisi « étoiles » ne veut pas voir de nourriture : les mots sont alors de simples étiquettes.
  const sansNourriture = bonbonVocabulary === 'etoiles' || !!tcaModeDepuis;
  const { corps, content } = DESSINS_COMPAGNONS[companion];
  const puis = (suite: () => void) => () => { setReglages(false); suite(); };
  const nuitProps = { page, haut, nuit, choisir: setNuit, suite: () => setEtape(1), passer: () => { setNuit(null); setEtape(1); } };

  return (
    <View style={styles.page} onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}>
      {page.l > 0 && <Passage cle={p.bocal ? 'bocal' : String(etape)} transparent={calme}>{p.bocal ? <Bocal page={page} haut={haut} bas={bas} calme={calme} choisis={choisis} suite={p.voirQuetes} />
        : etape === 0 ? (calme ? <NuitCalme {...nuitProps} /> : <NuitNormale {...nuitProps} />)
        : calme || sansNourriture ? <MotsCalme haut={haut} questions={questions} choisis={choisis} avis={avis} toucher={toucher} finir={valider} passer={valider} retour={() => setEtape(0)} />
        : (
          <Bento
            page={page} haut={haut} bas={bas} question={questions[etape - 1]} derniere={etape === questions.length} choisis={choisis}
            // Placé tout de suite : sinon, le temps d'un instant, le bento paraît plein.
            avis={avis} plateau={accorder(plateau, choisis)} nomDe={nomDe} toucher={toucher} compagnon={corps} compagnonContent={content}
            placer={(id, place) => { setPlateau(avant => deposer(avant, id, place) ?? avant); if (!choisis.includes(id)) toucher(id); }}
            retour={retour} suite={() => setEtape(etape + 1)} finir={valider}
          />
        )}</Passage>}

      {calme && !p.bocal && (
        <View accessible accessibilityLabel={`Étape ${etape ? 2 : 1} sur 2`} style={[styles.etapes, { top: haut + 28 }]}>
          {[0, 1].map(i => <View key={i} style={[styles.etape, i > etape && styles.apres]} />)}
        </View>
      )}
      {!etape && !p.bocal && <Fleche sens="gauche" label="Retour" onPress={quitter} style={[styles.retour, { top: haut + 6 }]} />}
      <BoutonRond petit icone="reglages" label="Paramètres rapides" onPress={() => setReglages(true)} style={[styles.reglages, { top: haut + 8 }]} />

      <FenetreReglages visible={reglages} onFermer={() => setReglages(false)}>
        <View style={styles.options}>
          <BoutonSecondaire compact label="Accueil" onPress={puis(() => p.aller('Accueil'))} style={styles.option} />
          <BoutonSecondaire compact label="Safe Place" onPress={puis(() => p.aller('Safe Place'))} style={styles.option} />
          <BoutonSecondaire compact label="Tous les réglages" onPress={puis(() => p.aller('Paramètres'))} style={styles.option} />
        </View>
      </FenetreReglages>

      <Fenetre titre="Avant de continuer" visible={p.proposer} onFermer={() => p.fermerProposition(null)}>
        <TexteAvant />
        {choisis.includes(MOT_AIDE) && <Text style={[text(16, berryFonts.bouton), styles.aide]}>En cas de danger, le 3114 répond jour et nuit, gratuitement.</Text>}
        <BoutonPrincipal label="Aller à la Safe Place" onPress={() => p.fermerProposition('calme')} />
        <BoutonSecondaire label="Respiration guidée" onPress={() => p.fermerProposition('respirer')} />
        <LienDiscret label="Continuer sans aide" onPress={() => p.fermerProposition('continuer')} />
      </Fenetre>

      <Fenetre titre="Je suis là" visible={aide} onFermer={() => setAide(false)}>
        <Text style={[text(16, berryFonts.bouton), styles.aide]}>Tu n’as pas à porter ça sans aide. En cas de danger, le 3114 répond jour et nuit, gratuitement.</Text>
        <BoutonPrincipal label="Aller à la Safe Place" onPress={() => { setAide(false); p.aider(); }} />
        <BoutonSecondaire label="Continuer mon panier" onPress={() => setAide(false)} />
      </Fenetre>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF6F1' },
  aide: { color: c.texte, textAlign: 'center' },
  reglages: { position: 'absolute', right: 12, zIndex: 8 },
  retour: { position: 'absolute', left: 10, zIndex: 8, width: 48, height: 52 },
  etapes: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 8, pointerEvents: 'none' },
  etape: { width: 28, height: 9, borderRadius: 5, backgroundColor: '#CF424E' },
  apres: { backgroundColor: '#F2D5D3' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: 130 },
});
