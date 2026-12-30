import { BerryState, Priority } from '../../store/useStore';

export type Quete = BerryState['todayBasket'][number] & { reward?: number };
export type Importance = Extract<Priority, 'neutre' | 'importante' | 'urgente'>;
/** Les quatre genres de quêtes. Le repos rend des bonbons, les autres en demandent. */
export type Genre = 'mission' | 'routine' | 'attaque' | 'repos';
export const GENRES: { id: Genre; label: string }[] = [
  { id: 'mission', label: 'Mission' },
  { id: 'routine', label: 'Routine' },
  { id: 'attaque', label: 'Attaque' },
  { id: 'repos', label: 'Repos' },
];
/** Ce qui est vide n'a pas été touché : la valeur d'avant reste. */
export interface SaisieQuete { nom: string; genre?: Genre; /** En bonbons, de 1 à 10. */ cout?: number; importance?: Importance }

export type Onglet = 'faire' | 'coince' | 'finies';
export type Listes = Record<Onglet, Quete[]>;

const RANG: Record<Priority, number> = { urgente: 4, importante: 3, modere: 2, faible: 1, neutre: 0 };
export const parPriorite = (a: Quete, b: Quete) => (RANG[b.priority] ?? 0) - (RANG[a.priority] ?? 0);
export const importanceDe = (q: Quete): Importance => (q.priority === 'urgente' || q.priority === 'importante' ? q.priority : 'neutre');

/** Une quête finie est toujours dans « Finies », même si elle coinçait avant. */
export function ranger(quetes: Quete[], finies: number[], coincees: number[]): Listes {
  const reste = quetes.filter(q => !finies.includes(q.id)).sort(parPriorite);
  return {
    faire: reste.filter(q => !coincees.includes(q.id)),
    coince: reste.filter(q => coincees.includes(q.id)),
    finies: quetes.filter(q => finies.includes(q.id)).sort((a, b) => finies.indexOf(b.id) - finies.indexOf(a.id)),
  };
}
