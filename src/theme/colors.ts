// Palette de marque — 6 teintes, 6 nuances chacune (sombre/saturé → clair par colonne).
// La nuance "principale" de chaque teinte est celle du centre (rang 4/6).
export const palette = {
  rouge:   ['#470002', '#750004', '#A30005', '#D70007', '#FF0008', '#FF2E35'],
  orange:  ['#F5AE0A', '#F7BD36', '#F8CB62', '#FBDE9C', '#FCE8BA', '#FEF7E7'],
  vert:    ['#77C23D', '#8FCD60', '#A8D883', '#CCE8B7', '#D9EEC9', '#F1F9EC'],
  rose:    ['#F25EE1', '#F9B0F0', '#F9B0F0', '#FCDAF8', '#FDE1F9', '#FEEEFC'],
  magenta: ['#5E1750', '#83216F', '#A72A8E', '#CC35AE', '#D558BC', '#DE7CCB'],
  indigo:  ['#0A0613', '#1B1236', '#2D1D58', '#402A7E', '#50349D', '#6240BF'],
} as const;

// Nuance principale (centre de la rampe) de chaque teinte.
const principal = {
  rouge: palette.rouge[3],
  orange: palette.orange[3],
  vert: palette.vert[3],
  rose: palette.rose[3],
  magenta: palette.magenta[3],
  indigo: palette.indigo[3],
};

export const colors = {
  // Anciens noms « dessert » conservés (utilisés dans tout le code) mais reliés à la nouvelle palette.
  chantilly: palette.orange[5],
  bananaSplit: palette.orange[3],
  strawberryMilkshake: palette.rose[4],
  melonBlanc: palette.vert[5],
  chocolateKisses: palette.indigo[0],
  cerise: principal.rouge,
  raspberry: principal.magenta,
  blueberry: principal.indigo,

  pastelPink: palette.rose[4],
  pastelLavender: palette.rose[5],
  pastelMint: palette.vert[4],
  pastelPeach: palette.orange[4],
  pastelbutter: palette.orange[3],
  pastelSky: palette.rose[5],

  background: palette.rose[5],
  surface: '#ffffff',
  primary: principal.magenta,
  secondary: principal.indigo,
  accent: principal.rose,
  success: principal.vert,
  danger: principal.rouge,
  warning: principal.orange,
  text: palette.indigo[0],
  textLight: palette.magenta[1],
  textMuted: palette.rose[2],

  priorityNeutral: '#ffffff',
  priorityFaible: principal.orange,
  priorityModeree: palette.orange[0],
  priorityImportante: principal.rouge,
  priorityUrgente: palette.rouge[0],

  calm: {
    background: palette.indigo[0],
    surface: palette.indigo[1],
    text: palette.rose[5],
    accent: palette.indigo[2],
  },
} as const;
