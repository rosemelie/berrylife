import { useStore } from '../store/useStore';
import { palette } from '../theme/colors';
import { NUIT } from '../nuit/couleurs';

export function useTheme() {
  const { darkMode, overstimulatedMode, dyslexiaFont, textSize, letterSpacing: letterSpacingOn } = useStore();
  const dark = darkMode || overstimulatedMode;

  // Mode épuré : palette à part, douce et désaturée — pas juste le mode sombre classique.
  // Respecte aussi le choix jour/nuit (darkMode) pour sa propre variante. Volontairement
  // indépendant des teintes fraise rose/rouge ci-dessous : en Overstimulé, c'est cette
  // palette calme (verts) qui s'applique, jamais le fond fraise (voir aussi HomeScreen,
  // qui masque l'image de fond dans ce mode).
  const bg         = overstimulatedMode ? (darkMode ? '#1B1236' : '#F1F9EC') : dark ? palette.rouge[1] : palette.rose[4];
  const cardBg     = overstimulatedMode ? (darkMode ? '#2D1D58' : '#FEEEFC') : dark ? palette.rouge[2] : palette.rose[5];
  const cardBorder = overstimulatedMode ? (darkMode ? '#402A7E' : '#D9EEC9') : dark ? palette.rouge[3] : palette.rose[3];
  const textMain   = overstimulatedMode ? (darkMode ? '#FCDAF8' : '#2D1D58') : dark ? '#FEEEFC' : '#470002';
  const textSub    = overstimulatedMode ? (darkMode ? '#A8D883' : '#83216F') : dark ? '#DE7CCB' : '#2D1D58';
  const headerBg   = overstimulatedMode ? (darkMode ? '#2D1D58' : '#F1F9EC') : dark ? palette.rouge[2] : palette.rose[4];
  const inputBg    = overstimulatedMode ? (darkMode ? '#2D1D58' : '#FEEEFC') : dark ? palette.rouge[2] : palette.rose[5];

  // Le mode sombre hors Overstimulated : la nuit violette.
  const nuit = darkMode && !overstimulatedMode;

  const sizeScale: Record<string, number> = { S: 0.85, M: 1, L: 1.15, XL: 1.3 };
  const scale = sizeScale[textSize] ?? 1;

  // Polices : dyslexie > overstimulé > normal (maximaliste)
  const heading  = dyslexiaFont ? 'Lexend_400Regular'
                 : overstimulatedMode ? 'Lexend_400Regular'
                 : 'Fredoka_400Regular';

  const body     = dyslexiaFont ? 'OpenDyslexic'
                 : overstimulatedMode ? 'Lexend_400Regular'
                 : 'Quicksand_400Regular';

  const bodyBold = dyslexiaFont ? 'OpenDyslexic'
                 : overstimulatedMode ? 'Lexend_400Regular'
                 : 'Quicksand_700Bold';

  // Police décorative (titres festifs, splash) — désactivée en mode épuré
  const headingFun = overstimulatedMode || dyslexiaFont ? heading : 'Fredoka_400Regular';

  // Police des sous-titres (Hachi Maru Pop) — désactivée en mode épuré/dyslexie
  const subtitle = overstimulatedMode || dyslexiaFont ? body : 'HachiMaruPop_400Regular';

  const fs = (base: number) => Math.round(base * scale);
  const ls = (letterSpacingOn ? 0.5 : 0) + (overstimulatedMode ? 0.2 : 0);

  return { dark, overstimulatedMode,
    ...(nuit
      ? { bg: NUIT.page, cardBg: NUIT.carte, cardBorder: NUIT.bord, textMain: NUIT.texte, textSub: '#D9C8F5', headerBg: NUIT.creux, inputBg: NUIT.creux }
      : { bg, cardBg, cardBorder, textMain, textSub, headerBg, inputBg }),
    heading, headingFun, subtitle, body, bodyBold, fs, ls };
}
