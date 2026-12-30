/** Les parties du plan de crise qui ont leur page. */
export type NomPartie = 'signes' | 'seule' | 'pas_aide' | 'personnes' | 'professionnels' | 'lieux' | 'securite';
export type NomPage = 'entree' | 'aide' | 'plan' | 'respirer' | 'emotions' | 'dechirer' | 'dico' | NomPartie;
export type Aller = (page: NomPage) => void;
