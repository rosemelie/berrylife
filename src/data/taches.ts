// Les tâches que la personne note le matin : leur taille, leur ordre et leur découpage.
import { ETAPES } from './quetes';

export interface Tache { nom: string; taille: 'petite' | 'moyenne' | 'grosse'; presse: boolean; /** Depuis combien de jours elle attend. */ reports?: number }
/** Ce que l'appli retient d'une tâche déjà notée : sa taille, ses étapes, et combien de fois. */
export interface Habitude { nom: string; taille: Tache['taille']; etapes?: string[]; fois: number }
export const cle = (nom: string) => nom.trim().toLowerCase();
export const tailleDe = (cout: number): Tache['taille'] => (cout <= 1 ? 'petite' : cout <= 3 ? 'moyenne' : 'grosse');

const PRESSE = /urgent|vite|aujourd|ce soir|demain|avant (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|le \d)|dernier d[ée]lai|deadline/;
const PETITE = /appel|message|sms|mail|r[ée]pondre|poubelle|payer|noter|envoyer/;
const GROSSE = /m[ée]nage|commission|dossier|d[ée]m[ée]nag|r[ée]vis|admin|imp[ôo]t|rapport|chambre|appartement|examen/;
/** D'après les mots écrits, et ce qui a déjà été noté. La personne peut toujours changer. */
export function deviner(nom: string, habitudes: Record<string, Habitude>) {
  const n = cle(nom);
  return { taille: habitudes[n]?.taille ?? (PETITE.test(n) ? 'petite' : GROSSE.test(n) ? 'grosse' : 'moyenne') as Tache['taille'], presse: PRESSE.test(n) };
}

export const TAILLES: { id: Tache['taille']; label: string; cout: number }[] = [
  { id: 'petite', label: 'Facile', cout: 1 },
  { id: 'moyenne', label: 'Moyen', cout: 3 },
  { id: 'grosse', label: 'Dur', cout: 5 },
];
export const coutDe = (t: Tache) => TAILLES.find(x => x.id === t.taille)!.cout;

// Un mot reconnu dans le nom donne des étapes adaptées. Le premier trouvé gagne.
const CONNUES: [RegExp, string[]][] = [
  [/vaisselle/, ETAPES[34]],
  [/lessive|machine|laver.*linge/, ETAPES[29]],
  [/linge|plier/, ETAPES[36]],
  [/course/, ETAPES[30]],
  [/rendez|rdv/, ETAPES[31]],
  [/appel|t[ée]l[ée]phon(er|e)\b/, ETAPES[20]],
  [/mail|message|sms|r[ée]pondre/, ETAPES[16]],
  [/dessin|commission|illustr|croquis/, ['Ouvrir ton dessin', 'Regarder ce qu’il reste à faire', 'Avancer sur une seule partie', 'Enregistrer et t’arrêter']],
  [/papier|admin|imp[ôo]t|formulaire|dossier|facture/, ['Sortir le papier ou ouvrir le site', 'Lire ce qu’on te demande', 'Remplir ce que tu sais', 'Noter ce qui manque']],
  [/m[ée]nage|ranger|nettoy|aspirateur|poubelle/, ['Choisir un seul coin', 'Jeter ce qui se jette', 'Remettre trois choses à leur place', 'Décider si tu continues']],
  [/travail|devoir|r[ée]vis|[ée]tude|cours\b|rapport/, ETAPES[18]],
];
const PAR_DEFAUT = ['Sortir ou ouvrir ce qu’il te faut', 'Faire le tout premier geste', 'Continuer cinq minutes', 'Décider : encore un peu, ou stop'];

export const etapesDe = (nom: string) => CONNUES.find(([mot]) => mot.test(nom.toLowerCase()))?.[1] ?? PAR_DEFAUT;

/** Le pressé d'abord, puis le plus petit : démarrer est souvent le plus dur. Chaque tâche dit pourquoi elle est là. */
export function ordonner(taches: Tache[], bonbons: number, heure = new Date().getHours()) {
  const triees = [...taches].sort((a, b) => Number(b.presse) - Number(a.presse) || coutDe(a) - coutDe(b));
  return triees.map((t, i) => ({
    ...t,
    pourquoi: (t.reports ?? 0) >= 2 ? `Elle attend depuis ${t.reports} jours. Fais seulement la première étape.`
      : /appel|rendez|rdv/.test(cle(t.nom)) && (heure >= 18 || heure < 8) ? 'À cette heure, c’est souvent fermé. Note juste quoi dire.'
      : coutDe(t) > bonbons ? 'Elle demande plus que ce qu’il te reste. Fais juste la première étape, ou garde-la.'
      : t.presse ? (i === 0 ? 'À faire aujourd’hui : commence par elle.' : 'À faire aujourd’hui : elle vient juste après.')
      : i === 0 ? 'La plus petite : pour démarrer.' : undefined,
  }));
}
