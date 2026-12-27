import { Platform } from 'react-native';

/** Le doigt peut trembler un peu sans que l'appui soit perdu. */
const TREMBLEMENT = 20;
const TOUCHABLES = '[role="button"],[role="tab"],[role="radio"],[role="checkbox"],[role="switch"],[role="slider"],[role="link"],[role="menuitem"],button,[tabindex]';
const CHAMPS = 'input,textarea,select,label,[contenteditable="true"]';

/**
 * Sur iPhone, Safari prend parfois le premier appui pour un survol quand le bouton change d'aspect
 * au toucher : le clic n'arrive pas et il faut recommencer. On l'envoie donc nous-mêmes, dès que
 * le doigt se lève. À appeler une fois, au démarrage. Sans effet hors du web.
 */
export function installerAppuiTactile() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;

  // Un appui un peu long sélectionnait le texte du bouton au lieu de l'activer.
  const style = document.createElement('style');
  style.textContent = `${TOUCHABLES}{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}${CHAMPS}{-webkit-user-select:text;user-select:text}`;
  document.head.appendChild(style);

  let depart: { x: number; y: number } | null = null;
  const annuler = () => { depart = null; };

  window.addEventListener('touchstart', e => {
    const doigt = e.touches[0];
    depart = e.touches.length === 1 ? { x: doigt.clientX, y: doigt.clientY } : null;
  }, { capture: true, passive: true });
  window.addEventListener('touchmove', e => {
    const doigt = e.touches[0];
    if (depart && Math.hypot(doigt.clientX - depart.x, doigt.clientY - depart.y) > TREMBLEMENT) depart = null;
  }, { capture: true, passive: true });
  window.addEventListener('touchcancel', annuler, { capture: true, passive: true });
  // La page a défilé : ce n'était pas un appui.
  window.addEventListener('scroll', annuler, { capture: true, passive: true });

  // Sans `capture` : les gestes de l'app (glisser, appui long) passent avant.
  window.addEventListener('touchend', e => {
    const cible = e.target;
    const doigt = e.changedTouches[0];
    if (!depart || !e.cancelable || e.defaultPrevented || !(cible instanceof Element)) return annuler();
    annuler();
    // Les vrais liens vers l'extérieur et les champs gardent le fonctionnement du téléphone.
    if (!cible.closest(TOUCHABLES) || cible.closest(`${CHAMPS},a[href^="http"],a[href^="tel:"],a[href^="mailto:"],a[href^="sms:"]`)) return;
    e.preventDefault();
    const actif = document.activeElement;
    if (actif instanceof HTMLElement && actif.matches(CHAMPS)) actif.blur();
    cible.dispatchEvent(new MouseEvent('click', {
      bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: doigt.clientX, clientY: doigt.clientY,
    }));
  }, { passive: false });
}
