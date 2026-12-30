import { Icone } from './dessins';
import type { NomPartie } from './pages';

/** Les sept lignes du plan, dans l'ordre. `question` : ce que dit Duvet, si ce n'est pas `prompt`. */
export const PARTIES: { id: NomPartie; nom: string; icone: Icone; question?: string }[] = [
  { id: 'signes', nom: 'Mes signes', icone: 'signes', question: 'À quoi tu vois que\nça devient difficile ?' },
  { id: 'seule', nom: 'Ce que je peux faire tout de suite', icone: 'tout-de-suite' },
  { id: 'pas_aide', nom: 'Ce qui ne m’aide pas', icone: 'aide-pas' },
  { id: 'personnes', nom: 'Mes personnes de confiance', icone: 'personnes', question: 'À qui je peux écrire ou téléphoner, même juste pour parler d’autre chose.' },
  { id: 'professionnels', nom: 'Mes professionnels', icone: 'pros', question: 'Médecin, psy, infirmier·ère scolaire, service d’écoute…' },
  { id: 'lieux', nom: 'Mes lieux et activités', icone: 'lieux' },
  { id: 'securite', nom: 'Me sentir en sécurité chez moi', icone: 'securite' },
];

/**
 * Un texte plus court, seulement à l'écran. C'est toujours la phrase entière de `options` qui est
 * enregistrée : la changer ferait perdre les réponses des plans déjà remplis.
 */
export const COURTS: Record<string, string> = {
  "Je n'arrive plus à dormir / je dors trop": 'Je dors trop, ou plus assez',
  "Je m'isole, j'évite les gens": 'Je m’isole',
  "Je rumine, je n'arrête pas de penser à la même chose": 'Je pense toujours à la même chose',
  'Je ne mange plus normalement (trop ou plus assez)': 'Je mange trop, ou plus assez',
  'Je pleure facilement, ou au contraire je ne ressens plus rien': 'Je pleure facilement,\nou je ne ressens plus rien',
};
