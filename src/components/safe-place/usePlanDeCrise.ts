import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CategoryState, CHECKBOX_CATEGORIES, PersonEntry, ProEntry, SEULE_PHRASES, Suggestion } from './donneesPlan';

// Plan de crise — 100% local, jamais envoyé nulle part (voir politique de
// confidentialité, section "Traitement spécifique du Plan de crise"). Stocké
// dans des clés AsyncStorage dédiées, volontairement séparées du store zustand
// principal, pour rester exclu par construction d'une éventuelle sync/compte future.
// TODO: chiffrer avant écriture (Web Crypto / équivalent RN), voir politique de
// confidentialité section "Traitement spécifique du Plan de crise". Export JSON
// chiffré par mot de passe utilisateur (jamais stocké par l'app) à ajouter, idéalement
// depuis les Paramètres.

const emptyCat = (): CategoryState => ({ selected: [], other: '' });

async function crisisGet<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem('berry_crisis_' + key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}
function crisisSet(key: string, value: unknown) {
  // TODO: chiffrer avant écriture, voir politique de confidentialité section
  // "Traitement spécifique du Plan de crise".
  AsyncStorage.setItem('berry_crisis_' + key, JSON.stringify(value));
}

export type Urgence = 'ca_va' | 'difficile' | 'urgent';
type Liste = 'personnes' | 'professionnels';
interface Donnees {
  urgency: Urgence | null;
  cats: Record<string, CategoryState>;
  personnes: PersonEntry[];
  professionnels: ProEntry[];
}
const VIDE: Donnees = { urgency: null, cats: {}, personnes: [], professionnels: [] };

/** Le numéro du contact, prêt pour un SMS. Un pseudo n'en est pas un. */
export const numeroDe = (p?: PersonEntry) => {
  const contact = p?.contact?.trim() ?? '';
  return /^\+?[\d\s.()/-]{3,}$/.test(contact) ? contact.replace(/[^\d+]/g, '') : undefined;
};

export function buildSuggestionPool({ cats, personnes }: Pick<Donnees, 'cats' | 'personnes'>): Suggestion[] {
  const seule = cats.seule || emptyCat();
  const pool: Suggestion[] = [];
  seule.selected.forEach(opt => { if (SEULE_PHRASES[opt]) pool.push(SEULE_PHRASES[opt]); });
  if (seule.other) pool.push({ text: seule.other, type: 'generic' });
  const prio = personnes.find(p => p.isPriority);
  if (prio) pool.push({ text: `Tu peux contacter ${prio.category.toLowerCase()} — ${prio.prenom || prio.category} — quand tu veux.`, type: 'contact' });
  // Rien coché dans le plan : quelques actions universelles plutôt qu'une seule.
  if (pool.length === 0) {
    pool.push({ text: 'Essaie de respirer avec moi, doucement, pendant 1 minute.', type: 'breathing' });
    pool.push({ text: "Bois un verre d'eau, doucement.", type: 'generic' });
  }
  pool.push({ text: 'Tu peux appeler le 3114, ils sont là pour ça.', type: 'call3114' });
  return pool;
}

/** Le plan de crise, lu une fois et enregistré au fur et à mesure. Partagé par toutes les pages de la Safe Place. */
export function usePlanDeCrise() {
  const [donnees, setDonnees] = useState(VIDE);
  const [pret, setPret] = useState(false);
  // Toujours la dernière version : une écriture en retard n'efface jamais un changement plus récent.
  const actuel = useRef(VIDE);
  const lu = useRef(false);
  const minuteurs = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    let monte = true;
    (async () => {
      const cats: Record<string, CategoryState> = {};
      const [urgency, personnes, professionnels] = await Promise.all([
        crisisGet<Urgence | null>('urgency', null), crisisGet<PersonEntry[]>('personnes', []), crisisGet<ProEntry[]>('professionnels', []),
        ...CHECKBOX_CATEGORIES.map(async c => { cats[c.key] = { ...emptyCat(), ...(await crisisGet(c.key, emptyCat())) }; }),
      ]) as [Urgence | null, PersonEntry[], ProEntry[]];
      if (!monte) return;
      actuel.current = { urgency, cats, personnes: personnes ?? [], professionnels: professionnels ?? [] };
      lu.current = true;
      setDonnees(actuel.current);
      setPret(true);
    })().catch(() => { /* Le plan reste vide et rien n'est écrit par-dessus : l'aide, elle, marche toujours. */ });
    return () => { monte = false; };
  }, []);

  const actions = useMemo(() => {
    const valeur = (cle: string): unknown => {
      const d = actuel.current;
      return cle === 'urgency' ? d.urgency : cle === 'personnes' ? d.personnes : cle === 'professionnels' ? d.professionnels : d.cats[cle];
    };
    /** `tard` : pendant la frappe, on attend une demi-seconde. */
    const changer = (cle: string, suite: (d: Donnees) => Donnees, tard?: boolean) => {
      // Rien ne s'écrit avant d'avoir lu : un plan déjà rempli ne peut pas être effacé.
      if (!lu.current) return;
      actuel.current = suite(actuel.current);
      setDonnees(actuel.current);
      clearTimeout(minuteurs.current[cle]);
      if (tard) minuteurs.current[cle] = setTimeout(() => crisisSet(cle, valeur(cle)), 500);
      else crisisSet(cle, valeur(cle));
    };
    const categorie = (cle: string, suite: (c: CategoryState) => CategoryState, tard?: boolean) =>
      changer(cle, d => ({ ...d, cats: { ...d.cats, [cle]: suite(d.cats[cle] ?? emptyCat()) } }), tard);
    const personnes = (suite: (l: PersonEntry[]) => PersonEntry[], tard?: boolean) => changer('personnes', d => ({ ...d, personnes: suite(d.personnes) }), tard);
    const pros = (suite: (l: ProEntry[]) => ProEntry[], tard?: boolean) => changer('professionnels', d => ({ ...d, professionnels: suite(d.professionnels) }), tard);
    return {
      setUrgency: (urgency: Urgence) => changer('urgency', d => ({ ...d, urgency })),
      toggleOption: (cle: string, opt: string) =>
        categorie(cle, c => ({ ...c, selected: c.selected.includes(opt) ? c.selected.filter(o => o !== opt) : [...c.selected, opt] })),
      updateOther: (cle: string, other: string) => categorie(cle, c => ({ ...c, other }), true),
      ajouter: (liste: Liste, category: string) => (liste === 'personnes'
        ? personnes(l => [...l, { category, prenom: '', contact: '', isPriority: l.length === 0 }])
        : pros(l => [...l, { category, nom: '', contact: '' }])),
      modifier: (liste: Liste, idx: number, champ: string, texte: string) => (liste === 'personnes'
        ? personnes(l => l.map((e, i) => (i === idx ? { ...e, [champ]: texte } : e)), true)
        : pros(l => l.map((e, i) => (i === idx ? { ...e, [champ]: texte } : e)), true)),
      retirer: (liste: Liste, idx: number) => (liste === 'personnes' ? personnes(l => l.filter((_, i) => i !== idx)) : pros(l => l.filter((_, i) => i !== idx))),
      setPriority: (idx: number) => personnes(l => l.map((e, i) => ({ ...e, isPriority: i === idx }))),
    };
  }, []);

  return { ...donnees, pret, ...actions };
}

/** « Ça t'a aidé ? » : la réponse reste elle aussi sur l'appareil. */
export function sendFeedback(helped: boolean) {
  crisisGet<{ timestamp: number; helped: boolean }[]>('feedback_log', []).then(log => {
    crisisSet('feedback_log', [...log, { timestamp: Date.now(), helped }].slice(-50));
  }).catch(() => {});
}

export type Plan = ReturnType<typeof usePlanDeCrise>;
