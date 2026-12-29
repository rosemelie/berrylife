import { AppLanguage, BonbonVocabulary, Moment, useStore } from '../store/useStore';

interface Textes {
  compte: [string, string];
  demain: [string, string];
  tuAuras: string;
  aPeuPres: (combien: string) => string;
  commeHier: string;
  moments: Record<Moment, string>;
  rienEncore: string;
  rien: string;
  autres: (n: number) => string;
  ajouterNuit: string;
  enleverNuit: string;
  pret: string;
  remplis: string;
  bon: string;
  uneQuete: string;
  retour: string;
  bonbons: Record<BonbonVocabulary, [string, string]>;
}

/** Les tiroirs de la commode, sur l'accueil. */
export const TEXTE_COMMODE: Record<AppLanguage, Textes> = {
  fr: {
    compte: ['Ce qui a compté', 'Pourquoi ce chiffre\u00A0?'], demain: ['Demain', 'Préparer ma journée'],
    tuAuras: 'Demain, tu auras', aPeuPres: q => `à peu près ${q}`, commeHier: 'si tu dors comme hier',
    moments: { matin: 'Matin', apresMidi: 'Après-midi', soir: 'Soir', nuit: 'Nuit' },
    rienEncore: 'Rien encore', rien: 'Rien', autres: n => (n > 1 ? `et ${n} autres` : 'et 1 autre'),
    ajouterNuit: '+ Nuit', enleverNuit: 'Enlever la nuit', pret: 'C’est prêt', remplis: 'Remplis pour moi',
    bon: 'C’est bon', uneQuete: '+ Une quête', retour: 'Retour',
    bonbons: { bonbons: ['bonbon', 'bonbons'], etoiles: ['étoile', 'étoiles'] },
  },
  en: {
    compte: ['What counted', 'Why this number?'], demain: ['Tomorrow', 'Plan my day'],
    tuAuras: 'Tomorrow, you’ll have', aPeuPres: q => `about ${q}`, commeHier: 'if you sleep like last night',
    moments: { matin: 'Morning', apresMidi: 'Afternoon', soir: 'Evening', nuit: 'Night' },
    rienEncore: 'Nothing yet', rien: 'Nothing', autres: n => `and ${n} more`,
    ajouterNuit: '+ Night', enleverNuit: 'Remove night', pret: 'All set', remplis: 'Fill it for me',
    bon: 'Done', uneQuete: '+ A quest', retour: 'Back',
    bonbons: { bonbons: ['candy', 'candies'], etoiles: ['star', 'stars'] },
  },
  es: {
    compte: ['Lo que contó', '¿Por qué este número?'], demain: ['Mañana', 'Preparar mi día'],
    tuAuras: 'Mañana tendrás', aPeuPres: q => `más o menos ${q}`, commeHier: 'si duermes como ayer',
    moments: { matin: 'Mañana', apresMidi: 'Tarde', soir: 'Noche', nuit: 'Madrugada' },
    rienEncore: 'Nada aún', rien: 'Nada', autres: n => `y ${n} más`,
    ajouterNuit: '+ Madrugada', enleverNuit: 'Quitar la madrugada', pret: 'Listo', remplis: 'Rellena por mí',
    bon: 'Vale', uneQuete: '+ Una misión', retour: 'Volver',
    bonbons: { bonbons: ['caramelo', 'caramelos'], etoiles: ['estrella', 'estrellas'] },
  },
};

export function useTexteCommode() {
  const langue = useStore(s => s.appLanguage);
  const mots = useStore(s => s.bonbonVocabulary);
  const t = TEXTE_COMMODE[langue] ?? TEXTE_COMMODE.fr;
  return { t, compter: (n: number) => `${n} ${t.bonbons[mots][n > 1 ? 1 : 0]}` };
}
