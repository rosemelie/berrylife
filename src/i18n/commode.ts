import { AppLanguage, BonbonVocabulary, Moment, useStore } from '../store/useStore';

interface Textes {
  /** Le titre, rien à faire, questionnaire pas encore rempli. */
  prochaine: [string, string, string];
  compte: [string, string];
  demain: [string, string];
  conseils: [string, string];
  unAutre: string;
  /** Un conseil : titre, texte, source. Le texte reste court, pour quelqu'un de très fatigué. */
  faits: [string, string, string][];
  aPeuPres: (combien: string) => string;
  moments: Record<Moment, string>;
  question: string;
  aide: string;
  /** Une fois des quêtes posées : ce que veulent dire les bonbons. */
  aideBonbons: string;
  choisir: string;
  autres: (n: number) => string;
  autresRessentis: string;
  ajouterNuit: string;
  enleverNuit: string;
  pret: string;
  remplis: string;
  aujourdhuiPlutot: string;
  /** « Pour dimanche 3 janvier ». */
  pourLe: string;
  bon: string;
  uneQuete: string;
  /** Pourquoi ce nombre : ce qu'il reste ce soir, et ce que la nuit rend. */
  pourquoi: (reste: number, demain: number) => string;
  ilRestera: (combien: string) => string;
  pasEncore: string;
  faireLePoint: string;
  maNuit: string;
  jeCommence: string;
  doucement: string;
  /** Le calcul du matin, en deux étapes : la place, puis ce qu'il y a dedans. */
  laPlace: string;
  dHabitude: string;
  mesRessentis: string;
  aujourdhui: string;
  places: (n: number) => string;
  dedans: string;
  restait: string;
  tropPlein: (total: number, places: number) => string;
  voirRessentis: string;
  cacherRessentis: string;
  jamaisMoins: (n: number) => string;
  jamaisPlus: (n: number) => string;
  virgule: string;
  petitBocal: string;
  grandBocal: string;
  bonbons: Record<BonbonVocabulary, [string, string]>;
}

/** Les tiroirs de la commode, sur l'accueil. */
export const TEXTE_COMMODE: Record<AppLanguage, Textes> = {
  fr: {
    prochaine: ['Ma prochaine quête', 'Rien à faire pour le moment', 'D’abord, le questionnaire'],
    compte: ['D’où vient mon énergie', 'Ce qui a joué ce matin'], demain: ['Ma journée de demain', 'Ce que je veux faire'],
    conseils: ['Conseils', 'Bon à savoir'], unAutre: 'Un autre',
    faits: [
      ['La dette de sommeil', 'Le sommeil qui manque s’ajoute, nuit après nuit.', 'Van Dongen, 2003'],
      ['On ne la sent pas toujours', 'L’attention peut beaucoup baisser, même si la fatigue paraît légère.', 'Van Dongen, 2003'],
      ['Une longue nuit aide', 'Mais il en faut parfois plusieurs pour récupérer.', 'Banks, 2010'],
      ['La petite sieste', '5 à 20 minutes, entre 12\u00A0h et 15\u00A0h. Avec un réveil.', 'Ameli'],
      ['La lumière du matin', 'Voir le jour au réveil aide à garder un rythme.', 'Ameli'],
      ['Café et thé', 'Après 14\u00A0h, ils peuvent gêner le sommeil.', 'Ameli'],
      ['TDAH, autisme et sommeil', 'Mal dormir est plus fréquent. Un médecin peut aider.', 'Méta-analyse, 2022'],
      ['Un verre d’eau', 'Manquer un peu d’eau peut fatiguer.', 'Université du Connecticut, 2012'],
      ['Dire quand', '«\u00A0Après le repas, je lave un bol\u00A0» aide plus que «\u00A0il faut faire la vaisselle\u00A0».', 'Gollwitzer, 2006'],
    ],
    aPeuPres: q => `À peu près ${q}`,
    moments: { matin: 'Matin', apresMidi: 'Après-midi', soir: 'Soir', nuit: 'Nuit' },
    question: 'Tu veux faire quoi demain\u00A0?', aide: 'Touche une cuillère pour choisir.', aideBonbons: 'Plus la cuillère est pleine, plus ça prend d’énergie.',
    choisir: 'Choisir', autres: n => (n > 1 ? `et ${n} autres` : 'et 1 autre'), autresRessentis: 'Autres ressentis',
    ajouterNuit: '+ Nuit', enleverNuit: 'Enlever la nuit', pret: 'C’est prêt', remplis: 'Remplis pour moi', aujourdhuiPlutot: 'Mettre dans ma liste d’aujourd’hui', pourLe: 'Pour',
    bon: 'C’est bon', uneQuete: '+ Une quête',
    pourquoi: (r, d) => `Il t’en reste ${r}. La nuit devrait en rendre ${d - r}.`,
    ilRestera: q => `Après tes quêtes\u00A0: ${q}`,
    pasEncore: 'Pas encore de réponse ce matin', faireLePoint: 'Faire le questionnaire', maNuit: 'Ma nuit', jeCommence: 'Je commence avec', doucement: 'doucement',
    laPlace: 'La place dans mon bocal', dHabitude: 'D’habitude', mesRessentis: 'Mes ressentis', aujourdhui: 'Aujourd’hui', places: n => (n > 1 ? `${n} places` : `${n} place`),
    dedans: 'Ce que je mets dedans', restait: 'Reste de la dernière journée', tropPlein: (q, n) => `Ça fait ${q}, mais le bocal a ${n} ${n > 1 ? 'places' : 'place'} aujourd’hui.`,
    voirRessentis: 'Voir mes ressentis', cacherRessentis: 'Cacher mes ressentis', jamaisMoins: n => `Le bocal garde toujours au moins ${n} ${n > 1 ? 'places' : 'place'}.`, jamaisPlus: n => `Le bocal ne dépasse jamais ${n} places.`, virgule: ',',
    petitBocal: 'petit bocal', grandBocal: 'grand bocal',
    bonbons: { bonbons: ['bonbon', 'bonbons'], etoiles: ['étoile', 'étoiles'] },
  },
  en: {
    prochaine: ['My next quest', 'Nothing to do for now', 'First, the check-in'],
    compte: ['Where my energy comes from', 'What counted this morning'], demain: ['My day tomorrow', 'What I want to do'],
    conseils: ['Tips', 'Good to know'], unAutre: 'Another one',
    faits: [
      ['Sleep debt', 'Missed sleep adds up, night after night.', 'Van Dongen, 2003'],
      ['You may not feel it', 'Attention can drop a lot, even when tiredness feels mild.', 'Van Dongen, 2003'],
      ['A long night helps', 'But it can take several to recover.', 'Banks, 2010'],
      ['The short nap', '5 to 20 minutes, between noon and 3\u00A0pm. With an alarm.', 'Ameli'],
      ['Morning light', 'Seeing daylight when you wake helps keep a rhythm.', 'Ameli'],
      ['Coffee and tea', 'After 2\u00A0pm, they can get in the way of sleep.', 'Ameli'],
      ['ADHD, autism and sleep', 'Sleeping badly is more common. A doctor can help.', 'Meta-analysis, 2022'],
      ['A glass of water', 'Being a little short of water can make you tired.', 'University of Connecticut, 2012'],
      ['Say when', '“After lunch, I wash one bowl” helps more than “I have to do the dishes”.', 'Gollwitzer, 2006'],
    ],
    aPeuPres: q => `About ${q}`,
    moments: { matin: 'Morning', apresMidi: 'Afternoon', soir: 'Evening', nuit: 'Night' },
    question: 'What do you want to do tomorrow?', aide: 'Tap a spoon to choose.', aideBonbons: 'The fuller the spoon, the more energy it takes.',
    choisir: 'Choose', autres: n => `and ${n} more`, autresRessentis: 'Other feelings',
    ajouterNuit: '+ Night', enleverNuit: 'Remove night', pret: 'All set', remplis: 'Fill it for me', aujourdhuiPlutot: 'Move to today’s list', pourLe: 'For',
    bon: 'Done', uneQuete: '+ A quest',
    pourquoi: (r, d) => `${r} left. The night should give back ${d - r}.`,
    ilRestera: q => `After your quests: ${q}`,
    pasEncore: 'No answer yet this morning', faireLePoint: 'Check in', maNuit: 'My night', jeCommence: 'I start with', doucement: 'gently',
    laPlace: 'Room in my jar', dHabitude: 'Usually', mesRessentis: 'My feelings', aujourdhui: 'Today', places: n => (n > 1 ? `${n} spots` : `${n} spot`),
    dedans: 'What I put in it', restait: 'Left from the last day', tropPlein: (q, n) => `That makes ${q}, but the jar has ${n} ${n > 1 ? 'spots' : 'spot'} today.`,
    voirRessentis: 'See my feelings', cacherRessentis: 'Hide my feelings', jamaisMoins: n => `The jar always keeps at least ${n} ${n > 1 ? 'spots' : 'spot'}.`, jamaisPlus: n => `The jar never goes over ${n} spots.`, virgule: '.',
    petitBocal: 'small jar', grandBocal: 'big jar',
    bonbons: { bonbons: ['candy', 'candies'], etoiles: ['star', 'stars'] },
  },
  es: {
    prochaine: ['Mi próxima misión', 'Nada que hacer por ahora', 'Primero, el balance'],
    compte: ['De dónde viene mi energía', 'Lo que influyó esta mañana'], demain: ['Mi día de mañana', 'Lo que quiero hacer'],
    conseils: ['Consejos', 'Es bueno saberlo'], unAutre: 'Otro',
    faits: [
      ['La deuda de sueño', 'El sueño que falta se suma, noche tras noche.', 'Van Dongen, 2003'],
      ['No siempre se nota', 'La atención puede bajar mucho, aunque el cansancio parezca leve.', 'Van Dongen, 2003'],
      ['Una noche larga ayuda', 'Pero a veces hacen falta varias para recuperarse.', 'Banks, 2010'],
      ['La siesta corta', 'De 5 a 20 minutos, entre las 12 y las 15. Con alarma.', 'Ameli'],
      ['La luz de la mañana', 'Ver la luz del día al despertar ayuda a mantener un ritmo.', 'Ameli'],
      ['Café y té', 'Después de las 14, pueden molestar el sueño.', 'Ameli'],
      ['TDAH, autismo y sueño', 'Dormir mal es más frecuente. Un médico puede ayudar.', 'Metaanálisis, 2022'],
      ['Un vaso de agua', 'Que falte un poco de agua puede cansar.', 'Universidad de Connecticut, 2012'],
      ['Decir cuándo', '«Después de comer, lavo un bol» ayuda más que «tengo que fregar los platos».', 'Gollwitzer, 2006'],
    ],
    aPeuPres: q => `Más o menos ${q}`,
    moments: { matin: 'Mañana', apresMidi: 'Tarde', soir: 'Noche', nuit: 'Madrugada' },
    question: '¿Qué quieres hacer mañana?', aide: 'Toca una cuchara para elegir.', aideBonbons: 'Cuanto más llena está la cuchara, más energía cuesta.',
    choisir: 'Elegir', autres: n => `y ${n} más`, autresRessentis: 'Otras sensaciones',
    ajouterNuit: '+ Madrugada', enleverNuit: 'Quitar la madrugada', pret: 'Listo', remplis: 'Rellena por mí', aujourdhuiPlutot: 'Pasar a mi lista de hoy', pourLe: 'Para el',
    bon: 'Vale', uneQuete: '+ Una misión',
    pourquoi: (r, d) => `Te quedan ${r}. La noche debería devolver ${d - r}.`,
    ilRestera: q => `Después de tus misiones: ${q}`,
    pasEncore: 'Aún sin respuesta esta mañana', faireLePoint: 'Hacer balance', maNuit: 'Mi noche', jeCommence: 'Empiezo con', doucement: 'con calma',
    laPlace: 'El sitio en mi tarro', dHabitude: 'Normalmente', mesRessentis: 'Lo que siento', aujourdhui: 'Hoy', places: n => (n > 1 ? `${n} huecos` : `${n} hueco`),
    dedans: 'Lo que pongo dentro', restait: 'Lo que quedaba del último día', tropPlein: (q, n) => `Son ${q}, pero hoy el tarro tiene ${n} ${n > 1 ? 'huecos' : 'hueco'}.`,
    voirRessentis: 'Ver lo que siento', cacherRessentis: 'Ocultar lo que siento', jamaisMoins: n => `El tarro siempre guarda al menos ${n} ${n > 1 ? 'huecos' : 'hueco'}.`, jamaisPlus: n => `El tarro nunca pasa de ${n} huecos.`, virgule: ',',
    petitBocal: 'tarro pequeño', grandBocal: 'tarro grande',
    bonbons: { bonbons: ['caramelo', 'caramelos'], etoiles: ['estrella', 'estrellas'] },
  },
};

export function useTexteCommode() {
  const langue = useStore(s => s.appLanguage);
  const mots = useStore(s => s.bonbonVocabulary);
  const t = TEXTE_COMMODE[langue] ?? TEXTE_COMMODE.fr;
  /** Le jour en toutes lettres : après minuit, « demain » prête à confusion. */
  const jourLong = (iso: string) => { const [a, m, j] = iso.split('-').map(Number); return `${t.pourLe} ${new Date(a, m - 1, j).toLocaleDateString(langue, { weekday: 'long', day: 'numeric', month: 'long' })}`; };
  return { t, jourLong, compter: (n: number) => `${String(n).replace('-', '−')} ${t.bonbons[mots][Math.abs(n) > 1 ? 1 : 0]}` };
}
