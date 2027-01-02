import type { CompanionKey } from '../store/useStore';
import type { SleepAnswer } from './chips';

// Ce que les ressentis du matin changent : la phrase du compagnon et le choix des quêtes.
// Les phrases ne parlent ni de nourriture, ni d'un nombre de quêtes, et ne promettent rien.

/** Sous un groupe : la phrase de chaque compagnon, puis les quêtes. Le premier groupe trouvé parle. */
interface Groupe {
  id: string;
  ressentis: string[];
  phrases: Record<CompanionKey, string>;
  /** Les quêtes qui passent devant, dans l'ordre, et celles qu'on ne propose pas ce jour-là. */
  devant: number[];
  sauf: number[];
  /** Les missions et les routines arrivent en version mini. */
  mini?: boolean;
  /** Écrit sous les quêtes de `devant`. */
  pourquoi: string;
  /** Un jour qui porte : ne compte que si rien d'autre ne pèse. */
  porte?: boolean;
}

const GROUPES: Groupe[] = [
  {
    id: 'alerte', ressentis: ['crise_panique', 'sous_le_choc', 'depersonnalisee', 'shutdown'],
    phrases: {
      cherry: 'On met tout en pause. Tu n’as rien à prouver aujourd’hui, à personne.',
      berry: 'Ton corps est en alerte. On s’occupe de ça d’abord, le reste attendra.',
      memelou: 'Hé, je reste tout près. On ne fait rien de grand, on se pose.',
      malika: 'tout peut attendre. pose-toi quelque part de calme, le temps qu’il faudra.',
      mure: 'La Mure garde la porte. Personne n’entre, pas même la liste de choses à faire.',
      olive: 'tu n’as rien à faire pour l’instant. être là, c’est assez.',
      aline: 'Et si la seule question du matin, c’était : où est-ce que tu serais bien ?',
      aki: 'On se pose. Un point d’appui, puis on verra.',
    },
    devant: [44, 42, 41, 46], sauf: [20, 31, 32, 30, 23, 21, 19, 33, 18], mini: true,
    pourquoi: 'D’abord, un point d’appui. Rien ne presse.',
  },
  {
    id: 'epuise', ressentis: ['extenuee', 'bloquee_au_lit'],
    phrases: {
      cherry: 'Un corps à plat, ça ne se discute pas. Aujourd’hui, le repos passe avant tout.',
      berry: 'Les réserves sont vides, c’est un fait. Le plan du jour, c’est récupérer.',
      memelou: 'Oh là là, toi tu as besoin de couette ! On garde tout tout doux aujourd’hui.',
      malika: 'le lit n’est pas une défaite. c’est parfois l’endroit d’où l’on repart.',
      mure: 'Ordre de la Mure : la couette est réquisitionnée jusqu’à nouvel ordre.',
      olive: 'tu n’as pas à te lever pour que cette journée compte.',
      aline: 'Et si on imaginait une journée entière faite pour être allongé·e ?',
      aki: 'Y’a pas grand-chose dans le réservoir. On fait avec, sans forcer.',
    },
    devant: [9, 7, 46, 3], sauf: [21, 33, 30, 23, 19, 32, 27], mini: true,
    pourquoi: 'Tu peux la faire sans te lever, ou presque.',
  },
  {
    id: 'sens', ressentis: ['surcharge_sensorielle'],
    phrases: {
      cherry: 'Trop de bruit, trop de tout. On coupe ce qu’on peut, et tant pis pour le reste.',
      berry: 'Trop d’informations arrivent en même temps. On en enlève avant d’ajouter quoi que ce soit.',
      memelou: 'Chut… je parle tout bas. D’abord du calme, ensuite on verra.',
      malika: 'baissons la lumière, laissons le silence s’installer. le monde peut parler moins fort.',
      mure: 'Mission discrète : bouclier contre le bruit, lumières au minimum. Chut.',
      olive: 'tout est un peu trop fort ce matin. tu as le droit de baisser le volume.',
      aline: 'De tous ces bruits, lequel on enlève en premier ?',
      aki: 'Trop de monde dans les oreilles. On se met au calme, tranquille.',
    },
    devant: [40, 41, 42], sauf: [30, 23, 19, 20, 33], pourquoi: 'D’abord, moins de bruit autour de toi.',
  },
  {
    id: 'douleur', ressentis: ['souffrante', 'malade', 'menstruation'],
    phrases: {
      cherry: 'Quand le corps va mal, tenir est déjà un travail. Tu as le droit d’en faire moins.',
      berry: 'Ton corps dépense de l’énergie à tenir. J’en tiens compte : on allège.',
      memelou: 'Oh, ton corps en bave aujourd’hui… On le chouchoute, tout doucement !',
      malika: 'ton corps parle fort ce matin. écoutons-le, sans le presser.',
      mure: 'Le corps fait grève ? La Mure soutient le mouvement. On allège tout.',
      olive: 'tu n’as pas à faire comme si ton corps allait bien.',
      aline: 'Qu’est-ce qui ferait un tout petit peu de bien à ton corps, là ? On part de ça.',
      aki: 'Quand le corps tire, on ajuste. C’est pas moins bien, c’est autrement.',
    },
    devant: [7, 46, 2], sauf: [21, 33, 30, 35], mini: true, pourquoi: 'Ton corps travaille déjà beaucoup.',
  },
  {
    id: 'peine', ressentis: ['idee_noire', 'deuil_recent', 'meurtrie', 'triste', 'vide', 'proche_affecte'],
    phrases: {
      cherry: 'Ton cœur porte quelque chose de lourd. Ce serait injuste de te demander plus.',
      berry: 'Ce que tu ressens est réel, et ça prend de la place. On prévoit moins.',
      memelou: 'Viens là. Pas besoin de sourire avec moi, je reste quand même.',
      malika: 'le cœur est lourd ce matin. on va doucement, sans chercher à le consoler trop vite.',
      mure: 'Pas de blague ce matin. Enfin si, une petite, si tu veux. Sinon, je reste à côté.',
      olive: 'tu peux être triste ici. personne ne te demande d’aller mieux tout de suite.',
      aline: 'Si ta peine avait une météo, ce serait laquelle ? On s’habille pour ce temps-là.',
      aki: 'C’est lourd, ce matin. On le porte pas tout seul, et on avance pas vite.',
    },
    devant: [46, 3, 43], sauf: [23, 32, 21, 33], pourquoi: 'Quelque chose de doux, sans rien attendre de toi.',
  },
  {
    id: 'inquiet', ressentis: ['anxieuse', 'examen_deadline', 'stress_financier', 'tendue'],
    phrases: {
      cherry: 'Ta tête a déjà vécu dix catastrophes ce matin. On revient à une seule chose, ici.',
      berry: 'Ton inquiétude est réelle, mais elle n’a pas toutes les réponses. Une chose à la fois.',
      memelou: 'Ça s’agite là-dedans, hein ? On souffle un coup, et on commence par tout petit !',
      malika: 'l’esprit court devant. laissons-le revenir, un souffle après l’autre.',
      mure: 'Alerte : cerveau en train d’écrire un film catastrophe. On coupe au montage.',
      olive: 'tu n’as pas à tout prévoir ce matin.',
      aline: 'Et si, pour une fois, on imaginait que ça se passe à peu près bien ?',
      aki: 'On regarde pas toute la montagne. Juste ce qu’y a devant.',
    },
    devant: [44, 45, 39, 37], sauf: [20, 23, 31], pourquoi: 'Une petite chose finie peut aider à se poser.',
  },
  {
    id: 'colere', ressentis: ['en_colere', 'conflit_relationnel', 'degoutee'],
    phrases: {
      cherry: 'Si ça te met en colère, c’est que ça compte. On lui trouve une sortie qui ne te coûte pas trop.',
      berry: 'Quelque chose a dépassé ta limite. Rien ne t’oblige à répondre aujourd’hui.',
      memelou: 'Grrr, je suis dans ton camp ! On secoue tout ça, et après on souffle.',
      malika: 'la colère garde quelque chose de précieux. laissons-la se poser avant de lui répondre.',
      mure: 'Autorisation officielle de râler. La Mure tient le tampon.',
      olive: 'tu as le droit d’être en colère, même sans raison bien rangée.',
      aline: 'Si ta colère voulait défendre quelque chose, ce serait quoi ?',
      aki: 'Ça chauffe. On laisse retomber avant de décider quoi que ce soit.',
    },
    devant: [45, 3, 43], sauf: [16, 20, 23], pourquoi: 'De quoi laisser sortir, sans rien décider.',
  },
  {
    id: 'brouillard', ressentis: ['brouillard_mentale', 'indecise', 'distraite'],
    phrases: {
      cherry: 'Pas de décision compliquée aujourd’hui. On prend ce qui ne demande pas de réfléchir.',
      berry: 'Ta tête tourne au ralenti. J’ai écarté les papiers et les rendez-vous de mes propositions.',
      memelou: 'Oh, ça flotte là-haut ! Pas grave, on suit juste le premier petit caillou.',
      malika: 'il y a de la brume ce matin. on marche lentement, et on ne cherche pas l’horizon.',
      mure: 'Brouillard épais détecté. Vitesse conseillée : celle de l’escargot.',
      olive: 'si les idées ne viennent pas, laisse-les. les gestes simples suffisent.',
      aline: 'Et si aujourd’hui on ne choisissait rien ? On prend ce qui est le plus près.',
      aki: 'Tête embrumée, gestes simples. Ça ira comme ça.',
    },
    devant: [39, 37, 38], sauf: [32, 31, 18, 30], mini: true, pourquoi: 'Rien à décider, juste un geste.',
  },
  {
    id: 'demarrer', ressentis: ['procrastination'],
    phrases: {
      cherry: 'Ce n’est pas de la flemme, démarrer est parfois la partie la plus dure. On vise juste le début.',
      berry: 'Commencer coûte plus cher que continuer. On réduit donc le premier pas.',
      memelou: 'Juste le tout tout petit début, promis ! Et si tu t’arrêtes après, ça me va !',
      malika: 'on n’écrit jamais le livre d’abord. on ouvre le carnet, et c’est déjà beaucoup.',
      mure: 'Plan secret : on fait semblant de commencer. La tâche ne se doutera de rien.',
      olive: 'tu peux commencer et t’arrêter. ça compte aussi.',
      aline: 'Expérience du jour : deux minutes, puis tu décides. On essaie ?',
      aki: 'On pose les mains dessus, c’est tout. La suite, on verra.',
    },
    devant: [16, 34, 36, 29, 17], sauf: [], mini: true, pourquoi: 'Juste le début. Tu peux t’arrêter après.',
  },
  {
    id: 'fatigue', ressentis: ['fatiguee'],
    phrases: {
      cherry: 'La fatigue n’est pas un défaut de caractère. On range l’ambition jusqu’à demain.',
      berry: 'Tu pars avec moins que d’habitude. On prévoit moins, c’est juste logique.',
      memelou: 'Mode tout doux activé ! Même les melons font la sieste, tu sais.',
      malika: 'la fatigue demande de la lenteur. offrons-lui une matinée sans hâte.',
      mure: 'Batterie faible. La Mure confisque les projets héroïques.',
      olive: 'tu peux être fatigué·e sans devoir l’expliquer.',
      aline: 'Et si on cherchait la façon la plus paresseuse de passer une bonne journée ?',
      aki: 'Petites réserves, petit rythme. Ça marche aussi.',
    },
    devant: [7, 2, 1], sauf: [33, 21], mini: true, pourquoi: 'Pour en garder un peu jusqu’à ce soir.',
  },
  {
    id: 'plein', ressentis: ['hyperfocalisee', 'euphorique', 'rayonnante'], porte: true,
    phrases: {
      cherry: 'Ça pétille, profite ! Mais ton corps aussi a droit à ses pauses.',
      berry: 'Beaucoup d’énergie ce matin. Elle a une fin, même si ça ne se sent pas encore.',
      memelou: 'Waouh, quelle énergie !! On en garde un petit bout pour ce soir ?',
      malika: 'quelle belle lumière ce matin. gardons-en un peu pour le soir.',
      mure: 'Moteur à fond ! La Mure installe quand même des freins, on ne sait jamais.',
      olive: 'c’est bon de te voir comme ça. tu n’as pas à tout utiliser aujourd’hui.',
      aline: 'Tu pourrais tout essayer ! Et si tu choisissais juste ce qui t’amuse le plus ?',
      aki: 'Ça roule fort. On pense à s’arrêter avant d’être à sec.',
    },
    devant: [7, 14], sauf: [33], pourquoi: 'Une vraie coupure, même quand tout va vite.',
  },
  {
    id: 'elan', ressentis: ['motivee', 'reposee', 'plein_denergie', 'active', 'confiante', 'inspiree', 'vacance_reposante'], porte: true,
    phrases: {
      cherry: 'Bonne énergie ce matin ! On s’attaque à une chose qui traîne, pas à toutes.',
      berry: 'Les conditions sont bonnes. Choisis une chose qui compte, et garde une marge.',
      memelou: 'Oh, belle énergie !! On en met un peu de côté pour ce soir ?',
      malika: 'le jour s’ouvre bien. avance d’un pas tranquille, sans vouloir tout cueillir.',
      mure: 'Conditions idéales pour une mission ! Une à la fois, ordre de la Mure.',
      olive: 'tu te sens bien, et ça n’a pas besoin de servir à quelque chose.',
      aline: 'Qu’est-ce que tu repousses, et qui serait presque facile aujourd’hui ?',
      aki: 'Y’a du souffle ce matin. On en fait un peu, on en garde un peu.',
    },
    devant: [29, 36, 16, 34, 31], sauf: [], pourquoi: 'C’est un bon jour pour elle. Garde un peu de réserve.',
  },
  {
    id: 'doux', ressentis: ['heureuse', 'apaisee', 'fiere', 'reussite', 'bonne_routine', 'environnement_calme', 'soutien_recu'], porte: true,
    phrases: {
      cherry: 'Quelque chose va bien ce matin. Tu as le droit d’en profiter sans te justifier.',
      berry: 'Il y a du positif, et il est réel. Note-le quelque part, il pourra resservir.',
      memelou: 'Oh, ça me fait trop plaisir !! Garde-le bien au chaud, ce moment !',
      malika: 'il y a de la douceur ce matin. reste un peu dedans.',
      mure: 'Bonne humeur confirmée par la Mure. Aucun complot à signaler.',
      olive: 'ça va, et c’est très bien comme ça. rien à ajouter.',
      aline: 'Tiens, qu’est-ce qui a rendu ce matin un peu plus facile ?',
      aki: 'Bon matin. On reste sur ce rythme-là, tranquille.',
    },
    devant: [43, 3], sauf: [], pourquoi: 'Pour faire durer ce qui va bien.',
  },
];

const MAUVAISE_NUIT: Record<CompanionKey, string> = {
  cherry: 'Mal dormir, ça change tout. On demande moins à cette journée.',
  berry: 'La nuit a peu rechargé tes réserves. On compte avec ça.',
  memelou: 'Oh non, la nuit a été nulle… On y va mollo, d’accord ?',
  malika: 'la nuit n’a pas tenu ses promesses. que la journée soit plus tendre.',
  mure: 'La nuit a triché. La Mure refuse le score et propose un jour tranquille.',
  olive: 'tu as mal dormi. ça suffit comme raison pour ralentir.',
  aline: 'Et si aujourd’hui comptait comme une demi-journée ?',
  aki: 'Mauvaise nuit, on part de plus loin. On ira moins vite, c’est tout.',
};

/** Un jour sans rien de particulier : la phrase change d'un jour à l'autre. */
const ORDINAIRE: Record<CompanionKey, string[]> = {
  cherry: ['Un jour normal, ça a de la valeur aussi. On commence par quoi ?', 'Choisis ce qui compte pour toi, pas ce qui ferait bien.'],
  berry: ['Rien d’urgent à signaler. Une première chose, puis on ajuste.', 'Voilà ce que tu as pour aujourd’hui. Pas besoin de tout utiliser.'],
  memelou: ['Coucou toi ! On fait un petit truc, et après on souffle ?', 'Prêt·e ? Pas prêt·e ? Les deux me vont, je suis là !'],
  malika: ['un matin tout simple. il n’a pas besoin d’être extraordinaire.', 'prends le premier pas qui vient, les autres suivront ou non.'],
  mure: ['Rien à signaler. C’est louche, mais on prend.', 'La Mure a vérifié sous le lit : aucun monstre avant ta première quête.'],
  olive: ['une journée comme une autre. tu n’as rien à réussir.', 'commence quand tu veux. ou plus tard.'],
  aline: ['Et si on commençait par la fin de la liste, juste pour voir ?', 'Quelle est la chose la plus intéressante d’aujourd’hui ? Même minuscule.'],
  aki: ['On prend la journée comme elle vient.', 'Une chose, puis une autre. Pas plus compliqué.'],
};

/** Les groupes du jour. Un ressenti qui pèse passe toujours avant un ressenti qui porte. */
function groupesDe(ressentis: string[]) {
  const la = GROUPES.filter(g => g.ressentis.some(r => ressentis.includes(r)));
  const pesent = la.filter(g => !g.porte);
  return pesent.length ? pesent : la;
}

/** Ce que dit le compagnon quand le bocal est rempli. */
export function phraseDuMatin(compagnon: CompanionKey, ressentis: string[], nuit: SleepAnswer | null, jour = new Date().getDate()) {
  const [groupe] = groupesDe(ressentis);
  if (groupe) return groupe.phrases[compagnon];
  if (nuit === 'pas_du_tout' || nuit === 'mauvaise') return MAUVAISE_NUIT[compagnon];
  const phrases = ORDINAIRE[compagnon];
  return phrases[jour % phrases.length];
}

export interface ChoixDuJour { devant: { id: number; pourquoi: string }[]; sauf: number[]; mini: boolean }

/**
 * Les quêtes à mettre devant et à laisser de côté. Chaque groupe donne à son tour, pour que
 * deux ressentis comptent tous les deux. Ce qu'un groupe écarte n'est jamais mis devant par un autre.
 */
export function choixDuJour(ressentis: string[]): ChoixDuJour {
  const la = groupesDe(ressentis);
  const sauf = [...new Set(la.flatMap(g => g.sauf))];
  const devant: ChoixDuJour['devant'] = [];
  for (let rang = 0; rang < 5; rang++) {
    for (const g of la) {
      const id = g.devant[rang];
      if (id !== undefined && !sauf.includes(id) && !devant.some(d => d.id === id)) devant.push({ id, pourquoi: g.pourquoi });
    }
  }
  return { devant, sauf, mini: la.some(g => !!g.mini) };
}
