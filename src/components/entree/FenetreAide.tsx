import React from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Pressable, Text } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal } from '../boutons';
import { Fenetre } from './Fenetre';

// À faire relire par un professionnel de santé avant toute mise en ligne publique.
const NUMEROS = [
  { numero: '3114', lien: 'tel:3114', quand: 'Si tu as des idées suicidaires ou que tu souffres trop. Gratuit, jour et nuit.' },
  { numero: '15 ou 112', lien: 'tel:15', quand: 'Si tu es en danger ou blessé·e.' },
  { numero: '114', lien: 'sms:114', quand: 'Les urgences par SMS, si tu ne peux pas parler.' },
  { numero: '09 69 32 59 00', lien: 'tel:0969325900', quand: 'Troubles alimentaires : Anorexie Boulimie Info Écoute. Lundi, mardi, jeudi et vendredi, de 16 h à 18 h.' },
];

/** « Besoin de parler à quelqu'un ? » : les numéros, partout dans l'application. */
export function FenetreAide({ visible, onFermer }: { visible: boolean; onFermer: () => void }) {
  const { text } = useBerryStyle();
  return (
    <Fenetre titre="Tu n’es pas seul·e" visible={visible} onFermer={onFermer}>
      {NUMEROS.map(({ numero, lien, quand }) => (
        <Pressable key={numero} accessibilityRole="link" accessibilityLabel={`${numero}. ${quand}`} onPress={() => { Linking.openURL(lien).catch(() => {}); }} style={({ pressed }) => [styles.numero, pressed && styles.appui]}>
          <Text style={[text(24, berryFonts.titre), styles.titre]}>{numero}</Text>
          <Text style={[text(16, berryFonts.bouton), styles.quand]}>{quand}</Text>
        </Pressable>
      ))}
      <BoutonPrincipal label="Fermer" onPress={onFermer} />
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  numero: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 24, borderWidth: 2.5, borderColor: c.ombre, backgroundColor: c.blanc },
  appui: { backgroundColor: '#FFE3EC' },
  titre: { textAlign: 'center', color: c.titre },
  quand: { textAlign: 'center', color: c.texte },
});
