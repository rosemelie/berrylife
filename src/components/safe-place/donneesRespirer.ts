// ── Modes de respiration ───────────────────────────────────────────────────────
export const BMODES = {
  carre:    { label: 'Carré · 4-4-4-4', steps: [{t:'Inspire',d:4,cls:'in'},{t:'Retiens',d:4,cls:'hold'},{t:'Expire',d:4,cls:'out'},{t:'Pause',d:4,cls:''}], desc: 'La respiration carrée stabilise le système nerveux. 4 temps égaux. Idéale pour le stress léger.' },
  q478:     { label: '4-7-8 · Anti-stress', steps: [{t:'Inspire',d:4,cls:'in'},{t:'Retiens',d:7,cls:'hold'},{t:'Expire',d:8,cls:'out'}], desc: 'Active le système parasympathique. Puissante pour calmer une montée d\'anxiété ou s\'endormir.' },
  coherence:{ label: 'Cohérence cardiaque · 5-5', steps: [{t:'Inspire',d:5,cls:'in'},{t:'Expire',d:5,cls:'out'}], desc: 'Synchronise cœur et cerveau. 5 secondes par temps. 5 minutes = bienfaits mesurables.' },
};

export type BmodeKey = keyof typeof BMODES;
