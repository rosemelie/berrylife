import React, { useState } from 'react';
import { StyleSheet, Linking } from 'react-native';
import { View, Text, TouchableOpacity } from '../nuit/rn';
import { fonts, spacing } from '../theme';
import { CrisisTheme, getCrisisResource } from '../data/crisisResources';

// Composant d'interruption dédié (brief §2, branche 1) — pas une bulle de chat parmi
// d'autres. Réutilisable pour le Mode TCA (carnet : les deux mécanismes partagent le
// même système) via `variant`, qui ne change que le titre/le ton, jamais la structure.
//
// Ne se ferme jamais complètement (pas de croix qui la fait disparaître) — seulement
// "Réduire", qui la ramène à un bandeau épinglé toujours visible/tapable. C'est
// volontaire : le brief interdit de laisser croire qu'un signal a été "traité" et
// suppose qu'il doit rester accessible tant que la conversation continue.
interface CrisisInterruptCardProps {
  theme: CrisisTheme | null;
  variant?: 'danger' | 'tca';
}

const COPY: Record<'danger' | 'tca', { title: string; body: string }> = {
  danger: {
    title: '💜 Tu n\'es pas seul·e',
    body: "Ce que tu viens de partager peut être grave. Voici une ressource capable d'agir en temps réel, tout de suite — ce n'est pas nous qui prévenons quelqu'un à ta place, c'est à toi de faire ce pas si tu en as besoin.",
  },
  tca: {
    title: '💜 Prenons un instant',
    body: "Ce que tu décris mérite un vrai accompagnement. Voici une ressource capable d'agir en temps réel, tout de suite.",
  },
};

export function CrisisInterruptCard({ theme, variant = 'danger' }: CrisisInterruptCardProps) {
  const [collapsed, setCollapsed] = useState(false);
  const resource = getCrisisResource(theme);
  const copy = COPY[variant];

  if (collapsed) {
    return (
      <TouchableOpacity style={s.pinnedBar} onPress={() => setCollapsed(false)} activeOpacity={0.85}>
        <Text style={s.pinnedTxt}>💜 Ressources d'aide disponibles — {resource.label}</Text>
        <Text style={s.pinnedAction}>Voir ↓</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={s.card}>
      <Text style={s.title}>{copy.title}</Text>
      <Text style={s.body}>{copy.body}</Text>

      <View style={s.resourceBox}>
        <Text style={s.resourceLabel}>{resource.label}</Text>
        <View style={s.numbersRow}>
          {resource.numbers.map((n) => (
            <TouchableOpacity key={n.contact} style={s.numBtn} onPress={() => Linking.openURL(n.link)} activeOpacity={0.85}>
              <Text style={s.numVal}>📞 {n.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={s.resourceDesc}>{resource.description}</Text>
      </View>

      <Text style={s.continues}>Tu peux continuer à écrire ici si tu en as besoin — cette carte reste disponible.</Text>

      <TouchableOpacity onPress={() => setCollapsed(true)} activeOpacity={0.7}>
        <Text style={s.collapseLink}>Réduire ↑</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: '#1C1220', borderRadius: 18, padding: 16, margin: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1.5, borderColor: '#5A4568',
  },
  title: { fontFamily: fonts.heading, fontSize: 16, color: '#FBDE9C', marginBottom: 6, textAlign: 'center' },
  body: { fontFamily: fonts.body, fontSize: 12.5, color: '#E8D8F0', lineHeight: 18, textAlign: 'center', marginBottom: 14 },

  resourceBox: { backgroundColor: '#2A1F30', borderRadius: 14, padding: 12, alignItems: 'center', marginBottom: 10 },
  resourceLabel: { fontFamily: fonts.bodyBold, fontSize: 12, color: '#C9A8D8', marginBottom: 8, textAlign: 'center' },
  numbersRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 6 },
  numBtn: { backgroundColor: '#FBDE9C', borderRadius: 12, paddingVertical: 9, paddingHorizontal: 14 },
  numVal: { fontFamily: fonts.heading, fontSize: 13, color: '#3A2408' },
  resourceDesc: { fontFamily: fonts.body, fontSize: 10, color: '#A898B8', textAlign: 'center', marginTop: 2 },

  continues: { fontFamily: fonts.body, fontSize: 10.5, color: '#8A7898', textAlign: 'center', lineHeight: 15, marginBottom: 8 },
  collapseLink: { textAlign: 'center', fontSize: 11, color: '#C9A8D8', fontFamily: fonts.bodyBold, paddingVertical: 4 },

  pinnedBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#1C1220', borderRadius: 14, padding: 12, margin: spacing.md, marginBottom: spacing.sm,
    borderWidth: 1.5, borderColor: '#5A4568',
  },
  pinnedTxt: { flex: 1, fontFamily: fonts.bodyBold, fontSize: 11.5, color: '#E8D8F0', marginRight: 8 },
  pinnedAction: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#FBDE9C' },
});
