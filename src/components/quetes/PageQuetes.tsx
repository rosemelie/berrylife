import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { REWARD_MAP } from '../../data/quetes';
import { useStore } from '../../store/useStore';
import { BoutonSecondaire } from '../boutons';
import { FenetreReglages, Ligne } from '../entree/FenetreReglages';
import { FenetreQuete } from './FenetreQuete';
import { FenetreRoutines } from './FenetreRoutines';
import { PageCalme } from './PageCalme';
import { PageNormale } from './PageNormale';
import { MonstreDuJour } from './SceneMonstre';
import { ProprietesSupplements } from './Supplements';
import { Genre, importanceDe, Listes, Onglet, Quete, ranger, SaisieQuete } from './types';
import { useGlisser } from './useGlisser';

type Ecran = 'Paramètres' | 'Shop' | 'ZeroEnergie';

interface Props {
  monstre: MonstreDuJour;
  /** Coups portés au monstre en plus des quêtes du panier. */
  coups: number;
  quetes: Quete[];
  /** Ce que la quête change dans les bonbons. */
  variation: (q: Quete) => number;
  fini: (q: Quete) => void;
  refaire: (q: Quete) => void;
  creer: (saisie: SaisieQuete) => void;
  changer: (q: Quete, saisie: SaisieQuete) => void;
  /** Ce qu'un coût prend vraiment aujourd'hui. */
  coutDuJour: (cout: number) => number;
  /** Ce qu'un repos rend vraiment aujourd'hui. */
  gainDuJour: (gain: number) => number;
  message?: string;
  refaireLeTest: () => void;
  /** Rouvre la page des tâches du jour. */
  noter: () => void;
  aller: (page: Ecran) => void;
  supplements: Omit<ProprietesSupplements, 'titre' | 'doux'>;
}

/** Ce que reçoivent la page Normale et la page Overstimulated. */
export interface ProprietesPage extends Pick<Props, 'monstre' | 'coups' | 'variation' | 'message' | 'aller' | 'supplements'> {
  listes: Listes;
  glissement: ReturnType<typeof useGlisser>;
  deposer: (q: Quete, depuis: Onglet, vers: Onglet) => void;
  ajouter: () => void;
  modifier: (q: Quete) => void;
  ouvrirReglages: () => void;
  refaireLeTest: () => void;
  /** La quête montrée seule. « Une autre » passe à la suivante. */
  duMoment?: Quete;
  autre: () => void;
  choisir: (id: number) => void;
  /** Mode focus : une seule quête à la fois. */
  seule: boolean;
  setSeule: (seule: boolean) => void;
}

export function PageQuetes({ quetes, fini, refaire, creer, changer, coutDuJour, gainDuJour, refaireLeTest, noter, ...reste }: Props) {
  const { overstimulatedMode, todayDoneIds, todaySkippedIds, markTodayQuestSkipped, unmarkTodayQuestSkipped, removeQuestFromBasket } = useStore();
  const [reglages, setReglages] = useState(false);
  const [saisie, setSaisie] = useState<Quete | 'nouvelle' | null>(null);
  const [seule, setSeule] = useState(false);
  const [routines, setRoutines] = useState(false);
  const [choisie, setChoisie] = useState<number | null>(null);
  const listes = ranger(quetes, todayDoneIds, todaySkippedIds);
  const place = Math.max(0, listes.faire.findIndex(q => q.id === choisie));

  const deposer = (q: Quete, depuis: Onglet, vers: Onglet) => {
    if (depuis === vers) return;
    if (vers === 'finies') return fini(q);
    if (depuis === 'finies') refaire(q);
    if (vers === 'coince') markTodayQuestSkipped(q.id); else unmarkTodayQuestSkipped(q.id);
  };
  const glissement = useGlisser(deposer);

  const page: ProprietesPage = {
    ...reste, listes, glissement, deposer, seule, setSeule, refaireLeTest,
    duMoment: listes.faire[place],
    choisir: setChoisie,
    autre: () => setChoisie(listes.faire[(place + 1) % listes.faire.length].id),
    ajouter: () => setSaisie('nouvelle'),
    modifier: setSaisie,
    ouvrirReglages: () => setReglages(true),
  };
  const fermerPuis = (suite: () => void) => () => { setReglages(false); suite(); };
  const modifiee = saisie !== 'nouvelle' ? saisie : null;
  const fermer = () => setSaisie(null);

  return (
    <View style={styles.page}>
      {overstimulatedMode ? <PageCalme {...page} /> : <PageNormale {...page} />}

      {saisie && (
        <FenetreQuete
          depart={modifiee ? { nom: modifiee.label, cout: modifiee.cost, gain: modifiee.reward ?? REWARD_MAP.repos, importance: importanceDe(modifiee), genre: modifiee.type as Genre } : undefined}
          coutDuJour={coutDuJour} gainDuJour={gainDuJour}
          onFermer={fermer}
          onValider={s => { if (modifiee) changer(modifiee, s); else creer(s); fermer(); }}
          onSupprimer={modifiee ? () => { removeQuestFromBasket(modifiee.id); fermer(); } : undefined}
        />
      )}

      {routines && <FenetreRoutines onFermer={() => setRoutines(false)} />}

      <FenetreReglages visible={reglages} onFermer={() => setReglages(false)}>
        {/* En Overstimulated, la page montre déjà une seule quête. */}
        {!overstimulatedMode && <Ligne label="Mode focus" aide="Une seule quête à la fois" actif={seule} onChange={() => setSeule(!seule)} />}
        <View style={styles.options}>
          <BoutonSecondaire compact label="Noter mes tâches" onPress={fermerPuis(noter)} style={styles.option} />
          <BoutonSecondaire compact label="Plus de suggestions" onPress={fermerPuis(() => { setSeule(false); reste.supplements.defis.proposer(); })} style={styles.option} />
          <BoutonSecondaire compact label="Mes routines" onPress={fermerPuis(() => setRoutines(true))} style={styles.option} />
          <BoutonSecondaire compact label="Refaire le questionnaire" onPress={fermerPuis(refaireLeTest)} style={styles.option} />
          <BoutonSecondaire compact label="Tous les réglages" onPress={fermerPuis(() => reste.aller('Paramètres'))} style={styles.option} />
        </View>
      </FenetreReglages>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  option: { flexGrow: 1, flexBasis: 130 },
});
