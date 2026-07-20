import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import Svg, { Polyline, Circle, Line as SvgLine } from 'react-native-svg';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../theme';
import { getAccalmiePhase, computeVariationPercent } from '../data/accalmie';

const SCORE_LABELS: Record<number, string> = {
  0: 'Pas répondu',
  1: 'Très stable',
  2: 'Plutôt stable',
  3: 'Quelques fluctuations',
  4: 'Fluctuations marquées',
  5: 'Fluctuations très marquées',
};

function TrendChart({ data, days, color, textColor }: {
  data: { date: string; score: number }[]; days: 7 | 30; color: string; textColor: string;
}) {
  const width = 300, height = 140, padding = 16;
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date)).slice(-days);
  if (sorted.length === 0) {
    return (
      <View style={{ height, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: textColor, fontSize: 12 }}>Pas encore de données — reviens après ton premier test énergétique.</Text>
      </View>
    );
  }
  const max = 15, min = 0;
  const stepX = sorted.length > 1 ? (width - padding * 2) / (sorted.length - 1) : 0;
  const toXY = (i: number, score: number) => {
    const x = padding + i * stepX;
    const y = height - padding - ((score - min) / (max - min)) * (height - padding * 2);
    return { x, y };
  };
  const points = sorted.map((d, i) => { const { x, y } = toXY(i, d.score); return `${x},${y}`; }).join(' ');
  const midY = toXY(0, (max - min) / 2).y;
  return (
    <Svg width={width} height={height}>
      <SvgLine x1={padding} y1={midY} x2={width - padding} y2={midY} stroke={textColor} strokeOpacity={0.15} strokeWidth={1} />
      <Polyline points={points} fill="none" stroke={color} strokeWidth={2.5} />
      {sorted.map((d, i) => { const { x, y } = toXY(i, d.score); return <Circle key={d.date} cx={x} cy={y} r={3.5} fill={color} />; })}
    </Svg>
  );
}

export function ModeAccalmieScreen() {
  const nav = useNavigation() as any;
  const th = useTheme();
  const {
    accalmieModeActive, moodFluctuationScore, accalmieOverride, scoreHistory,
    setMoodFluctuationScore, setAccalmieOverride,
  } = useStore();

  const [rangeDays, setRangeDays] = useState<7 | 30>(7);

  const phase = accalmieModeActive ? getAccalmiePhase(scoreHistory) : null;
  const variationPct = Math.round(computeVariationPercent(scoreHistory));

  const phaseLabel = phase === 'up' ? 'Hausse marquée' : phase === 'down' ? 'Baisse marquée' : 'Stable pour l\'instant';

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(18) }]}>🌗 Mode Accalmie</Text>
        </View>

        <View style={[s.introCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.introTxt, { color: th.textMain, fontFamily: th.body, fontSize: th.fs(12) }]}>
            Pense aux hauts et bas d'énergie ou d'humeur marqués — jamais un diagnostic, jamais une alerte.
            Ce mode ne bloque rien et ne détecte aucun comportement (achats, horaires) :{' '}
            <Text style={{ fontFamily: th.bodyBold }}>juste un journal de tendance</Text> et, en coulisses,
            un panier de quêtes adapté sans jamais te le signaler.
          </Text>
        </View>

        <View style={[s.statusBanner, { borderColor: accalmieModeActive ? colors.blueberry : th.cardBorder, backgroundColor: accalmieModeActive ? 'rgba(98,64,191,0.08)' : 'transparent' }]}>
          <Text style={[s.statusTxt, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>
            {accalmieModeActive ? '✓ Actif' : 'Inactif'}
          </Text>
          {accalmieModeActive && (
            <Text style={[s.statusSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
              Tendance actuelle : {phaseLabel}{variationPct > 0 ? ` (variation ${variationPct}%)` : ''}
            </Text>
          )}
        </View>

        {/* Journal de tendance — toujours accessible une fois le mode activé, mais visible
            même inactif pour comprendre pourquoi (courbe stable = pas de déclenchement). */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Journal de tendance</Text>
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={s.rangeRow}>
            {([7, 30] as const).map(d => (
              <TouchableOpacity
                key={d}
                style={[s.rangeBtn, { borderColor: th.cardBorder }, rangeDays === d && { backgroundColor: colors.blueberry, borderColor: colors.blueberry }]}
                onPress={() => setRangeDays(d)}
                activeOpacity={0.8}
              >
                <Text style={[s.rangeBtnTxt, { color: rangeDays === d ? '#FEEEFC' : th.textMain, fontFamily: th.bodyBold }]}>{d} jours</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ marginTop: 10, alignItems: 'center' }}>
            <TrendChart data={scoreHistory} days={rangeDays} color={colors.blueberry} textColor={th.textMain} />
          </View>
        </View>

        {/* Question du questionnaire d'adaptation — éditable ici à tout moment, pas seulement
            à la création de compte. Seuil d'activation automatique : ≥4/5. */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Fluctuations d'énergie / humeur</Text>
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>
            As-tu tendance à vivre des hauts et bas d'énergie ou d'humeur marqués ?
          </Text>
          <View style={s.scoreRow}>
            {[1, 2, 3, 4, 5].map(n => (
              <TouchableOpacity
                key={n}
                style={[s.scoreDot, { borderColor: th.cardBorder }, moodFluctuationScore === n && { backgroundColor: colors.blueberry, borderColor: colors.blueberry }]}
                onPress={() => setMoodFluctuationScore(n)}
                activeOpacity={0.8}
              >
                <Text style={[s.scoreDotTxt, { color: moodFluctuationScore === n ? '#FEEEFC' : th.textMain, fontFamily: th.bodyBold }]}>{n}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10), marginTop: 8, textTransform: 'none' }]}>
            {SCORE_LABELS[moodFluctuationScore]}
          </Text>
        </View>

        {/* Réglages → Sujets sensibles : override manuel, indépendant du score ci-dessus. */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Sujets sensibles — contrôle manuel</Text>
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          {([
            { key: 'auto', label: 'Automatique', desc: 'Suit ta réponse ci-dessus et la courbe réelle.' },
            { key: 'on', label: 'Toujours activé', desc: 'Force le mode, quel que soit le score ou la courbe.' },
            { key: 'off', label: 'Toujours désactivé', desc: 'Désactive le mode, quel que soit le score ou la courbe.' },
          ] as const).map(opt => (
            <TouchableOpacity
              key={opt.key}
              style={[s.overrideRow, { borderColor: th.cardBorder }, accalmieOverride === opt.key && { borderColor: colors.blueberry, borderWidth: 2 }]}
              onPress={() => setAccalmieOverride(opt.key)}
              activeOpacity={0.8}
            >
              <View style={{ flex: 1 }}>
                <Text style={[s.overrideLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>{opt.label}</Text>
                <Text style={[s.overrideDesc, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>{opt.desc}</Text>
              </View>
              {accalmieOverride === opt.key && <Ionicons name="checkmark-circle" size={20} color={colors.blueberry} />}
            </TouchableOpacity>
          ))}
        </View>

        <View style={[s.vigilanceBox, { borderColor: th.cardBorder }]}>
          <Text style={[s.vigilanceTxt, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>
            La Bonbonnière et les chips du Panier fonctionnent normalement, sans impact de ce mode.
            Le panier de quêtes s'adapte parfois en silence — jamais annoncé, jamais imposé.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 2 },
  title: {},

  introCard: { marginHorizontal: spacing.lg, marginBottom: 14, padding: 14, borderRadius: 16, borderWidth: 1 },
  introTxt: { lineHeight: 18 },

  statusBanner: { marginHorizontal: spacing.lg, marginBottom: 16, padding: 14, borderRadius: 16, borderWidth: 1.5 },
  statusTxt: {},
  statusSub: { marginTop: 2 },

  sectionTitle: { marginHorizontal: spacing.lg, marginBottom: 8, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },

  card: { marginHorizontal: spacing.lg, marginTop: 4, marginBottom: 12, padding: 14, borderRadius: 16, borderWidth: 1 },

  rangeRow: { flexDirection: 'row', gap: 8 },
  rangeBtn: { flex: 1, paddingVertical: 8, borderRadius: 12, borderWidth: 1.5, alignItems: 'center' },
  rangeBtnTxt: { fontSize: 12 },

  fieldLabel: { marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.3 },
  scoreRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  scoreDot: { flex: 1, height: 40, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  scoreDotTxt: { fontSize: 15 },

  overrideRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderRadius: 14, padding: 12, marginBottom: 8 },
  overrideLabel: { marginBottom: 2 },
  overrideDesc: { lineHeight: 15 },

  vigilanceBox: { marginHorizontal: spacing.lg, marginTop: 4, padding: 12, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' },
  vigilanceTxt: { lineHeight: 15, textAlign: 'center' },
});
