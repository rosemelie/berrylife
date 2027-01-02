import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { ETAPES, REWARD_MAP } from '../../data/quetes';
import { useStore } from '../../store/useStore';
import { BoutonSecondaire } from '../boutons';
import { FenetreReglages, Ligne } from '../entree/FenetreReglages';
import { FenetreIdees } from './FenetreIdees';
import { FenetreQuete } from './FenetreQuete';
import { FenetreRoutines } from './FenetreRoutines';
import { PageCalme } from './PageCalme';
import { PageNormale } from './PageNormale';
import { MonstreDuJour } from './SceneMonstre';
import { ProprietesSupplements } from './Supplements';
import { Genre, importanceDe, Listes, Onglet, Quete, ranger, SaisieQuete } from './types';
import { useGlisser } from './useGlisser';

type Ecran = 'Paramètres' | 'Shop' | 'ZeroEnergie' | 'Planning';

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
  /** Trois idées à la portée de la journée, sans celles déjà vues. */
  chercherIdees: (vues: number[]) => Quete[];
  ajouterIdees: (q: Quete[]) => void;
  supplements: Omit<ProprietesSupplements, 'titre' | 'doux'>;
  /** La quête touchée sur l'accueil : elle s'ouvre seule. */
  voulue?: number;
  vue: () => void;
}

/** Ce que reçoivent la page Normale et la page Overstimulated. */
export interface ProprietesPage extends Pick<Props, 'monstre' | 'coups' | 'variation' | 'message' | 'aller' | 'supplements'> {
  listes: Listes;
  glissement: ReturnType<typeof useGlisser>;
  deposer: (q: Quete, depuis: Onglet, vers: Onglet) => void;
  ajouter: () => void;
  modifier: (q: Quete) => void;
  ouvrirReglages: () => void;
  noter: () => void;
  ouvrirRoutines: () => void;
  ouvrirIdees: () => void;
  refaireLeTest: () => void;
  /** La quête montrée seule. « Une autre » passe à la suivante. */
  duMoment?: Quete;
  autre: () => void;
  choisir: (id: number) => void;
  /** Mode focus : une seule quête à la fois. */
  seule: boolean;
  setSeule: (seule: boolean) => void;
}

export function PageQuetes({ quetes, fini, refaire, creer, changer, coutDuJour, gainDuJour, refaireLeTest, noter, chercherIdees, ajouterIdees, voulue, vue, ...reste }: Props) {
  const { overstimulatedMode, todayDoneIds, todaySkippedIds, markTodayQuestSkipped, unmarkTodayQuestSkipped, removeQuestFromBasket, etapes, darkMode, toggleDarkMode, apparences, setApparence, setHeureQuete } = useStore();
  const [reglages, setReglages] = useState(false);
  const [saisie, setSaisie] = useState<Quete | 'nouvelle' | null>(null);
  const [seule, setSeule] = useState(false);
  const [idees, setIdees] = useState(false);
  const [routines, setRoutines] = useState(false);
  const [choisie, setChoisie] = useState<number | null>(null);
  useEffect(() => { if (voulue === undefined) return; setChoisie(voulue); setSeule(true); vue(); }, [voulue]);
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
    ...reste, listes, glissement, deposer, seule, setSeule, refaireLeTest, noter,
    ouvrirRoutines: () => setRoutines(true),
    ouvrirIdees: () => { reste.supplements.defis.proposer(); setIdees(true); },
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
          depart={modifiee ? { moment: modifiee.moment, heure: modifiee.heure, apparence: apparences[modifiee.id], echeance: modifiee.echeance ?? '', etapes: etapes[modifiee.id] ?? ETAPES[modifiee.id], nom: modifiee.label, cout: modifiee.cost, gain: modifiee.reward ?? REWARD_MAP.repos, importance: importanceDe(modifiee), genre: modifiee.type as Genre } : undefined}
          coutDuJour={coutDuJour} gainDuJour={gainDuJour}
          onFermer={fermer}
          onValider={s => {
            if (modifiee) changer(modifiee, s); else creer(s);
            const id = modifiee?.id ?? useStore.getState().todayBasket.at(-1)?.id;
            if (id) {
              if (s.apparence) setApparence(id, s.apparence);
              if (s.quand) setHeureQuete(id, s.quand.moment, s.quand.heure);
            }
            fermer();
          }}
          onSupprimer={modifiee ? () => { removeQuestFromBasket(modifiee.id); fermer(); } : undefined}
        />
      )}

      {idees && <FenetreIdees chercher={chercherIdees} variation={reste.variation} onAjouter={q => { ajouterIdees(q); setIdees(false); }} onFermer={() => setIdees(false)} />}
      {routines && <FenetreRoutines onFermer={() => setRoutines(false)} />}

      <FenetreReglages visible={reglages} onFermer={() => setReglages(false)}>
        {/* Ici, seulement le confort de l'écran. Tâches, routines et mode focus sont sur la page. */}
        <View>
          <Ligne label="Mode sombre" aide="Reposant pour les yeux." actif={darkMode} onChange={toggleDarkMode} />
        </View>
        <BoutonSecondaire compact label="Tous les réglages" onPress={fermerPuis(() => reste.aller('Paramètres'))} />
      </FenetreReglages>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
});
