import { AUTH_TEXT } from '../i18n/authScreen';
import { useStore } from '../store/useStore';

/** Textes de la première page, dans la langue choisie. */
export function useTexteEntree() {
  return AUTH_TEXT[useStore(s => s.appLanguage)] ?? AUTH_TEXT.fr;
}
