// Couleurs de la maquette « Berry Life », en deux ambiances :
// `decor` (normale, cousue) et `doux` (mode Overstimulated : à plat, sans décor).
// Les écrans de l'ancienne version utilisent encore ./colors ; ils passeront ici un par un.
export interface BerryPalette {
  page: string;
  surface: string;
  ink: string;
  inkSoft: string;
  title: string;
  buttonText: string;
  red: string;
  redShadow: string;
  shadow: string;
  border: string;
  stitch: string;
  placeholder: string;
  switchOn: string;
  switchOff: string;
}

const decor: BerryPalette = {
  page: '#F9C9CC',
  surface: '#FFFDF8',
  ink: '#46151C',
  inkSoft: '#7A4352',
  title: '#A8000C',
  buttonText: '#6B1730',
  red: '#D70007',
  redShadow: '#A8000C',
  shadow: '#F4A3D2',
  border: '#E9A9CF',
  stitch: '#F3A9BF',
  placeholder: '#8F6377',
  switchOn: '#3F7D22',
  switchOff: '#C9A9BA',
};

const doux: BerryPalette = {
  ...decor,
  page: '#FFF6F1',
  surface: '#FFFFFF',
  buttonText: '#46151C',
  red: '#CF424E',
  redShadow: '#A92F3B',
  shadow: '#F1C3D2',
  border: '#F0C9CC',
  stitch: '#F0C9CC',
};

export const berryPalettes = { decor, doux };

export const berryFonts = {
  main: 'Mali_600SemiBold',
  dyslexia: 'OpenDyslexic',
  bouton: 'Quicksand_700Bold',
  titre: 'Fredoka_600SemiBold',
} as const;

// Couleurs des nouveaux boutons, identiques dans les deux modes.
export const couleursBoutons = {
  texte: '#46151C',
  titre: '#A8000C',
  secondaire: '#6B1730',
  aide: '#7A4352',
  bloque: '#80485C',
  bulle: '#5A3A34',
  ajouter: '#8E1740',
  papier: '#FFFDF8',
  ombre: '#F0A9C6',
  blanc: '#FFFFFF',
} as const;
