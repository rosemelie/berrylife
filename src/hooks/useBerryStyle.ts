import { TextStyle } from 'react-native';
import { useStore } from '../store/useStore';
import { berryFonts, berryPalettes } from '../theme/berry';

const SIZE_SCALE = { S: 0.85, M: 1, L: 1.15, XL: 1.3 } as const;
// OpenDyslexic est dessinée plus large et plus haute que Mali à taille égale.
const DYSLEXIA_SCALE = 0.76;
const MIN_FONT_SIZE = 12;

// Style de la nouvelle version : suit les réglages Overstimulated, police dyslexie,
// taille du texte et espacement des lettres.
export function useBerryStyle() {
  const calm = useStore(s => s.overstimulatedMode);
  const dyslexia = useStore(s => s.dyslexiaFont);
  const textSize = useStore(s => s.textSize);
  const spaced = useStore(s => s.letterSpacing);

  const text = (size: number, famille: string = berryFonts.main): TextStyle => {
    const fontSize = Math.max(
      MIN_FONT_SIZE,
      Math.round(size * (SIZE_SCALE[textSize] ?? 1) * (dyslexia ? DYSLEXIA_SCALE : 1)),
    );
    return {
      fontFamily: dyslexia ? berryFonts.dyslexia : famille,
      fontSize,
      lineHeight: Math.round(fontSize * (dyslexia ? 1.6 : 1.35)),
      letterSpacing: spaced ? 0.5 : 0,
    };
  };

  return { calm, c: calm ? berryPalettes.doux : berryPalettes.decor, text };
}
