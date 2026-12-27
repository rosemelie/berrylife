import { AppLanguage } from '../store/useStore';

/** La page de tous les jours. `gouter` est faux pour qui préfère ne pas voir de nourriture. */
export const TEXTE_JOUR: Record<AppLanguage, { coucou: (prenom: string, gouter: boolean) => string; parti: string }> = {
  fr: { coucou: (p, g) => `Coucou${p && ` ${p}`}\u00A0!${g ? ' On goûte\u00A0?' : ''}`, parti: 'C’est parti' },
  en: { coucou: (p, g) => `Hi${p && ` ${p}`}!${g ? ' Shall we have a bite?' : ''}`, parti: 'Let’s go' },
  es: { coucou: (p, g) => `¡Hola${p && ` ${p}`}!${g ? ' ¿Lo probamos?' : ''}`, parti: 'Vamos' },
};
