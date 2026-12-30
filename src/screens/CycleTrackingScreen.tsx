import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { spacing } from '../theme';

const MONTHS_FULL = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

// Calcule le streak de contraception : jours consécutifs cochés en remontant depuis aujourd'hui
function computeStreak(dates: string[]): number {
  const set = new Set(dates);
  let streak = 0;
  const d = new Date();
  while (true) {
    const key = d.toISOString().split('T')[0];
    if (!set.has(key)) break;
    streak += 1;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

export function CycleTrackingScreen() {
  const nav = useNavigation() as any;
  const { cycleDays, toggleCycleDay, contraceptionDates, toggleContraceptionToday, journalEntries } = useStore();
  const th = useTheme();

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth());
  const [year, setYear] = useState(now.getFullYear());

  const todayStr = new Date().toISOString().split('T')[0];
  const takenToday = contraceptionDates.includes(todayStr);
  const streak = computeStreak(contraceptionDates);
  const entriesByDate = new Set(journalEntries.map(e => e.date));

  const renderGrid = () => {
    const cells = [];
    const firstDay = new Date(year, month, 1).getDay();
    const offset = firstDay === 0 ? 6 : firstDay - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const isCurrentMonth = month === now.getMonth() && year === now.getFullYear();

    for (let i = 0; i < offset; i++) cells.push(<View key={`e${i}`} style={s.calEmpty} />);
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${month + 1}-${d}`;
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const type = cycleDays[key] || '';
      const hasEntry = entriesByDate.has(dateStr);
      const isToday = isCurrentMonth && d === now.getDate();
      const bg = type === 'rules' ? '#D70007' : type === 'fertile' ? '#FBDE9C' : type === 'luteal' ? '#CCE8B7' : th.cardBg;
      const textC = type === 'rules' ? '#FEEEFC' : type === 'fertile' ? '#750004' : type === 'luteal' ? '#1B1236' : th.textSub;
      cells.push(
        <TouchableOpacity
          key={key}
          style={[s.calDay, { backgroundColor: bg, borderColor: th.cardBorder }, isToday && s.calToday]}
          onPress={() => toggleCycleDay(key)}
          accessibilityRole="button" accessibilityLabel={`${d} ${MONTHS_FULL[month]}, ${type === 'rules' ? 'règles' : type === 'fertile' ? 'période fertile' : type === 'luteal' ? 'phase lutéale' : 'rien de noté'}`}
          activeOpacity={0.7}
        >
          <Text style={[s.calDayText, { color: textC }]}>{d}</Text>
          {hasEntry && !type && <View style={s.calEntryDot} />}
        </TouchableOpacity>
      );
    }
    return cells;
  };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel="Retour">
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>💧 Cycle & contraception</Text>
        </View>

        {/* Contraception du jour */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Contraception</Text>
          <TouchableOpacity
            style={[s.pillBtn, takenToday && s.pillBtnActive]}
            onPress={toggleContraceptionToday}
            activeOpacity={0.85}
          >
            <Ionicons name={takenToday ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={takenToday ? '#FEEEFC' : '#DE7CCB'} />
            <Text style={[s.pillBtnTxt, takenToday && { color: '#FEEEFC' }]}>
              {takenToday ? 'Prise aujourd\'hui ✓' : 'Marquer comme prise aujourd\'hui'}
            </Text>
          </TouchableOpacity>
          <View style={s.streakRow}>
            <Text style={{ fontSize: 18 }}>🔥</Text>
            <Text style={[s.streakTxt, { color: th.textMain, fontFamily: th.heading }]}>{streak}</Text>
            <Text style={[s.streakLbl, { color: th.textSub }]}>jour{streak > 1 ? 's' : ''} d'affilée</Text>
          </View>
        </View>

        {/* Calendrier de cycle */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>📅 Calendrier</Text>
          <Text style={[s.label, { color: th.textSub, marginBottom: 10, fontWeight: '400' }]}>
            Touche les jours pour marquer ton cycle — tes données restent sur ton téléphone
          </Text>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            {[['#D70007','Règles'],['#FBDE9C','Fertile'],['#CCE8B7','Phase lutéale']].map(([col, lbl]) => (
              <View key={lbl} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: col, borderWidth: 1, borderColor: th.cardBorder }} />
                <Text style={{ fontSize: 10, color: th.textSub }}>{lbl}</Text>
              </View>
            ))}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mois précédent" style={[s.calNav, { borderColor: th.cardBorder }]} onPress={() => {
              if (month === 0) { setMonth(11); setYear(y => y - 1); }
              else setMonth(m => m - 1);
            }}>
              <Text style={{ color: th.textSub, fontSize: 16 }}>‹</Text>
            </TouchableOpacity>
            <Text style={{ fontFamily: th.heading, fontSize: 15, color: th.textMain }}>
              {MONTHS_FULL[month]} {year}
            </Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mois suivant" style={[s.calNav, { borderColor: th.cardBorder }]} onPress={() => {
              if (month === 11) { setMonth(0); setYear(y => y + 1); }
              else setMonth(m => m + 1);
            }}>
              <Text style={{ color: th.textSub, fontSize: 16 }}>›</Text>
            </TouchableOpacity>
          </View>

          <View style={s.calWeek}>
            {['L','M','M','J','V','S','D'].map((d, i) => (
              <Text key={i} style={[s.calWeekDay, { color: th.textSub }]}>{d}</Text>
            ))}
          </View>
          <View style={s.calGrid}>{renderGrid()}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 20 },

  card: { margin: spacing.md, borderRadius: 18, padding: 16, borderWidth: 1.5 },
  cardTitle: { fontSize: 16, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 8 },

  pillBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderColor: '#DE7CCB', borderRadius: 14, paddingVertical: 12 },
  pillBtnActive: { backgroundColor: '#DE7CCB' },
  pillBtnTxt: { color: '#A72A8E', fontWeight: '700', fontSize: 13 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 12 },
  streakTxt: { fontSize: 18 },
  streakLbl: { fontSize: 12 },

  calNav: { backgroundColor: 'transparent', borderWidth: 1.5, borderRadius: 14, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  calWeek: { flexDirection: 'row', marginBottom: 4 },
  calWeekDay: { flex: 1, textAlign: 'center', fontSize: 9, fontWeight: '700' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calDay: { width: '14.28%', aspectRatio: 1, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  calEntryDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#DE7CCB', marginTop: 2 },
  calEmpty: { width: '14.28%', aspectRatio: 1 },
  calToday: { borderWidth: 2.5, borderColor: '#DE7CCB' },
  calDayText: { fontSize: 11, fontWeight: '600' },
});
