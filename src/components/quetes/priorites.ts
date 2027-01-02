import { Importance } from './types';

/** Les trois priorités, de la plus douce à la plus pressée : leur nombre d'étoiles et leur couleur. */
export const PRIORITES: { id: Importance; label: string; etoiles: number; couleur: string; fond: string; /** Les étoiles remplies. */ vif: string }[] = [
  { id: 'neutre', label: 'Tranquille', etoiles: 1, couleur: '#2F6B1E', fond: '#E3F3D6', vif: '#8CCB5E' },
  { id: 'importante', label: 'Important', etoiles: 2, couleur: '#8A4B00', fond: '#FFE9C2', vif: '#FFB93B' },
  { id: 'urgente', label: 'Urgent', etoiles: 3, couleur: '#A8001C', fond: '#FFD6DC', vif: '#EE3B57' },
];
