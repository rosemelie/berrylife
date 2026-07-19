import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing } from '../theme';
import { JEUNE_PRACTICES, getCurrentJeuneWindow, isJeuneDay, WINDOW_TITLES } from '../data/jeune';

const pad2 = (n: number) => String(n).padStart(2, '0');
const parseTime = (hhmm: string): [number, number] => {
  const [h, m] = hhmm.split(':').map(Number);
  return [h || 0, m || 0];
};
const formatTime = (h: number, m: number) => `${pad2(((h % 24) + 24) % 24)}:${pad2(m)}`;

export function ModeJeuneScreen() {
  const nav = useNavigation() as any;
  const th = useTheme();
  const {
    jeuneModeActive, jeunePracticeId, jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime,
    toggle, setJeunePractice, setJeuneDates, setJeuneTimes,
  } = useStore();

  const [startInput, setStartInput] = useState(jeuneStartDate);
  const [endInput, setEndInput] = useState(jeuneEndDate);

  const currentYear = new Date().getFullYear();
  const activeToday = jeuneModeActive && isJeuneDay(jeuneStartDate, jeuneEndDate);
  const currentWindow = activeToday ? getCurrentJeuneWindow(jeuneWakeTime, jeuneBreakTime) : null;

  const activatePractice = (practiceId: string) => {
    const practice = JEUNE_PRACTICES.find(p => p.id === practiceId);
    if (!practice) return;
    const dates = practice.getDates(currentYear);
    const start = dates?.start ?? '';
    const end = dates?.end ?? '';
    setJeunePractice(practiceId, start, end, practice.defaultWakeTime, practice.defaultBreakTime);
    setStartInput(start);
    setEndInput(end);
  };

  const activateCustom = () => {
    setJeunePractice('custom', jeuneStartDate, jeuneEndDate, jeuneWakeTime, jeuneBreakTime);
  };

  const applyManualDates = () => {
    setJeuneDates(startInput.trim(), endInput.trim());
  };

  const [wakeH, wakeM] = parseTime(jeuneWakeTime);
  const [breakH, breakM] = parseTime(jeuneBreakTime);
  // Heures et minutes (pas de 15) réglées indépendamment l'une de l'autre.
  const setWakeHour = (h: number) => setJeuneTimes(formatTime(h, wakeM), jeuneBreakTime);
  const setWakeMinute = (m: number) => setJeuneTimes(formatTime(wakeH, m), jeuneBreakTime);
  const setBreakHour = (h: number) => setJeuneTimes(jeuneWakeTime, formatTime(h, breakM));
  const setBreakMinute = (m: number) => setJeuneTimes(jeuneWakeTime, formatTime(breakH, m));

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(18) }]}>🌙 Mode Jeûne</Text>
        </View>

        {/* Intro — ton neutre, aucune notion de mérite/discipline/perte de poids */}
        <View style={[s.introCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.introTxt, { color: th.textMain, fontFamily: th.body, fontSize: th.fs(12) }]}>
            Adapte tes quêtes du jour à un jeûne religieux — quêtes de logistique et de soin (hydratation, anticipation, repos, recueillement) selon l'heure. Ce mode n'a{' '}
            <Text style={{ fontFamily: th.bodyBold }}>aucun impact</Text> sur la taille de ta Bonbonnière ni sur le budget d'énergie du jour.
          </Text>
        </View>

        {jeuneModeActive && (
          <View style={[s.activeBanner, { borderColor: colors.blueberry }]}>
            <Text style={[s.activeTxt, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>
              ✓ Actif{jeuneStartDate && jeuneEndDate ? ` — du ${jeuneStartDate} au ${jeuneEndDate}` : ''}
            </Text>
            {activeToday && (
              <Text style={[s.activeSub, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
                Aujourd'hui : {currentWindow ? WINDOW_TITLES[currentWindow] : 'hors fenêtre dédiée'}
              </Text>
            )}
            <TouchableOpacity style={s.deactivateBtn} onPress={() => toggle('jeuneModeActive')} activeOpacity={0.8}>
              <Text style={[s.deactivateTxt, { fontFamily: th.bodyBold }]}>Désactiver (garde la config)</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Pratiques connues — activation en un tap, dates pré-remplies selon l'année en cours */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Pratique</Text>
        <View style={{ gap: 8, paddingHorizontal: spacing.lg }}>
          {JEUNE_PRACTICES.map(practice => {
            const dates = practice.getDates(currentYear);
            const isSelected = jeunePracticeId === practice.id;
            return (
              <TouchableOpacity
                key={practice.id}
                style={[s.practiceCard, { backgroundColor: th.cardBg, borderColor: isSelected ? colors.blueberry : th.cardBorder }, isSelected && { borderWidth: 2 }]}
                onPress={() => activatePractice(practice.id)}
                activeOpacity={0.8}
              >
                <Text style={{ fontSize: 22 }}>{practice.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[s.practiceLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>{practice.label}</Text>
                  <Text style={[s.practiceDates, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>
                    {dates ? `${dates.start} → ${dates.end}` : `Pas de date pré-remplie pour ${currentYear} — saisis-la manuellement`}
                  </Text>
                  {practice.approxNote && (
                    <Text style={[s.practiceNote, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(9) }]}>{practice.approxNote}</Text>
                  )}
                </View>
                {isSelected && <Ionicons name="checkmark-circle" size={20} color={colors.blueberry} />}
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={[s.practiceCard, { backgroundColor: th.cardBg, borderColor: jeunePracticeId === 'custom' ? colors.blueberry : th.cardBorder }, jeunePracticeId === 'custom' && { borderWidth: 2 }]}
            onPress={activateCustom}
            activeOpacity={0.8}
          >
            <Text style={{ fontSize: 22 }}>✏️</Text>
            <View style={{ flex: 1 }}>
              <Text style={[s.practiceLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>Autre / saisie libre</Text>
              <Text style={[s.practiceDates, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(11) }]}>Pour toute pratique non listée</Text>
            </View>
            {jeunePracticeId === 'custom' && <Ionicons name="checkmark-circle" size={20} color={colors.blueberry} />}
          </TouchableOpacity>
        </View>

        {/* Dates — toujours modifiables, quelle que soit la pratique choisie */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Dates</Text>
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Début</Text>
              <TextInput
                style={[s.dateInput, { color: th.textMain, borderColor: th.cardBorder, fontFamily: th.body, fontSize: th.fs(12) }]}
                placeholder="AAAA-MM-JJ"
                placeholderTextColor={th.textSub}
                value={startInput}
                onChangeText={setStartInput}
                onBlur={applyManualDates}
                onSubmitEditing={applyManualDates}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Fin</Text>
              <TextInput
                style={[s.dateInput, { color: th.textMain, borderColor: th.cardBorder, fontFamily: th.body, fontSize: th.fs(12) }]}
                placeholder="AAAA-MM-JJ"
                placeholderTextColor={th.textSub}
                value={endInput}
                onChangeText={setEndInput}
                onBlur={applyManualDates}
                onSubmitEditing={applyManualDates}
              />
            </View>
          </View>
        </View>

        {/* Horaires — proposés par défaut selon la pratique, toujours modifiables */}
        <Text style={[s.sectionTitle, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Horaires</Text>
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>Repas avant l'aube / début du jeûne</Text>
          <TimeStepper hour={wakeH} minute={wakeM} onHour={setWakeHour} onMinute={setWakeMinute} textColor={th.textMain} fontFamily={th.heading} />

          <Text style={[s.fieldLabel, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10), marginTop: 14 }]}>Rupture du jeûne</Text>
          <TimeStepper hour={breakH} minute={breakM} onHour={setBreakHour} onMinute={setBreakMinute} textColor={th.textMain} fontFamily={th.heading} />
        </View>

        <View style={[s.vigilanceBox, { borderColor: th.cardBorder }]}>
          <Text style={[s.vigilanceTxt, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>
            Ici, aucune quête ne parle de perte de poids, de contrôle alimentaire ou de mérite lié à la restriction — uniquement de logistique et de soin.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TimeStepper({ hour, minute, onHour, onMinute, textColor, fontFamily }: {
  hour: number; minute: number; onHour: (h: number) => void; onMinute: (m: number) => void; textColor: string; fontFamily: string;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 }}>
      <View style={s.stepper}>
        <TouchableOpacity style={s.stepBtn} onPress={() => onHour((hour + 23) % 24)}><Text style={s.stepTxt}>−</Text></TouchableOpacity>
        <Text style={[s.stepVal, { color: textColor, fontFamily }]}>{pad2(hour)}</Text>
        <TouchableOpacity style={s.stepBtn} onPress={() => onHour((hour + 1) % 24)}><Text style={s.stepTxt}>+</Text></TouchableOpacity>
      </View>
      <Text style={{ color: textColor, fontFamily, fontSize: 16 }}>:</Text>
      <View style={s.stepper}>
        <TouchableOpacity style={s.stepBtn} onPress={() => onMinute((minute + 45) % 60)}><Text style={s.stepTxt}>−</Text></TouchableOpacity>
        <Text style={[s.stepVal, { color: textColor, fontFamily }]}>{pad2(minute)}</Text>
        <TouchableOpacity style={s.stepBtn} onPress={() => onMinute((minute + 15) % 60)}><Text style={s.stepTxt}>+</Text></TouchableOpacity>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 2 },
  title: {},

  introCard: { marginHorizontal: spacing.lg, marginBottom: 14, padding: 14, borderRadius: 16, borderWidth: 1 },
  introTxt: { lineHeight: 18 },

  activeBanner: { marginHorizontal: spacing.lg, marginBottom: 16, padding: 14, borderRadius: 16, borderWidth: 1.5, backgroundColor: 'rgba(98,64,191,0.08)' },
  activeTxt: {},
  activeSub: { marginTop: 2 },
  deactivateBtn: { marginTop: 10, alignSelf: 'flex-start' },
  deactivateTxt: { color: colors.cerise, fontSize: 12 },

  sectionTitle: { marginHorizontal: spacing.lg, marginBottom: 8, marginTop: 4, textTransform: 'uppercase', letterSpacing: 0.5 },

  practiceCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 14, borderWidth: 1, padding: 12 },
  practiceLabel: { marginBottom: 2 },
  practiceDates: {},
  practiceNote: { marginTop: 2, lineHeight: 12 },

  card: { marginHorizontal: spacing.lg, marginTop: 12, padding: 14, borderRadius: 16, borderWidth: 1 },
  fieldLabel: { marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.3 },
  dateInput: { borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: '#DE7CCB', alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: '#DE7CCB', fontSize: 15, fontWeight: '700', lineHeight: 18 },
  stepVal: { fontSize: 15, minWidth: 24, textAlign: 'center' },

  vigilanceBox: { marginHorizontal: spacing.lg, marginTop: 16, padding: 12, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed' },
  vigilanceTxt: { lineHeight: 15, textAlign: 'center' },
});
