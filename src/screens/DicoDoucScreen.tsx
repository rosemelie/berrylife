import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, colors, spacing } from '../theme';

const DICO = [
  {
    key: 'tdah',
    icon: '🌀',
    iconBg: '#FBDE9C',
    title: 'TDA / TDAH',
    explain: "Ton cerveau va à 1000 à l'heure ! Tu as des milliards d'idées, mais tu manques de la \"colle\" (la dopamine) qui permet de rester concentré·e sur une tâche ennuyeuse. Ce n'est pas de la flemme, c'est ton cerveau qui cherche du fun pour fonctionner !",
    tip: "Nous transformons les tâches ennuyeuses en quêtes épiques pour donner à ton cerveau la petite étincelle de jeu dont il a besoin pour démarrer.",
  },
  {
    key: 'anx',
    icon: '☁️',
    iconBg: '#D9EEC9',
    title: 'Anxiété',
    explain: "Ton système d'alarme intérieur est un peu trop protecteur. Il perçoit du danger ou anticipe des catastrophes même quand tu es en sécurité. C'est épuisant pour le corps et l'esprit d'être toujours sur le qui-vive.",
    tip: "La Safe Place est là pour toi. Aucun chrono stressant, juste une respiration douce et la possibilité de tout mettre en pause sans jamais culpabiliser.",
  },
  {
    key: 'fat',
    icon: '🪫',
    iconBg: '#FCDAF8',
    title: 'Fatigue Chronique / Spoonie',
    explain: "Imagine que ta batterie de téléphone soit cassée. Même après une nuit de charge (sommeil), elle ne dépasse jamais les 30%, et se vide très vite. Tu dois mesurer chaque effort (la théorie des cuillères).",
    tip: "C'est à ça que sert ta Bonbonnière d'énergie ! Elle t'apprend à ne pas te surmener et à activer le Mode Zéro Énergie les jours difficiles.",
  },
  {
    key: 'dep',
    icon: '🌧️',
    iconBg: '#D9EEC9',
    title: 'Dépression',
    explain: "Un nuage lourd qui masque le soleil et les émotions. Sortir du lit ou te laver peut te paraître insurmontable, comme s'il fallait soulever une montagne. Tu n'es pas faible, tu portes juste un poids invisible très lourd.",
    tip: "Célébrer les micro-victoires. Si tu as juste réussi à boire un verre d'eau aujourd'hui, nous te donnerons autant d'étoiles que si tu avais gravi l'Everest. ⭐",
  },
  {
    key: 'aut',
    icon: '🧩',
    iconBg: '#CCE8B7',
    title: 'Autisme / TSA',
    explain: "Tu captes le monde sans aucun filtre. Les lumières, les bruits, ou la foule peuvent saturer ton cerveau. Les interactions sociales demandent parfois de \"masquer\" (faire semblant), ce qui vide tes batteries à vitesse grand V.",
    tip: "Le mode Overstimulated (Surstimulation) permet de couper toutes les couleurs et animations pour t'offrir un refuge visuel calme et prévisible.",
  },
];

export function DicoDoucScreen() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <View style={s.header}>
        <Text style={s.title}>Le Dico Doux 📖</Text>
        <Text style={s.sub}>Ton cerveau n'est pas cassé, il fonctionne juste à sa façon. Appuie pour mieux comprendre.</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 60, gap: 12 }}>
        {DICO.map(item => {
          const isOpen = open === item.key;
          return (
            <View key={item.key} style={s.card}>
              <TouchableOpacity
                style={s.cardHeader}
                onPress={() => setOpen(isOpen ? null : item.key)}
                activeOpacity={0.85}
              >
                <View style={[s.iconWrap, { backgroundColor: item.iconBg }]}>
                  <Text style={{ fontSize: 20 }}>{item.icon}</Text>
                </View>
                <Text style={s.cardTitle}>{item.title}</Text>
                <Text style={[s.chevron, isOpen && s.chevronOpen]}>▼</Text>
              </TouchableOpacity>

              {isOpen && (
                <View style={s.cardBody}>
                  <Text style={s.explainText}>
                    <Text style={{ fontWeight: '700', color: colors.chocolateKisses }}>Ce qu'il se passe : </Text>
                    {item.explain}
                  </Text>
                  <View style={s.tip}>
                    <Text style={{ fontSize: 16, marginTop: -2 }}>🍓</Text>
                    <Text style={s.tipText}>
                      <Text style={{ fontWeight: '700' }}>L'aide de Berry Life : </Text>
                      {item.tip}
                    </Text>
                  </View>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },

  header: { backgroundColor: '#FCDAF8', padding: spacing.lg, paddingTop: spacing.md, alignItems: 'center', borderBottomWidth: 1.5, borderBottomColor: '#FCDAF8' },
  title: { fontFamily: fonts.heading, fontSize: 22, color: colors.chocolateKisses, marginBottom: 6 },
  sub: { fontSize: 13, color: '#402A7E', lineHeight: 20, textAlign: 'center' },

  card: { backgroundColor: '#FEEEFC', borderRadius: 18, borderWidth: 1.5, borderColor: '#FCDAF8', overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  iconWrap: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.chocolateKisses, flex: 1 },
  chevron: { fontSize: 16, color: '#DE7CCB' },
  chevronOpen: { transform: [{ rotate: '180deg' }] },

  cardBody: { paddingHorizontal: 16, paddingBottom: 16, borderTopWidth: 1, borderTopColor: '#FCDAF8', borderStyle: 'dashed', paddingTop: 14 },
  explainText: { fontSize: 13, color: '#5E1750', lineHeight: 22, marginBottom: 12 },
  tip: { backgroundColor: '#FEEEFC', borderRadius: 12, padding: 12, borderLeftWidth: 4, borderLeftColor: '#DE7CCB', flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  tipText: { fontSize: 12, color: colors.chocolateKisses, flex: 1, lineHeight: 20 },
});
