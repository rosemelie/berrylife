import { AUTH_TEXT } from '../i18n/authScreen';
import { useStore } from '../store/useStore';

/** Textes de la première page : trois langues en Overstimulated, français en Normal. */
export function useTexteEntree() {
  return AUTH_TEXT[useStore(s => (s.overstimulatedMode ? s.appLanguage : 'fr'))] ?? AUTH_TEXT.fr;
}
