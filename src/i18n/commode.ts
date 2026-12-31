import { AppLanguage, BonbonVocabulary, Moment, useStore } from '../store/useStore';

interface Textes {
  compte: [string, string];
  demain: [string, string];
  aPeuPres: (combien: string) => string;
  moments: Record<Moment, string>;
  question: string;
  aide: string;
  /** Une fois des quêtes posées : ce que veulent dire les bonbons. */
  aideBonbons: string;
  choisir: string;
  autres: (n: number) => string;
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
    aPeuPres: q => `À peu près ${q}`,
    moments: { matin: 'Matin', apresMidi: 'Après-midi', soir: 'Soir', nuit: 'Nuit' },
    question: 'Tu veux faire quoi demain\u00A0?', aide: 'Touche une cuillère pour choisir.', aideBonbons: 'Plus la cuillère est pleine, plus ça prend d’énergie.',
    choisir: 'Choisir', autres: n => (n > 1 ? `et ${n} autres` : 'et 1 autre'),
    ajouterNuit: '+ Nuit', enleverNuit: 'Enlever la nuit', pret: 'C’est prêt', remplis: 'Remplis pour moi',
    bon: 'C’est bon', uneQuete: '+ Une quête',
    pourquoi: (r, d) => `${r} ce soir, + ${d - r} cette nuit`,
    ilRestera: q => `Après tes quêtes\u00A0: ${q}`,
    pasEncore: 'Pas encore de réponse ce matin', faireLePoint: 'Faire le point', maNuit: 'Ma nuit', jeCommence: 'Je commence avec', doucement: 'doucement',
    voirCalcul: 'Voir tout le calcul', cacherCalcul: 'Cacher le calcul', bocalHabituel: 'Mon bocal habituel', totalEffets: 'Total des effets',
    tailleBocal: 'Taille du bocal', restait: 'Il me restait', nuitAjoute: 'La nuit ajoute', depasse: 'Ne tient pas dans le bocal', petitBocal: 'petit bocal', grandBocal: 'grand bocal',
    bonbons: { bonbons: ['bonbon', 'bonbons'], etoiles: ['étoile', 'étoiles'] },
  },
  en: {
    compte: ['What counted', 'Why this number?'], demain: ['Tomorrow', 'Plan my day'],
    aPeuPres: q => `About ${q}`,
    moments: { matin: 'Morning', apresMidi: 'Afternoon', soir: 'Evening', nuit: 'Night' },
    question: 'What do you want to do tomorrow?', aide: 'Tap a spoon to choose.', aideBonbons: 'The fuller the spoon, the more energy it takes.',
    choisir: 'Choose', autres: n => `and ${n} more`,
    ajouterNuit: '+ Night', enleverNuit: 'Remove night', pret: 'All set', remplis: 'Fill it for me',
    bon: 'Done', uneQuete: '+ A quest',
    pourquoi: (r, d) => `${r} tonight, + ${d - r} overnight`,
    ilRestera: q => `After your quests: ${q}`,
    pasEncore: 'No answer yet this morning', faireLePoint: 'Check in', maNuit: 'My night', jeCommence: 'I start with', doucement: 'gently',
    voirCalcul: 'See the full count', cacherCalcul: 'Hide the count', bocalHabituel: 'My usual jar', totalEffets: 'Total effects',
    tailleBocal: 'Jar size', restait: 'I had left', nuitAjoute: 'The night adds', depasse: 'Does not fit in the jar', petitBocal: 'small jar', grandBocal: 'big jar',
    bonbons: { bonbons: ['candy', 'candies'], etoiles: ['star', 'stars'] },
  },
  es: {
    compte: ['Lo que contó', '¿Por qué este número?'], demain: ['Mañana', 'Preparar mi día'],
    aPeuPres: q => `Más o menos ${q}`,
    moments: { matin: 'Mañana', apresMidi: 'Tarde', soir: 'Noche', nuit: 'Madrugada' },
    question: '¿Qué quieres hacer mañana?', aide: 'Toca una cuchara para elegir.', aideBonbons: 'Cuanto más llena está la cuchara, más energía cuesta.',
    choisir: 'Elegir', autres: n => `y ${n} más`,
    ajouterNuit: '+ Madrugada', enleverNuit: 'Quitar la madrugada', pret: 'Listo', remplis: 'Rellena por mí',
    bon: 'Vale', uneQuete: '+ Una misión',
    pourquoi: (r, d) => `${r} esta noche, + ${d - r} al dormir`,
    ilRestera: q => `Después de tus misiones: ${q}`,
    pasEncore: 'Aún sin respuesta esta mañana', faireLePoint: 'Hacer balance', maNuit: 'Mi noche', jeCommence: 'Empiezo con', doucement: 'con calma',
    voirCalcul: 'Ver todo el cálculo', cacherCalcul: 'Ocultar el cálculo', bocalHabituel: 'Mi tarro habitual', totalEffets: 'Total de efectos',
    tailleBocal: 'Tamaño del tarro', restait: 'Me quedaban', nuitAjoute: 'La noche añade', depasse: 'No cabe en el tarro', petitBocal: 'tarro pequeño', grandBocal: 'tarro grande',
    bonbons: { bonbons: ['caramelo', 'caramelos'], etoiles: ['estrella', 'estrellas'] },
  },
};

export function useTexteCommode() {
  const langue = useStore(s => s.appLanguage);
  const mots = useStore(s => s.bonbonVocabulary);
  const t = TEXTE_COMMODE[langue] ?? TEXTE_COMMODE.fr;
  return { t, compter: (n: number) => `${String(n).replace('-', '−')} ${t.bonbons[mots][Math.abs(n) > 1 ? 1 : 0]}` };
}
