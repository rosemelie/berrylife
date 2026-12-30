import { SleepAnswer, SLEEP_OPTIONS } from '../../data/chips';

export interface Ressenti { id: string; mot: string }
export interface Question { id: string; titre: string; court: string; question: string; couleur: string; mots: Ressenti[] }

const mots = (liste: Record<string, string>): Ressenti[] => Object.entries(liste).map(([id, mot]) => ({ id, mot }));

/**
 * Les ressentis de `data/chips.ts`, rangés en quatre questions. Seuls les mots affichés sont écrits ici :
 * les effets et les identifiants restent ceux du catalogue.
 */
export const QUESTIONS: Question[] = [
  {
    id: 'corps', titre: 'Ton corps', court: 'Corps', question: 'Et ton corps, ce matin ?', couleur: '#A8000C',
    mots: mots({
      fatiguee: 'fatigué·e', reposee: 'reposé·e', malade: 'malade', active: 'actif·ve', bloquee_au_lit: 'bloqué·e au lit',
      vigoureuse: 'vigoureux·se', revigoree: 'revigoré·e', plein_denergie: 'plein·e d’énergie', tendue: 'tendu·e',
      endolorie: 'endolori·e', affamee: 'affamé·e', menstruation: 'règles', souffrante: 'j’ai mal', shutdown: 'shutdown',
      extenuee: 'exténué·e', rayonnante: 'rayonnant·e',
    }),
  },
  {
    id: 'tete', titre: 'Ta tête', court: 'Tête', question: 'Et dans ta tête ?', couleur: '#6A4BB0',
    mots: mots({
      brouillard_mentale: 'brouillard mental', procrastination: 'procrastination', motivee: 'motivé·e', confiante: 'confiant·e',
      fiere: 'fier·ère', inspiree: 'inspiré·e', distraite: 'distrait·e', indecise: 'indécis·e', hyperfocalisee: 'hyperfocus',
      depersonnalisee: 'loin de moi-même',
    }),
  },
  {
    id: 'coeur', titre: 'Ton cœur', court: 'Cœur', question: 'Et ton cœur ?', couleur: '#A92A72',
    mots: mots({
      en_colere: 'en colère', apaisee: 'apaisé·e', triste: 'triste', meurtrie: 'meurtri·e', euphorique: 'euphorique',
      heureuse: 'heureux·se', legere: 'léger·ère', anxieuse: 'anxieux·se', degoutee: 'dégoûté·e', sous_le_choc: 'sous le choc',
      crise_panique: 'crise de panique', vide: 'vide', idee_noire: 'idées noires',
    }),
  },
  {
    id: 'autour', titre: 'Autour de toi', court: 'Autour', question: 'Et autour de toi ?', couleur: '#3B7327',
    mots: mots({
      examen_deadline: 'examen ou deadline', conflit_relationnel: 'conflit', deuil_recent: 'deuil récent',
      surcharge_sensorielle: 'surcharge sensorielle', stress_financier: 'stress d’argent', proche_affecte: 'un proche va mal',
      reussite: 'réussite', bonne_routine: 'bonne routine', environnement_calme: 'environnement calme',
      soutien_recu: 'soutien reçu', vacance_reposante: 'vacances reposantes',
    }),
  },
];

/** Ouvre tout de suite l'aide : ce mot ne se range jamais dans le bento. */
export const MOT_AIDE = 'idee_noire';

export const NUITS: { id: SleepAnswer; mot: string }[] = SLEEP_OPTIONS.map(({ key }) => ({
  id: key,
  mot: { pas_du_tout: 'Pas du tout reposante', mauvaise: 'Mauvaise', correct: 'Correcte', plutot: 'Plutôt bonne', tres: 'Très reposante' }[key],
}));

/** La phrase sous le nombre de bonbons. */
export function phraseDuMatin(choisis: string[], peu: boolean) {
  const a = (...ids: string[]) => ids.some(id => choisis.includes(id));
  if (a('extenuee')) return 'Aujourd’hui, que du tout doux. Le reste attendra.';
  if (a('crise_panique', 'shutdown', 'depersonnalisee', 'vide')) return 'Rien ne presse. D’abord, un endroit calme et du temps.';
  if (a('hyperfocalisee', 'rayonnante', 'euphorique')) return 'Belle énergie ! Pense à faire une pause de temps en temps.';
  return peu ? 'On y va doucement.' : 'À ton rythme.';
}
