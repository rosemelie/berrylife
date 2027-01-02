import { DEPART, estDue, EnAttente, Evenement, prochaine, Reglage, reglageDe } from '../data/planning';
import { finirJour, Planete, PLANETE_NUE } from '../data/planete';
import { cle, Habitude, Tache } from '../data/taches';
import { create } from 'zustand';

export interface JournalEntry {
  date: string; // 'YYYY-MM-DD'
  note: string;
  mood: number; // 1-5, 0 si rien n'est choisi
  emotions: string[]; // mots de la roue
  questsDone: number;
}
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { findSpecies, getInstanceStage, WATER_COST } from '../data/gardenPlants';
import { computeDailyBocal, detteMax, SleepAnswer, CORPS_MAX, DOULEUR_MAX, JAUGES_DEPART } from '../data/chips';
import { shouldAutoDeactivate } from '../data/accalmie';
import { adapterQuete, ALL_QUESTS, MINI, withPriority } from '../data/quetes';
import { StatKey, STAT_KEYS, PalierKey, PALIERS, palierFromCost, guessStat } from '../data/stats';

export type CompanionKey = 'cherry' | 'memelou' | 'berry' | 'mure' | 'malika' | 'olive' | 'aline' | 'aki';

export type AppLanguage = 'fr' | 'en' | 'es';

export type BonbonVocabulary = 'bonbons' | 'etoiles';

// Priorité d'action (feuille de route p.28) — ordre officiel neutre → urgente.
export type Priority = 'neutre' | 'faible' | 'modere' | 'importante' | 'urgente';

// Une plante plantée sur un des 8 emplacements de la serre — sa progression suit
// sa propre énergie (voir data/gardenPlants.ts), jamais un total global.
export interface JardinPlantInstance {
  plotId: number;
  speciesId: string;
  energy: number;
  plantedAt: number;
}

export type Moment = 'matin' | 'apresMidi' | 'soir' | 'nuit';
/** Une quête posée sur une cuillère. `auto` : choisie par « Remplis pour moi ». */
export type QuetePreparee = BerryState['todayBasket'][number] & { reward?: number; moment: Moment; auto?: boolean };

/** Le point du matin, pour le tiroir « D’où vient mon énergie ». Reste sur l'appareil. */
export interface Matin {
  date: string; // 'YYYY-MM-DD'
  effets: { id: string; effet: number }[]; // les ressentis choisis et leur effet sur la taille du bocal
  force?: 'force_minimum' | 'force_maximum'; // « exténué·e » ou « rayonnant·e » décide seul de la taille
  nuit: SleepAnswer | null;
  recharge?: number; // part du bocal rendue par la nuit (absent des anciens points)
  reference: number;
  restait: number; // les bonbons juste avant le point
  tailleBocal: number;
  bonbonsDebut: number;
}

export interface BerryState {
  // true une fois la réhydratation AsyncStorage terminée — évite un flash de l'écran
  // d'entrée (état par défaut) avant que l'état persisté (compte déjà connecté, etc.)
  // ne soit chargé. Voir App.tsx, qui n'affiche rien tant que ce n'est pas true.
  hasHydrated: boolean;
  userName: string;
  /** Image réduite, en « data: ». Reste sur l'appareil. */
  profilePhoto: string;
  companion: CompanionKey;
  appLanguage: AppLanguage; // stocké seulement pour l'instant — aucune traduction branchée dessus, réglable depuis l'icône langue de l'écran de chargement
  hasCompletedAuth: boolean;
  authEmail: string; // vide = compte invité, aucune synchronisation
  wantsAccount: boolean; // true si "Créer un compte" choisi à l'écran d'entrée (vs "Passer")
  restrictedMode: boolean; // 13-14 ans : IA libre et fonctionnalités sociales désactivées
  // N'existait pas avant le squelette backend du chat compagnon — sert uniquement au routage
  // Haiku/Sonnet côté API pour l'instant. Aucune UI ne le bascule encore (bandeau Premium,
  // achat réel, etc. : étapes suivantes) ; togglable via toggle('isPremium') pour tester.
  isPremium: boolean;
  hasProfileSetup: boolean;
  hasSeenAdaptationSuggestions: boolean;
  hasOnboarded: boolean;
  avoidWords: string[]; // mots/expressions que le compagnon IA évite d'employer
  userDob: string;
  userGender: string;
  userPronouns: string;
  userNeurodivergences: string[];
  customDateEnabled: boolean; // toggle "sur mesure" (création de compte, page 3)
  customDate: string; // date associée au mode "sur mesure"

  bonbonVocabulary: BonbonVocabulary; // choisi à la création de profil, modifiable ensuite dans Paramètres
  bonbonsReference: number; // taille de base choisie dans Paramètres — le "référence" de la formule
  taillesBocaux: number[]; // le nombre gardé pour le petit, le moyen et le grand bocal
  bocalChoisi: number; // 0, 1 ou 2 ; -1 tant qu'aucun n'a été choisi
  bonbonsMax: number; // taille_bocal_aujourdhui — recalculée chaque jour à partir de bonbonsReference + Σ(effets)
  bonbonsCurrent: number;
  bonbonResetHour: number; // heure locale (0-8) à laquelle la bonbonnière se recharge chaque jour
  lastBonbonRefillDate: string; // 'YYYY-MM-DD' effectif du dernier remplissage
  defiModeActive: boolean; // activé par le chip spécial "rayonnant·e" (activate_mode_defi) — Mode Défi lui-même pas encore implémenté

  // Paramètres
  darkMode: boolean;
  overstimulatedMode: boolean;
  dyslexiaFont: boolean;
  letterSpacing: boolean;
  textSize: 'S' | 'M' | 'L' | 'XL';
  alertAt75: boolean;
  hideIfLow: boolean;
  morningQuiz: boolean;
  notifMatin: boolean;
  notifSoir: boolean;
  reduceAnimations: boolean;
  hapticFeedback: boolean;
  tracksPeriods: boolean;
  // Pages de suivi rangées dans le Journal — cachées seulement par un « Non » choisi.
  pageCycle: boolean;
  pageGenre: boolean;
  separateGaugesEnabled: boolean;

  // Jauges séparées physique (0 à 10) et douleur (0 à 4 pansements), calculées au point du matin
  // puis réglables à la main. La douleur est une donnée de santé : elle reste sur l'appareil.
  // La jauge "mentale" n'est pas un état distinct : c'est la bonbonnière elle-même
  // (bonbonsCurrent/bonbonsMax), affichée sous une autre forme dans ce mode.
  energyPhysical: number;
  energyPain: number;
  /** Le jour où les jauges ont été calculées ou réglées. */
  energyGaugesDate: string;

  // Mode Règles
  reglesModeActive: boolean;
  reglesDayNum: number;

  // Mode Zéro Énergie
  zeroEnergieMode: boolean;

  // Mode Malade
  sickModeActive: boolean;

  // Mode Accalmie (fluctuations d'énergie/humeur marquées) — jamais un blocage ni une
  // alerte : voir data/accalmie.ts. accalmieModeActive est l'état effectif (recalculé à
  // chaque changement de score/override et à chaque nouveau jour, cf. newDayRefill) ;
  // accalmieOverride permet de le forcer depuis Réglages → Sujets sensibles indépendamment
  // du score du questionnaire.
  accalmieModeActive: boolean;
  // Mode TCA, en version minimale : date d'activation ('' = éteint). Activé en silence par le
  // questionnaire ; son nom n'est jamais affiché. Le renouvellement à 3 mois n'est pas codé.
  tcaModeDepuis: string;
  moodFluctuationScore: number; // 0 (pas répondu) à 5 — seuil d'activation auto : ≥4
  accalmieOverride: 'auto' | 'on' | 'off';
  accalmieLastVariationDate: string; // 'YYYY-MM-DD' — dernière variation >40% détectée, base de la désactivation silencieuse à ~60 jours
  accalmieDailyQuestAdds: { date: string; count: number }[]; // quêtes ajoutées manuellement par jour, pour détecter les rafales (≥2x moyenne 7j)

  // Mode Jeûne (jeûne religieux) — configuration uniquement, AUCUN impact sur bonbonsMax/
  // bonbonsReference ni sur un quelconque multiplicateur : voir data/jeune.ts pour la raison.
  jeuneModeActive: boolean;
  jeunePracticeId: string;  // '' | 'ramadan' | 'yom_kippour' | 'careme' | 'custom'
  jeuneStartDate: string;   // 'YYYY-MM-DD' ou ''
  jeuneEndDate: string;     // 'YYYY-MM-DD' ou ''
  jeuneWakeTime: string;    // 'HH:mm' — repas avant l'aube / début du jeûne
  jeuneBreakTime: string;   // 'HH:mm' — rupture du jeûne

  // Jardin — chaque plante a sa propre progression (voir JardinPlantInstance) ;
  // les quêtes alimentent une réserve commune plutôt que de faire pousser tout
  // le jardin en même temps.
  totalQuestsCompleted: number;
  growthPool: number; // points de croissance en réserve, alimentés par les quêtes
  totalHarvests: number; // nombre total de récoltes — base du niveau/paliers du jardin
  plantedInstances: JardinPlantInstance[]; // une par emplacement occupé
  gardenName: string; // nom affiché sur le badge "jardin de ..." — vide = utilise userName
  gardenEffectsEnabled: boolean; // petites animations coccinelle / high-five / arrosage
  lastCompanionChangeDate: string; // 'YYYY-MM-DD' du dernier changement de compagnon
  journalEntries: JournalEntry[];

  // Suivi de cycle & contraception (écran dédié depuis le Journal)
  cycleDays: Record<string, 'rules' | 'fertile' | 'luteal'>; // clé 'YYYY-M-D'
  contraceptionDates: string[]; // dates 'YYYY-MM-DD' où la prise a été cochée

  // Transition & genre (écran dédié depuis le Journal)
  transitionEntries: { date: string; note: string }[]; // jalons / notes libres, plus récent en premier
  hrtLogs: { date: string; medication: string; dose: string }[]; // suivi HRT, plus récent en premier
  genderCheckins: { date: string; value: number }[]; // 1 (dysphorie) à 5 (euphorie), un par jour

  // Panier de quêtes du jour (partagé entre l'onglet Quête et le résumé Jardin)
  todayBasket: { id: number; label: string; icon: string; type: string; cost: number; priority: Priority; /** Pour quand : « AAAA-MM-JJ ». */ echeance?: string; stat?: StatKey; palier?: PalierKey; /** Jours où cette tâche est restée à faire. */ reports?: number; /** Ce que rend une quête de repos. */ reward?: number; /** Gardé quand on passe à la version mini. */ entiere?: { label: string; cost: number }; /** Pourquoi elle est proposée ce matin. */ pourquoi?: string; /** Choisie la veille, dans « Ma journée de demain ». */ prevue?: boolean; /** Le moment choisi la veille. */ moment?: Moment; /** « HH:MM ». */ heure?: string; /** Un rendez-vous du calendrier : il ne se reporte pas. */ evenement?: boolean }[];
  todayDoneIds: number[];
  todaySkippedIds: number[]; // l'onglet « Ça coince »
  /** Les étapes d'une quête, gardées d'un jour à l'autre. Les cases cochées repartent à zéro. */
  etapes: Record<number, string[]>;
  etapesCochees: Record<number, number[]>;
  /** Les routines choisies. `null` : elles sont tirées au hasard. */
  mesRoutines: number[] | null;
  /** Le coût que la personne a donné à une routine de l'application. */
  coutsRoutines: Record<number, number>;
  setCoutRoutine: (id: number, cout: number) => void;
  updateQuestEcheance: (id: number, echeance: string) => void;
  setEtapes: (id: number, noms: string[]) => void;
  cocherEtape: (id: number, rang: number) => void;
  setMesRoutines: (ids: number[] | null) => void;
  /** Passe à la version mini, ou revient à l'entière. */
  basculerMini: (id: number) => void;
  /** Le rythme de chaque routine. Sans réglage : tous les jours. */
  reglages: Record<number, Reglage>;
  /** Les routines pas encore dues, et les quêtes rangées pour un autre jour. */
  enAttente: EnAttente[];
  /** Les routines ratées qu'on garde : dues aujourd'hui quel que soit leur rythme. */
  enRetard: number[];
  evenements: Evenement[];
  /** Le dessin et la couleur choisis pour une quête. */
  apparences: Record<number, Apparence>;
  /** Les dessins de la personne, gardés sur l'appareil. */
  mesDessins: Record<string, string>;
  reglerRoutine: (id: number, reglage: Reglage) => void;
  ajouterRoutine: (nom: string, cout: number) => number;
  retirerRoutine: (id: number) => void;
  ajouterEvenement: (e: Omit<Evenement, 'id'>) => void;
  retirerEvenement: (id: number) => void;
  /** Range chaque quête au jour choisi dans « Ma semaine ». */
  appliquerSemaine: (choix: { id: number; jour: string }[]) => void;
  setApparence: (id: number, a: Apparence) => void;
  ajouterMonDessin: (uri: string) => string;
  setHeureQuete: (id: number, moment?: Moment, heure?: string) => void;
  todayScore: number;
  // Le tiroir « Demain » de la commode. `pour` : le jour préparé, 'YYYY-MM-DD'.
  preparations: { pour: string; quetes: QuetePreparee[] }[];
  nuitPreparee: boolean; // la 4e cuillère, gardée d'un soir à l'autre
  jourBocal: { date: string; restait: number; debut: number } | null; // ce qui restait hier soir, et le départ du jour
  derniereNuit: { date: string; recharge?: number } | null; // vide si la question du sommeil a été passée
  matin: Matin | null; // vide si le point du matin a été passé
  // Historique des scores du questionnaire énergétique — sert de repli (moyenne des 7
  // derniers jours renseignés) quand le questionnaire est passé sans être rempli.
  scoreHistory: { date: string; score: number }[];

  // Progression permanente par domaine — ne redescend JAMAIS (voir addStatXp).
  // La Bonbonnière est l'énergie du jour ; ceci est le niveau acquis.
  statXp: Record<StatKey, number>;
  // 'YYYY-MM-DD' du dernier gain par stat — sert à afficher un domaine "endormi",
  // jamais à retirer de l'XP.
  statLastActivity: Record<StatKey, string>;
  // ids des quêtes du jour ayant déjà versé leur XP — empêche le double versement
  // et permet d'annuler proprement un décochage.
  todayXpGrantedIds: number[];

  // Actions
  setUserName: (name: string) => void;
  setProfilePhoto: (photo: string) => void;
  setHasHydrated: (v: boolean) => void;
  resetAll: () => void;
  /** Le parcours : les réponses par étape, et les leçons finies. */
  lecons: { reponses: Record<string, string[]>; finies: string[] };
  /** La planète du terrarium : les jours finis qui l'ont fait pousser. Voir data/planete.ts */
  planete: Planete;
  repondreLecon: (etape: string, reponses: string[]) => void;
  finirLecon: (lecon: string) => void;
  setGardenName: (name: string) => void;
  setCompanion: (c: CompanionKey) => void;
  setAppLanguage: (lang: AppLanguage) => void;
  setHasCompletedAuth: (v: boolean) => void;
  setAuthEmail: (email: string) => void;
  setWantsAccount: (v: boolean) => void;
  setRestrictedMode: (v: boolean) => void;
  setHasProfileSetup: (v: boolean) => void;
  setHasSeenAdaptationSuggestions: (v: boolean) => void;
  setCustomDateEnabled: (v: boolean) => void;
  setCustomDate: (date: string) => void;
  addAvoidWord: (word: string) => void;
  removeAvoidWord: (word: string) => void;
  setHasOnboarded: (v: boolean) => void;
  setUserDob: (dob: string) => void;
  setUserGender: (gender: string) => void;
  setUserPronouns: (pronouns: string) => void;
  setUserNeurodivergences: (list: string[]) => void;
  setBonbonVocabulary: (v: BonbonVocabulary) => void;
  setBonbons: (current: number, max?: number) => void;
  setBonbonsReference: (value: number) => void;
  /** Choisit un bocal. Avec `taille` : change aussi le nombre gardé pour lui. */
  reglerBocal: (bocal: number, taille?: number) => void;
  consumeBonbons: (amount: number) => void;
  restoreBonbons: (amount: number) => void;
  setBonbonResetHour: (hour: number) => void;
  // Formule de la bonbonnière (carnet p.34) : taille_bocal_aujourdhui = référence + Σ(effets),
  // plafonnée 30-180% ; bonbons_debut_journee = min(bonbons_hier_soir × mult_sommeil, taille_bocal_aujourdhui).
  // effectsBocal = Σ(effets.bocal) des chips normaux + spéciaux cochés (calculé par l'appelant, cf. data/chips.ts).
  // override force_minimum/force_maximum vient des chips spéciaux "exténué·e"/"rayonnant·e".
  /** Le point du jour. Refait le même jour, il repart du reste d'hier soir et garde ce qui a déjà été dépensé. */
  commencerJour: (effectsBocal: number, recharge: number, override?: 'force_minimum' | 'force_maximum') => { tailleBocal: number; bonbonsDebut: number; restait: number; bonbons: number };
  toggleDarkMode: () => void;
  toggleOverstimulated: () => void;
  toggleDyslexia: () => void;
  setTextSize: (s: 'S' | 'M' | 'L' | 'XL') => void;
  toggle: (key: 'alertAt75' | 'hideIfLow' | 'morningQuiz' | 'notifMatin' | 'notifSoir' | 'letterSpacing' | 'reglesModeActive' | 'zeroEnergieMode' | 'reduceAnimations' | 'hapticFeedback' | 'tracksPeriods' | 'pageCycle' | 'pageGenre' | 'sickModeActive' | 'gardenEffectsEnabled' | 'separateGaugesEnabled' | 'defiModeActive' | 'jeuneModeActive' | 'isPremium') => void;
  setReglesDayNum: (n: number) => void;
  activerModeTca: () => void;
  desactiverModeTca: () => void;
  setMoodFluctuationScore: (score: number) => void;
  setAccalmieOverride: (v: 'auto' | 'on' | 'off') => void;
  recordAccalmieVariationDetected: () => void;
  // Active le Mode Jeûne et remplit sa config en un seul appel (activation en un tap, carte pratique connue).
  setJeunePractice: (practiceId: string, start: string, end: string, wakeTime: string, breakTime: string) => void;
  setJeuneDates: (start: string, end: string) => void;
  setJeuneTimes: (wakeTime: string, breakTime: string) => void;
  addQuestCompleted: (count?: number) => void;
  setEnergyGauge: (key: 'energyPhysical' | 'energyPain', value: number) => void;
  /** Le point du matin remplace les deux jauges d'un coup. */
  setJauges: (jauges: { corps: number; douleur: number }) => void;
  // Recharge les bonbons au début d'une nouvelle journée
  newDayRefill: () => void;
  /** Met dans la liste du jour ce qui a été préparé pour ce jour-là. Sans date : ce qui est prévu aujourd'hui. */
  recevoirPreparation: (pour?: string) => void;
  addGrowthPoints: (amount: number) => void;
  plantSeed: (plotId: number, speciesId: string) => void;
  waterPlant: (plotId: number) => boolean;
  harvestPlant: (plotId: number) => boolean;
  canChangeCompanion: () => boolean;
  addJournalEntry: (entry: Omit<JournalEntry, 'date'>) => void;
  updateTodayNote: (note: string) => void;
  toggleTodayEmotion: (id: string) => void;

  toggleCycleDay: (key: string) => void;
  toggleContraceptionToday: () => void;
  addTransitionEntry: (note: string) => void;
  addHrtLog: (medication: string, dose: string) => void;
  addGenderCheckin: (value: number) => void;

  preparer: (pour: string, quetes: QuetePreparee[]) => void;
  setNuitPreparee: (v: boolean) => void;
  setDerniereNuit: (recharge: number | null) => void;
  setMatin: (matin: Omit<Matin, 'date'> | null) => void;
  setTodayBasket: (basket: BerryState['todayBasket'], score: number) => void;
  recordDailyScore: (date: string, score: number) => void;
  getAverageScore: () => number;
  markTodayQuestDone: (id: number) => void;
  unmarkTodayQuestDone: (id: number) => void;
  markTodayQuestSkipped: (id: number) => void;
  unmarkTodayQuestSkipped: (id: number) => void;
  addCustomQuest: (quest: { id?: number; label: string; icon: string; cost: number; priority?: Priority; type?: string; reward?: number; pourquoi?: string; reports?: number; echeance?: string }) => void;
  /** Les tâches pas finies, proposées à nouveau le lendemain, et ce que l'appli a retenu de chacune. */
  aReprendre: Tache[];
  habitudes: Record<string, Habitude>;
  retenirTaches: (taches: Tache[]) => void;
  removeQuestFromBasket: (id: number) => void;
  updateQuestCost: (id: number, cost: number) => void;
  updateQuestReward: (id: number, reward: number) => void;
  updateQuestLabel: (id: number, label: string) => void;
  updateQuestType: (id: number, type: string) => void;
  updateQuestPriority: (id: number, priority: Priority) => void;

  addStatXp: (stat: StatKey, amount: number) => void;
}

const today = () => new Date().toISOString().split('T')[0];

// Résout la stat d'une quête pour le versement d'XP — les quêtes de Repos versent
// TOUJOURS en `corps` (brief stats §3 : "volontaire et non négociable"), même si un
// champ `stat` explicite dit autre chose. Sinon stat explicite, sinon deviné du libellé.
const resolveQuestStat = (quest: { type: string; label: string; stat?: StatKey }): StatKey =>
  quest.type === 'repos' ? 'corps' : (quest.stat ?? guessStat(quest.label));

export interface Apparence { dessin?: string; couleur?: CouleurQuete }
export type CouleurQuete = 'rose' | 'bleu' | 'jaune' | 'lilas' | 'vert' | 'peche';

/**
 * Remet la liste du jour d'accord avec les rythmes, les jours choisis et le calendrier :
 * ce qui n'est pas pour aujourd'hui attend, ce qui l'est revient.
 */
function synchroniser(s: BerryState): Pick<BerryState, 'todayBasket' | 'enAttente' | 'evenements'> {
  const jour = effectiveDateStr(s.bonbonResetHour);
  const due = (id: number) => s.enRetard.includes(id) || estDue(reglageDe(id, s.reglages, jour), jour);
  const faite = (id: number) => s.todayDoneIds.includes(id);
  let panier = s.todayBasket;
  const attente = [...s.enAttente];
  // Les routines choisies dans l'application, une fois le point du jour fait.
  const choisies = s.mesRoutines ?? [];
  panier = panier.filter(q => estPerso(q) || q.prevue || q.type !== 'routine' || faite(q.id) || !choisies.includes(q.id) || due(q.id));
  // Les routines écrites par la personne.
  panier.filter(q => estPerso(q) && q.type === 'routine' && !q.evenement && !faite(q.id) && !due(q.id)).forEach(q => {
    attente.push({ jour: prochaine(s.reglages[q.id], jour), quete: q });
  });
  panier = panier.filter(q => !attente.some(a => a.quete.id === q.id));
  const reviennent = attente.filter(a => (a.quete.type === 'routine' ? due(a.quete.id) : a.jour <= jour));
  panier = [...panier, ...reviennent.map(a => a.quete).filter(q => !panier.some(p => p.id === q.id))];
  if (pointFait(s)) {
    const nouvelles = ALL_QUESTS.filter(q => q.type === 'routine' && choisies.includes(q.id) && due(q.id) && !panier.some(p => p.id === q.id));
    panier = [...panier, ...nouvelles.map(q => withPriority({ ...adapterQuete({ ...q, cost: s.coutsRoutines[q.id] ?? q.cost }, !!s.tcaModeDepuis), heure: s.reglages[q.id]?.heure, moment: s.reglages[q.id]?.moment }))];
  }
  // Les rendez-vous du jour, une seule fois.
  const duJour = s.evenements.filter(e => e.date === jour && e.mis !== jour);
  panier = [...panier, ...duJour.filter(e => !panier.some(p => p.id === e.id)).map(e => ({
    id: e.id, label: e.nom, icon: 'calendar', type: 'mission', cost: e.cout, priority: 'importante' as Priority, heure: e.heure, evenement: true, pourquoi: e.note || undefined,
  }))];
  return {
    todayBasket: panier,
    enAttente: attente.filter(a => !reviennent.includes(a)),
    evenements: s.evenements.map(e => (duJour.includes(e) ? { ...e, mis: jour } : e)),
  };
}

// Date locale (YYYY-MM-DD) décalée par l'heure de réinitialisation de la bonbonnière —
// avant resetHour, on est encore "hier" (ex: à 2h avec resetHour=4, la journée n'a pas tourné).
export const effectiveDateStr = (resetHour: number, dans = 0) => {
  const d = new Date();
  if (d.getHours() < resetHour) d.setDate(d.getDate() - 1);
  d.setDate(d.getDate() + dans);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** Le point du jour a-t-il été fait (ou passé) aujourd'hui ? */
export const pointFait = (s: Pick<BerryState, 'jourBocal' | 'matin' | 'bonbonResetHour'>) => {
  const jour = effectiveDateStr(s.bonbonResetHour);
  return s.jourBocal?.date === jour || s.matin?.date === jour;
};

/** Une quête écrite par la personne : son numéro est une date, bien plus grand que ceux de l'application. */
export const estPerso = (q: { id: number }) => q.id >= 1e12;
/** Écrite ou préparée par la personne : l'appli ne la retire pas de la journée. */
export const estChoisie = (q: { id: number; prevue?: boolean }) => estPerso(q) || !!q.prevue;

// Valeurs par défaut d'un compte tout neuf — utilisées à la création du store ET par
// resetAll() (Réglages > Compte & données > Réinitialiser). hasHydrated n'en fait pas
// partie : géré à part, jamais remis à false après le premier chargement (voir plus bas).
const INITIAL_STATE = {
  lecons: { reponses: {} as Record<string, string[]>, finies: [] as string[] },
  planete: PLANETE_NUE,
  userName: 'toi',
  companion: 'cherry' as CompanionKey,
  appLanguage: 'fr' as AppLanguage,
  hasCompletedAuth: false,
  authEmail: '',
  profilePhoto: '',
  wantsAccount: false,
  restrictedMode: false,
  isPremium: false,
  hasProfileSetup: false,
  hasSeenAdaptationSuggestions: false,
  hasOnboarded: false,
  avoidWords: [] as string[],
  userDob: '',
  userGender: '',
  userPronouns: 'iel',
  userNeurodivergences: [] as string[],
  customDateEnabled: false,
  customDate: '',

  bonbonVocabulary: 'bonbons' as BonbonVocabulary,
  bonbonsReference: 10,
  taillesBocaux: [10, 20, 25],
  bocalChoisi: -1,
  bonbonsMax: 10,
  bonbonsCurrent: 10,
  bonbonResetHour: 0,
  lastBonbonRefillDate: '',
  defiModeActive: false,

  darkMode: false,
  overstimulatedMode: false,
  dyslexiaFont: false,
  letterSpacing: false,
  textSize: 'M' as BerryState['textSize'],
  alertAt75: true,
  hideIfLow: false,
  morningQuiz: true,
  notifMatin: true,
  notifSoir: false,
  reduceAnimations: false,
  hapticFeedback: true,
  tracksPeriods: false,
  pageCycle: true,
  pageGenre: true,
  separateGaugesEnabled: false,
  energyPhysical: JAUGES_DEPART.corps,
  energyPain: JAUGES_DEPART.douleur,
  energyGaugesDate: '',

  reglesModeActive: false,
  reglesDayNum: 1,
  zeroEnergieMode: false,
  sickModeActive: false,

  accalmieModeActive: false,
  tcaModeDepuis: '',
  moodFluctuationScore: 0,
  accalmieOverride: 'auto' as const,
  accalmieLastVariationDate: '',
  accalmieDailyQuestAdds: [] as { date: string; count: number }[],

  jeuneModeActive: false,
  jeunePracticeId: '',
  jeuneStartDate: '',
  jeuneEndDate: '',
  jeuneWakeTime: '05:00',
  jeuneBreakTime: '19:30',

  totalQuestsCompleted: 0,
  growthPool: 0,
  totalHarvests: 0,
  plantedInstances: [] as JardinPlantInstance[],
  gardenName: '',
  gardenEffectsEnabled: true,
  lastCompanionChangeDate: '',
  journalEntries: [] as JournalEntry[],

  cycleDays: {} as Record<string, any>,
  contraceptionDates: [] as string[],
  transitionEntries: [] as any[],
  hrtLogs: [] as any[],
  genderCheckins: [] as any[],

  todayBasket: [] as any[],
  aReprendre: [] as Tache[],
  habitudes: {} as Record<string, Habitude>,
  etapes: {} as Record<number, string[]>,
  etapesCochees: {} as Record<number, number[]>,
  mesRoutines: null as number[] | null,
  coutsRoutines: {} as Record<number, number>,
  reglages: {} as Record<number, Reglage>,
  enAttente: [] as EnAttente[],
  enRetard: [] as number[],
  evenements: [] as Evenement[],
  apparences: {} as Record<number, Apparence>,
  mesDessins: {} as Record<string, string>,
  preparations: [] as BerryState['preparations'],
  nuitPreparee: false,
  jourBocal: null as BerryState['jourBocal'],
  derniereNuit: null as BerryState['derniereNuit'],
  matin: null as BerryState['matin'],
  scoreHistory: [] as any[],
  todayDoneIds: [] as number[],
  todaySkippedIds: [] as number[],
  todayScore: 0,

  statXp: STAT_KEYS.reduce((acc, k) => ({ ...acc, [k]: 0 }), {} as Record<StatKey, number>),
  statLastActivity: STAT_KEYS.reduce((acc, k) => ({ ...acc, [k]: '' }), {} as Record<StatKey, string>),
  todayXpGrantedIds: [] as number[],
};

export const useStore = create<BerryState>()(
  persist(
    (set, get) => ({
      hasHydrated: false,
      ...INITIAL_STATE,

      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      resetAll: () => set(INITIAL_STATE),
      repondreLecon: (etape, reponses) => set(s => ({ lecons: { ...s.lecons, reponses: { ...s.lecons.reponses, [etape]: reponses } } })),
      finirLecon: (lecon) => set(s => (s.lecons.finies.includes(lecon) ? s : { lecons: { ...s.lecons, finies: [...s.lecons.finies, lecon] } })),
      setUserName: (name) => set({ userName: name }),
      setProfilePhoto: (profilePhoto) => set({ profilePhoto }),
      setGardenName: (name) => set({ gardenName: name }),
      setAppLanguage: (appLanguage) => set({ appLanguage }),
      setHasCompletedAuth: (hasCompletedAuth) => set({ hasCompletedAuth }),
      setAuthEmail: (authEmail) => set({ authEmail }),
      setWantsAccount: (wantsAccount) => set({ wantsAccount }),
      setRestrictedMode: (restrictedMode) => set({ restrictedMode }),
      setHasProfileSetup: (hasProfileSetup) => set({ hasProfileSetup }),
      setHasSeenAdaptationSuggestions: (hasSeenAdaptationSuggestions) => set({ hasSeenAdaptationSuggestions }),
      setCustomDateEnabled: (customDateEnabled) => set({ customDateEnabled }),
      setCustomDate: (customDate) => set({ customDate }),
      addAvoidWord: (word) => set((s) => {
        const trimmed = word.trim();
        if (!trimmed || s.avoidWords.some(w => w.toLowerCase() === trimmed.toLowerCase())) return s;
        return { avoidWords: [...s.avoidWords, trimmed].slice(0, 30) };
      }),
      removeAvoidWord: (word) => set((s) => ({ avoidWords: s.avoidWords.filter(w => w !== word) })),
      setHasOnboarded: (hasOnboarded) => set({ hasOnboarded }),
      setUserDob: (userDob) => set({ userDob }),
      setUserGender: (userGender) => set({ userGender }),
      setUserPronouns: (userPronouns) => set({ userPronouns }),
      setUserNeurodivergences: (userNeurodivergences) => set({ userNeurodivergences }),
      setBonbonVocabulary: (bonbonVocabulary) => set({ bonbonVocabulary }),
      setBonbons: (bonbonsCurrent, bonbonsMax) =>
        set((s) => ({ bonbonsCurrent, bonbonsMax: bonbonsMax ?? s.bonbonsMax })),
      setBonbonsReference: (value) =>
        set((s) => {
          const bonbonsReference = Math.max(1, Math.round(value));
          // Tant que le panier du jour n'a pas encore recalculé taille_bocal_aujourdhui (nouvelle
          // référence choisie en cours de journée), on garde bonbonsMax aligné sur la référence.
          const bonbonsCurrent = Math.max(-detteMax(bonbonsReference), Math.min(s.bonbonsCurrent, bonbonsReference));
          // Ce que le changement de bocal retire ou rend n'est pas une dépense.
          const jourBocal = s.jourBocal && { ...s.jourBocal, debut: s.jourBocal.debut + bonbonsCurrent - s.bonbonsCurrent };
          return { bonbonsReference, bonbonsMax: bonbonsReference, bonbonsCurrent, jourBocal };
        }),
      reglerBocal: (bocal, taille) => {
        const tailles = [...get().taillesBocaux];
        if (taille !== undefined) tailles[bocal] = Math.max(1, Math.round(taille));
        set({ bocalChoisi: bocal, taillesBocaux: tailles });
        get().setBonbonsReference(tailles[bocal]);
      },
      setBonbonResetHour: (hour) => set({ bonbonResetHour: Math.max(0, Math.min(8, Math.round(hour))) }),
      // Un dépassement passe en négatif (étoiles tristes), jusqu'à la dette maximale.
      consumeBonbons: (amount) =>
        set((s) => ({ bonbonsCurrent: Math.max(-detteMax(s.bonbonsReference), s.bonbonsCurrent - amount) })),
      restoreBonbons: (amount) =>
        set((s) => ({ bonbonsCurrent: Math.min(s.bonbonsMax, s.bonbonsCurrent + amount) })),
      toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
      toggleOverstimulated: () => set((s) => ({ overstimulatedMode: !s.overstimulatedMode })),
      toggleDyslexia: () => set((s) => ({ dyslexiaFont: !s.dyslexiaFont })),
      setTextSize: (textSize) => set({ textSize }),
      toggle: (key) => set((s) => ({ [key]: !s[key as keyof BerryState] })),
      setReglesDayNum: (reglesDayNum) => set({ reglesDayNum }),
      // Recalcule l'état effectif du Mode Accalmie à chaque réponse au questionnaire —
      // l'override manuel (Réglages → Sujets sensibles) reste prioritaire s'il est explicite.
      setMoodFluctuationScore: (score) => set((s) => {
        const moodFluctuationScore = Math.max(0, Math.min(5, Math.round(score)));
        if (s.accalmieOverride !== 'auto') return { moodFluctuationScore };
        const accalmieModeActive = moodFluctuationScore >= 4;
        // Amorce le compteur des 60 jours à la toute première activation, pour ne pas
        // désactiver silencieusement avant même la première variation observée.
        const accalmieLastVariationDate = accalmieModeActive && !s.accalmieLastVariationDate
          ? today() : s.accalmieLastVariationDate;
        return { moodFluctuationScore, accalmieModeActive, accalmieLastVariationDate };
      }),
      setAccalmieOverride: (accalmieOverride) => set((s) => {
        const accalmieModeActive = accalmieOverride === 'on' ? true
          : accalmieOverride === 'off' ? false
          : s.moodFluctuationScore >= 4;
        return { accalmieOverride, accalmieModeActive };
      }),
      // Étoiles à la place des bonbons, et pas de jeûne. Les repas ne sont jamais retirés.
      activerModeTca: () => set((s) => ({
        tcaModeDepuis: s.tcaModeDepuis || today(), bonbonVocabulary: 'etoiles', jeuneModeActive: false,
        // La liste du jour et celles de demain suivent tout de suite. Ce qui est fait ne bouge pas.
        todayBasket: s.todayBasket.map(q => s.todayDoneIds.includes(q.id) ? q : adapterQuete(q, true)),
        preparations: s.preparations.map(p => ({ ...p, quetes: p.quetes.map(q => adapterQuete(q, true)) })),
      })),
      desactiverModeTca: () => set({ tcaModeDepuis: '', bonbonVocabulary: 'bonbons' }),
      recordAccalmieVariationDetected: () => set({ accalmieLastVariationDate: today() }),
      setJeunePractice: (jeunePracticeId, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime) =>
        set({ jeuneModeActive: true, jeunePracticeId, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime }),
      setJeuneDates: (jeuneStartDate, jeuneEndDate) => set({ jeuneStartDate, jeuneEndDate }),
      setJeuneTimes: (jeuneWakeTime, jeuneBreakTime) => set({ jeuneWakeTime, jeuneBreakTime }),
      setEnergyGauge: (key, value) => set((s) => ({
        [key]: Math.max(0, Math.min(key === 'energyPain' ? DOULEUR_MAX : CORPS_MAX, value)),
        energyGaugesDate: effectiveDateStr(s.bonbonResetHour),
      })),
      setJauges: ({ corps, douleur }) => set((s) => ({
        energyPhysical: corps, energyPain: douleur, energyGaugesDate: effectiveDateStr(s.bonbonResetHour),
      })),
      addQuestCompleted: (count = 1) =>
        set((s) => ({ totalQuestsCompleted: s.totalQuestsCompleted + count })),

      addGrowthPoints: (amount) =>
        set((s) => ({ growthPool: Math.max(0, s.growthPool + amount) })),

      plantSeed: (plotId, speciesId) =>
        set((s) => {
          if (s.plantedInstances.some(i => i.plotId === plotId)) return s;
          return { plantedInstances: [...s.plantedInstances, { plotId, speciesId, energy: 0, plantedAt: Date.now() }] };
        }),

      // Consomme la réserve commune et ajoute de l'énergie à CETTE plante précisément —
      // jamais aux autres en même temps. Renvoie false si le plot est vide ou la réserve à sec.
      waterPlant: (plotId) => {
        const s = get();
        const instance = s.plantedInstances.find(i => i.plotId === plotId);
        if (!instance || s.growthPool <= 0) return false;
        const amount = Math.min(WATER_COST, s.growthPool);
        set({
          growthPool: s.growthPool - amount,
          plantedInstances: s.plantedInstances.map(i => i.plotId === plotId ? { ...i, energy: i.energy + amount } : i),
        });
        return true;
      },

      // Ne récolte que si la plante a atteint le stade final (Verger) ; vide le plot
      // et incrémente totalHarvests, qui pilote désormais le niveau/paliers du jardin.
      harvestPlant: (plotId) => {
        const s = get();
        const instance = s.plantedInstances.find(i => i.plotId === plotId);
        if (!instance) return false;
        if (getInstanceStage(findSpecies(instance.speciesId), instance.energy) < 4) return false;
        set({
          totalHarvests: s.totalHarvests + 1,
          plantedInstances: s.plantedInstances.filter(i => i.plotId !== plotId),
        });
        return true;
      },

      canChangeCompanion: () => {
        const s = get();
        return s.lastCompanionChangeDate !== today();
      },

      setCompanion: (companion) => {
        set({ companion, lastCompanionChangeDate: today() });
      },

      addJournalEntry: (entry) => set((s) => {
        const todayStr = today();
        const existing = s.journalEntries.findIndex(e => e.date === todayStr);
        const newEntry = { ...entry, date: todayStr };
        if (existing >= 0) {
          const updated = [...s.journalEntries];
          updated[existing] = newEntry;
          return { journalEntries: updated };
        }
        return { journalEntries: [newEntry, ...s.journalEntries].slice(0, 90) };
      }),

      updateTodayNote: (note) => set((s) => {
        const todayStr = today();
        const existing = s.journalEntries.findIndex(e => e.date === todayStr);
        if (existing >= 0) {
          const updated = [...s.journalEntries];
          updated[existing] = { ...updated[existing], note };
          return { journalEntries: updated };
        }
        return { journalEntries: [{ date: todayStr, note, mood: 3, emotions: [], questsDone: 0 }, ...s.journalEntries].slice(0, 90) };
      }),

      toggleTodayEmotion: (id) => set((s) => {
        const todayStr = today();
        const existing = s.journalEntries.findIndex(e => e.date === todayStr);
        if (existing >= 0) {
          const entry = s.journalEntries[existing];
          const emotions = entry.emotions.includes(id) ? entry.emotions.filter(e => e !== id) : [...entry.emotions, id];
          const updated = [...s.journalEntries];
          updated[existing] = { ...entry, emotions };
          return { journalEntries: updated };
        }
        return { journalEntries: [{ date: todayStr, note: '', mood: 3, emotions: [id], questsDone: 0 }, ...s.journalEntries].slice(0, 90) };
      }),

      toggleCycleDay: (key) => set((s) => {
        const types: Array<'rules' | 'fertile' | 'luteal' | ''> = ['', 'rules', 'fertile', 'luteal'];
        const current = s.cycleDays[key] || '';
        const idx = types.indexOf(current);
        const next = types[(idx + 1) % types.length];
        const updated = { ...s.cycleDays };
        if (next === '') delete updated[key];
        else updated[key] = next;
        return { cycleDays: updated };
      }),

      toggleContraceptionToday: () => set((s) => {
        const todayStr = today();
        return s.contraceptionDates.includes(todayStr)
          ? { contraceptionDates: s.contraceptionDates.filter(d => d !== todayStr) }
          : { contraceptionDates: [...s.contraceptionDates, todayStr].slice(-365) };
      }),

      addTransitionEntry: (note) => set((s) => ({
        transitionEntries: [{ date: today(), note }, ...s.transitionEntries].slice(0, 200),
      })),

      addHrtLog: (medication, dose) => set((s) => ({
        hrtLogs: [{ date: today(), medication, dose }, ...s.hrtLogs].slice(0, 200),
      })),

      addGenderCheckin: (value) => set((s) => {
        const todayStr = today();
        const rest = s.genderCheckins.filter(c => c.date !== todayStr);
        return { genderCheckins: [{ date: todayStr, value }, ...rest].slice(0, 90) };
      }),

      // Marque le passage à un nouveau jour et remet le panier à zéro — mais NE touche PAS
      // bonbonsCurrent : cette valeur reste "bonbons_hier_soir" jusqu’à ce que commencerJour()
      // calcule la vraie récupération nocturne (déclenché depuis le Panier du jour, une fois la
      // question de sommeil et les chips renseignés). Voir formule complète, carnet p.34.
      newDayRefill: () => {
        const s = get();
        const todayStr = effectiveDateStr(s.bonbonResetHour);
        if (s.lastBonbonRefillDate === todayStr) return s.recevoirPreparation();
        // Mode Accalmie : réévaluation continue de l'état effectif à chaque nouveau jour —
        // override manuel prioritaire, sinon score du questionnaire, avec désactivation
        // silencieuse après ~60 jours sans variation significative (voir data/accalmie.ts).
        let accalmieModeActive = s.accalmieModeActive;
        if (s.accalmieOverride === 'on') accalmieModeActive = true;
        else if (s.accalmieOverride === 'off') accalmieModeActive = false;
        else {
          accalmieModeActive = s.moodFluctuationScore >= 4
            && !(s.accalmieLastVariationDate && shouldAutoDeactivate(s.accalmieLastVariationDate));
        }
        // Les jauges repartent aussi, sauf si le point du jour ou un réglage est déjà passé.
        const jauges = s.energyGaugesDate === todayStr ? {} : { energyPhysical: JAUGES_DEPART.corps, energyPain: JAUGES_DEPART.douleur };
        // Les quêtes écrites par la personne restent tant qu'elles ne sont pas finies. Ses routines reviennent chaque jour.
        const siennes = s.todayBasket.filter(q => estPerso(q) && !q.evenement);
        // Une routine espacée qu'on a ratée revient le lendemain, si on l'a demandé.
        const enRetard = s.todayBasket.filter(q => q.type === 'routine' && s.reglages[q.id]?.siRatee === 'demain' && !s.todayDoneIds.includes(q.id)).map(q => q.id);
        // Les routines de l'application ratées reviennent avec le point du jour (voir enRetard).
        const gardees = siennes.filter(q => q.type === 'routine' || !s.todayDoneIds.includes(q.id))
          .map(q => s.lastBonbonRefillDate && q.type !== 'routine' && q.type !== 'repos' ? { ...q, reports: (q.reports ?? 0) + 1, pourquoi: undefined, prevue: undefined, moment: undefined } : { ...q, pourquoi: undefined, prevue: undefined, moment: undefined });
        const habitudes = { ...s.habitudes };
        siennes.forEach(q => { const h = habitudes[cle(q.label)]; if (h && s.etapes[q.id]) habitudes[cle(q.label)] = { ...h, etapes: s.etapes[q.id] }; });
        const aReprendre = s.aReprendre.filter(t => !siennes.some(q => cle(q.label) === cle(t.nom)));
        // Les cases d'une routine repartent à zéro ; une mission en cours garde les siennes.
        const etapesCochees = Object.fromEntries(Object.entries(s.etapesCochees).filter(([id]) => gardees.some(q => q.id === Number(id) && q.type !== 'routine')));
        const todaySkippedIds = s.todaySkippedIds.filter(id => gardees.some(q => q.id === id));
        // Le jour qui finit fait pousser la planète, avant que le panier se vide.
        const planete = s.lastBonbonRefillDate ? finirJour(s.planete, s, todayStr) : s.planete;
        set({ enRetard, planete, aReprendre, habitudes, todayBasket: gardees, etapesCochees, todayDoneIds: [], todaySkippedIds, todayXpGrantedIds: [], todayScore: 0, lastBonbonRefillDate: todayStr, accalmieModeActive, ...jauges });
        get().recevoirPreparation();
        set(synchroniser(get()));
      },

      recevoirPreparation: (pour) => set((s) => {
        const jour = pour ?? effectiveDateStr(s.bonbonResetHour);
        const prevues = s.preparations.find(p => p.pour === jour)?.quetes;
        if (!prevues) return {};
        // La même quête a pu être réécrite à la main entre-temps : on la reconnaît aussi à son nom, pour ne pas l'avoir deux fois.
        const memeQue = (a: { id: number; label: string }) => (b: { id: number; label: string }) => a.id === b.id || cle(a.label) === cle(b.label);
        return {
          // Une fois dans la liste du jour, elle n'attend plus : l'enlever de la liste ne la fait pas revenir.
          preparations: s.preparations.filter(p => p.pour !== jour),
          todayBasket: [
            ...s.todayBasket.map(q => { const prevue = prevues.find(memeQue(q)); return prevue ? { ...q, prevue: true, moment: prevue.moment } : q; }),
            ...prevues.filter(q => !s.todayBasket.some(memeQue(q))).map(({ auto, ...q }) => ({ ...q, reports: undefined, pourquoi: undefined, prevue: true })),
          ],
        };
      }),

      commencerJour: (effectsBocal, recharge, override) => {
        const s = get();
        const jour = effectiveDateStr(s.bonbonResetHour);
        const deja = s.jourBocal?.date === jour ? s.jourBocal
          : s.matin?.date === jour ? { restait: s.matin.restait, debut: s.matin.bonbonsDebut } : null;
        // Sans point aujourd'hui, bonbonsCurrent est encore « bonbons_hier_soir » (newDayRefill n'y touche pas).
        const restait = deja ? deja.restait : s.bonbonsCurrent;
        const depense = deja ? deja.debut - s.bonbonsCurrent : 0;
        const { tailleBocal, bonbonsDebut } = computeDailyBocal(s.bonbonsReference, restait, effectsBocal, recharge, override);
        const bonbons = Math.max(-detteMax(s.bonbonsReference), Math.min(tailleBocal, bonbonsDebut - depense));
        set({ bonbonsMax: tailleBocal, bonbonsCurrent: bonbons, jourBocal: { date: jour, restait, debut: bonbonsDebut } });
        return { tailleBocal, bonbonsDebut, restait, bonbons };
      },

      // Une préparation pour un jour passé ne sert plus : elle s'efface ici.
      preparer: (pour, quetes) => set((s) => {
        const jour = effectiveDateStr(s.bonbonResetHour);
        const autres = s.preparations.filter(p => p.pour !== pour && p.pour >= jour);
        return { preparations: quetes.length ? [...autres, { pour, quetes }] : autres };
      }),
      setNuitPreparee: (nuitPreparee) => set({ nuitPreparee }),
      setDerniereNuit: (recharge) => set((s) => ({
        derniereNuit: recharge === null ? null : { date: effectiveDateStr(s.bonbonResetHour), recharge },
      })),

      setMatin: (matin) => set((s) => ({ matin: matin && { ...matin, date: effectiveDateStr(s.bonbonResetHour) } })),

      setTodayBasket: (todayBasket, todayScore) => {
        get().recordDailyScore(new Date().toISOString().slice(0, 10), todayScore);
        // Refaire le point ne change que les propositions : les quêtes de la personne restent, cochées ou non.
        set((s) => {
          const siennes = s.todayBasket.filter(estChoisie);
          const gardee = (id: number) => siennes.some(q => q.id === id);
          const etapesCochees = Object.fromEntries(Object.entries(s.etapesCochees).filter(([id]) => gardee(Number(id))));
          return { todayBasket: [...siennes, ...todayBasket.filter(q => !gardee(q.id))], todayScore, todayDoneIds: s.todayDoneIds.filter(gardee), todaySkippedIds: s.todaySkippedIds.filter(gardee), etapesCochees };
        });
      },
      recordDailyScore: (date, score) =>
        set((s) => {
          const rest = s.scoreHistory.filter((h) => h.date !== date);
          // Ne garde que les 30 derniers jours renseignés — largement suffisant pour la moyenne sur 7 jours.
          return { scoreHistory: [...rest, { date, score }].slice(-30) };
        }),
      getAverageScore: () => {
        const s = get();
        if (s.scoreHistory.length === 0) return 7; // aucun historique → repli "journée équilibrée" (stade normal)
        const last7 = [...s.scoreHistory].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
        return Math.round(last7.reduce((sum, h) => sum + h.score, 0) / last7.length);
      },
      // Verse l'XP de stat permanente une seule fois par quête (garde-fou todayXpGrantedIds) —
      // stat/palier explicites de la quête si présents, sinon devinés depuis label/cost pour
      // les quêtes existantes qui n'ont pas ces champs. Combiné au retrait symétrique dans
      // unmarkTodayQuestDone, une boucle cocher/décocher rapporte exactement zéro.
      markTodayQuestDone: (id) => set((s) => {
        const todayDoneIds = s.todayDoneIds.includes(id) ? s.todayDoneIds : [...s.todayDoneIds, id];
        if (s.todayXpGrantedIds.includes(id)) return { todayDoneIds };
        const quest = s.todayBasket.find(q => q.id === id);
        if (!quest) return { todayDoneIds };
        const stat = resolveQuestStat(quest);
        const palier = quest.palier ?? palierFromCost(quest.cost);
        const amount = PALIERS[palier].xp;
        return {
          todayDoneIds,
          todayXpGrantedIds: [...s.todayXpGrantedIds, id],
          statXp: { ...s.statXp, [stat]: s.statXp[stat] + amount },
          statLastActivity: { ...s.statLastActivity, [stat]: today() },
        };
      }),
      // Annule un décochage par erreur : retire l'XP versée par markTodayQuestDone et l'id de
      // todayXpGrantedIds — seule baisse autorisée dans tout le système de stats.
      unmarkTodayQuestDone: (id) => set((s) => {
        const todayDoneIds = s.todayDoneIds.filter(i => i !== id);
        if (!s.todayXpGrantedIds.includes(id)) return { todayDoneIds };
        const todayXpGrantedIds = s.todayXpGrantedIds.filter(i => i !== id);
        const quest = s.todayBasket.find(q => q.id === id);
        if (!quest) return { todayDoneIds, todayXpGrantedIds };
        const stat = resolveQuestStat(quest);
        const palier = quest.palier ?? palierFromCost(quest.cost);
        const amount = PALIERS[palier].xp;
        return {
          todayDoneIds,
          todayXpGrantedIds,
          statXp: { ...s.statXp, [stat]: Math.max(0, s.statXp[stat] - amount) },
        };
      }),
      markTodayQuestSkipped: (id) => set((s) => ({ todaySkippedIds: s.todaySkippedIds.includes(id) ? s.todaySkippedIds : [...s.todaySkippedIds, id] })),
      unmarkTodayQuestSkipped: (id) => set((s) => ({ todaySkippedIds: s.todaySkippedIds.filter(i => i !== id) })),
      // Historise les quêtes ajoutées manuellement par jour — sert uniquement à détecter une
      // rafale (Mode Accalmie, ≥2x la moyenne des 7 derniers jours) pour un signal doux du
      // compagnon, jamais un blocage (voir data/accalmie.ts, HomeScreen).
      retenirTaches: (taches) => set((s) => {
        const habitudes = { ...s.habitudes };
        taches.forEach(t => {
          const h = habitudes[cle(t.nom)];
          // Une tâche reportée n'est pas une tâche « souvent notée ».
          habitudes[cle(t.nom)] = { ...h, nom: t.nom, cout: t.cout, fois: (h?.fois ?? 0) + (t.reports ? 0 : 1) };
        });
        return { habitudes, aReprendre: [] };
      }),
      addCustomQuest: (quest) => set((s) => {
        const todayStr = today();
        const rest = s.accalmieDailyQuestAdds.filter(d => d.date !== todayStr);
        const current = s.accalmieDailyQuestAdds.find(d => d.date === todayStr);
        const accalmieDailyQuestAdds = [...rest, { date: todayStr, count: (current?.count ?? 0) + 1 }].slice(-30);
        return {
          todayBasket: [...s.todayBasket, { id: Date.now(), type: 'routine', priority: 'neutre' as Priority, ...quest }],
          accalmieDailyQuestAdds,
        };
      }),
      removeQuestFromBasket: (id) => set((s) => ({
        todayBasket: s.todayBasket.filter(q => q.id !== id),
      })),
      updateQuestCost: (id, cost) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, cost, entiere: undefined } : q),
      })),
      updateQuestReward: (id, reward) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, reward } : q),
      })),
      updateQuestLabel: (id, label) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, label, ...(label !== q.label && { entiere: undefined }) } : q),
      })),
      setEtapes: (id, noms) => set((s) => ({
        etapes: { ...s.etapes, [id]: noms },
        etapesCochees: { ...s.etapesCochees, [id]: [] },
      })),
      cocherEtape: (id, rang) => set((s) => {
        const avant = s.etapesCochees[id] ?? [];
        return { etapesCochees: { ...s.etapesCochees, [id]: avant.includes(rang) ? avant.filter(r => r !== rang) : [...avant, rang] } };
      }),
      // La liste du jour suit tout de suite : les routines choisies arrivent, les autres s'en vont.
      setMesRoutines: (mesRoutines) => set((s) => {
        const ids = mesRoutines ?? [];
        const restent = s.todayBasket.filter(q => estChoisie(q) || q.type !== 'routine' || ids.includes(q.id) || s.todayDoneIds.includes(q.id));
        const nouvelles = ALL_QUESTS.filter(q => ids.includes(q.id) && !restent.some(b => b.id === q.id))
          .map(q => withPriority(adapterQuete({ ...q, cost: s.coutsRoutines[q.id] ?? q.cost }, !!s.tcaModeDepuis)));
        const jour = effectiveDateStr(s.bonbonResetHour);
        const dues = nouvelles.filter(q => estDue(reglageDe(q.id, s.reglages, jour), jour));
        // Un rythme espacé compte à partir du jour où la routine est choisie.
        const reglages = { ...s.reglages };
        ids.forEach(id => { if (!reglages[id] && DEPART[id]) reglages[id] = { ...DEPART[id], depuis: jour }; });
        return { mesRoutines, reglages, todayBasket: pointFait(s) ? [...restent, ...dues] : restent };
      }),
      // La routine déjà dans la liste du jour change aussi.
      setCoutRoutine: (id, cout) => set((s) => ({
        coutsRoutines: { ...s.coutsRoutines, [id]: cout },
        todayBasket: s.todayBasket.map(q => q.id === id && !s.todayDoneIds.includes(id) ? { ...q, cost: cout, entiere: undefined } : q),
      })),
      updateQuestEcheance: (id, echeance) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, echeance: echeance || undefined } : q),
      })),
      reglerRoutine: (id, reglage) => {
        set(s => ({
          reglages: { ...s.reglages, [id]: reglage },
          enRetard: s.enRetard.filter(x => x !== id),
          todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, heure: reglage.heure, moment: reglage.moment } : q),
          enAttente: s.enAttente.map(a => a.quete.id === id ? { jour: prochaine(reglage, effectiveDateStr(s.bonbonResetHour, -1)), quete: { ...a.quete, heure: reglage.heure, moment: reglage.moment } } : a),
        }));
        set(synchroniser(get()));
      },
      ajouterRoutine: (nom, cout) => {
        const id = Date.now();
        get().addCustomQuest({ id, label: nom, icon: 'sparkles', cost: cout, type: 'routine' });
        return id;
      },
      retirerRoutine: (id) => set(s => ({
        todayBasket: s.todayBasket.filter(q => q.id !== id),
        enAttente: s.enAttente.filter(a => a.quete.id !== id),
      })),
      ajouterEvenement: (e) => {
        set(s => ({ evenements: [...s.evenements, { ...e, id: Date.now() }] }));
        set(synchroniser(get()));
      },
      retirerEvenement: (id) => set(s => ({
        evenements: s.evenements.filter(e => e.id !== id),
        todayBasket: s.todayBasket.filter(q => q.id !== id || s.todayDoneIds.includes(id)),
      })),
      appliquerSemaine: (choix) => {
        set(s => {
          const jour = effectiveDateStr(s.bonbonResetHour);
          const toutes = [...s.todayBasket, ...s.enAttente.map(a => a.quete)];
          const vers = new Map(choix.map(c => [c.id, c.jour]));
          const plusTard = (id: number) => (vers.get(id) ?? jour) > jour;
          const concernee = (id: number) => vers.has(id);
          return {
            todayBasket: [
              ...s.todayBasket.filter(q => !plusTard(q.id)),
              ...s.enAttente.map(a => a.quete).filter(q => concernee(q.id) && !plusTard(q.id)),
            ],
            enAttente: [
              ...s.enAttente.filter(a => !concernee(a.quete.id)),
              ...toutes.filter(q => plusTard(q.id)).map(quete => ({ jour: vers.get(quete.id)!, quete })),
            ],
          };
        });
      },
      setApparence: (id, a) => set(s => ({ apparences: { ...s.apparences, [id]: a } })),
      ajouterMonDessin: (uri) => {
        const cle = `moi-${Date.now()}`;
        set(s => ({ mesDessins: { ...s.mesDessins, [cle]: uri } }));
        return cle;
      },
      setHeureQuete: (id, moment, heure) => set(s => ({ todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, moment, heure } : q) })),
      basculerMini: (id) => set((s) => ({
        todayBasket: s.todayBasket.map(q => {
          if (q.id !== id) return q;
          if (q.entiere) return { ...q, ...q.entiere, entiere: undefined };
          return MINI[id] ? adapterQuete({ ...q, ...MINI[id], entiere: { label: q.label, cost: q.cost } }, !!s.tcaModeDepuis) : q;
        }),
      })),
      updateQuestType: (id, type) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, type } : q),
      })),
      updateQuestPriority: (id, priority) => set((s) => ({
        todayBasket: s.todayBasket.map(q => q.id === id ? { ...q, priority } : q),
      })),

      // Ne redescend jamais en usage normal — la seule baisse du produit passe par
      // unmarkTodayQuestDone (correction d'un faux clic), qui appelle Math.max(0, ...) lui-même.
      addStatXp: (stat, amount) => set((s) => ({
        statXp: { ...s.statXp, [stat]: s.statXp[stat] + amount },
        statLastActivity: amount > 0 ? { ...s.statLastActivity, [stat]: today() } : s.statLastActivity,
      })),
    }),
    {
      name: 'berry-life-store',
      storage: createJSONStorage(() => AsyncStorage),
      version: 4,
      // v0 -> v1 : introduction de bonbonsReference (formule de la bonbonnière, carnet p.34).
      // Les comptes existants gardent leur bonbonsMax d'avant comme référence, pour ne pas
      // faire chuter brutalement la taille de leur bocal au premier chargement.
      // v1 -> v2 : introduction des stats permanentes (brief stats phase 1, 3 sept 2026) —
      // compte existant = zéro XP partout, rien de perdu.
      migrate: (persisted: any, version) => {
        if (version < 1 && persisted && persisted.bonbonsReference === undefined) {
          persisted.bonbonsReference = persisted.bonbonsMax ?? 10;
        }
        if (version < 2 && persisted) {
          if (persisted.statXp === undefined) {
            persisted.statXp = STAT_KEYS.reduce((acc, k) => ({ ...acc, [k]: 0 }), {} as Record<StatKey, number>);
          }
          if (persisted.statLastActivity === undefined) {
            persisted.statLastActivity = STAT_KEYS.reduce((acc, k) => ({ ...acc, [k]: '' }), {} as Record<StatKey, string>);
          }
          if (persisted.todayXpGrantedIds === undefined) {
            persisted.todayXpGrantedIds = [];
          }
        }
        // v2 -> v3 : les pages Mode Jeûne et Mode Zéro Énergie n'existent plus, donc plus aucun moyen
        // d'éteindre ces modes : on les éteint ici.
        if (version < 3 && persisted) {
          persisted.jeuneModeActive = false;
          persisted.zeroEnergieMode = false;
        }
        // v3 -> v4 : la planète. Les émotions déjà notées dans le journal comptent, aujourd'hui viendra à la fin du jour.
        if (version < 4 && persisted) {
          const jour = persisted.lastBonbonRefillDate || today();
          persisted.planete = { ...PLANETE_NUE, emotions: (persisted.journalEntries ?? []).filter((e: JournalEntry) => e.date < jour && e.emotions?.length).length };
        }
        return persisted;
      },
      // Marque la réhydratation comme terminée (succès ou échec) — App.tsx attend ce
      // signal avant d'afficher quoi que ce soit, pour ne jamais flasher l'état par
      // défaut (ex: écran de connexion) avant que le vrai état persisté soit chargé.
      onRehydrateStorage: () => (state, error) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
