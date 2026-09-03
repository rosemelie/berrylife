import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { STATS, StatKey, rankFromXp, DORMANT_AFTER_DAYS } from '../data/stats';
import { STATS_TEXT } from '../i18n/stats';
import { daysSince } from '../data/accalmie';

// Une carte de domaine (Corps/Foyer/Esprit/Cœur/Création) pour la section "Mes domaines"
// de ParcoursScreen — brief stats phase 2. Lit statXp/statLastActivity elle-même (pas de
// props de données) pour rester triviale à répéter en grille depuis l'écran parent.
export function StatDomainCard({ statKey, fullWidth }: { statKey: StatKey; fullWidth?: boolean }) {
  const { statXp, statLastActivity, appLanguage } = useStore();
  const th = useTheme();
  const t = STATS_TEXT[appLanguage];
  const meta = STATS[statKey];
  const xp = statXp[statKey];
  const lastActivity = statLastActivity[statKey];
  const { rank, nextRank, nextXp, progress } = rankFromXp(xp);

  // Jamais touché = affichage normal, pas "au repos" — un compte tout neuf ne doit pas
  // ouvrir sur cinq domaines endormis (brief §4).
  const isDormant = lastActivity !== '' && daysSince(lastActivity) > DORMANT_AFTER_DAYS;

  return (
    <View
      style={[
        s.card,
        { backgroundColor: th.cardBg, borderColor: th.cardBorder, width: fullWidth ? '100%' : '48%' },
        isDormant && { opacity: 0.6 },
      ]}
    >
      <View style={s.topRow}>
        <View style={[s.iconWrap, { backgroundColor: `${meta.color}26` }]}>
          <Ionicons name={meta.icon as any} size={16} color={meta.color} />
        </View>
        <View style={[s.rankBadge, { borderColor: meta.color }]}>
          <Text style={[s.rankBadgeTxt, { color: meta.color, fontFamily: th.heading, fontSize: th.fs(12) }]}>{rank}</Text>
        </View>
      </View>

      <Text style={[s.label, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(13) }]} numberOfLines={1}>
        {meta.label}
      </Text>
      <View style={s.xpRow}>
        <Text style={[s.xpValue, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(12) }]}>{xp}</Text>
        <Text style={[s.xpSuffix, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}> {t.xpSuffix}</Text>
        {isDormant && (
          <View style={s.dormantPill}>
            <Text style={[s.dormantTxt, { fontFamily: th.body, color: th.textSub, fontSize: th.fs(9) }]}>{t.dormantLabel}</Text>
          </View>
        )}
      </View>

      <View style={s.barTrack}>
        <View style={[s.barFill, { width: `${Math.round(progress * 100)}%` as any, backgroundColor: meta.color }]} />
      </View>
      <Text style={[s.hint, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(9) }]} numberOfLines={1}>
        {nextRank
          ? t.nextRankHint.replace('{n}', String(Math.max(0, nextXp - xp))).replace('{rank}', nextRank)
          : t.maxRankHint}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1.5, padding: 12, gap: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rankBadge: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  rankBadgeTxt: { fontSize: 12 },
  label: { marginTop: 6 },
  xpRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 4 },
  xpValue: {},
  xpSuffix: {},
  dormantPill: { backgroundColor: 'rgba(0,0,0,0.08)', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
  dormantTxt: { fontSize: 9 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden', marginTop: 4 },
  barFill: { height: '100%', borderRadius: 3 },
  hint: { marginTop: 2 },
});
