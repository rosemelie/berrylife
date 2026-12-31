import { AppLanguage, BonbonVocabulary, Moment, useStore } from '../store/useStore';

interface Textes {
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
  voirCalcul: string;
  cacherCalcul: string;
  bocalHabituel: string;
  totalEffets: string;
  tailleBocal: string;
  restait: string;
  nuitAjoute: string;
  depasse: string;
  petitBocal: string;
  grandBocal: string;
  bonbons: Record<BonbonVocabulary, [string, string]>;
}

/** Les tiroirs de la commode, sur l'accueil. */
export const TEXTE_COMMODE: Record<AppLanguage, Textes> = {
  fr: {
    compte: ['Ce qui a compté', 'Pourquoi ce chiffre\u00A0?'], demain: ['Demain', 'Préparer ma journée'],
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
    ajouterNuit: '+ Nuit', enleverNuit: 'Enlever la nuit', pret: 'C’est prêt', remplis: 'Remplis pour moi',
    bon: 'C’est bon', uneQuete: '+ Une quête',
    pourquoi: (r, d) => `Il t’en reste ${r}. La nuit devrait en rendre ${d - r}.`,
    ilRestera: q => `Après tes quêtes\u00A0: ${q}`,
    pasEncore: 'Pas encore de réponse ce matin', faireLePoint: 'Faire le point', maNuit: 'Ma nuit', jeCommence: 'Je commence avec', doucement: 'doucement',
    voirCalcul: 'Voir tout le calcul', cacherCalcul: 'Cacher le calcul', bocalHabituel: 'Mon bocal habituel', totalEffets: 'Total des effets',
    tailleBocal: 'Taille du bocal', restait: 'Reste de la dernière journée', nuitAjoute: 'La nuit ajoute', depasse: 'Ne tient pas dans le bocal', petitBocal: 'petit bocal', grandBocal: 'grand bocal',
    bonbons: { bonbons: ['bonbon', 'bonbons'], etoiles: ['étoile', 'étoiles'] },
  },
  en: {
    compte: ['What counted', 'Why this number?'], demain: ['Tomorrow', 'Plan my day'],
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
    ajouterNuit: '+ Night', enleverNuit: 'Remove night', pret: 'All set', remplis: 'Fill it for me',
    bon: 'Done', uneQuete: '+ A quest',
    pourquoi: (r, d) => `${r} left. The night should give back ${d - r}.`,
    ilRestera: q => `After your quests: ${q}`,
    pasEncore: 'No answer yet this morning', faireLePoint: 'Check in', maNuit: 'My night', jeCommence: 'I start with', doucement: 'gently',
    voirCalcul: 'See the full count', cacherCalcul: 'Hide the count', bocalHabituel: 'My usual jar', totalEffets: 'Total effects',
    tailleBocal: 'Jar size', restait: 'Left from the last day', nuitAjoute: 'The night adds', depasse: 'Does not fit in the jar', petitBocal: 'small jar', grandBocal: 'big jar',
    bonbons: { bonbons: ['candy', 'candies'], etoiles: ['star', 'stars'] },
  },
  es: {
    compte: ['Lo que contó', '¿Por qué este número?'], demain: ['Mañana', 'Preparar mi día'],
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
    ajouterNuit: '+ Madrugada', enleverNuit: 'Quitar la madrugada', pret: 'Listo', remplis: 'Rellena por mí',
    bon: 'Vale', uneQuete: '+ Una misión',
    pourquoi: (r, d) => `Te quedan ${r}. La noche debería devolver ${d - r}.`,
    ilRestera: q => `Después de tus misiones: ${q}`,
    pasEncore: 'Aún sin respuesta esta mañana', faireLePoint: 'Hacer balance', maNuit: 'Mi noche', jeCommence: 'Empiezo con', doucement: 'con calma',
    voirCalcul: 'Ver todo el cálculo', cacherCalcul: 'Ocultar el cálculo', bocalHabituel: 'Mi tarro habitual', totalEffets: 'Total de efectos',
    tailleBocal: 'Tamaño del tarro', restait: 'Lo que quedaba del último día', nuitAjoute: 'La noche añade', depasse: 'No cabe en el tarro', petitBocal: 'tarro pequeño', grandBocal: 'tarro grande',
    bonbons: { bonbons: ['caramelo', 'caramelos'], etoiles: ['estrella', 'estrellas'] },
  },
};

export function useTexteCommode() {
  const langue = useStore(s => s.appLanguage);
  const mots = useStore(s => s.bonbonVocabulary);
  const t = TEXTE_COMMODE[langue] ?? TEXTE_COMMODE.fr;
  return { t, compter: (n: number) => `${String(n).replace('-', '−')} ${t.bonbons[mots][Math.abs(n) > 1 ? 1 : 0]}` };
}
