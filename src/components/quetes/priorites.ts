import { Importance } from './types';

/** Les trois priorités, de la plus douce à la plus pressée : leur nombre d'étoiles et leur couleur. */
export const PRIORITES: { id: Importance; label: string; etoiles: number; couleur: string; fond: string }[] = [
  { id: 'neutre', label: 'Tranquille', etoiles: 1, couleur: '#2F6B1E', fond: '#E3F3D6' },
  { id: 'importante', label: 'Important', etoiles: 2, couleur: '#8A4B00', fond: '#FFE9C2' },
  { id: 'urgente', label: 'Urgent', etoiles: 3, couleur: '#A8001C', fond: '#FFD6DC' },
];
