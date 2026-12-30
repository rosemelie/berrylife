/** Jamais de note pour la douleur : un mot par nombre de pansements. */
export const DOULEURS = ['aucune', 'légère', 'gênante', 'forte', 'intense'];

export const AIDE = {
  accueil: 'Glisse ou touche pour changer.',
  corps: 'Glisse pour changer.',
  douleur: 'Touche un pansement pour changer.',
};

/** Le petit conseil, seulement quand la tête va bien et que le corps est fatigué. */
export const CONSEIL = 'Ta tête est en forme, ton corps est fatigué. Une quête assise\u00A0?';
export const avecConseil = (reste: number, max: number, corps: number) => max > 0 && reste / max >= 0.6 && corps <= 3;
