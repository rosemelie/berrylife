import React from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../../nuit/rn';
import { LienDiscret, ReponseSecondaire } from '../boutons';

const AIDE = 'Parler à une vraie personne';
const DEPART = ['Je ne sais pas par quoi commencer', 'Je ne vais pas bien', 'Juste papoter'];
// Réponses proposées après chacune de ces phrases ; pour tout autre message, celles du départ.
const SUITES: Record<string, string[]> = {
  'Je ne sais pas par quoi commencer': ['C’est trop flou', 'Plus tard'],
  'Je ne vais pas bien': ['En parler', 'Souffler', AIDE],
  'En parler': ['Souffler', AIDE],
  Souffler: ['Je reste un peu', 'Autre chose'],
  'Juste papoter': ['Rien de spécial', 'Autre chose'],
};

interface Props {
  /** Dernier message envoyé par la personne. */
  dernier?: string;
  disabled: boolean;
  onEnvoyer: (texte: string) => void;
  onAide: () => void;
  onRelire?: () => void;
  /** Faux quand la limite du jour est atteinte : il ne reste que « Relire ». */
  reponses: boolean;
}

/** Réponses toutes prêtes, et « Relire » pour revoir la conversation. */
export function ReponsesRapides({ dernier, disabled, onEnvoyer, onAide, onRelire, reponses }: Props) {
  const liste = reponses ? (dernier && SUITES[dernier]) || DEPART : [];
  if (!liste.length && !onRelire) return null;
  return (
    <View style={styles.ligne}>
      {liste.map(r => (
        <ReponseSecondaire
          key={r}
          action
          label={r}
          selected={false}
          disabled={disabled && r !== AIDE}
          onPress={() => (r === AIDE ? onAide() : onEnvoyer(r))}
        />
      ))}
      {onRelire && <LienDiscret label="Relire" onPress={onRelire} style={styles.relire} />}
    </View>
  );
}

const styles = StyleSheet.create({
  ligne: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  relire: { marginHorizontal: 8 },
});
