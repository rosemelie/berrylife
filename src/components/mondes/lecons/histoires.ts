import type { CompanionKey } from '../../../store/useStore';

/** Le début de chaque leçon : une petite histoire, puis ce qu'on en apprend. */
export interface Histoire {
  qui: CompanionKey;
  /** Une phrase courte par élément. En Overstimulated, on les lit une à une. */
  recit: string[];
  apprend: string;
  /** D'où vient `apprend`, quand c'est un fait vérifié. */
  source: string;
}

export const HISTOIRES: Record<string, Histoire> = {
  'mon-bocal': {
    qui: 'berry',
    recit: [
      'Ce matin, Berry et Meme-lou se lèvent à la même heure.',
      'Meme-lou s’habille en chantant. Berry reste assise au bord du lit : s’habiller lui prend déjà un gros bout de sa journée.',
      'À midi, Meme-lou propose une balade. Berry a envie de dire oui. Elle regarde d’abord ce qu’il lui reste.',
    ],
    apprend: 'Le même geste ne coûte pas pareil à tout le monde, ni tous les jours. En 2003, Christine Miserandino l’a expliqué à une amie avec des cuillères, pour parler de son lupus. Ici, ce sont des bonbons.',
    source: 'C. Miserandino, « The Spoon Theory »',
  },
  'quand-il-baisse': {
    qui: 'mure',
    recit: [
      'D’habitude, Mure fait une blague toutes les trois phrases.',
      'Ce mardi, elle répond « oui », « non », « comme tu veux ». Elle dit que tout va bien, et elle le croit.',
      'Le soir, elle pleure pour une chaussette perdue. La chaussette n’y est pour rien : les signes étaient là depuis le matin.',
    ],
    apprend: 'Sentir ce qui se passe en soi n’est pas facile pour tout le monde. En réunissant 15 études, des chercheuses et chercheurs ont trouvé qu’environ une personne autiste sur deux a du mal à reconnaître ses émotions, contre une sur vingt chez les autres. Chercher des signes qui se voient peut aider.',
    source: 'Kinnaird et ses collègues, 2019',
  },
  'vide-ou-recharge': {
    qui: 'cherry',
    recit: [
      'Chérie rentre des cours. Elle s’allonge avec son téléphone, « juste dix minutes ».',
      'Une heure après, elle est toujours fatiguée, et en plus elle s’en veut.',
      'Le lendemain, elle regarde par la fenêtre avec son thé. Dix minutes aussi. Son bocal remonte un peu.',
    ],
    apprend: 'Une pause n’est pas toujours un repos. Dans une étude de 2019 avec 414 étudiant·es, une pause sur le téléphone aidait moins à récupérer qu’une pause sur papier ou sur ordinateur. Ça ne veut pas dire que ton téléphone est mauvais pour toi : c’est à toi de voir.',
    source: 'Kang et Kurtzberg, 2019',
  },
  'garder-des-bonbons': {
    qui: 'aki',
    recit: [
      'Dimanche, Aki se sent en forme. Entraînement, courses, soirée avec des amis : il dit oui à tout.',
      'Lundi, ça va encore. Mardi, ses bras refusent, et il ne fait plus rien pendant deux jours.',
      'Le dimanche d’après, il s’arrête après l’entraînement. Il lui en restait. C’était justement l’idée.',
    ],
    apprend: 'Le contrecoup peut arriver en retard. Dans l’encéphalomyélite myalgique, une maladie de la fatigue, il vient souvent 12 à 48 heures après l’effort. C’est pour ça qu’on conseille aux personnes concernées de rester dans leurs limites, même les bons jours.',
    source: 'NICE, recommandation NG206',
  },
  'petits-jours': {
    qui: 'olive',
    recit: [
      'Olive avait prévu de ranger, d’écrire et d’aller marcher.',
      'À quinze heures, il est toujours en pyjama. Il a bu de l’eau, il a ouvert la fenêtre, et c’est tout.',
      'Il ne barre pas sa liste. Il la tourne, et il écrit derrière : « aujourd’hui, c’était un petit jour ».',
    ],
    apprend: 'Un jour manqué n’efface pas les autres. Dans une étude de l’University College London sur les habitudes, rater une seule fois ne changeait presque rien à la suite.',
    source: 'University College London, 2009',
  },
};
