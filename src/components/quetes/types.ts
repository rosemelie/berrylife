import { Apparence, BerryState, Moment, Priority } from '../../store/useStore';

export type Quete = BerryState['todayBasket'][number];
export type Importance = Extract<Priority, 'neutre' | 'importante' | 'urgente'>;
/** Les quatre genres de quêtes. Le repos rend des bonbons, les autres en demandent. */
export type Genre = 'mission' | 'routine' | 'attaque' | 'repos';
/** `aide` : écrite sous le bouton. Le repos dit ce qu'il rend, avec le mot choisi (bonbons, étoiles). */
export const GENRES: { id: Genre; label: string; aide: string }[] = [
  { id: 'mission', label: 'Mission', aide: 'en petites étapes' },
  { id: 'routine', label: 'Routine', aide: 'tous les jours' },
  { id: 'attaque', label: 'Attaque', aide: 'un gros effort' },
  { id: 'repos', label: 'Repos', aide: 'rend des ' },
];
/** Ce qui est vide n'a pas été touché : la valeur d'avant reste. */
export interface SaisieQuete { nom: string; /** « AAAA-MM-JJ », ou vide pour l'enlever. */ echeance?: string; /** Les étapes d'une mission. */ etapes?: string[]; genre?: Genre; /** En bonbons, de 0 à 10. */ cout?: number; /** Ce que rend un repos, de 0 à 10. */ gain?: number; importance?: Importance; quand?: { moment?: Moment; heure?: string }; apparence?: Apparence }

export type Onglet = 'faire' | 'coince' | 'finies';
export type Listes = Record<Onglet, Quete[]>;

const RANG: Record<Importance, number> = { urgente: 2, importante: 1, neutre: 0 };
const MOMENTS = ['matin', 'apresMidi', 'soir', 'nuit'];
const momentDe = (q: Quete) => (q.moment ? MOMENTS.indexOf(q.moment) : MOMENTS.length);
/** La priorité d'abord, puis la date la plus proche, puis le moment préparé la veille. Sans date : après. */
export const parPriorite = (a: Quete, b: Quete) => RANG[importanceDe(b)] - RANG[importanceDe(a)] || (a.echeance ?? '9').localeCompare(b.echeance ?? '9') || momentDe(a) - momentDe(b);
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

/** Par où commencer : une pause quand il reste peu de bonbons, sinon une quête qu'on peut se permettre. */
export function parOuCommencer(faire: Quete[], bonbons: number, variation: (q: Quete) => number): Quete | undefined {
  return faire.find(q => (bonbons <= 2 ? q.type === 'repos' : q.type !== 'repos' && -variation(q) <= bonbons)) ?? faire[0];
}
