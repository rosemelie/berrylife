import React, { useState, useEffect, useRef } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore, Priority } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../theme';
import { getBonbonStade, STADE_LABEL, STADE_COST_MULTIPLIER, BONBON_WORDS } from '../data/bonbonStades';
import {
  REGULAR_CHIPS, SPECIAL_CHIPS, CATEGORY_LABEL, ChipCategory,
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
import { DefiQuest, DEFI_CATEGORY_META, pickRandomDefis, findDefi } from '../data/defi';

// Priorité d'action (feuille de route p.28) — neutre → urgente
const PRIORITY_LEVELS: { key: Priority; label: string; color: string; border: string }[] = [
  { key: 'neutre',     label: 'Neutre',    color: '#FEEEFC', border: '#D9EEC9' },
  { key: 'faible',     label: 'Faible',    color: '#F8CB62', border: '#F7BD36' },
  { key: 'modere',     label: 'Modérée',   color: '#F5AE0A', border: '#F5AE0A' },
  { key: 'importante', label: 'Importante',color: colors.cerise, border: '#A30005' },
  { key: 'urgente',    label: 'Urgente',   color: '#1B1236', border: '#0A0613' },
];
const PRIORITY_MAP: Record<Priority, typeof PRIORITY_LEVELS[number]> = Object.fromEntries(PRIORITY_LEVELS.map(p => [p.key, p])) as any;

// Icônes du stade de bonbonnière (remplace les emoji de STADE_EMOJI, propres à cet écran)
const STADE_ICON: Record<string, string> = {
  remplie: 'happy', normale: 'happy-outline', gourmande: 'restaurant', affamee: 'alert-circle', malade: 'skull',
};

// Nom du monstre du jour — nom de pâtisserie + humeur (ex: "Fraisier Frustré"), stable toute la journée.
const MONSTER_PASTRIES: { name: string; fem?: boolean }[] = [
  { name: 'Fraisier' }, { name: 'Number Cake' }, { name: 'Cupcake' }, { name: 'Éclair' },
  { name: 'Macaron' }, { name: 'Cannelé' }, { name: 'Tiramisu' },
  { name: 'Chouquette', fem: true }, { name: 'Tartelette', fem: true }, { name: 'Brioche', fem: true },
];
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
function getTodayMonsterName() {
  const day = getDayOfYear();
  const pastry = MONSTER_PASTRIES[day % MONSTER_PASTRIES.length];
  const mood = MONSTER_MOODS[(day * 7 + 3) % MONSTER_MOODS.length]; // décalage pour ne pas tourner en synchro avec pastry
  return `${pastry.name} ${pastry.fem ? mood.f : mood.m}`;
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

const TYPE_ICON: Record<string, string> = { repos:'flower', routine:'repeat', mission:'locate', attaque:'flash' };
const TYPE_LABELS: Record<string, string> = { repos:'repos', routine:'routine', mission:'mission', attaque:'attaque' };

const REWARD_MAP: Record<string, number> = { repos:2, routine:2, mission:3, attaque:5 };

// Quêtes douces spécifiques au Mode Règles
const REGLES_QUESTS = [
  { id:901, type:'repos',   label:"S'allonger avec une bouillotte",       cost:0, icon:'cafe' },
  { id:902, type:'repos',   label:'Faire une sieste ou se reposer 20 min', cost:0, icon:'bed' },
  { id:903, type:'routine', label:'Boire une tisane chaude',              cost:1, icon:'cafe' },
  { id:904, type:'routine', label:"S'étirer doucement 5 minutes",         cost:1, icon:'flower' },
  { id:905, type:'routine', label:'Manger quelque chose de nourrissant',  cost:2, icon:'nutrition', foodRelated:true },
];

// Échelle de difficulté nommée (feuille de route) — coût en % de la bonbonnière max
const DIFFICULTY_LEVELS = [
  { key: 'nul',    label: 'Même pas mal', pct: 0    },
  { key: 'petit',  label: 'Petit effort', pct: 0.05 },
  { key: 'faible', label: 'Faible',       pct: 0.20 },
  { key: 'piq',    label: 'Piquante',     pct: 0.35 },
  { key: 'mod',    label: 'Modérée',      pct: 0.50 },
  { key: 'fat',    label: 'Fatigante',    pct: 0.75 },
  { key: 'energ',  label: 'Énergivore',   pct: 0.95 },
  { key: 'monstre',label: 'Monstre',      pct: 1.00 },
] as const;

// Échelle visuelle de difficulté (8 crans) — une seule teinte, du clair au foncé.
// Les noms de DIFFICULTY_LEVELS restent internes/dev, jamais affichés à l'utilisateur.
const DIFF_SCALE_COLORS = ['33', '4D', '66', '80', '99', 'B3', 'D9', 'FF'].map(a => colors.raspberry + a);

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

type Phase = 'sleep' | 'chips' | 'basket';

export function QuetesScreen() {
  const nav = useNavigation() as any;
  const {
    bonbonsCurrent, bonbonsMax, bonbonsReference, restoreBonbons, consumeBonbons, setBonbons,
    addQuestCompleted, addGrowthPoints, toggle, reglesModeActive, sickModeActive, tracksPeriods, zeroEnergieMode, defiModeActive,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive,
    todayBasket, todayDoneIds, todaySkippedIds, todayScore,
    setTodayBasket, markTodayQuestDone, unmarkTodayQuestDone,
    addCustomQuest, removeQuestFromBasket, updateQuestCost, updateQuestLabel, updateQuestPriority, getAverageScore, scoreHistory,
    bonbonVocabulary,
  } = useStore();
  const th = useTheme();
  const words = BONBON_WORDS[bonbonVocabulary];
  // "Masquer si trop bas" (Paramètres) — évite la culpabilité les jours difficiles

  const [phase, setPhase] = useState<Phase>(todayBasket.length > 0 ? 'basket' : 'sleep');
  const [sleepAnswer, setSleepAnswer] = useState<SleepAnswer | null>(null);
  // Pré-cochés si sickModeActive/reglesModeActive sont déjà actifs (togglés lors d'une session
  // précédente) — sinon le bandeau "Maladie/Menstruation actifs" et les multiplicateurs
  // s'appliquent sans que les chips "malade"/"menstruation" n'apparaissent sélectionnés.
  const [selectedRegular, setSelectedRegular] = useState<string[]>(() => (sickModeActive ? ['malade'] : [])); // ids REGULAR_CHIPS cochés
  const [selectedSpecial, setSelectedSpecial] = useState<string[]>(() => (reglesModeActive ? ['menstruation'] : [])); // ids SPECIAL_CHIPS cochés
  const [addingQuest, setAddingQuest] = useState(false);
  const [newQuestLabel, setNewQuestLabel] = useState('');
  const [newQuestDiff, setNewQuestDiff] = useState(2); // index dans DIFFICULTY_LEVELS — 'Faible' par défaut
  const [newQuestPriority, setNewQuestPriority] = useState<Priority>('neutre');
  const [questSettingsOpen, setQuestSettingsOpen] = useState(false); // affiche la ligne réglages sur chaque quête
  const [editingCostId, setEditingCostId] = useState<number | null>(null); // quête dont on modifie la difficulté
  const [editingPriorityId, setEditingPriorityId] = useState<number | null>(null); // quête dont on modifie la priorité
  const [focusMode, setFocusMode] = useState(false); // affiche une seule quête à la fois (feuille de route p.29)
  const [focusOffset, setFocusOffset] = useState(0); // permet de "passer" une quête sans la marquer faite
  const [renamingId, setRenamingId] = useState<number | null>(null); // quête dont on modifie le nom
  const [renameValue, setRenameValue] = useState('');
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
  // Catégories d'ingrédients repliées par défaut (étape composition du panier) — seul le titre
  // est visible tant qu'on n'a pas tapé sur la flèche, pour ne pas noyer l'écran de chips.
  // Exception : une catégorie contenant un chip déjà actif (malade/menstruation) s'ouvre
  // d'emblée, sinon rien n'indique où taper pour le retirer.
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    if (sickModeActive) initial.add('corps');
    if (reglesModeActive) initial.add('special');
    return initial;
  });
  const toggleCategoryExpanded = (key: string) => setExpandedCategories(prev => {
    const next = new Set(prev);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  const gentleMode = reglesModeActive || sickModeActive;
  const bonbonStade = getBonbonStade(bonbonsCurrent, bonbonsMax);
  const stadeMultiplier = STADE_COST_MULTIPLIER[bonbonStade];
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
    setPhase('basket');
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

  const handleDone = (q: typeof ALL_QUESTS[0]) => {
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
  const handleUndo = (q: typeof ALL_QUESTS[0]) => {
    unmarkTodayQuestDone(q.id);
    if (q.type === 'repos') consumeBonbons(getReward(q) * rewardMultiplier);
    else restoreBonbons(getCost(q));
    addQuestCompleted(-1);
    addGrowthPoints(-getReward(q));
  };

  const submitRename = () => {
    const label = renameValue.trim();
    if (label && renamingId != null) updateQuestLabel(renamingId, label);
    setRenamingId(null);
  };

  const submitNewQuest = () => {
    const label = newQuestLabel.trim();
    if (!label) return;
    const cost = Math.round(bonbonsMax * DIFFICULTY_LEVELS[newQuestDiff].pct * stadeMultiplier);
    addCustomQuest({ label, icon: 'sparkles', cost, priority: newQuestPriority });
    setNewQuestLabel('');
    setNewQuestDiff(2);
    setNewQuestPriority('neutre');
    setAddingQuest(false);
  };

  const lvl = getLevel(todayScore);
  const activeBasket = todayBasket.filter(q => !todaySkippedIds.includes(q.id));
  const doneCount = activeBasket.filter(q => todayDoneIds.includes(q.id)).length;
  const monsterName = getTodayMonsterName();
  const allDone = activeBasket.length > 0 && doneCount === activeBasket.length;
  const xpToday = activeBasket.filter(q => todayDoneIds.includes(q.id)).reduce((sum, q) => sum + getReward(q) * 25, 0);
  const urgentRemaining = activeBasket.filter(q => !todayDoneIds.includes(q.id) && (q.priority === 'urgente' || q.priority === 'importante')).length;

  // ── ÉTAPE 1 : QUALITÉ DE SOMMEIL (récupération nocturne) ────────────────────
  if (phase === 'sleep') {
    return (
      <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
        {!th.dark && <LinearGradient colors={['#FDE1F9', '#FCE8BA', '#F1F9EC']} style={StyleSheet.absoluteFill} />}
        <Image source={require('../../assets/fond fruit.png')} style={s.quizFruitBg} resizeMode="repeat" />

        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading }]}>Quêtes</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 4, paddingBottom: 30 }}>
          <LinearGradient colors={['#A8D883', colors.melonBlanc]} style={s.introBanner}>
            <Text style={s.introBannerTxt}>
              As-tu eu un sommeil réparateur cette nuit ?{'\n'}Ça détermine combien de {words.plural} tu récupères ce matin.
            </Text>
          </LinearGradient>
          <TouchableOpacity onPress={skipToBasket} activeOpacity={0.7} style={{ alignSelf: 'flex-end', marginTop: 8, marginBottom: 16 }}>
            <Text style={[s.skipLink, { color: th.textMain }]}>{'>'} une prochaine fois</Text>
          </TouchableOpacity>

          <View style={{ gap: 10 }}>
            {SLEEP_OPTIONS.map(opt => {
              const selected = sleepAnswer === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => setSleepAnswer(opt.key)}
                  activeOpacity={0.85}
                  style={[s.sleepOption, { backgroundColor: th.cardBg, borderColor: th.cardBorder }, selected && s.sleepOptionActive]}
                >
                  <Text style={[s.sleepOptionTxt, { color: th.textMain }, selected && s.sleepOptionTxtActive]}>{opt.label}</Text>
                  {selected && <Ionicons name="checkmark-circle" size={18} color="#FEEEFC" />}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={[s.mixerPayBtn, { marginTop: 24 }]} onPress={() => setPhase('chips')} activeOpacity={0.85}>
            <Text style={[s.mixerPayBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>Continuer</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── ÉTAPE 2 : COMPOSITION DU PANIER (4 catégories + chips spéciaux) ─────────
  if (phase === 'chips') {
    const CATEGORY_ORDER: ChipCategory[] = ['corps', 'mental', 'emotionnel', 'contexte'];
    // Contraste WCAG vérifié pour chaque paire texte/fond (voir audit) — corps utilise une nuance
    // plus foncée de raspberry (palette.magenta[2], déjà utilisée ailleurs dans l'app comme
    // "subColor") plutôt que la nuance principale, trop claire pour du texte blanc à cette taille.
    const CATEGORY_COLOR: Record<ChipCategory, string> = {
      corps: '#A72A8E',
      mental: colors.blueberry,
      emotionnel: colors.strawberryMilkshake,
      contexte: colors.bananaSplit,
    };
    // Fonds pastel clairs (émotionnel, contexte) → texte foncé ; fonds saturés/foncés → texte clair.
    const CATEGORY_TEXT: Record<ChipCategory, string> = {
      corps: '#FEEEFC',
      mental: '#FEEEFC',
      emotionnel: colors.chocolateKisses,
      contexte: colors.chocolateKisses,
    };

    const renderRegularChip = (chip: (typeof REGULAR_CHIPS)[number]) => {
      const selected = selectedRegular.includes(chip.id);
      return (
        <TouchableOpacity
          key={chip.id}
          onPress={() => toggleRegular(chip.id)}
          activeOpacity={0.8}
          style={[s.ingredientChip, selected ? s.ingredientChipSoldOut : { backgroundColor: CATEGORY_COLOR[chip.category] }]}
        >
          <Text style={[s.ingredientChipTxt, { color: CATEGORY_TEXT[chip.category] }, selected && s.ingredientChipTxtSoldOut]}>{chip.label}</Text>
          {selected && (
            <View style={s.soldOutStamp}>
              <Text style={s.soldOutStampTxt}>ajouté</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    };

    const renderSpecialChip = (chip: (typeof SPECIAL_CHIPS)[number]) => {
      if (chip.id === 'menstruation' && !tracksPeriods) return null;
      const selected = selectedSpecial.includes(chip.id);
      return (
        <TouchableOpacity
          key={chip.id}
          onPress={() => toggleSpecial(chip.id)}
          activeOpacity={0.8}
          style={[s.ingredientChip, selected ? s.ingredientChipSoldOut : { backgroundColor: colors.chocolateKisses }]}
        >
          <Text style={[s.ingredientChipTxt, { color: '#FEEEFC' }, selected && s.ingredientChipTxtSoldOut]}>{chip.label}</Text>
          {selected && (
            <View style={s.soldOutStamp}>
              <Text style={s.soldOutStampTxt}>ajouté</Text>
            </View>
          )}
        </TouchableOpacity>
      );
    };

    // "kind" retenu pour chaque chip du panier — permet de retirer directement depuis l'aperçu
    // (sinon rien n'indique que ces badges sont juste un résumé en lecture seule du choix fait
    // plus bas dans les catégories, et taper dessus ne fait rien).
    const selectedChipObjects = [
      ...selectedRegular.map(id => REGULAR_CHIPS.find(c => c.id === id)).filter((c): c is (typeof REGULAR_CHIPS)[number] => !!c).map(c => ({ ...c, kind: 'regular' as const })),
      ...selectedSpecial.map(id => SPECIAL_CHIPS.find(c => c.id === id)).filter((c): c is (typeof SPECIAL_CHIPS)[number] => !!c).map(c => ({ ...c, kind: 'special' as const })),
    ];

    return (
      <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
        {!th.dark && <LinearGradient colors={['#FDE1F9', '#FCE8BA', '#F1F9EC']} style={StyleSheet.absoluteFill} />}
        {/* Décor : illustration fruits fournie par la graphiste */}
        <Image source={require('../../assets/fond fruit.png')} style={s.quizFruitBg} resizeMode="repeat" />

        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading }]}>Quêtes</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 4, paddingBottom: 30 }}>
          {/* Bandeau explicatif */}
          <LinearGradient colors={['#A8D883', colors.melonBlanc]} style={s.introBanner}>
            <Text style={s.introBannerTxt}>
              Compose et partage ton ressenti pour jauger la {words.jar.toLowerCase()}, remplis ton panier avec les ingrédients qui correspondent à ta journée.
            </Text>
          </LinearGradient>

          {/* Panier en cours de composition */}
          <View style={[s.basketBox, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <Text style={[s.basketBoxTitle, { color: th.textMain }]}>voyons voir ton panier de plus près…</Text>
            <View style={s.basketRow}>
              <Ionicons name="basket" size={44} color="#F7BD36" />
              {selectedChipObjects.length === 0 ? (
                <Text style={s.basketEmptyTxt}>vide pour l'instant</Text>
              ) : (
                selectedChipObjects.map(c => (
                  <TouchableOpacity
                    key={c.id}
                    onPress={() => (c.kind === 'regular' ? toggleRegular(c.id) : toggleSpecial(c.id))}
                    activeOpacity={0.7}
                    style={[s.ingredientChip, { backgroundColor: colors.melonBlanc }]}
                  >
                    <Text style={[s.ingredientChipTxt, { color: colors.chocolateKisses }]}>{c.label}</Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>

          {hasSpecial('idee_noire') && (
            <View style={[s.zeroHint, { flexDirection: 'row', alignItems: 'center', gap: 6 }]}>
              <Ionicons name="heart" size={14} color="#83216F" />
              <Text style={[s.zeroHintTxt, { flex: 1 }]}>« idée noire » t'emmène directement vers la Safe Place, sans générer de panier.</Text>
            </View>
          )}
          {!hasSpecial('idee_noire') && pendingSuggestions.length > 0 && (
            <View style={s.zeroHint}>
              {pendingSuggestions.map((sug, i) => (
                <Text key={i} style={s.zeroHintTxt}>💜 {sug.text}</Text>
              ))}
            </View>
          )}
          {gentleMode && (
            <View style={s.gentleHint}>
              <Text style={s.gentleHintTxt}>
                {sickModeActive && reglesModeActive
                  ? 'Maladie + Menstruation actifs — quêtes douces, récompenses ×2, coût en bonbon plus énergivore (×1,5)'
                  : sickModeActive
                  ? 'Maladie active — quêtes douces uniquement, récompenses ×2'
                  : "Menstruation active — les quêtes proposées sont plus douces et reposantes, mais le coût en bonbon est plus énergivore (×1,5)"}
              </Text>
            </View>
          )}

          {CATEGORY_ORDER.map(cat => {
            const isOpen = expandedCategories.has(cat);
            return (
              <React.Fragment key={cat}>
                <TouchableOpacity style={s.ingredientSectionHeader} onPress={() => toggleCategoryExpanded(cat)} activeOpacity={0.7}>
                  <Text style={s.ingredientSectionTitle}>{CATEGORY_LABEL[cat].toLowerCase()} :</Text>
                  <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.chocolateKisses} />
                </TouchableOpacity>
                {isOpen && <View style={s.ingredientRow}>{REGULAR_CHIPS.filter(c => c.category === cat).map(renderRegularChip)}</View>}
              </React.Fragment>
            );
          })}

          <TouchableOpacity style={s.ingredientSectionHeader} onPress={() => toggleCategoryExpanded('special')} activeOpacity={0.7}>
            <Text style={s.ingredientSectionTitle}>chips spéciaux :</Text>
            <Ionicons name={expandedCategories.has('special') ? 'chevron-up' : 'chevron-down'} size={16} color={colors.chocolateKisses} />
          </TouchableOpacity>
          {expandedCategories.has('special') && <View style={s.ingredientRow}>{SPECIAL_CHIPS.map(renderSpecialChip)}</View>}

          <TouchableOpacity style={[s.mixerPayBtn, { marginTop: 24 }]} onPress={generateFromChipsAndSleep} activeOpacity={0.85}>
            <Text style={[s.mixerPayBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>
              {hasSpecial('idee_noire') ? 'Aller vers la Safe Place →' : 'Générer mon panier'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── PANIER ────────────────────────────────────────────────────────────────
  // Ordre de priorité pour le Mode Focus — urgente d'abord, neutre en dernier.
  const PRIORITY_ORDER: Record<Priority, number> = { urgente: 4, importante: 3, modere: 2, faible: 1, neutre: 0 };
  const focusQueue = activeBasket
    .filter(q => !todayDoneIds.includes(q.id))
    .slice()
    .sort((a, b) => (PRIORITY_ORDER[b.priority] ?? 0) - (PRIORITY_ORDER[a.priority] ?? 0));
  const focusCurrent = focusQueue.length > 0 ? focusQueue[focusOffset % focusQueue.length] : null;
  // Panier trié par priorité (urgente → neutre) — tri stable, à cost/ordre égal on garde l'ordre d'origine.
  const sortedBasket = activeBasket.slice().sort((a, b) => (PRIORITY_ORDER[b.priority] ?? 0) - (PRIORITY_ORDER[a.priority] ?? 0));

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      {!th.dark && <LinearGradient colors={['#FDE1F9','#FCE8BA','#F1F9EC']} style={StyleSheet.absoluteFill} />}

      {/* Header */}
      <View style={[s.header, { backgroundColor: th.headerBg }]}>
        <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading }]}>Quêtes</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}>
        {/* Fraisier + Barre progression */}
        <View style={[s.fraisierCard, { backgroundColor: th.cardBg }]}>
          <View style={s.fraisierTitleRow}>
            <View style={s.fraisierBadge}><Ionicons name={lvl.icon as any} size={16} color={colors.raspberry} /></View>
            <Text style={[s.fraisierTitle, { color: colors.chocolateKisses, fontFamily: th.heading }]}>
              {monsterName}
            </Text>
          </View>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: `${(doneCount / activeBasket.length) * 100}%` as any }]} />
          </View>
          <Text style={[s.progressText, { color: th.textSub, fontFamily: th.body }]}>
            {doneCount}/{activeBasket.length}
          </Text>
        </View>

        {/* Message explicatif rose */}
        {gentleMode && (
          <View style={[s.explanationBanner, { backgroundColor: colors.strawberryMilkshake + '30' }]}>
            <Text style={[s.explanationText, { color: th.textMain, fontFamily: th.body }]}>
              {sickModeActive && reglesModeActive
                ? 'Maladie + Menstruation actifs — quêtes douces, récompenses ×2'
                : sickModeActive
                ? 'Maladie active — quêtes douces uniquement, récompenses ×2'
                : "Menstruation active — quêtes plus douces et reposantes"}
            </Text>
          </View>
        )}

        {/* Bonbons restants */}
        <Text style={[s.bonbonsText, { color: th.textMain, fontFamily: th.body }]}>
          il te reste <Text style={{ fontFamily: th.heading, color: colors.raspberry }}>{bonbonsCurrent}</Text> {words.plural} pour la journée
        </Text>

        {/* Résumé du jour — infos qui ne sont pas déjà sur la carte du monstre */}
        {activeBasket.length > 0 && (
          <View style={s.dayStatsRow}>
            <View style={s.dayStatChip}>
              <Ionicons name="sparkles" size={12} color={colors.raspberry} />
              <Text style={[s.dayStatTxt, { fontFamily: th.bodyBold }]}>{xpToday}xp aujourd'hui</Text>
            </View>
            {urgentRemaining > 0 && (
              <View style={[s.dayStatChip, { backgroundColor: colors.cerise + '20' }]}>
                <View style={[s.priorityDot, { backgroundColor: PRIORITY_MAP.urgente.color, borderColor: PRIORITY_MAP.urgente.border, marginRight: 0 }]} />
                <Text style={[s.dayStatTxt, { fontFamily: th.bodyBold, color: colors.cerise }]}>
                  {urgentRemaining} priorité{urgentRemaining > 1 ? 's' : ''} à ne pas oublier
                </Text>
              </View>
            )}
          </View>
        )}

        {allDone && (
          <View style={s.allDoneBanner}>
            <Text style={[s.allDoneTxt, { fontFamily: th.heading }]}>Toutes tes quêtes du jour sont faites ! 🎉</Text>
            <Text style={[s.allDoneSub, { fontFamily: th.body }]}>{monsterName} est vaincu.e. Tu peux souffler.</Text>
          </View>
        )}

        {/* Mode Jeûne — pool à part, hors économie du panier généré (aucun impact sur la
            Bonbonnière). Seules les quêtes de la fenêtre horaire en cours + le recueillement
            libre sont proposées ; jamais formulé en effort ou en mérite. */}
        {jeuneActiveToday && (
          <View style={[s.jeuneBox, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <View style={s.jeuneHeaderRow}>
              <Ionicons name="moon" size={16} color={colors.blueberry} />
              <Text style={[s.jeuneTitle, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>Mode Jeûne actif</Text>
            </View>
            <Text style={[s.jeuneSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
              {jeuneWindow ? WINDOW_TITLES[jeuneWindow] : 'Hors fenêtre dédiée'} — aucune suggestion de repas n'apparaît pendant ta journée de jeûne.
            </Text>
            {visibleJeuneQuests.length > 0 ? (
              <View style={{ gap: 8, marginTop: 10 }}>
                {visibleJeuneQuests.map(q => {
                  const isDone = doneJeune.includes(q.id);
                  return (
                    <TouchableOpacity
                      key={q.id}
                      style={[s.jeuneQuestRow, { borderColor: th.cardBorder }, isDone && s.jeuneQuestRowDone]}
                      onPress={() => toggleJeuneQuest(q.id)}
                      activeOpacity={0.8}
                    >
                      <View style={[s.checkboxSmall, isDone && s.checkboxSmallDone]}>
                        {isDone && <Text style={{ color: '#FEEEFC', fontSize: 11, fontWeight: 'bold' }}>✓</Text>}
                      </View>
                      <Text style={{ fontSize: 16 }}>{q.icon}</Text>
                      <Text numberOfLines={1} style={[s.jeuneQuestLabel, { color: th.textMain, fontFamily: th.body, fontSize: th.fs(12) }, isDone && { textDecorationLine: 'line-through' }]}>
                        {q.label}
                      </Text>
                      <Text style={[s.jeuneQuestValue, { color: q.value > 0 ? colors.raspberry : q.value < 0 ? colors.cerise : th.textSub, fontFamily: th.bodyBold }]}>
                        {q.value > 0 ? `+${q.value}⭐` : q.value < 0 ? `${q.value}⭐` : '—'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <Text style={[s.jeuneSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11), marginTop: 8 }]}>
                Rien à faire ici pour l'instant.
              </Text>
            )}
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity onPress={() => { setSelectedRegular([]); setSelectedSpecial([]); setSleepAnswer(null); setPhase('sleep'); }} style={s.refaireBtn} activeOpacity={0.7}>
            <Ionicons name="refresh" size={16} color={colors.raspberry} />
            <Text style={[s.refaireBtnTxt, { fontFamily: th.bodyBold }]}>Refaire le test</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => { setFocusOffset(0); setFocusMode(v => !v); }} style={[s.refaireBtn, focusMode && { backgroundColor: colors.raspberry }]} activeOpacity={0.7}>
            <Ionicons name="locate" size={16} color={focusMode ? '#FEEEFC' : colors.raspberry} />
            <Text style={[s.refaireBtnTxt, { fontFamily: th.bodyBold }, focusMode && { color: '#FEEEFC' }]}>Mode focus</Text>
          </TouchableOpacity>
        </View>

        {focusMode ? (
          <View style={[s.focusCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            {focusCurrent ? (
              <>
                <View style={[s.priorityDot, { backgroundColor: (PRIORITY_MAP[focusCurrent.priority] || PRIORITY_MAP.neutre).color, borderColor: (PRIORITY_MAP[focusCurrent.priority] || PRIORITY_MAP.neutre).border, width: 14, height: 14, borderRadius: 7, alignSelf: 'center', marginBottom: 10 }]} />
                <View style={s.focusIconWrap}><Ionicons name={focusCurrent.icon as any} size={34} color={colors.raspberry} /></View>
                <Text style={[s.focusLabel, { color: th.textMain, fontFamily: th.heading }]}>{focusCurrent.label}</Text>
                <Text style={[s.questMeta, { color: th.textSub, fontFamily: th.body, textAlign: 'center', marginBottom: 18 }]}>
                  {TYPE_LABELS[focusCurrent.type]} · {(() => {
                    const c = Math.round(focusCurrent.cost * menstruationCostMultiplier);
                    const r = getReward(focusCurrent);
                    return c > 0 ? `-${c}⭐` : r > 0 ? `+${r}⭐` : '—';
                  })()}
                </Text>
                <TouchableOpacity style={[s.mixerPayBtn, { width: '100%' }]} onPress={() => handleDone(focusCurrent)} activeOpacity={0.85}>
                  <Text style={[s.mixerPayBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>C'est fait ! 🎉</Text>
                </TouchableOpacity>
                {focusQueue.length > 1 && (
                  <TouchableOpacity style={{ marginTop: 12 }} onPress={() => setFocusOffset(o => o + 1)} activeOpacity={0.7}>
                    <Text style={[s.refaireBtnTxt, { fontFamily: th.bodyBold, textAlign: 'center' }]}>Passer pour l'instant →</Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <Text style={[s.focusLabel, { color: th.textMain, fontFamily: th.heading, textAlign: 'center' }]}>Toutes les quêtes du jour sont faites ! 🎉</Text>
            )}
          </View>
        ) : (
        <>
        {/* Quêtes */}
        <View style={[s.queteHeaderBox, { backgroundColor: colors.bananaSplit + '50' }]}>
          <Text style={[s.queteTitle, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>quête de la semaine</Text>
          <TouchableOpacity hitSlop={8} onPress={() => setQuestSettingsOpen(v => !v)}>
            <Ionicons name="ellipsis-horizontal" size={18} color={questSettingsOpen ? colors.raspberry : th.textSub} />
          </TouchableOpacity>
        </View>

        {/* Légende des priorités — rappel discret depuis l'ajout du tri par priorité */}
        <View style={s.priorityLegendRow}>
          {PRIORITY_LEVELS.map(p => (
            <View key={p.key} style={s.priorityLegendItem}>
              <View style={[s.priorityDot, { backgroundColor: p.color, borderColor: p.border, marginRight: 4 }]} />
              <Text style={[s.priorityLegendTxt, { color: th.textSub, fontFamily: th.body }]}>{p.label}</Text>
            </View>
          ))}
        </View>
        {sortedBasket.map(q => {
          const displayCost = Math.round(q.cost * menstruationCostMultiplier);
          const reward = getReward(q);
          const xp = reward * 25;
          const isDone = todayDoneIds.includes(q.id);
          const costForDiff = (i: number) => Math.round(bonbonsMax * DIFFICULTY_LEVELS[i].pct * stadeMultiplier);
          const nearestDiff = DIFFICULTY_LEVELS.reduce((best, _, i) =>
            Math.abs(costForDiff(i) - q.cost) < Math.abs(costForDiff(best) - q.cost) ? i : best, 0);
          const isEditingCost = editingCostId === q.id;
          const isEditingPriority = editingPriorityId === q.id;
          const isRenaming = renamingId === q.id;
          const questPriority = PRIORITY_MAP[q.priority] || PRIORITY_MAP.neutre;
          return (
          <View key={q.id} style={[s.questCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }, isDone && { opacity: 0.5 }]}>
            <View style={s.questRow}>
              <View style={[s.priorityDot, { backgroundColor: questPriority.color, borderColor: questPriority.border }]} />
              <View style={s.questIconWrap}><Ionicons name={q.icon as any} size={15} color={colors.raspberry} /></View>
              <View style={{ flex: 1 }}>
                {isRenaming ? (
                  <TextInput
                    style={[s.renameInput, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(12), borderColor: colors.raspberry }]}
                    value={renameValue}
                    onChangeText={setRenameValue}
                    autoFocus
                    onSubmitEditing={submitRename}
                    onBlur={submitRename}
                  />
                ) : (
                  <Text numberOfLines={1} style={[s.questLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(12) }, isDone && { textDecorationLine: 'line-through' }]}>{q.label}</Text>
                )}
                <Text style={[s.questMeta, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(9) }]}>{TYPE_LABELS[q.type]} +{xp}xp</Text>
              </View>
              <Text style={[s.questCost, { color: displayCost > 0 ? colors.cerise : colors.raspberry, fontFamily: th.bodyBold, fontSize: th.fs(11) }]}>
                {displayCost > 0 ? `-${displayCost}⭐` : reward > 0 ? `+${reward}⭐` : '—'}
              </Text>
              <TouchableOpacity style={s.questCheck} onPress={() => (isDone ? handleUndo(q) : handleDone(q))}>
                <Ionicons name={isDone ? 'checkmark-circle' : 'square-outline'} size={isDone ? 18 : 16} color={isDone ? colors.raspberry : th.textSub} />
              </TouchableOpacity>
            </View>

            {questSettingsOpen && (
              <View style={[s.questSettingsRow, { borderTopColor: th.cardBorder }]}>
                <TouchableOpacity style={s.settingsAction} onPress={() => { setRenamingId(q.id); setRenameValue(q.label); }} hitSlop={4}>
                  <Ionicons name="pencil" size={13} color={th.textSub} />
                  <Text style={[s.settingsActionTxt, { color: th.textSub, fontFamily: th.body }]}>Renommer</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.settingsAction} onPress={() => setEditingCostId(isEditingCost ? null : q.id)} hitSlop={4}>
                  <Ionicons name="options" size={13} color={isEditingCost ? colors.raspberry : th.textSub} />
                  <Text style={[s.settingsActionTxt, { color: isEditingCost ? colors.raspberry : th.textSub, fontFamily: th.body }]}>Difficulté</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.settingsAction} onPress={() => setEditingPriorityId(isEditingPriority ? null : q.id)} hitSlop={4}>
                  <View style={[s.priorityDot, { backgroundColor: questPriority.color, borderColor: questPriority.border, marginRight: 0 }]} />
                  <Text style={[s.settingsActionTxt, { color: isEditingPriority ? colors.raspberry : th.textSub, fontFamily: th.body }]}>Priorité</Text>
                </TouchableOpacity>
                <TouchableOpacity style={s.settingsAction} onPress={() => removeQuestFromBasket(q.id)} hitSlop={4}>
                  <Ionicons name="trash" size={13} color={colors.cerise} />
                  <Text style={[s.settingsActionTxt, { color: colors.cerise, fontFamily: th.body }]}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            )}

            {isEditingCost && (
              <View style={s.diffScaleRow}>
                {DIFFICULTY_LEVELS.map((d, i) => (
                  <TouchableOpacity
                    key={d.key}
                    style={[s.diffBar, { height: 12 + i * 3, backgroundColor: i <= nearestDiff ? DIFF_SCALE_COLORS[i] : th.cardBorder }]}
                    onPress={() => updateQuestCost(q.id, costForDiff(i))}
                    activeOpacity={0.8}
                  />
                ))}
              </View>
            )}

            {isEditingPriority && (
              <View style={s.priorityPickerRow}>
                {PRIORITY_LEVELS.map((p) => (
                  <TouchableOpacity
                    key={p.key}
                    style={[s.priorityChip, { backgroundColor: p.color, borderColor: p.border }, q.priority === p.key && s.priorityChipActive]}
                    onPress={() => { updateQuestPriority(q.id, p.key); setEditingPriorityId(null); }}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.priorityChipTxt, { color: p.key === 'urgente' || p.key === 'importante' ? '#FEEEFC' : colors.chocolateKisses }]}>{p.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          );
        })}

        {/* Ajouter une quête / paramètres des quêtes */}
        <View style={s.questFooterRow}>
          <TouchableOpacity style={s.roundIconBtn} onPress={() => setAddingQuest(true)} activeOpacity={0.85}>
            <Ionicons name="add" size={22} color="#FEEEFC" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.roundIconBtn, questSettingsOpen && s.roundIconBtnActive]}
            onPress={() => setQuestSettingsOpen(v => !v)}
            activeOpacity={0.85}
          >
            <Ionicons name="settings-outline" size={20} color="#FEEEFC" />
          </TouchableOpacity>
        </View>

        {addingQuest ? (
          <View style={[s.addQuestForm, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <TextInput
              style={[s.addQuestInput, { color: th.textMain, fontFamily: th.body, fontSize: th.fs(13), borderColor: th.cardBorder }]}
              placeholder="Nom de ta quête…"
              placeholderTextColor={th.textSub}
              value={newQuestLabel}
              onChangeText={setNewQuestLabel}
              autoFocus
              onSubmitEditing={submitNewQuest}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={[s.diffLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11), marginTop: 0 }]}>Difficulté</Text>
              <Ionicons name="flame" size={13} color={DIFF_SCALE_COLORS[newQuestDiff]} />
            </View>
            <View style={s.diffScaleRow}>
              {DIFFICULTY_LEVELS.map((d, i) => (
                <TouchableOpacity
                  key={d.key}
                  style={[
                    s.diffBar,
                    { height: 14 + i * 3, backgroundColor: i <= newQuestDiff ? DIFF_SCALE_COLORS[i] : th.cardBorder },
                  ]}
                  onPress={() => setNewQuestDiff(i)}
                  activeOpacity={0.8}
                />
              ))}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 }}>
              <Ionicons name={STADE_ICON[bonbonStade] as any} size={13} color={th.textSub} />
              <Text style={[s.diffCost, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
                Coût estimé : {Math.round(bonbonsMax * DIFFICULTY_LEVELS[newQuestDiff].pct * stadeMultiplier)}⭐
                {' '}({words.jar.toLowerCase()} {STADE_LABEL[bonbonStade].toLowerCase()} · ×{stadeMultiplier})
              </Text>
            </View>
            <Text style={[s.diffLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>Priorité</Text>
            <View style={s.priorityPickerRow}>
              {PRIORITY_LEVELS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  style={[s.priorityChip, { backgroundColor: p.color, borderColor: p.border }, newQuestPriority === p.key && s.priorityChipActive]}
                  onPress={() => setNewQuestPriority(p.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[s.priorityChipTxt, { color: p.key === 'urgente' || p.key === 'importante' ? '#FEEEFC' : colors.chocolateKisses }]}>{p.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <TouchableOpacity style={[s.addQuestBtn, { backgroundColor: colors.raspberry }]} onPress={submitNewQuest}>
                <Text style={{ color: '#FEEEFC', fontFamily: th.bodyBold, fontSize: th.fs(12) }}>Ajouter</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.addQuestBtn, { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: th.cardBorder }]} onPress={() => { setAddingQuest(false); setNewQuestLabel(''); }}>
                <Text style={{ color: th.textSub, fontFamily: th.bodyBold, fontSize: th.fs(12) }}>Annuler</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Mode Défi (HPI / anxiété de performance) — déclenché par le chip "rayonnant·e"
            ou ici, manuellement. Un défi raté, abandonné ou jamais commencé n'est jamais
            traité comme un échec : aucun message négatif, aucune conséquence visible,
            aucune trace conservée (garde-fou non négociable, voir data/defi.ts). */}
        <TouchableOpacity style={s.moreSuggestionsBtn} onPress={addDefiSuggestions} activeOpacity={0.8}>
          <Ionicons name="sparkles-outline" size={16} color={colors.raspberry} />
          <Text style={[s.moreSuggestionsBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(12) }]}>Plus de suggestions</Text>
        </TouchableOpacity>

        {defiModeActive && suggestedDefis.length > 0 && (
          <View style={[s.defiBox, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <View style={s.defiHeaderRow}>
              <Ionicons name="sparkles" size={16} color="#6240BF" />
              <Text style={[s.defiTitle, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>Mode Défi</Text>
            </View>
            <Text style={[s.defiSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
              À tenter si l'envie est là — jamais une obligation. Rien n'est compté si tu ne finis pas ou si tu changes d'avis.
            </Text>
            <View style={{ gap: 8, marginTop: 10 }}>
              {suggestedDefis.map(defi => {
                const isDone = defiDoneIds.includes(defi.id);
                const cat = DEFI_CATEGORY_META[defi.category];
                const net = defi.category === 'contemplatif' ? 1 : defi.coutNet;
                return (
                  <View key={defi.id} style={[s.defiCard, { borderColor: th.cardBorder }, isDone && s.defiCardDone]}>
                    <TouchableOpacity style={s.defiCardMain} onPress={() => toggleDefiQuest(defi)} activeOpacity={0.8}>
                      <View style={[s.checkboxSmall, isDone && s.checkboxSmallDone]}>
                        {isDone && <Text style={{ color: '#FEEEFC', fontSize: 11, fontWeight: 'bold' }}>✓</Text>}
                      </View>
                      <Text style={{ fontSize: 18 }}>{defi.icon}</Text>
                      <View style={{ flex: 1 }}>
                        <Text numberOfLines={2} style={[s.defiLabel, { color: th.textMain, fontFamily: th.body, fontSize: th.fs(12) }, isDone && { textDecorationLine: 'line-through' }]}>
                          {defi.label}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
                          <View style={s.defiBadge}>
                            <Text style={s.defiBadgeTxt}>DÉFI</Text>
                          </View>
                          <View style={[s.defiCatTag, { backgroundColor: cat.color + '22' }]}>
                            <Text style={[s.defiCatTagTxt, { color: cat.color }]}>{cat.emoji} {cat.label}</Text>
                          </View>
                        </View>
                      </View>
                      <Text style={[s.defiCostTxt, { color: net > 0 ? colors.raspberry : th.textSub, fontFamily: th.bodyBold }]}>
                        {net > 0 ? `+${net}⭐` : net < 0 ? `${net}⭐` : '—'}
                      </Text>
                    </TouchableOpacity>
                    {!isDone && (
                      <TouchableOpacity style={s.defiDismissBtn} onPress={() => dismissDefi(defi.id)} activeOpacity={0.7}>
                        <Ionicons name="close" size={14} color={th.textSub} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}
        </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg + 6, alignItems: 'center' },
  headerTitle: { fontSize: 22, lineHeight: 26 },
  refaireBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, backgroundColor: 'rgba(204,53,174,0.1)', borderRadius: 14, paddingVertical: 6, paddingHorizontal: 10, marginBottom: 14 },
  refaireBtnTxt: { fontSize: 11, color: colors.raspberry },

  fraisierCard: { backgroundColor: '#FEEEFC', borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1.5, borderColor: '#FCDAF8', shadowColor: '#A72A8E', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 },
  fraisierTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  fraisierBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(204,53,174,0.12)', alignItems: 'center', justifyContent: 'center' },
  fraisierTitle: { fontSize: 17, fontWeight: 'bold', textTransform: 'capitalize', flex: 1 },
  progressBar: { height: 12, backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 6, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: colors.raspberry, borderRadius: 6 },
  progressText: { fontSize: 11, textAlign: 'right' },

  explanationBanner: { backgroundColor: 'rgba(252,218,248,0.3)', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: colors.strawberryMilkshake },
  explanationText: { fontSize: 12, lineHeight: 16 },

  bonbonsText: { fontSize: 14, lineHeight: 20, marginBottom: 10, paddingHorizontal: 2 },

  zeroHint: { backgroundColor: '#F1F9EC', borderRadius: 10, padding: 8, marginTop: 10, marginBottom: 4 },
  zeroHintTxt: { fontSize: 10, color: '#83216F', lineHeight: 15 },

  gentleHint: { backgroundColor: 'rgba(215,0,7,0.08)', borderRadius: 12, padding: 10, marginBottom: 14 },
  // '#750004' (palette.rouge[1], plus foncé) plutôt que colors.cerise : 3.60:1 sur ce fond
  // rosé très clair — sous le seuil AA 4.5:1 pour du texte de cette taille.
  gentleHintTxt: { fontSize: 11, color: '#750004', fontWeight: '600', textAlign: 'center' },

  // '#A72A8E' (palette.magenta[2]) plutôt que colors.raspberry : le texte blanc n'atteint que
  // 4.02:1 sur la nuance principale, sous le seuil AA 4.5:1 (voir audit contraste Panier du jour).
  mixerPayBtn: { backgroundColor: '#A72A8E', borderRadius: 26, paddingVertical: 14, alignItems: 'center', shadowColor: colors.raspberry, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  mixerPayBtnTxt: { color: '#FEEEFC', fontFamily: 'Quicksand_700Bold', fontSize: 14 },

  // Composition du panier (ingrédients)
  quizFruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.4 },
  introBanner: { borderRadius: 20, padding: 16 },
  introBannerTxt: { color: colors.chocolateKisses, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  skipLink: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  // backgroundColor/borderColor fournis par th.cardBg/th.cardBorder à l'usage (theme-aware).
  basketBox: { borderRadius: 22, borderWidth: 2, padding: 16, marginBottom: 16 },
  basketBoxTitle: { fontSize: 16, fontWeight: '700', marginBottom: 14 },
  basketRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  // chocolateKisses plutôt que #77C23D (vert) : 1.66:1 sur le fond de la basketBox — sous le seuil.
  basketEmptyTxt: { fontSize: 12, color: colors.chocolateKisses, fontStyle: 'italic' },
  ingredientSectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6, marginBottom: 10, paddingVertical: 4 },
  ingredientSectionTitle: { fontSize: 13, fontWeight: '700', color: colors.chocolateKisses },
  ingredientRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 8 },
  ingredientChip: { width: 68, height: 68, borderRadius: 10, padding: 4, alignItems: 'center', justifyContent: 'center', gap: 2 },
  ingredientChipTxt: { fontSize: 9, fontWeight: '700', textAlign: 'center', lineHeight: 11 },
  ingredientChipSoldOut: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#8FCD60', borderStyle: 'dashed' },
  // chocolateKisses plutôt que #8FCD60 (vert) : sur le fond pêche du Panier du jour, ce vert clair
  // ne fait que 1.45:1 — illisible (voir audit contraste). La bordure pointillée reste verte,
  // c'est un repère décoratif, pas le texte porteur d'information.
  ingredientChipTxtSoldOut: { color: colors.chocolateKisses },
  soldOutStamp: { position: 'absolute', top: -6, right: -10, backgroundColor: colors.cerise, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2, transform: [{ rotate: '-12deg' }] },
  soldOutStampTxt: { color: '#FEEEFC', fontSize: 8, fontWeight: '700' },

  // backgroundColor/borderColor par défaut fournis par th.cardBg/th.cardBorder à l'usage.
  sleepOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, borderWidth: 2, paddingVertical: 14, paddingHorizontal: 16 },
  // '#A72A8E' plutôt que colors.raspberry — même raison que mixerPayBtn (voir plus bas).
  sleepOptionActive: { backgroundColor: '#A72A8E', borderColor: colors.chocolateKisses },
  sleepOptionTxt: { fontSize: 14, fontWeight: '700' },
  sleepOptionTxtActive: { color: '#FEEEFC' },

  // Panier
  queteHeaderBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 10 },
  queteTitle: { fontFamily: 'Quicksand_700Bold', fontSize: 14, color: colors.chocolateKisses, letterSpacing: 0.5 },
  questCard: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10, marginBottom: 8, borderWidth: 1.5, borderColor: '#FCDAF8', shadowColor: '#A72A8E', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 }, elevation: 1 },
  questRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  questIconWrap: { width: 26, height: 26, borderRadius: 8, backgroundColor: 'rgba(204,53,174,0.12)', alignItems: 'center', justifyContent: 'center' },
  questLabel: { fontFamily: 'Quicksand_700Bold', fontSize: 12, color: colors.chocolateKisses },
  questMeta: { fontSize: 9, color: '#A72A8E', marginTop: 1 },
  questCheck: { padding: 2 },
  questCost: { fontSize: 11 },
  renameInput: { borderBottomWidth: 1.5, paddingVertical: 1, fontSize: 12 },
  questSettingsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 8, paddingTop: 8, borderTopWidth: 1 },
  settingsAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  settingsActionTxt: { fontSize: 10 },
  questFooterRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, marginBottom: 4, paddingHorizontal: 4 },
  roundIconBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.raspberry, alignItems: 'center', justifyContent: 'center', shadowColor: colors.raspberry, shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  roundIconBtnActive: { backgroundColor: colors.cerise, shadowColor: colors.cerise },

  addQuestForm: { borderRadius: 14, padding: 12, marginTop: 8, borderWidth: 1.5 },
  addQuestInput: { borderWidth: 1.5, borderRadius: 10, padding: 10 },
  addQuestBtn: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },

  diffLabel: { marginTop: 10, marginBottom: 6 },
  diffScaleRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 40, marginTop: 10 },
  diffBar: { flex: 1, borderRadius: 4 },
  diffCost: { marginTop: 8 },

  priorityDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1.5, marginRight: 2 },
  focusCard: { borderRadius: 22, borderWidth: 1.5, padding: 28, marginTop: 4, alignItems: 'center', shadowColor: '#A72A8E', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
  focusIconWrap: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(204,53,174,0.12)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  focusLabel: { fontSize: 20, textAlign: 'center', marginBottom: 4 },
  priorityPickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  priorityChip: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1.5 },
  priorityChipActive: { borderWidth: 2.5 },
  priorityChipTxt: { fontSize: 10, fontWeight: '700' },

  dayStatsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4, marginBottom: 12 },
  dayStatChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(204,53,174,0.1)', borderRadius: 12, paddingVertical: 5, paddingHorizontal: 10 },
  dayStatTxt: { fontSize: 11, color: colors.chocolateKisses },

  allDoneBanner: { backgroundColor: colors.melonBlanc + '80', borderRadius: 16, padding: 14, marginBottom: 12, alignItems: 'center' },
  allDoneTxt: { fontSize: 14, color: colors.chocolateKisses, marginBottom: 2, textAlign: 'center' },
  allDoneSub: { fontSize: 11, color: '#77C23D', textAlign: 'center' },

  jeuneBox: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 12 },
  jeuneHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  jeuneTitle: {},
  jeuneSub: { lineHeight: 16 },
  jeuneQuestRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, padding: 10 },
  jeuneQuestRowDone: { opacity: 0.5 },
  jeuneQuestLabel: { flex: 1 },
  jeuneQuestValue: { fontSize: 12 },
  checkboxSmall: { width: 20, height: 20, borderRadius: 7, borderWidth: 2, borderColor: colors.blueberry, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  checkboxSmallDone: { backgroundColor: colors.blueberry, borderColor: colors.blueberry },

  priorityLegendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10, paddingHorizontal: 2 },
  priorityLegendItem: { flexDirection: 'row', alignItems: 'center' },
  priorityLegendTxt: { fontSize: 9 },

  moreSuggestionsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: 'rgba(204,53,174,0.1)', borderRadius: 14, paddingVertical: 10, marginTop: 4, marginBottom: 12 },
  moreSuggestionsBtnTxt: { color: colors.raspberry },

  defiBox: { borderRadius: 16, borderWidth: 1, padding: 14, marginBottom: 12 },
  defiHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  defiTitle: {},
  defiSub: { lineHeight: 16 },
  defiCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 10, gap: 4 },
  defiCardDone: { opacity: 0.55 },
  defiCardMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  defiLabel: { lineHeight: 16 },
  defiBadge: { backgroundColor: '#6240BF', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  defiBadgeTxt: { color: '#FEEEFC', fontSize: 8, fontWeight: '700', letterSpacing: 0.5 },
  defiCatTag: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  defiCatTagTxt: { fontSize: 9, fontWeight: '700' },
  defiCostTxt: { fontSize: 12, marginLeft: 4 },
  defiDismissBtn: { padding: 6, marginLeft: 2 },
});
