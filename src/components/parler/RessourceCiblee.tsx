import React from 'react';
import { Linking, StyleSheet } from 'react-native';
import { Pressable, Text } from '../../nuit/rn';
import { CrisisTheme, getCrisisResource } from '../../data/crisisResources';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

/** Branche 2 (événement passé) : ressource ciblée sous UN message, jamais un numéro écrit par le modèle (voir api/chat.ts). */
export function RessourceCiblee({ theme }: { theme: CrisisTheme }) {
  const { text } = useBerryStyle();
  const resource = getCrisisResource(theme);
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL(resource.numbers[0].link)}
      style={({ pressed }) => [styles.carte, pressed && styles.appuye]}
    >
      <Text style={[text(16, berryFonts.bouton), { color: c.titre }]}>💜 {resource.label} — 📞 {resource.numbers[0].label}</Text>
      <Text style={[text(14, berryFonts.bouton), { color: c.texte }]}>{resource.description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  carte: { minHeight: 44, padding: 12, gap: 2, borderRadius: 18, borderWidth: 2.5, borderColor: c.ombre, backgroundColor: c.papier },
  appuye: { opacity: 0.7 },
});
