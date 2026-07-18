export const fonts = {
  // Thème principal (Banana Split)
  heading: 'Fredoka_400Regular',
  body: 'Quicksand_400Regular',
  bodyMedium: 'Quicksand_500Medium',
  bodyBold: 'Quicksand_700Bold',
  subtitle: 'HachiMaruPop_400Regular',

  // Mode dyslexie / confort de lecture
  dyslexiaBody: 'OpenDyslexic',
  dyslexiaHeading: 'LexendExa',

  // Mode accessibilité
  accessHeading: 'Inter_400Regular',
  accessBody: 'AtkinsonHyperlegible',
} as const;

export const fontSizes = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 36,
} as const;

export const lineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.8,
} as const;
