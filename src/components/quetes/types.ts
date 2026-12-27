import { BerryState, Priority } from '../../store/useStore';

export type Quete = BerryState['todayBasket'][number] & { reward?: number };
export type Importance = Extract<Priority, 'neutre' | 'importante' | 'urgente'>;
/** `cout` et `importance` sont vides quand on n'y a pas touché : la valeur d'avant reste. */
export interface SaisieQuete { nom: string; /** En bonbons, de 1 à 10. */ cout?: number; importance?: Importance }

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
