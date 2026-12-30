import { AppLanguage, BonbonVocabulary, Moment, useStore } from '../store/useStore';

interface Textes {
  compte: [string, string];
  demain: [string, string];
  tuAuras: string;
  aPeuPres: (combien: string) => string;
  commeHier: string;
  moments: Record<Moment, string>;
  rienEncore: string;
  autres: (n: number) => string;
  ajouterNuit: string;
  enleverNuit: string;
  pret: string;
  remplis: string;
  bon: string;
  uneQuete: string;
  fermer: string;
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
  petitBocal: string;
  grandBocal: string;
  bonbons: Record<BonbonVocabulary, [string, string]>;
}

/** Les tiroirs de la commode, sur l'accueil. */
export const TEXTE_COMMODE: Record<AppLanguage, Textes> = {
  fr: {
    compte: ['Ce qui a compté', 'Pourquoi ce chiffre\u00A0?'], demain: ['Demain', 'Préparer ma journée'],
    tuAuras: 'Demain, tu auras', aPeuPres: q => `à peu près ${q}`, commeHier: 'si tu dors comme hier',
    moments: { matin: 'Matin', apresMidi: 'Après-midi', soir: 'Soir', nuit: 'Nuit' },
    rienEncore: 'Rien encore', autres: n => (n > 1 ? `et ${n} autres` : 'et 1 autre'),
    ajouterNuit: '+ Nuit', enleverNuit: 'Enlever la nuit', pret: 'C’est prêt', remplis: 'Remplis pour moi',
    bon: 'C’est bon', uneQuete: '+ Une quête', fermer: 'Refermer',
    pourquoi: (r, d) => (d > r ? `Il t’en reste ${r}, la nuit t’en rend\u00A0${d - r}.` : d < r ? `Il t’en reste ${r}, mais ton bocal en tient ${d}.` : `Il t’en reste ${r} aujourd’hui.`),
    ilRestera: q => `Après tes quêtes\u00A0: ${q}`,
    pasEncore: 'Pas encore de réponse ce matin', faireLePoint: 'Faire le point', maNuit: 'Ma nuit', jeCommence: 'Je commence avec', doucement: 'doucement',
    voirCalcul: 'Voir tout le calcul', cacherCalcul: 'Cacher le calcul', bocalHabituel: 'Mon bocal habituel', totalEffets: 'Total des effets',
    tailleBocal: 'Taille du bocal', restait: 'Il me restait', petitBocal: 'petit bocal', grandBocal: 'grand bocal',
    bonbons: { bonbons: ['bonbon', 'bonbons'], etoiles: ['étoile', 'étoiles'] },
  },
  en: {
    compte: ['What counted', 'Why this number?'], demain: ['Tomorrow', 'Plan my day'],
    tuAuras: 'Tomorrow, you’ll have', aPeuPres: q => `about ${q}`, commeHier: 'if you sleep like last night',
    moments: { matin: 'Morning', apresMidi: 'Afternoon', soir: 'Evening', nuit: 'Night' },
    rienEncore: 'Nothing yet', autres: n => `and ${n} more`,
    ajouterNuit: '+ Night', enleverNuit: 'Remove night', pret: 'All set', remplis: 'Fill it for me',
    bon: 'Done', uneQuete: '+ A quest', fermer: 'Close',
    pourquoi: (r, d) => (d > r ? `You have ${r} left, and the night gives back ${d - r}.` : d < r ? `You have ${r} left, but your jar holds ${d}.` : `You have ${r} left today.`),
    ilRestera: q => `After your quests: ${q}`,
    pasEncore: 'No answer yet this morning', faireLePoint: 'Check in', maNuit: 'My night', jeCommence: 'I start with', doucement: 'gently',
    voirCalcul: 'See the full count', cacherCalcul: 'Hide the count', bocalHabituel: 'My usual jar', totalEffets: 'Total effects',
    tailleBocal: 'Jar size', restait: 'I had left', petitBocal: 'small jar', grandBocal: 'big jar',
    bonbons: { bonbons: ['candy', 'candies'], etoiles: ['star', 'stars'] },
  },
  es: {
    compte: ['Lo que contó', '¿Por qué este número?'], demain: ['Mañana', 'Preparar mi día'],
    tuAuras: 'Mañana tendrás', aPeuPres: q => `más o menos ${q}`, commeHier: 'si duermes como ayer',
    moments: { matin: 'Mañana', apresMidi: 'Tarde', soir: 'Noche', nuit: 'Madrugada' },
    rienEncore: 'Nada aún', autres: n => `y ${n} más`,
    ajouterNuit: '+ Madrugada', enleverNuit: 'Quitar la madrugada', pret: 'Listo', remplis: 'Rellena por mí',
    bon: 'Vale', uneQuete: '+ Una misión', fermer: 'Cerrar',
    pourquoi: (r, d) => (d > r ? `Te quedan ${r}, y la noche te devuelve ${d - r}.` : d < r ? `Te quedan ${r}, pero en tu tarro caben ${d}.` : `Hoy te quedan ${r}.`),
    ilRestera: q => `Después de tus misiones: ${q}`,
    pasEncore: 'Aún sin respuesta esta mañana', faireLePoint: 'Hacer balance', maNuit: 'Mi noche', jeCommence: 'Empiezo con', doucement: 'con calma',
    voirCalcul: 'Ver todo el cálculo', cacherCalcul: 'Ocultar el cálculo', bocalHabituel: 'Mi tarro habitual', totalEffets: 'Total de efectos',
    tailleBocal: 'Tamaño del tarro', restait: 'Me quedaban', petitBocal: 'tarro pequeño', grandBocal: 'tarro grande',
    bonbons: { bonbons: ['caramelo', 'caramelos'], etoiles: ['estrella', 'estrellas'] },
  },
};

export function useTexteCommode() {
  const langue = useStore(s => s.appLanguage);
  const mots = useStore(s => s.bonbonVocabulary);
  const t = TEXTE_COMMODE[langue] ?? TEXTE_COMMODE.fr;
  return { t, compter: (n: number) => `${n} ${t.bonbons[mots][n > 1 ? 1 : 0]}` };
}
