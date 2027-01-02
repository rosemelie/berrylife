import { estDue, reglageDe } from '../data/planning';
import React, { useState, useEffect, useRef } from 'react';
import { useIsFocused, useNavigation, useRoute } from '@react-navigation/native';
import { useStore, estChoisie, estPerso, effectiveDateStr, pointFait } from '../store/useStore';
import { colors } from '../theme';
import { PointDuMatin } from '../components/matin/PointDuMatin';
import { Pause } from '../components/entree/Pause';
import { PageQuetes } from '../components/quetes/PageQuetes';
import { MONSTRES } from '../components/quetes/dessins';
import { MonstreDuJour } from '../components/quetes/SceneMonstre';
import { Quete, SaisieQuete } from '../components/quetes/types';
import {
  sumRegularEffects, computeJauges, findRegularChip, findSpecialChip, basculerChip,
  SLEEP_OPTIONS, SLEEP_DEFAULT_RECHARGE, SleepAnswer,
} from '../data/chips';
import {
  JEUNE_QUESTS, WINDOW_TITLES, getCurrentJeuneWindow, isJeuneDay,
} from '../data/jeune';
import {
  AccalmiePhase, getAccalmiePhase, ACCALMIE_BANNED_LABELS_UP, ACCALMIE_BANNED_LABELS_DOWN,
  ACCALMIE_BANNED_TYPES_UP, ACCALMIE_BANNED_TYPES_DOWN, ACCALMIE_RECOMMENDED_UP, ACCALMIE_RECOMMENDED_DOWN,
} from '../data/accalmie';
import { Taches } from '../components/matin/Taches';
import { cle, etapesDe, ordonner, Tache } from '../data/taches';
import { choixDuJour } from '../data/ressentisDuJour';
import { adapterQuete, ALL_QUESTS, MINI, PETIT_REPAS, REWARD_MAP, VRAI_REPAS, withPriority } from '../data/quetes';
import { DefiQuest, pickRandomDefis, findDefi } from '../data/defi';

// Nom du monstre du jour : un légume et son humeur (« Radis Frustré »), stable toute la journée.
const MONSTER_MOODS: { m: string; f: string }[] = [
  { m: 'grognon',    f: 'grognonne' },
  { m: 'agité',      f: 'agitée' },
  { m: 'frustré',    f: 'frustrée' },
  { m: 'enragé',     f: 'enragée' },
  { m: 'confus',     f: 'confuse' },
  { m: 'boudeur',    f: 'boudeuse' },
  { m: 'chamboulé',  f: 'chamboulée' },
  { m: 'grincheux',  f: 'grincheuse' },
];
function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now.getTime() - start.getTime()) / 86400000);
}
function getTodayMonster(): MonstreDuJour {
  const day = getDayOfYear();
  const espece = MONSTRES[day % MONSTRES.length];
  const mood = MONSTER_MOODS[(day * 7 + 3) % MONSTER_MOODS.length]; // décalage pour ne pas tourner en synchro avec l'espèce
  return { espece, humeur: espece.fem ? mood.f : mood.m };
}

const ENERGIE_LEVELS = [
  { min:0,  max:3,  icon:'moon',     label:'Journée très douce',  color: colors.blueberry,      maxCost:5,  types:['repos'],                              maxQuests:5 },
  { min:4,  max:5,  icon:'flower',   label:'Journée légère',      color: colors.raspberry,      maxCost:8,  types:['repos','routine'],                    maxQuests:5 },
  { min:6,  max:7,  icon:'heart',    label:'Journée équilibrée',  color: colors.raspberry,      maxCost:14, types:['repos','routine','mission'],           maxQuests:6 },
  { min:8,  max:9,  icon:'star',     label:'Bonne journée',       color: colors.cerise,         maxCost:20, types:['repos','routine','mission','attaque'], maxQuests:7 },
  { min:10, max:15, icon:'rocket',   label:'Grande journée !',    color: colors.chocolateKisses,maxCost:28, types:['repos','routine','mission','attaque'], maxQuests:8 },
];


// Quêtes douces spécifiques au Mode Règles
const REGLES_QUESTS = [
  { id:901, type:'repos',   label:"S'allonger avec une bouillotte",       cost:0, icon:'cafe' },
  { id:902, type:'repos',   label:'Faire une sieste ou se reposer 20 min', cost:0, icon:'bed' },
  { id:903, type:'routine', label:'Boire une tisane chaude',              cost:1, icon:'cafe' },
  { id:904, type:'routine', label:"S'étirer doucement 5 minutes",         cost:1, icon:'flower' },
  { id:905, type:'routine', label:'Manger quelque chose de nourrissant',  cost:2, icon:'nutrition', foodRelated:true },
];

function getLevel(score: number) {
  return ENERGIE_LEVELS.find(l => score >= l.min && score <= l.max) || ENERGIE_LEVELS[2];
}

// excludeFoodRelated : Mode Jeûne actif un jour de jeûne — aucune suggestion de repas/collation/eau
// ne doit apparaître dans le panier généré ce jour-là (voir data/jeune.ts). N'affecte ni le score
// ni maxCost/maxQuests : les quêtes repas sont juste retirées du pool avant tirage.
//
// accalmiePhase : Mode Accalmie actif avec une variation d'énergie marquée détectée — jamais
// annoncé à l'utilisateur (pas de bandeau, pas de mention). Les quêtes intenses/lourdes de la
// phase en cours sont simplement absentes du pool proposé, et une quête douce recommandée est
// glissée dans le panier au même titre que les autres (voir data/accalmie.ts).
//
// bonbons : ce qui reste ; les propositions n'en demandent jamais plus. prix : le coût du jour d'une quête.
type Modele = { id: number; type: string; label: string; icon: string; cost: number; reward?: number; foodRelated?: boolean; entiere?: { label: string; cost: number }; pourquoi?: string };
// ressentis : ceux du matin ; ils choisissent ce qui passe devant et ce qu'on laisse de côté (data/ressentisDuJour.ts).
interface Contexte { ressentis: string[]; couts: Record<number, number>; mesRoutines: number[] | null; score: number; gentleMode: boolean; sansRepas: boolean; discret: boolean; accalmiePhase: AccalmiePhase; bonbons: number; prix: (cost: number) => number }

const melanger = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);

/** Ce que l'application a le droit de proposer aujourd'hui. */
function quetesPermises({ score, gentleMode, discret, sansRepas, accalmiePhase, mesRoutines }: Contexte): Modele[] {
  const noms = accalmiePhase === 'up' ? ACCALMIE_BANNED_LABELS_UP : accalmiePhase === 'down' ? ACCALMIE_BANNED_LABELS_DOWN : [];
  const types = accalmiePhase === 'up' ? ACCALMIE_BANNED_TYPES_UP : accalmiePhase === 'down' ? ACCALMIE_BANNED_TYPES_DOWN : [];
  const liste: Modele[] = gentleMode ? REGLES_QUESTS : ALL_QUESTS.filter(q => getLevel(score).types.includes(q.type));
  // Aucune routine sans l'avoir choisie (« Mes routines »).
  return liste.filter(q => (q.type !== 'routine' || !!mesRoutines?.includes(q.id)) && !(sansRepas && q.foodRelated) && !noms.includes(q.label) && !types.includes(q.type))
    .map(q => adapterQuete(q, discret));
}

/** Ce qu'on peut proposer, moins ce que les ressentis écartent. Un jour qui pèse, les versions mini. */
function quetesDuJour(contexte: Contexte): Modele[] {
  const { sauf, mini } = choixDuJour(contexte.ressentis);
  return quetesPermises(contexte).filter(q => !sauf.includes(q.id)).map(q => (
    mini && q.id !== VRAI_REPAS && MINI[q.id] ? adapterQuete({ ...q, ...MINI[q.id], entiere: { label: q.label, cost: q.cost } }, contexte.discret) : q
  ));
}

/** L'appli ne tire plus de missions au hasard : seulement du repos et de tout petits gestes. Les tâches viennent de la personne. */
const proposable = (q: { type: string; cost: number }) => q.type === 'repos' || (q.type === 'routine' && q.cost <= 1);

/** Les quêtes que les ressentis mettent devant, avec la raison. Celles qui ne coûtent rien passent à tous les niveaux d'énergie. */
function quetesDevant(contexte: Contexte, pool: Modele[]): Modele[] {
  const { sansRepas, mesRoutines, discret } = contexte;
  const gratuites: Modele[] = ALL_QUESTS.map(q => adapterQuete(q, discret)).filter(q => q.cost === 0 && !(sansRepas && q.foodRelated) && (q.type !== 'routine' || !!mesRoutines?.includes(q.id)));
  return choixDuJour(contexte.ressentis).devant.flatMap(({ id, pourquoi }) => {
    const q = pool.find(x => x.id === id) ?? gratuites.find(x => x.id === id);
    return q && proposable(q) ? [{ ...q, pourquoi }] : [];
  });
}

function generateBasket(contexte: Contexte) {
  const { score, gentleMode, sansRepas, accalmiePhase, bonbons, prix, mesRoutines } = contexte;
  const lvl = getLevel(score);
  const maxCost = Math.max(0, gentleMode ? bonbons : Math.min(lvl.maxCost, bonbons));
  // Un jour qui pèse, une longue liste pèse aussi.
  const maxQuests = gentleMode || choixDuJour(contexte.ressentis).mini ? Math.min(6, lvl.maxQuests) : lvl.maxQuests;
  const basket: Modele[] = [];
  let totalCost = 0;
  // toujours : même si la liste est déjà pleine (les bonbons, eux, comptent toujours).
  const ajouter = (q?: Modele, toujours = false) => {
    if (!q || (!toujours && basket.length >= maxQuests) || basket.some(b => b.id === q.id || b.label === q.label)) return;
    if (q.cost > 0 && totalCost + prix(q.cost) > maxCost) return;
    basket.push(q);
    totalCost += prix(q.cost);
  };

  // Les routines choisies d'abord. Le repas, s'il est choisi : le vrai si l'énergie le permet, sinon un petit quelque chose.
  const modele = (id: number) => adapterQuete(ALL_QUESTS.find(q => q.id === id)!, contexte.discret);
  const choisies = mesRoutines ?? [];
  choisies.filter(id => id !== VRAI_REPAS).map(modele).filter(q => q && q.cost === 0 && !(sansRepas && q.foodRelated)).forEach(q => ajouter(q, true));
  if (!sansRepas && choisies.includes(VRAI_REPAS)) {
    const repas = modele(VRAI_REPAS);
    ajouter(prix(repas.cost) <= maxCost ? repas : modele(PETIT_REPAS), true);
  }

  const pool = melanger(quetesDuJour(contexte)).filter(q => q.id !== VRAI_REPAS && q.id !== PETIT_REPAS && q.id !== 905);
  // Les routines choisies passent avant le hasard.
  if (!gentleMode) pool.filter(q => q.type === 'routine').sort((a, b) => a.id - b.id).forEach(q => ajouter(q, true));
  // Quête recommandée Mode Accalmie — ni signalée, ni distinguable des autres quêtes du panier.
  const recommended = (accalmiePhase === 'up' ? ACCALMIE_RECOMMENDED_UP : accalmiePhase === 'down' ? ACCALMIE_RECOMMENDED_DOWN : []).filter(q => q.cost === 0);
  if (recommended.length > 0) {
    const pick = melanger(recommended)[0];
    ajouter({ ...pick, type: 'repos' });
  }
  // Ce qui répond aux ressentis : deux au plus, pour garder une liste courte. La première passe même si la liste est pleine.
  // Une seule mission à la fois : la suivante serait déjà une liste.
  const devant = quetesDevant(contexte, pool).filter(q => !basket.some(b => b.id === q.id));
  devant.filter((q, i) => q.type !== 'mission' || !devant.slice(0, i).some(d => d.type === 'mission')).slice(0, 2).forEach((q, i) => ajouter(q, i === 0));
  if (!basket.some(q => q.type === 'repos')) ajouter(pool.find(q => q.type === 'repos'), true);
  return basket.map(q => withPriority(adapterQuete({ ...q, cost: contexte.couts[q.id] ?? q.cost }, contexte.discret)));
}

/** « Des idées » : jusqu'à trois quêtes en plus, à la portée de ce qui reste. */
function quetesEnPlus(contexte: Contexte, panier: { id: number; label: string }[]) {
  let reste = contexte.bonbons;
  const pool = melanger(quetesDuJour(contexte)).filter(proposable);
  const devant = quetesDevant(contexte, pool);
  return [...devant, ...pool.filter(q => !devant.some(d => d.id === q.id))].filter(q => {
    if (panier.some(p => p.id === q.id || p.label === q.label)) return false;
    if (q.cost > 0 && contexte.prix(q.cost) > reste) return false;
    reste -= contexte.prix(q.cost);
    return true;
  }).slice(0, 3).map(withPriority);
}

type Phase = 'sleep' | 'bocal' | 'taches' | 'basket';

export function QuetesScreen() {
  const nav = useNavigation() as any;
  const {
    bonbonsCurrent, bonbonsReference, restoreBonbons, consumeBonbons, commencerJour, setJauges,
    addQuestCompleted, addGrowthPoints, toggle, reglesModeActive, sickModeActive, defiModeActive,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive, bonbonResetHour,
    todayBasket,
    setTodayBasket, setDerniereNuit, setMatin, markTodayQuestDone, unmarkTodayQuestDone,
    addCustomQuest, setEtapes, setCoutRoutine, updateQuestEcheance, updateQuestCost, updateQuestReward, updateQuestLabel, updateQuestPriority, updateQuestType, scoreHistory,
  } = useStore();

  const [phase, setPhase] = useState<Phase>(() => (pointFait(useStore.getState()) ? 'basket' : useStore.getState().morningQuiz ? 'sleep' : 'taches'));
  const [sleepAnswer, setSleepAnswer] = useState<SleepAnswer | null>(null);
  // Pré-cochés si sickModeActive/reglesModeActive sont déjà actifs (togglés lors d'une session
  // précédente) — sinon le bandeau "Maladie/Menstruation actifs" et les multiplicateurs
  // s'appliquent sans que les chips "malade"/"menstruation" n'apparaissent sélectionnés.
  const [selectedRegular, setSelectedRegular] = useState<string[]>(() => (sickModeActive ? ['malade'] : [])); // ids REGULAR_CHIPS cochés
  const [selectedSpecial, setSelectedSpecial] = useState<string[]>(() => (reglesModeActive ? ['menstruation'] : [])); // ids SPECIAL_CHIPS cochés
  // Quêtes du pool Jeûne cochées aujourd'hui — local :
  // ce ne sont pas des quêtes du panier généré (todayBasket) mais un pool à part, à part entière
  // en dehors de l'économie de score/bocal (voir data/jeune.ts).
  const [doneJeune, setDoneJeune] = useState<number[]>([]);
  // Mode Défi (HPI / anxiété de performance) — pool à part comme doneJeune ci-dessus, hors
  // todayBasket. defiSuggestedIds = défis actuellement proposés (terminés ou non, jusqu'à
  // ce qu'ils soient retirés) ; defiDoneIds = ceux marqués terminés. AUCUNE liste de défis
  // ratés/abandonnés n'existe nulle part — retirer un défi non terminé ne laisse aucune trace
  // (garde-fou non négociable, voir data/defi.ts).
  const [defiSuggestedIds, setDefiSuggestedIds] = useState<number[]>([]);
  const [defiDoneIds, setDefiDoneIds] = useState<number[]>([]);
  const defiAutoTriggered = useRef(false);
  // Modale de suggestion (grounding/respiration/Safe Place) — bloque "Générer mon panier" tant
  // qu'un chip suggestion_avant_panier est coché et que la modale n'a pas été traitée une fois.
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);
  const [pause, setPause] = useState(false);
  const pageDePause = <Pause visible={pause} onFermer={() => setPause(false)} />;

  // La page des quêtes a ses propres boutons : l'app retire alors ses icônes du haut (voir App.tsx).
  // Le menu du bas regarde `carnet`. Revenir par le menu efface les paramètres : on le remet alors.
  const { refaire, carnet, quete: voulue } = (useRoute().params ?? {}) as { refaire?: boolean; carnet?: boolean; quete?: number };
  useEffect(() => { if (carnet !== (phase === 'basket')) nav.setParams({ carnet: phase === 'basket' }); }, [nav, phase, carnet]);

  // « malade » et « règles » restent cochés tant que leur mode est actif : sinon, les toucher éteindrait le mode.
  const refaireLeTest = () => {
    depuisAccueil.current = false;
    setSelectedRegular(sickModeActive ? ['malade'] : []);
    setSelectedSpecial(reglesModeActive ? ['menstruation'] : []);
    setSleepAnswer(null);
    setPhase('sleep');
  };
  const depuisAccueil = useRef(false);
  // Quitter le point du matin sans répondre. Les quêtes du jour, s'il y en a, ne changent pas.
  const quitterLePoint = () => {
    const accueil = depuisAccueil.current || !todayBasket.length;
    if (todayBasket.length) setPhase('basket');
    if (accueil) nav.navigate('Accueil');
  };
  // « Refaire le point », depuis l'accueil.
  useEffect(() => {
    if (!refaire) return;
    refaireLeTest();
    depuisAccueil.current = true;
    nav.setParams({ refaire: undefined });
  }, [refaire]);

  // Un nouveau jour, même si l'application est restée ouverte : le point du jour revient.
  // Sans point du matin (réglage), on va droit à « Qu'as-tu à faire ? », bocal à sa taille habituelle.
  const visible = useIsFocused();
  useEffect(() => {
    if (!visible) return;
    useStore.getState().newDayRefill();
    const etat = useStore.getState();
    if (pointFait(etat)) return;
    if (etat.morningQuiz) { if (phase === 'basket') refaireLeTest(); }
    else skipToBasket();
  }, [visible]);

  const gentleMode = reglesModeActive || sickModeActive;
  // Menstruation : quêtes plus douces mais coût en bonbons plus énergivore (×1.5).
  // Maladie : quêtes douces avec récompenses doublées (inchangé).
  const menstruationCostMultiplier = reglesModeActive ? 1.5 : 1;
  const rewardMultiplier = sickModeActive ? 2 : 1;

  // Mode Jeûne — aucun multiplicateur ici, volontairement : voir data/jeune.ts en tête de fichier
  // pour la raison (le jeûne ne doit jamais coûter/rapporter plus dans la Bonbonnière).
  const jeuneActiveToday = jeuneModeActive && isJeuneDay(jeuneStartDate, jeuneEndDate);
  const jeuneWindow = jeuneActiveToday ? getCurrentJeuneWindow(jeuneWakeTime, jeuneBreakTime) : null;
  // Quêtes visibles maintenant : celles de la fenêtre horaire en cours + le recueillement libre,
  // toujours disponible quelle que soit l'heure (cf. "selon la pratique" dans le pool).
  // Mode Accalmie — jamais annoncé ici (pas de bandeau ni de texte) : seule generateBasket()
  // en tient compte, silencieusement (voir data/accalmie.ts).
  const accalmiePhase: AccalmiePhase = accalmieModeActive ? getAccalmiePhase(scoreHistory) : null;
  const visibleJeuneQuests = jeuneActiveToday
    ? JEUNE_QUESTS.filter(q => q.window === 'libre' || q.window === jeuneWindow)
    : [];

  const toggleJeuneQuest = (id: number) => {
    const q = JEUNE_QUESTS.find(x => x.id === id);
    if (!q) return;
    const isDone = doneJeune.includes(id);
    if (isDone) {
      setDoneJeune(prev => prev.filter(x => x !== id));
      if (q.value > 0) consumeBonbons(q.value);
      else if (q.value < 0) restoreBonbons(-q.value);
    } else {
      setDoneJeune(prev => [...prev, id]);
      if (q.value > 0) restoreBonbons(q.value);
      else if (q.value < 0) consumeBonbons(-q.value);
    }
  };

  // Mode Défi — déclenchement automatique dès que defiModeActive passe à true (chip
  // "rayonnant·e"), une seule fois par montage de l'écran ; ensuite seul le bouton
  // "Plus de suggestions" en ajoute (voir JSX, sous la liste du panier).
  useEffect(() => {
    if (defiModeActive && !defiAutoTriggered.current) {
      defiAutoTriggered.current = true;
      setDefiSuggestedIds(prev => (prev.length > 0 ? prev : pickRandomDefis(3, [])));
    }
  }, [defiModeActive]);

  const addDefiSuggestions = () => {
    // Trois défis en attente au plus.
    setDefiSuggestedIds(prev => [...prev, ...pickRandomDefis(3, prev).slice(0, Math.max(0, 3 - prev.filter(id => !defiDoneIds.includes(id)).length))]);
  };

  // Coût réellement appliqué à la complétion (bonus +1 déjà inclus, cf. data/defi.ts).
  // Rien n'est débité tant que le défi n'est pas marqué terminé.
  const toggleDefiQuest = (defi: DefiQuest) => {
    const isDone = defiDoneIds.includes(defi.id);
    const net = defi.category === 'contemplatif' ? 1 : defi.coutNet;
    if (isDone) {
      setDefiDoneIds(prev => prev.filter(x => x !== defi.id));
      if (net > 0) consumeBonbons(net);
      else if (net < 0) restoreBonbons(-net);
    } else {
      setDefiDoneIds(prev => [...prev, defi.id]);
      if (net > 0) restoreBonbons(net);
      else if (net < 0) consumeBonbons(-net);
    }
  };

  // Retirer un défi non terminé n'est JAMAIS un échec : aucun message, aucune trace
  // conservée nulle part (garde-fou non négociable, voir data/defi.ts en tête de fichier).
  const dismissDefi = (id: number) => {
    setDefiSuggestedIds(prev => prev.filter(x => x !== id));
    setDefiDoneIds(prev => prev.filter(x => x !== id));
  };

  const suggestedDefis = defiSuggestedIds.map(id => findDefi(id)).filter((d): d is DefiQuest => !!d);

  const choisis = [...selectedRegular, ...selectedSpecial];
  // Le dernier ressenti choisi remplace ceux qui le contredisent (voir OPPOSITIONS, data/chips.ts).
  const basculer = (id: string) => {
    const suite = basculerChip(choisis, id);
    const change = (x: string) => choisis.includes(x) !== suite.includes(x);
    // "malade" garde son effet sur les récompenses (rewardMultiplier), "menstruation" sur les coûts :
    // les deux modes suivent leur chip, même quand il est remplacé par un autre.
    if (change('malade')) toggle('sickModeActive');
    if (change('menstruation')) toggle('reglesModeActive');
    setSelectedRegular(suite.filter(x => !findSpecialChip(x)));
    setSelectedSpecial(suite.filter(x => !!findSpecialChip(x)));
  };

  const hasSpecial = (id: string) => selectedSpecial.includes(id);
  // Chips spéciaux avec suggestion_avant_panier actuellement cochés — rappel avant de générer.
  const pendingSuggestions = selectedSpecial
    .map(id => findSpecialChip(id))
    .filter((c): c is NonNullable<typeof c> => !!c)
    .flatMap(c => c.actions.filter((a): a is { type: 'suggestion_avant_panier'; text: string } => a.type === 'suggestion_avant_panier'));

  // Les quêtes de la personne qui restent à faire passent avant les propositions.
  const pourPropositions = (dispo: number) => {
    const { todayBasket: panier, todayDoneIds } = useStore.getState();
    return dispo - panier.filter(q => estChoisie(q) && q.type !== 'repos' && !todayDoneIds.includes(q.id)).reduce((somme, q) => somme + getCost(q), 0);
  };

  // Formule complète (carnet p.34) : combine la question de sommeil (récupération nocturne) et
  // les chips cochés (taille du bocal du jour) pour calculer bonbonsCurrent/bonbonsMax, puis fait
  // le pont vers le système de paliers d'énergie existant (ENERGIE_LEVELS) pour générer le panier.
  const generateFromChipsAndSleep = () => {
    const recharge = sleepAnswer
      ? SLEEP_OPTIONS.find(o => o.key === sleepAnswer)!.recharge
      : SLEEP_DEFAULT_RECHARGE;

    const override: 'force_minimum' | 'force_maximum' | undefined = hasSpecial('extenuee')
      ? 'force_minimum'
      : hasSpecial('rayonnante')
      ? 'force_maximum'
      : undefined;
    if (hasSpecial('rayonnante') && !defiModeActive) toggle('defiModeActive');

    const regularSum = sumRegularEffects(selectedRegular);
    const specialBocal = selectedSpecial.reduce((sum, id) => sum + (findSpecialChip(id)?.effects.bocal ?? 0), 0);
    const effectsBocal = regularSum.bocal + specialBocal;

    const { tailleBocal, bonbonsDebut, restait, bonbons } = commencerJour(effectsBocal, recharge, override);
    // Même si les jauges sont éteintes : elles seront justes si on les allume en cours de journée.
    setJauges(computeJauges(choisis));
    setDerniereNuit(sleepAnswer ? recharge : null);
    setMatin({
      effets: choisis.map(id => ({ id, effet: (findRegularChip(id) ?? findSpecialChip(id))?.effects.bocal ?? 0 })),
      force: override, nuit: sleepAnswer, recharge,
      reference: bonbonsReference, restait, tailleBocal, bonbonsDebut,
    });

    // Plus d'énergie dès le matin (1 bonbon ou moins) : la pause d'abord, puis des quêtes toutes douces.
    if (bonbons <= 1) setPause(true);

    proposer(bonbons);
    setPhase('bocal');
  };

  // Pont vers le système de paliers d'énergie existant (ENERGIE_LEVELS, p.29) — bridging non
  // spécifié dans le carnet. Dénominateur = bonbonsReference (taille de base), pas la taille
  // du jour : diviser par un bocal déjà rétréci par des chips négatifs faisait remonter les
  // mauvais jours en haut de l'échelle. Avec la référence fixe, le score reflète la quantité dans l'absolu.
  const ressentisDuMatin = () => {
    const { matin, bonbonResetHour } = useStore.getState();
    return matin?.date === effectiveDateStr(bonbonResetHour) ? matin.effets.map(e => e.id) : [];
  };
  /** Les routines choisies dont c'est le jour. */
  const routinesDues = () => {
    const { mesRoutines, reglages, enRetard } = useStore.getState();
    const jour = effectiveDateStr(bonbonResetHour);
    return mesRoutines?.filter(id => enRetard.includes(id) || estDue(reglageDe(id, reglages, jour), jour)) ?? null;
  };
  const contexteDe = (bonbons: number): Contexte => ({
    ressentis: ressentisDuMatin(),
    score: bonbonsReference > 0 ? Math.max(0, Math.min(15, Math.round((bonbons / bonbonsReference) * 15))) : 7,
    gentleMode, discret: !!useStore.getState().tcaModeDepuis, sansRepas: jeuneActiveToday, accalmiePhase, mesRoutines: routinesDues(), couts: useStore.getState().coutsRoutines, bonbons, prix: cost => getCost({ cost }),
  });
  const proposer = (bonbons: number) => {
    const contexte = contexteDe(bonbons);
    setTodayBasket(generateBasket({ ...contexte, bonbons: pourPropositions(bonbons) }), contexte.score);
  };

  // Les tâches notées le matin : dans l'ordre, chacune avec ses étapes. Les propositions se recalculent autour.
  const noterTaches = (taches: Tache[]) => {
    const { bonbonsCurrent: dispo, todayBasket: panier, habitudes, retenirTaches } = useStore.getState();
    // « Rien de précis » : ce qui attendait reste pour la prochaine fois.
    if (!taches.length) return setPhase('basket');
    // Déjà notée aujourd'hui : on ne la met pas deux fois.
    const nouvelles = taches.filter(t => !panier.some(q => q.label.toLowerCase() === t.nom.toLowerCase()));
    if (!nouvelles.length) return setPhase('basket');
    const base = Date.now();
    ordonner(nouvelles, dispo).forEach((t, i) => {
      // L'identifiant garde l'ordre, et reste assez grand pour compter comme une quête de la personne.
      const id = base + i;
      addCustomQuest({ id, label: t.nom, icon: 'sparkles', cost: t.cout, type: 'mission', priority: t.presse ? 'urgente' : 'neutre', pourquoi: t.pourquoi, reports: t.reports, echeance: t.echeance });
      setEtapes(id, habitudes[cle(t.nom)]?.etapes ?? etapesDe(t.nom));
    });
    retenirTaches(nouvelles);
    proposer(dispo);
    setPhase('basket');
  };

  // « Des idées » : on montre, la personne choisit. Rien ne s'ajoute tout seul.
  const chercherIdees = (vues: number[]) => {
    const { todayBasket: panier, todayDoneIds, bonbonsCurrent: dispo } = useStore.getState();
    const promis = panier.filter(q => q.type !== 'repos' && !todayDoneIds.includes(q.id)).reduce((somme, q) => somme + getCost(q), 0);
    return quetesEnPlus({ ...contexteDe(dispo), bonbons: Math.max(0, dispo - promis) }, [...panier, ...vues.map(id => ({ id, label: '' }))]) as Quete[];
  };
  const ajouterIdees = (choix: Quete[]) => {
    const { todayBasket: panier } = useStore.getState();
    useStore.setState({ todayBasket: [...panier, ...choix.filter(q => !panier.some(p => p.id === q.id))] });
  };

  // Sommeil + chips passés : une nuit correcte et rien de particulier. Déjà fait aujourd'hui : rien ne bouge.
  const skipToBasket = () => {
    const { jourBocal, matin, bonbonResetHour } = useStore.getState();
    const jour = effectiveDateStr(bonbonResetHour);
    if (jourBocal?.date === jour || matin?.date === jour) {
      proposer(useStore.getState().bonbonsCurrent);
    } else {
      setDerniereNuit(null);
      setMatin(null);
      proposer(commencerJour(0, SLEEP_DEFAULT_RECHARGE).bonbons);
    }
    setPhase('taches');
  };

  // Récompense en bonbons — chaque quête de repos a son propre montant (feuille de route),
  // les autres types utilisent le montant fixe par type (REWARD_MAP).
  const getReward = (q: { type: string; reward?: number }) => (q.reward ?? REWARD_MAP[q.type] ?? 2);

  // Coût réellement débité de la bonbonnière pour une quête (aligné sur le "-X⭐" affiché sur la carte).
  const getCost = (q: { cost: number }) => Math.round(q.cost * menstruationCostMultiplier);

  const handleDone = (q: Quete) => {
    markTodayQuestDone(q.id);
    // Repos = restaure de l'énergie ; les autres types en consomment (coût affiché sur la carte).
    if (q.type === 'repos') {
      restoreBonbons(getReward(q) * rewardMultiplier);
    } else {
      const cost = getCost(q);
      consumeBonbons(cost);
      // La réserve vient de tomber à 0 ou 1 bonbon : on propose la pause. Le panier ne change pas.
      if (bonbonsCurrent > 1 && bonbonsCurrent - cost <= 1) setPause(true);
    }
    addQuestCompleted();
    // Alimente la réserve commune du Jardin (Accueil) — ne fait avancer aucune
    // plante directement, c'est l'arrosage qui distribue l'énergie.
    addGrowthPoints(getReward(q));
  };

  // Permet d'annuler une quête cochée par erreur — retire l'effet donné (récompense ou coût).
  const handleUndo = (q: Quete) => {
    unmarkTodayQuestDone(q.id);
    if (q.type === 'repos') consumeBonbons(getReward(q) * rewardMultiplier);
    else restoreBonbons(getCost(q));
    addQuestCompleted(-1);
    addGrowthPoints(-getReward(q));
  };

  // Ce que la quête change dans la bonbonnière : négatif si elle en demande, positif si elle en rend.
  const variation = (q: Quete) => (q.type === 'repos' ? getReward(q) * rewardMultiplier : -getCost(q));

  const creerQuete = ({ nom, cout = 0, gain = 0, importance = 'neutre', genre = 'routine', echeance, etapes }: SaisieQuete) => {
    const id = Date.now();
    addCustomQuest({ id, label: nom, icon: 'sparkles', cost: genre === 'repos' ? 0 : cout, priority: importance, type: genre, echeance: echeance || undefined, ...(genre === 'repos' && { reward: gain }) });
    if (genre === 'mission') setEtapes(id, etapes ?? etapesDe(nom));
  };

  // On ne change que ce qui a été touché.
  const changerQuete = (q: Quete, { nom, cout, gain, importance, genre, echeance, etapes }: SaisieQuete) => {
    const avant = variation(q);
    if (echeance !== undefined) updateQuestEcheance(q.id, echeance);
    if (etapes) setEtapes(q.id, etapes);
    if (nom !== q.label) updateQuestLabel(q.id, nom);
    if (cout !== undefined) updateQuestCost(q.id, cout);
    if (gain !== undefined) updateQuestReward(q.id, gain);
    if (genre) updateQuestType(q.id, genre);
    if (importance) updateQuestPriority(q.id, importance);
    // Une routine de l'application garde ce coût les jours suivants.
    if (cout !== undefined && !estPerso(q) && q.type === 'routine') setCoutRoutine(q.id, cout);
    // Déjà finie : le bocal suit le nouveau chiffre.
    const apres = useStore.getState().todayBasket.find(x => x.id === q.id);
    if (apres && useStore.getState().todayDoneIds.includes(q.id)) {
      const ecart = variation(apres) - avant;
      if (ecart > 0) restoreBonbons(ecart); else if (ecart < 0) consumeBonbons(-ecart);
    }
  };

  // ── LE POINT DU MATIN : la nuit, les ressentis, puis le bocal ───────────────
  if (phase === 'taches') return (<>
    <Taches finir={noterTaches} />
    {pageDePause}
  </>);
  if (phase !== 'basket') {
    // Rien n'a été répondu : on passe, comme avant. Certains ressentis proposent d'abord un moment calme.
    const valider = () => {
      if (!sleepAnswer && !selectedRegular.length && !selectedSpecial.length) return skipToBasket();
      if (pendingSuggestions.length > 0) return setSuggestionModalOpen(true);
      generateFromChipsAndSleep();
    };
    return (<>
      <PointDuMatin
        nuit={sleepAnswer}
        setNuit={setSleepAnswer}
        choisis={choisis}
        basculer={basculer}
        valider={valider}
        quitter={quitterLePoint}
        bocal={phase === 'bocal'}
        voirQuetes={() => setPhase('taches')}
        proposer={suggestionModalOpen}
        fermerProposition={suite => {
          setSuggestionModalOpen(false);
          if (suite === 'continuer') generateFromChipsAndSleep();
          else if (suite === 'respirer') nav.navigate('Safe Place', { initialTab: 'respiration' });
          else if (suite === 'calme') nav.navigate('Safe Place');
        }}
        aider={() => nav.navigate('Safe Place', { initialTab: 'crise' })}
        aller={page => nav.navigate(page)}
      />
      {pageDePause}
    </>);
  }

  // Tout ce qui rend de l'énergie attaque aussi le monstre : les quêtes de repos sont déjà dans le panier,
  // on ajoute les défis et les quêtes du jeûne qui en rendent.
  const coups = suggestedDefis.filter(d => defiDoneIds.includes(d.id) && (d.category === 'contemplatif' || d.coutNet > 0)).length
    + visibleJeuneQuests.filter(q => doneJeune.includes(q.id) && q.value > 0).length;

  // ── LA PAGE DES QUÊTES ────────────────────────────────────────────────────
  return (<>
    <PageQuetes
      monstre={getTodayMonster()}
      coups={coups}
      quetes={todayBasket}
      variation={variation}
      fini={handleDone}
      refaire={handleUndo}
      creer={creerQuete}
      changer={changerQuete}
      coutDuJour={cost => getCost({ cost })}
      gainDuJour={gain => gain * rewardMultiplier}
      message={gentleMode
        ? sickModeActive ? 'Quêtes douces, récompenses ×2' : 'Quêtes plus douces et reposantes'
        : undefined}
      aller={page => nav.navigate(page)}
      chercherIdees={chercherIdees}
      ajouterIdees={ajouterIdees}
      noter={() => setPhase('taches')}
      refaireLeTest={refaireLeTest}
      voulue={voulue}
      vue={() => nav.setParams({ quete: undefined })}
      supplements={{
        jeune: jeuneActiveToday ? { titre: jeuneWindow ? WINDOW_TITLES[jeuneWindow] : 'Hors fenêtre dédiée', quetes: visibleJeuneQuests, faites: doneJeune, basculer: toggleJeuneQuest } : undefined,
        defis: { liste: defiModeActive ? suggestedDefis : [], faits: defiDoneIds, basculer: toggleDefiQuest, retirer: dismissDefi, proposer: () => { if (defiModeActive) addDefiSuggestions(); } },
      }}
    />
    {pageDePause}
  </>);
}
