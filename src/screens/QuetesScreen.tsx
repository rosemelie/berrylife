import React, { useState, useEffect, useRef } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, Image, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore, Priority } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../theme';
import { Cauldron } from '../components';
import { PageQuetes } from '../components/quetes/PageQuetes';
import { MONSTRES } from '../components/quetes/dessins';
import { MonstreDuJour } from '../components/quetes/SceneMonstre';
import { Quete, SaisieQuete } from '../components/quetes/types';
import { BONBON_WORDS } from '../data/bonbonStades';
import {
  REGULAR_CHIPS, SPECIAL_CHIPS, CATEGORY_LABEL, ChipCategory,
  sumRegularEffects, computeDailyBocal, findSpecialChip, findRegularChip,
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

// ── Mélange de couleur du liquide du chaudron (brief "Chaudron" v2, §5 — hexMix) ───
function hexToRgb(hex: string): [number, number, number] {
  const m = hex.replace('#', '').match(/.{1,2}/g) || ['00', '00', '00'];
  return [parseInt(m[0], 16), parseInt(m[1], 16), parseInt(m[2], 16)];
}
function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [r, g, b].map(v => clamp(v).toString(16).padStart(2, '0')).join('');
}
function mixHex(hexA: string, hexB: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(hexA);
  const [br, bg, bb] = hexToRgb(hexB);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

// Tag court affiché sur chaque chip du bandeau "Signaux prioritaires" (brief §3).
const PRIORITY_TAG: Record<string, string> = {
  cout_multiplicateur: 'coût ×',
  suggestion_avant_panier: 'aide',
  force_minimum: 'plancher',
  redirect_crise: 'crise',
  rappel_pause: 'pause',
  force_maximum_defi: 'défi',
};

// Vignette-icône de chaque chip (étagères + zone prioritaire) — emoji système, léger, zéro
// asset (brief §5 : migration vers une iconographie dédiée à valider avec Rose avant industrialisation).
const CHIP_ICON: Record<string, string> = {
  fatiguee: '😴', reposee: '😌', malade: '🤒', active: '🏃', bloquee_au_lit: '🛏️',
  vigoureuse: '💪', revigoree: '⚡', plein_denergie: '🌟', tendue: '😬', endolorie: '🤕', affamee: '🍽️',
  brouillard_mentale: '🌫️', procrastination: '⏳', motivee: '🎯', confiante: '🦁', fiere: '🏅',
  inspiree: '💡', distraite: '🦋', indecise: '🤔',
  en_colere: '😠', apaisee: '🕊️', triste: '😢', meurtrie: '💔', euphorique: '🌈', heureuse: '😊',
  legere: '🎈', anxieuse: '🌀', degoutee: '🤢', sous_le_choc: '😳',
  examen_deadline: '⏰', conflit_relationnel: '💢', deuil_recent: '🖤', surcharge_sensorielle: '🔊',
  stress_financier: '💸', proche_affecte: '😟', reussite: '🏆', bonne_routine: '🔁',
  environnement_calme: '🍃', soutien_recu: '🤝', vacance_reposante: '🏖️',
  menstruation: '🩸', souffrante: '🩹', depersonnalisee: '🫥', crise_panique: '😱',
  extenuee: '🥵', idee_noire: '🖤', hyperfocalisee: '🎯', shutdown: '🔌', rayonnante: '☀️',
};

type Phase = 'sleep' | 'chips' | 'basket';

export function QuetesScreen() {
  const nav = useNavigation() as any;
  const {
    bonbonsCurrent, bonbonsMax, bonbonsReference, restoreBonbons, consumeBonbons, setBonbons,
    addQuestCompleted, addGrowthPoints, toggle, reglesModeActive, sickModeActive, tracksPeriods, zeroEnergieMode, defiModeActive,
    reduceAnimations,
    jeuneModeActive, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    accalmieModeActive,
    todayBasket,
    setTodayBasket, markTodayQuestDone, unmarkTodayQuestDone,
    addCustomQuest, updateQuestCost, updateQuestLabel, updateQuestPriority, getAverageScore, scoreHistory,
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
  // Onglet catégorie actif de l'étagère du chaudron (brief "Chaudron" v2) — s'ouvre sur Corps,
  // sauf si un chip déjà actif (malade) indique où regarder en premier.
  const [activeCauldronCat, setActiveCauldronCat] = useState<ChipCategory>(sickModeActive ? 'corps' : 'corps');
  // Modale de suggestion (grounding/respiration/Safe Place) — bloque "Générer mon panier" tant
  // qu'un chip suggestion_avant_panier est coché et que la modale n'a pas été traitée une fois.
  const [suggestionModalOpen, setSuggestionModalOpen] = useState(false);

  // La page des quêtes a ses propres boutons : l'app retire alors ses icônes du haut (voir App.tsx).
  useEffect(() => { nav.setParams({ carnet: phase === 'basket' }); }, [nav, phase]);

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

  // ── ÉTAPE 2 : LE CHAUDRON (4 catégories en onglets + zone signaux prioritaires) ─────────
  // Reskin visuel du brief "Panier du jour v2 — Chaudron" : la formule/les magnitudes ne
  // changent pas (data/chips.ts, carnet p.34), seul l'habillage de la sélection change.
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
    const CATEGORY_ICON: Record<ChipCategory, string> = { corps: '🔥', mental: '🧠', emotionnel: '💗', contexte: '🌙' };

    // ── Aperçu visuel du chaudron — calcul silencieux (jamais affiché en chiffres à
    // l'utilisateur·rice), rejoue exactement la même formule que generateFromChipsAndSleep()
    // sans jamais écrire dans le store — juste pour piloter le niveau/la couleur du liquide.
    const regularSum = sumRegularEffects(selectedRegular);
    const specialBocalSum = selectedSpecial.reduce((sum, id) => sum + (findSpecialChip(id)?.effects.bocal ?? 0), 0);
    const effectsBocalPreview = regularSum.bocal + specialBocalSum;
    const previewOverride: 'force_minimum' | 'force_maximum' | undefined =
      hasSpecial('extenuee') ? 'force_minimum' : hasSpecial('rayonnante') ? 'force_maximum' : undefined;
    const { tailleBocal: previewTailleBocal } = computeDailyBocal(
      bonbonsReference, bonbonsCurrent, effectsBocalPreview, SLEEP_DEFAULT_MULTIPLIER, previewOverride
    );
    const selectedCount = selectedRegular.length + selectedSpecial.length;
    // tailleBocal est plafonné 30-180% de la référence (carnet p.34) — on ramène ça à un
    // ratio de remplissage visuel 0..1 pour le chaudron.
    const bocalPreviewRatio = bonbonsReference > 0 ? previewTailleBocal / (bonbonsReference * 1.8) : 0.56;
    const cauldronLocked = !!previewOverride;
    const cauldronFillRatio = selectedCount === 0 ? 0.04 : Math.max(0.14, Math.min(1, bocalPreviewRatio));
    const cauldronGlow = !cauldronLocked && effectsBocalPreview > 3;

    // Couleur du liquide — moyenne pondérée des catégories des chips normaux cochés, puis
    // tirée vers le clair (positif) ou le sombre (négatif) — même logique que le prototype
    // (hexMix), traduite en JS pur sans dépendance web (brief §5).
    const catWeights: Partial<Record<ChipCategory, number>> = {};
    selectedRegular.forEach(id => {
      const chip = findRegularChip(id);
      if (!chip) return;
      catWeights[chip.category] = (catWeights[chip.category] || 0) + (Math.abs(chip.effects.bocal ?? 0) || 0.6);
    });
    const catEntries = Object.entries(catWeights) as [ChipCategory, number][];
    let liquidColor = th.dark ? '#402A7E' : '#EADFF0';
    if (catEntries.length > 0) {
      let r = 0, g = 0, b = 0, wSum = 0;
      catEntries.forEach(([cat, w]) => {
        const [cr, cg, cb] = hexToRgb(CATEGORY_COLOR[cat]);
        r += cr * w; g += cg * w; b += cb * w; wSum += w;
      });
      const mixedHex = rgbToHex(r / wSum, g / wSum, b / wSum);
      const t = Math.max(-1, Math.min(1, effectsBocalPreview / 8));
      const brightTarget = th.dark ? '#F8CB62' : '#FBDE9C';
      const darkTarget = th.dark ? '#050208' : '#2c0c11';
      liquidColor = t >= 0 ? mixHex(mixedHex, brightTarget, t * 0.45) : mixHex(mixedHex, darkTarget, Math.abs(t) * 0.5);
    }

    const multChip = selectedSpecial.map(id => findSpecialChip(id)).find(c => c?.actions.some(a => a.type === 'cout_multiplicateur'));
    const multAction = multChip?.actions.find((a): a is { type: 'cout_multiplicateur'; value: number; bandeau?: boolean } => a.type === 'cout_multiplicateur');

    const renderShelfChip = (chip: (typeof REGULAR_CHIPS)[number]) => {
      const selected = selectedRegular.includes(chip.id);
      const catColor = CATEGORY_COLOR[chip.category];
      return (
        <TouchableOpacity
          key={chip.id}
          onPress={() => toggleRegular(chip.id)}
          activeOpacity={0.85}
          style={[s.shelfChip, { borderColor: th.cardBorder, backgroundColor: th.cardBg }, selected && { borderColor: catColor }]}
        >
          <View style={[s.shelfCheck, { backgroundColor: catColor, opacity: selected ? 1 : 0 }]}>
            <Ionicons name="checkmark" size={11} color="#FEEEFC" />
          </View>
          <View style={[s.shelfChipIco, { backgroundColor: catColor + '26', borderColor: catColor + '55' }, selected && { backgroundColor: catColor, borderColor: catColor }]}>
            <Text style={{ fontSize: 22 }}>{CHIP_ICON[chip.id] || CATEGORY_ICON[chip.category]}</Text>
          </View>
          <Text numberOfLines={2} style={[s.shelfChipLbl, { color: th.textMain, fontFamily: th.bodyBold }]}>{chip.label}</Text>
        </TouchableOpacity>
      );
    };

    const renderPriorityChip = (chip: (typeof SPECIAL_CHIPS)[number]) => {
      if (chip.id === 'menstruation' && !tracksPeriods) return null;
      const primaryAction = chip.actions[0];
      // redirect_crise ("idée noire") — ne rentre jamais dans le chaudron : redirection
      // immédiate vers l'onglet Crise de la Safe Place, dès le tap (brief §3).
      if (primaryAction.type === 'redirect_crise') {
        return (
          <TouchableOpacity
            key={chip.id}
            onPress={() => nav.navigate('Safe Place' as never, { initialTab: 'crise' } as never)}
            activeOpacity={0.85}
            style={[s.priorityChipBtn, { borderColor: th.cardBorder, backgroundColor: th.cardBg }]}
          >
            <Text style={s.priorityTag}>{PRIORITY_TAG[primaryAction.type]}</Text>
            <Text style={{ fontSize: 17 }}>{CHIP_ICON[chip.id]}</Text>
            <Text numberOfLines={1} style={[s.priorityChipLbl, { color: th.textMain }]}>{chip.label}</Text>
          </TouchableOpacity>
        );
      }
      const selected = hasSpecial(chip.id);
      return (
        <TouchableOpacity
          key={chip.id}
          onPress={() => toggleSpecial(chip.id)}
          activeOpacity={0.85}
          style={[s.priorityChipBtn, { borderColor: th.cardBorder, backgroundColor: th.cardBg }, selected && s.priorityChipBtnSelected]}
        >
          <Text style={[s.priorityTag, selected && s.priorityTagSelected]}>{PRIORITY_TAG[primaryAction.type]}</Text>
          <Text style={{ fontSize: 17 }}>{CHIP_ICON[chip.id]}</Text>
          <Text numberOfLines={1} style={[s.priorityChipLbl, { color: selected ? '#FEEEFC' : th.textMain }]}>{chip.label}</Text>
        </TouchableOpacity>
      );
    };

    // suggestion_avant_panier (dépersonnalisé·e / crise de panique / shutdown) — bloque la
    // validation tant que la modale n'a pas été traitée une première fois (brief §3).
    const handleGeneratePress = () => {
      if (pendingSuggestions.length > 0) { setSuggestionModalOpen(true); return; }
      generateFromChipsAndSleep();
    };

    return (
      <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
        {!th.dark && <LinearGradient colors={['#FDE1F9', '#FCE8BA', '#F1F9EC']} style={StyleSheet.absoluteFill} />}
        {/* Décor : illustration fruits fournie par la graphiste */}
        <Image source={require('../../assets/fond fruit.png')} style={s.quizFruitBg} resizeMode="repeat" />

        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading }]}>Quêtes</Text>
        </View>

        <ScrollView contentContainerStyle={{ padding: spacing.lg, paddingTop: 4, paddingBottom: 30 }}>
          <LinearGradient colors={['#A8D883', colors.melonBlanc]} style={s.introBanner}>
            <Text style={s.introBannerTxt}>
              Choisis tes ingrédients pour préparer ta potion — ça compose ta {words.jar.toLowerCase()} du jour.
            </Text>
          </LinearGradient>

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

          {/* Signaux prioritaires — chips à action_prioritaire, hors étagères classées (brief §3) */}
          <View style={[s.priorityZone, { borderColor: th.dark ? 'rgba(255,46,53,0.35)' : 'rgba(167,42,142,0.32)', backgroundColor: th.dark ? 'rgba(255,46,53,0.08)' : 'rgba(167,42,142,0.06)' }]}>
            <Text style={[s.priorityZoneLabel, { color: th.dark ? '#FF6B70' : '#A72A8E' }]}>⚠️ Signaux prioritaires</Text>
            <View style={s.priorityGrid}>{SPECIAL_CHIPS.map(renderPriorityChip)}</View>
          </View>

          {multAction && (
            <View style={s.multBadgeRow}>
              <View style={s.multBadge}>
                <Text style={s.multBadgeTxt}>×{String(multAction.value).replace('.', ',')} coût des quêtes aujourd'hui</Text>
              </View>
            </View>
          )}

          {/* Chaudron — traduit le résultat visuellement, aucun chiffre affiché */}
          <Cauldron
            fillRatio={cauldronFillRatio}
            liquidColor={liquidColor}
            glow={cauldronGlow}
            locked={cauldronLocked}
            dark={th.dark}
            reduceAnimations={reduceAnimations}
          />
          <Text style={[s.cauldronCaption, { color: th.textSub }]}>
            {cauldronLocked
              ? 'un ingrédient impose son niveau au chaudron'
              : selectedCount === 0
              ? 'le chaudron attend ses premiers ingrédients…'
              : ' '}
          </Text>

          {/* Onglets catégories */}
          <View style={s.catTabs}>
            {CATEGORY_ORDER.map(cat => {
              const active = activeCauldronCat === cat;
              const catColor = CATEGORY_COLOR[cat];
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setActiveCauldronCat(cat)}
                  activeOpacity={0.85}
                  style={[s.catTab, { borderColor: catColor }, active && { backgroundColor: catColor }]}
                >
                  <Text style={{ fontSize: 13 }}>{CATEGORY_ICON[cat]}</Text>
                  <Text style={[s.catTabTxt, { color: active ? '#FEEEFC' : catColor }]}>{CATEGORY_LABEL[cat]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Étagère de la catégorie active — grille 2 colonnes, vignette icône + label */}
          <View style={s.shelf}>
            {REGULAR_CHIPS.filter(c => c.category === activeCauldronCat).map(renderShelfChip)}
          </View>

          <TouchableOpacity
            style={[s.mixerPayBtn, { marginTop: 24 }, selectedCount === 0 && s.mixerPayBtnDisabled]}
            onPress={handleGeneratePress}
            activeOpacity={0.85}
            disabled={selectedCount === 0}
          >
            <Text style={[s.mixerPayBtnTxt, { fontFamily: th.bodyBold, fontSize: th.fs(14) }]}>Préparer la potion</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Modale de suggestion — brief §3, action suggestion_avant_panier */}
        <Modal visible={suggestionModalOpen} transparent animationType="slide" onRequestClose={() => setSuggestionModalOpen(false)}>
          <View style={s.suggestionOverlay}>
            <View style={[s.suggestionModal, { backgroundColor: th.cardBg }]}>
              <Text style={[s.suggestionTitle, { color: th.textMain, fontFamily: th.heading }]}>Avant de continuer</Text>
              <Text style={[s.suggestionBody, { color: th.textSub }]}>
                Ce que tu ressens en ce moment peut être intense. Voici deux options rapides si tu en as besoin — ou continue directement si ça va.
              </Text>
              <TouchableOpacity
                style={s.suggestionBtnPrimary}
                onPress={() => { setSuggestionModalOpen(false); nav.navigate('Safe Place' as never, { initialTab: 'respiration' } as never); }}
                activeOpacity={0.85}
              >
                <Ionicons name="leaf" size={16} color="#FEEEFC" />
                <Text style={s.suggestionBtnPrimaryTxt}>Respiration guidée</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.suggestionBtnGhost, { borderColor: th.cardBorder }]}
                onPress={() => { setSuggestionModalOpen(false); nav.navigate('Safe Place' as never); }}
                activeOpacity={0.85}
              >
                <Ionicons name="shield-checkmark" size={16} color={th.textMain} />
                <Text style={[s.suggestionBtnGhostTxt, { color: th.textMain }]}>Aller à la Safe Place</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.suggestionBtnText}
                onPress={() => { setSuggestionModalOpen(false); generateFromChipsAndSleep(); }}
                activeOpacity={0.7}
              >
                <Text style={[s.suggestionBtnTextTxt, { color: th.textSub }]}>Continuer sans aide →</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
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
      refaireLeTest={() => { setSelectedRegular([]); setSelectedSpecial([]); setSleepAnswer(null); setPhase('sleep'); }}
      supplements={{
        jeune: jeuneActiveToday ? { titre: jeuneWindow ? WINDOW_TITLES[jeuneWindow] : 'Hors fenêtre dédiée', quetes: visibleJeuneQuests, faites: doneJeune, basculer: toggleJeuneQuest } : undefined,
        defis: { liste: defiModeActive ? suggestedDefis : [], faits: defiDoneIds, basculer: toggleDefiQuest, retirer: dismissDefi, proposer: addDefiSuggestions },
      }}
    />
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },

  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.lg + 6, alignItems: 'center' },
  headerTitle: { fontSize: 22, lineHeight: 26 },

  gentleHint: { backgroundColor: 'rgba(215,0,7,0.08)', borderRadius: 12, padding: 10, marginBottom: 14 },
  // '#750004' (palette.rouge[1], plus foncé) plutôt que colors.cerise : 3.60:1 sur ce fond
  // rosé très clair — sous le seuil AA 4.5:1 pour du texte de cette taille.
  gentleHintTxt: { fontSize: 11, color: '#750004', fontWeight: '600', textAlign: 'center' },

  // '#A72A8E' (palette.magenta[2]) plutôt que colors.raspberry : le texte blanc n'atteint que
  // 4.02:1 sur la nuance principale, sous le seuil AA 4.5:1 (voir audit contraste Panier du jour).
  mixerPayBtn: { backgroundColor: '#A72A8E', borderRadius: 26, paddingVertical: 14, alignItems: 'center', shadowColor: colors.raspberry, shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  mixerPayBtnDisabled: { opacity: 0.4, shadowOpacity: 0 },
  mixerPayBtnTxt: { color: '#FEEEFC', fontFamily: 'Quicksand_700Bold', fontSize: 14 },

  quizFruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.4 },
  introBanner: { borderRadius: 20, padding: 16 },
  introBannerTxt: { color: colors.chocolateKisses, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  skipLink: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },

  // ── Chaudron — zone signaux prioritaires, onglets catégories, étagère (brief "Chaudron" v2) ──
  priorityZone: { borderWidth: 2, borderStyle: 'dashed', borderRadius: 20, padding: 12, marginBottom: 14 },
  priorityZoneLabel: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.4, marginBottom: 8 },
  priorityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  priorityChipBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 14, borderWidth: 2,
    paddingVertical: 8, paddingHorizontal: 10, minWidth: '47%',
  },
  priorityChipBtnSelected: { backgroundColor: '#A72A8E', borderColor: '#A72A8E' },
  priorityTag: {
    fontSize: 8, fontWeight: '800', textTransform: 'uppercase', color: '#A72A8E',
    backgroundColor: 'rgba(167,42,142,0.12)', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 2,
  },
  priorityTagSelected: { color: '#FEEEFC', backgroundColor: 'rgba(255,255,255,0.22)' },
  priorityChipLbl: { fontSize: 11, fontWeight: '700', flexShrink: 1 },

  multBadgeRow: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 10, marginTop: -4 },
  multBadge: { backgroundColor: colors.cerise, borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 },
  multBadgeTxt: { color: '#FEEEFC', fontSize: 11, fontWeight: '800' },

  cauldronCaption: { textAlign: 'center', fontSize: 11.5, marginTop: 8, marginBottom: 4, minHeight: 16 },

  catTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, marginBottom: 4 },
  catTab: {
    flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, borderWidth: 1.5,
    paddingVertical: 8, paddingHorizontal: 13,
  },
  catTabTxt: { fontSize: 12, fontWeight: '700' },

  shelf: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  shelfChip: {
    width: '47%', borderRadius: 16, borderWidth: 2, paddingVertical: 12, paddingHorizontal: 8,
    alignItems: 'center', gap: 6,
  },
  shelfChipIco: {
    width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2,
  },
  shelfChipLbl: { fontSize: 11.5, textAlign: 'center', lineHeight: 14 },
  shelfCheck: {
    position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },

  suggestionOverlay: { flex: 1, backgroundColor: 'rgba(10,6,19,0.5)', justifyContent: 'flex-end' },
  suggestionModal: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 30, gap: 10 },
  suggestionTitle: { fontSize: 17, marginBottom: 2 },
  suggestionBody: { fontSize: 13, lineHeight: 19, marginBottom: 6 },
  suggestionBtnPrimary: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#A72A8E', borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16 },
  suggestionBtnPrimaryTxt: { color: '#FEEEFC', fontFamily: 'Quicksand_700Bold', fontSize: 13.5 },
  suggestionBtnGhost: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 1.5, paddingVertical: 13, paddingHorizontal: 16 },
  suggestionBtnGhostTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 13.5 },
  suggestionBtnText: { alignItems: 'center', paddingVertical: 8 },
  suggestionBtnTextTxt: { fontSize: 12.5, fontWeight: '700' },

  // backgroundColor/borderColor par défaut fournis par th.cardBg/th.cardBorder à l'usage.
  sleepOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 14, borderWidth: 2, paddingVertical: 14, paddingHorizontal: 16 },
  // '#A72A8E' plutôt que colors.raspberry — même raison que mixerPayBtn (voir plus bas).
  sleepOptionActive: { backgroundColor: '#A72A8E', borderColor: colors.chocolateKisses },
  sleepOptionTxt: { fontSize: 14, fontWeight: '700' },
  sleepOptionTxtActive: { color: '#FEEEFC' },

  // Panier

});
