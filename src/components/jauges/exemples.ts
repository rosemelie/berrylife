/** Des exemples, en attendant l'écran où on les règle. Rien n'est enregistré. */
export const CORPS_EXEMPLE = 3;
export const DOULEUR_EXEMPLE = 2;

export const CORPS_MAX = 10;
/** Jamais de note pour la douleur : un mot par nombre de pansements. */
export const DOULEURS = ['aucune', 'légère', 'gênante', 'forte', 'intense'];

/** Le petit conseil, seulement quand la tête va bien et que le corps est fatigué. */
export const CONSEIL = 'Ta tête est en forme, ton corps est fatigué. Une quête assise\u00A0?';
export const avecConseil = (reste: number, max: number, corps: number) => max > 0 && reste / max >= 0.6 && corps <= 3;
