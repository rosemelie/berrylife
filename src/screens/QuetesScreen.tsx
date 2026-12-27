import React, { useState, useEffect, useRef } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore, Priority } from '../store/useStore';
import { colors } from '../theme';
import { PointDuMatin } from '../components/matin/PointDuMatin';
import { PageQuetes } from '../components/quetes/PageQuetes';
import { MONSTRES } from '../components/quetes/dessins';
import { MonstreDuJour } from '../components/quetes/SceneMonstre';
import { Quete, SaisieQuete } from '../components/quetes/types';
import {
  sumRegularEffects, computeDailyBocal, findSpecialChip,
  SLEEP_OPTIONS, SLEEP_DEFAULT_MULTIPLIER, SleepAnswer,
} from '../data/chips';
import {
  JEUNE_QUESTS, WINDOW_TITLES, getCurrentJeuneWindow, isJeuneDay,
} from '../data/jeune';
import {
  AccalmiePhase, getAccalmiePhase, ACCALMIE_BANNED_LABELS_UP, ACCALMIE_BANNED_LABELS_DOWN,
  ACCALMIE_BANNED_TYPES_UP, ACCALMIE_BANNED_TYPES_DOWN, ACCALMIE_RECOMMENDED_UP, ACCALMIE_RECOMMENDED_DOWN,
} from '../data/accalmie';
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

// ── Données quêtes (panier_du_jour.html) — icône Ionicons plutôt qu'emoji ───────
const ALL_QUESTS = [
  { id:1,  type:'repos',   label:'Faire une sieste',                    cost:0,  reward:4, icon:'moon' },
  { id:2,  type:'repos',   label:'Se relaxer',                          cost:0,  reward:2, icon:'leaf' },
  { id:3,  type:'repos',   label:'Écouter de la musique',                cost:0,  reward:1, icon:'musical-notes' },
  { id:4,  type:'repos',   label:'S\'autoriser une petite douceur',     cost:0,  reward:1, icon:'ice-cream', foodRelated:true },
  { id:5,  type:'repos',   label:'Recharger sa batterie sociale',       cost:0,  reward:0, icon:'people' },
  { id:6,  type:'repos',   label:'Regarder en boucle sa série préférée',cost:0,  reward:1, icon:'tv' },
  { id:7,  type:'repos',   label:'Faire une pause',                    cost:0,  reward:1, icon:'pause-circle' },
  { id:8,  type:'repos',   label:'Se servir un bon chocolat chaud',    cost:0,  reward:0, icon:'cafe', foodRelated:true },
  { id:9,  type:'repos',   label:'Rester au lit',                      cost:0,  reward:0, icon:'bed' },
  { id:10, type:'routine', label:'Se lever et s\'habiller',            cost:3,  icon:'shirt' },
  { id:11, type:'routine', label:'Se brosser les dents',               cost:2,  icon:'happy' },
  { id:12, type:'routine', label:'Prendre ses médicaments',            cost:1,  icon:'medkit' },
  { id:13, type:'routine', label:'Manger un vrai repas',                cost:3,  icon:'restaurant', foodRelated:true },
  { id:14, type:'routine', label:'Boire de l\'eau',                     cost:1,  icon:'water', foodRelated:true },
  { id:15, type:'routine', label:'Faire son lit',                       cost:2,  icon:'bed' },
  { id:16, type:'mission', label:'Répondre à un message',              cost:4,  icon:'chatbubble' },
  { id:17, type:'mission', label:'Faire une corvée rapide',            cost:5,  icon:'sparkles' },
  { id:18, type:'mission', label:'20 min de travail/études',           cost:6,  icon:'book' },
  { id:19, type:'mission', label:'Sortir de chez soi',                 cost:5,  icon:'walk' },
  { id:20, type:'mission', label:'Appeler quelqu\'un',                 cost:6,  icon:'call' },
  { id:21, type:'attaque', label:'Faire du sport',                     cost:8,  icon:'fitness' },
  { id:22, type:'attaque', label:'Gérer quelque chose de compliqué',   cost:10, icon:'flash' },
  { id:23, type:'attaque', label:'Événement social',                   cost:9,  icon:'people' },
  { id:24, type:'attaque', label:'Grosse journée productive',          cost:12, icon:'rocket' },
];

const ENERGIE_LEVELS = [
  { min:0,  max:3,  icon:'moon',     label:'Journée très douce',  color: colors.blueberry,      maxCost:5,  types:['repos'],                              maxQuests:3 },
  { min:4,  max:5,  icon:'flower',   label:'Journée légère',      color: colors.raspberry,      maxCost:8,  types:['repos','routine'],                    maxQuests:4 },
  { min:6,  max:7,  icon:'heart',    label:'Journée équilibrée',  color: colors.raspberry,      maxCost:14, types:['repos','routine','mission'],           maxQuests:5 },
  { min:8,  max:9,  icon:'star',     label:'Bonne journée',       color: colors.cerise,         maxCost:20, types:['repos','routine','mission','attaque'], maxQuests:6 },
  { min:10, max:15, icon:'rocket',   label:'Grande journée !',    color: colors.chocolateKisses,maxCost:28, types:['repos','routine','mission','attaque'], maxQuests:7 },
];


const REWARD_MAP: Record<string, number> = { repos:2, routine:2, mission:3, attaque:5 };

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

// Priorité par défaut suggérée selon le type de quête — reste modifiable par l'utilisateur.
const DEFAULT_PRIORITY: Record<string, Priority> = { repos: 'neutre', routine: 'faible', mission: 'modere', attaque: 'importante' };
const withPriority = <T extends { type: string }>(q: T): T & { priority: Priority } =>
  ({ ...q, priority: DEFAULT_PRIORITY[q.type] || 'neutre' });

// excludeFoodRelated : Mode Jeûne actif un jour de jeûne — aucune suggestion de repas/collation/eau
// ne doit apparaître dans le panier généré ce jour-là (voir data/jeune.ts). N'affecte ni le score
// ni maxCost/maxQuests : les quêtes repas sont juste retirées du pool avant tirage.
//
// accalmiePhase : Mode Accalmie actif avec une variation d'énergie marquée détectée — jamais
// annoncé à l'utilisateur (pas de bandeau, pas de mention). Les quêtes intenses/lourdes de la
// phase en cours sont simplement absentes du pool proposé, et une quête douce recommandée est
// glissée dans le panier au même titre que les autres (voir data/accalmie.ts).
function generateBasket(score: number, gentleMode: boolean, excludeFoodRelated: boolean = false, accalmiePhase: AccalmiePhase = null) {
  const withoutFood = <T extends { foodRelated?: boolean }>(list: T[]) =>
    excludeFoodRelated ? list.filter(q => !q.foodRelated) : list;

  const bannedLabels = accalmiePhase === 'up' ? ACCALMIE_BANNED_LABELS_UP : accalmiePhase === 'down' ? ACCALMIE_BANNED_LABELS_DOWN : [];
  const bannedTypes = accalmiePhase === 'up' ? ACCALMIE_BANNED_TYPES_UP : accalmiePhase === 'down' ? ACCALMIE_BANNED_TYPES_DOWN : [];
  const recommended = accalmiePhase === 'up' ? ACCALMIE_RECOMMENDED_UP : accalmiePhase === 'down' ? ACCALMIE_RECOMMENDED_DOWN : [];
  const withoutAccalmieBanned = <T extends { label: string; type: string }>(list: T[]) =>
    accalmiePhase ? list.filter(q => !bannedLabels.includes(q.label) && !bannedTypes.includes(q.type)) : list;

  if (gentleMode) {
    const pool = withoutAccalmieBanned(withoutFood(REGLES_QUESTS));
    let basket = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
    if (recommended.length > 0) {
      const pick = { ...recommended[Math.floor(Math.random() * recommended.length)], type: 'repos' };
      basket = [pick, ...basket.filter(b => b.label !== pick.label)].slice(0, 4);
    }
    return basket.map(withPriority);
  }
  const lvl = getLevel(score);
  const pool = [...withoutAccalmieBanned(withoutFood(ALL_QUESTS)).filter(q => lvl.types.includes(q.type))].sort(() => Math.random() - 0.5);
  const basket: (typeof ALL_QUESTS[number])[] = [];
  let totalCost = 0;
  // Quête recommandée Mode Accalmie — même mécanique que la quête "repos" garantie ci-dessous :
  // ni signalée, ni distinguable des autres quêtes du panier.
  if (recommended.length > 0) {
    const pick = { ...recommended[Math.floor(Math.random() * recommended.length)], type: 'repos' };
    if (pick.cost <= lvl.maxCost) { basket.push(pick as any); totalCost += pick.cost; }
  }
  const repos = pool.find(q => q.type === 'repos');
  if (repos && !basket.find(b => b.label === repos.label)) { basket.push(repos); totalCost += repos.cost; }
  for (const q of pool) {
    if (basket.find(b => b.id === q.id)) continue;
    if (basket.length >= lvl.maxQuests) break;
    if (totalCost + q.cost > lvl.maxCost) continue;
    basket.push(q);
    totalCost += q.cost;
  }
  return basket.map(withPriority);
}

type Phase = 'sleep' | 'bocal' | 'basket';

export function QuetesScreen() {
  const nav = useNavigation() as any;
  const {
    bonbonsCurrent, bonbonsReference, restoreBonbons, consumeBonbons, setBonbons,
    addQuestCompleted, addGrowthPoints, toggle, reglesModeActive, sickModeActive, zeroEnergieMode, defiModeActive,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive,
    todayBasket,
    setTodayBasket, markTodayQuestDone, unmarkTodayQuestDone,
    addCustomQuest, updateQuestCost, updateQuestLabel, updateQuestPriority, getAverageScore, scoreHistory,
  } = useStore();

  const [phase, setPhase] = useState<Phase>(todayBasket.length > 0 ? 'basket' : 'sleep');
  const [sleepAnswer, setSleepAnswer] = useState<SleepAnswer | null>(null);
  // Pré-cochés si sickModeActive/reglesModeActive sont déjà actifs (togglés lors d'une session
  // précédente) — sinon le bandeau "Maladie/Menstruation actifs" et les multiplicateurs
  // s'appliquent sans que les chips "malade"/"menstruation" n'apparaissent sélectionnés.
  const [selectedRegular, setSelectedRegular] = useState<string[]>(() => (sickModeActive ? ['malade'] : [])); // ids REGULAR_CHIPS cochés
  const [selectedSpecial, setSelectedSpecial] = useState<string[]>(() => (reglesModeActive ? ['menstruation'] : [])); // ids SPECIAL_CHIPS cochés
  // Quêtes du pool Jeûne cochées aujourd'hui — local comme SURVIVAL_QUESTS de ZeroEnergieScreen,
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

  // La page des quêtes a ses propres boutons : l'app retire alors ses icônes du haut (voir App.tsx).
  // Le menu du bas regarde `carnet`. Revenir par le menu efface les paramètres : on le remet alors.
  const { refaire, carnet } = (useRoute().params ?? {}) as { refaire?: boolean; carnet?: boolean };
  useEffect(() => { if (carnet !== (phase === 'basket')) nav.setParams({ carnet: phase === 'basket' }); }, [nav, phase, carnet]);

  const refaireLeTest = () => { setSelectedRegular([]); setSelectedSpecial([]); setSleepAnswer(null); setPhase('sleep'); };
  // « Refaire le point », depuis l'accueil.
  useEffect(() => {
    if (!refaire) return;
    refaireLeTest();
    nav.setParams({ refaire: undefined });
  }, [refaire]);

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
    if (!defiModeActive) toggle('defiModeActive');
    setDefiSuggestedIds(prev => [...prev, ...pickRandomDefis(3, prev)]);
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

  const toggleRegular = (id: string) => {
    // "malade" est un chip Corps ordinaire, mais garde son effet de bascule historique
    // sur les récompenses doublées (rewardMultiplier) — comportement inchangé.
    if (id === 'malade') toggle('sickModeActive');
    setSelectedRegular(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  };

  const toggleSpecial = (id: string) => {
    if (id === 'menstruation') toggle('reglesModeActive');
    setSelectedSpecial(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  };

  const hasSpecial = (id: string) => selectedSpecial.includes(id);
  // Chips spéciaux avec suggestion_avant_panier actuellement cochés — rappel avant de générer.
  const pendingSuggestions = selectedSpecial
    .map(id => findSpecialChip(id))
    .filter((c): c is NonNullable<typeof c> => !!c)
    .flatMap(c => c.actions.filter((a): a is { type: 'suggestion_avant_panier'; text: string } => a.type === 'suggestion_avant_panier'));

  // Formule complète (carnet p.34) : combine la question de sommeil (récupération nocturne) et
  // les chips cochés (taille du bocal du jour) pour calculer bonbonsCurrent/bonbonsMax, puis fait
  // le pont vers le système de paliers d'énergie existant (ENERGIE_LEVELS) pour générer le panier.
  const generateFromChipsAndSleep = () => {
    // "idée noire" : hors calcul, aucun panier généré — redirection directe vers la Safe Place / Crise.
    if (hasSpecial('idee_noire')) {
      nav.navigate('Safe Place' as never, { initialTab: 'crise' } as never);
      return;
    }
    const sleepMultiplier = sleepAnswer
      ? SLEEP_OPTIONS.find(o => o.key === sleepAnswer)!.multiplier
      : SLEEP_DEFAULT_MULTIPLIER;

    const override: 'force_minimum' | 'force_maximum' | undefined = hasSpecial('extenuee')
      ? 'force_minimum'
      : hasSpecial('rayonnante')
      ? 'force_maximum'
      : undefined;
    if (hasSpecial('rayonnante') && !defiModeActive) toggle('defiModeActive');

    const regularSum = sumRegularEffects(selectedRegular);
    const specialBocal = selectedSpecial.reduce((sum, id) => sum + (findSpecialChip(id)?.effects.bocal ?? 0), 0);
    const effectsBocal = regularSum.bocal + specialBocal;

    const { tailleBocal, bonbonsDebut } = computeDailyBocal(bonbonsReference, bonbonsCurrent, effectsBocal, sleepMultiplier, override);
    setBonbons(bonbonsDebut, tailleBocal);

    // Bonbonnière entre 0 et 1 dès le matin (ex. chip "exténué·e", mauvaise récupération) — même
    // seuil de déclenchement automatique que pendant la journée (carnet, seuil 0-1 bonbon).
    if (bonbonsDebut <= 1) {
      if (!zeroEnergieMode) toggle('zeroEnergieMode');
      nav.navigate('ZeroEnergie');
      return;
    }

    // Pont vers le système de paliers d'énergie existant (ENERGIE_LEVELS, p.29) — bridging non
    // spécifié dans le carnet. Dénominateur = bonbonsReference (taille de base), pas tailleBocal
    // du jour : diviser par un bocal déjà rétréci par des chips négatifs faisait remonter les
    // mauvais jours en haut de l'échelle (ex. "exténué·e" à taille plancher générait le palier le
    // plus exigeant). Avec la référence fixe, le score reflète la quantité récupérée dans l'absolu.
    const score = bonbonsReference > 0 ? Math.max(0, Math.min(15, Math.round((bonbonsDebut / bonbonsReference) * 15))) : 7;
    setTodayBasket(generateBasket(score, gentleMode, jeuneActiveToday, accalmiePhase), score);
    setPhase('bocal');
  };

  // Sommeil + chips passés : moyenne des 7 derniers jours renseignés (repli "journée équilibrée"
  // si aucun historique) — jamais bloquant, jamais remis à zéro.
  const skipToBasket = () => {
    const s = getAverageScore();
    setBonbons(Math.max(0, Math.round((s / 15) * bonbonsReference)), bonbonsReference);
    setTodayBasket(generateBasket(s, gentleMode, jeuneActiveToday, accalmiePhase), s);
    setPhase('basket');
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
      // Un coût qui ramène la réserve à 0-1 bonbon bascule en Mode Zéro Énergie (seuil carnet)
      // plutôt que d'afficher une dette — le panier du jour (dont les quêtes ajoutées par
      // l'utilisateur) n'est jamais touché. On y renavigue à chaque déclenchement, même si le
      // mode était déjà actif (l'utilisateur a pu changer d'onglet entre-temps).
      if (bonbonsCurrent - cost <= 1) {
        if (!zeroEnergieMode) toggle('zeroEnergieMode');
        nav.navigate('ZeroEnergie');
      }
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

  const creerQuete = ({ nom, cout = 1, importance = 'neutre' }: SaisieQuete) =>
    addCustomQuest({ label: nom, icon: 'sparkles', cost: cout, priority: importance });

  // On ne change que ce qui a été touché.
  const changerQuete = (q: Quete, { nom, cout, importance }: SaisieQuete) => {
    if (nom !== q.label) updateQuestLabel(q.id, nom);
    if (cout) updateQuestCost(q.id, cout);
    if (importance) updateQuestPriority(q.id, importance);
  };

  // ── LE POINT DU MATIN : la nuit, les ressentis, puis le bocal ───────────────
  if (phase !== 'basket') {
    // Rien n'a été répondu : on passe, comme avant. Certains ressentis proposent d'abord un moment calme.
    const valider = () => {
      if (!sleepAnswer && !selectedRegular.length && !selectedSpecial.length) return skipToBasket();
      if (pendingSuggestions.length > 0) return setSuggestionModalOpen(true);
      generateFromChipsAndSleep();
    };
    return (
      <PointDuMatin
        nuit={sleepAnswer}
        setNuit={setSleepAnswer}
        choisis={[...selectedRegular, ...selectedSpecial]}
        basculer={id => (findSpecialChip(id) ? toggleSpecial(id) : toggleRegular(id))}
        valider={valider}
        bocal={phase === 'bocal'}
        voirQuetes={() => setPhase('basket')}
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
    );
  }

  // ── LA PAGE DES QUÊTES ────────────────────────────────────────────────────
  return (
    <PageQuetes
      monstre={getTodayMonster()}
      quetes={todayBasket}
      variation={variation}
      fini={handleDone}
      refaire={handleUndo}
      creer={creerQuete}
      changer={changerQuete}
      coutDuJour={cost => getCost({ cost })}
      message={gentleMode
        ? sickModeActive ? 'Quêtes douces, récompenses ×2' : 'Quêtes plus douces et reposantes'
        : undefined}
      aller={page => nav.navigate(page)}
      refaireLeTest={refaireLeTest}
      supplements={{
        jeune: jeuneActiveToday ? { titre: jeuneWindow ? WINDOW_TITLES[jeuneWindow] : 'Hors fenêtre dédiée', quetes: visibleJeuneQuests, faites: doneJeune, basculer: toggleJeuneQuest } : undefined,
        defis: { liste: defiModeActive ? suggestedDefis : [], faits: defiDoneIds, basculer: toggleDefiQuest, retirer: dismissDefi, proposer: addDefiSuggestions },
      }}
    />
  );
}
