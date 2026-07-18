import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { spacing } from '../theme';

const MOODS = ['😩','😔','😐','🙂','😊'];
const MOOD_LABELS = ['Très difficile','Difficile','Neutre','Bien','Très bien'];

const EMOTION_TAGS = ['😊 Joie','😢 Tristesse','😰 Peur','😤 Colère','😴 Fatigue','😶 Vide','🥰 Amour','😬 Stress'];

const MONTHS_SHORT = ['jan','fév','mar','avr','mai','juin','juil','août','sep','oct','nov','déc'];

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

export function JournalEntryScreen() {
  const nav = useNavigation() as any;
  const { journalEntries, updateTodayNote, addJournalEntry } = useStore();
  const th = useTheme();

  const todayStr = new Date().toISOString().split('T')[0];
  const todayEntry = journalEntries.find(e => e.date === todayStr);

  const [note, setNote] = useState(todayEntry?.note ?? '');
  const [mood, setMood] = useState(todayEntry?.mood ?? 3);
  const [emotions, setEmotions] = useState<string[]>(todayEntry?.emotions ?? []);
  const [saved, setSaved] = useState(false);

  const toggleEmotion = (tag: string) => {
    setEmotions(e => e.includes(tag) ? e.filter(x => x !== tag) : [...e, tag]);
  };

  const saveEntry = () => {
    addJournalEntry({ note, mood, emotions, questsDone: todayEntry?.questsDone ?? 0 });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const pastEntries = journalEntries.filter(e => e.date !== todayStr);
  const last7 = [...journalEntries].slice(0, 7).reverse();

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Header */}
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => nav.goBack()} style={s.backBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>📓 Mon Journal</Text>
        </View>

        {/* Frise des 7 derniers jours */}
        {last7.length > 0 && (
          <View style={[s.trendRow, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            {last7.map(e => (
              <View key={e.date} style={s.trendDay}>
                <Text style={{ fontSize: 18 }}>{MOODS[(e.mood ?? 3) - 1]}</Text>
                <Text style={[s.trendDayLbl, { color: th.textSub }]}>{new Date(e.date).getDate()}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Entrée du jour */}
        <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>
            ✨ Aujourd'hui — {formatDate(todayStr)}
          </Text>

          {/* Humeur */}
          <Text style={[s.label, { color: th.textSub }]}>Comment tu te sens ?</Text>
          <View style={s.moodRow}>
            {MOODS.map((em, i) => (
              <TouchableOpacity
                key={i}
                style={[s.moodBtn, mood === i + 1 && { borderColor: '#DE7CCB', backgroundColor: '#FDE1F9' }]}
                onPress={() => setMood(i + 1)}
              >
                <Text style={{ fontSize: 24 }}>{em}</Text>
                <Text style={[s.moodLbl, { color: th.textSub, fontSize: th.fs(9) }]}>{MOOD_LABELS[i]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Émotions */}
          <Text style={[s.label, { color: th.textSub, marginTop: 12 }]}>Quelles émotions, plus précisément ?</Text>
          <View style={s.emoTagRow}>
            {EMOTION_TAGS.map(tag => (
              <TouchableOpacity
                key={tag}
                style={[s.emoTagChip, emotions.includes(tag) && s.emoTagChipActive]}
                onPress={() => toggleEmotion(tag)}
              >
                <Text style={[s.emoTagTxt, emotions.includes(tag) && s.emoTagTxtActive]}>{tag}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Note */}
          <Text style={[s.label, { color: th.textSub, marginTop: 12 }]}>Ta note du jour</Text>
          <TextInput
            style={[s.input, { backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body, fontSize: th.fs(13) }]}
            multiline
            numberOfLines={5}
            placeholder="Ce que tu ressens, ce qui s'est passé, une pensée..."
            placeholderTextColor={th.textSub}
            value={note}
            onChangeText={setNote}
          />

          <TouchableOpacity
            style={[s.saveBtn, saved && { backgroundColor: '#77C23D' }]}
            onPress={saveEntry}
          >
            <Text style={s.saveBtnTxt}>{saved ? '✓ Sauvegardé !' : 'Sauvegarder'}</Text>
          </TouchableOpacity>
        </View>

        {/* Entrées passées */}
        {pastEntries.length > 0 && (
          <View style={{ marginHorizontal: spacing.md }}>
            <Text style={[s.sectionTitle, { color: th.textMain, fontFamily: th.heading }]}>📅 Historique</Text>
            {pastEntries.slice(0, 14).map(entry => (
              <View key={entry.date} style={[s.histItem, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <View style={s.histHeader}>
                  <Text style={{ fontSize: 20 }}>{MOODS[(entry.mood ?? 3) - 1]}</Text>
                  <Text style={[s.histDate, { color: th.textMain, fontFamily: th.heading }]}>{formatDate(entry.date)}</Text>
                  {entry.questsDone > 0 && (
                    <View style={s.questBadge}>
                      <Text style={s.questBadgeTxt}>✅ {entry.questsDone} quête{entry.questsDone > 1 ? 's' : ''}</Text>
                    </View>
                  )}
                </View>
                {entry.emotions.length > 0 && (
                  <View style={s.emoRow}>
                    {entry.emotions.map((em, i) => (
                      <View key={i} style={s.emoBadge}>
                        <Text style={[s.emoBadgeTxt, { color: th.textSub }]}>{em}</Text>
                      </View>
                    ))}
                  </View>
                )}
                {entry.note ? (
                  <Text style={[s.histNote, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(12) }]} numberOfLines={3}>
                    {entry.note}
                  </Text>
                ) : (
                  <Text style={[s.histNote, { color: th.textSub, opacity: 0.5, fontStyle: 'italic', fontSize: th.fs(11) }]}>
                    Aucune note ce jour-là.
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}

        {pastEntries.length === 0 && (
          <View style={{ alignItems: 'center', padding: 32, opacity: 0.5 }}>
            <Text style={{ fontSize: 40 }}>📭</Text>
            <Text style={[{ color: th.textSub, marginTop: 8, textAlign: 'center', fontSize: th.fs(13) }]}>
              Ton journal est vide pour l'instant.{'\n'}Commence à écrire aujourd'hui !
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { paddingHorizontal: spacing.lg, paddingTop: 10, paddingBottom: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: 10 },
  backBtn: { padding: 2 },
  title: { fontSize: 22 },

  trendRow: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: spacing.md, marginBottom: 10, borderRadius: 14, borderWidth: 1.5, padding: 10 },
  trendDay: { alignItems: 'center', gap: 2 },
  trendDayLbl: { fontSize: 9 },

  emoTagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  emoTagChip: { backgroundColor: 'rgba(192,96,192,0.08)', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 10 },
  emoTagChipActive: { backgroundColor: '#FCDAF8', borderColor: '#DE7CCB' },
  emoTagTxt: { fontSize: 11, color: '#A72A8E' },
  emoTagTxtActive: { color: '#A72A8E', fontWeight: '700' },

  card: { margin: spacing.md, borderRadius: 18, padding: 16, borderWidth: 1.5 },
  cardTitle: { fontSize: 16, marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', marginBottom: 8 },

  moodRow: { flexDirection: 'row', gap: 6 },
  moodBtn: { flex: 1, alignItems: 'center', borderRadius: 12, borderWidth: 1.5, borderColor: '#FCDAF8', padding: 8, gap: 3 },
  moodLbl: { textAlign: 'center' },

  input: { borderWidth: 1.5, borderRadius: 14, padding: 12, minHeight: 110, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#DE7CCB', borderRadius: 12, padding: 12, alignItems: 'center', marginTop: 12 },
  saveBtnTxt: { color: '#FEEEFC', fontWeight: '700', fontSize: 14 },

  sectionTitle: { fontSize: 16, marginBottom: 10, marginTop: 6 },
  histItem: { borderRadius: 14, padding: 12, borderWidth: 1.5, marginBottom: 8 },
  histHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  histDate: { fontSize: 13, flex: 1 },
  questBadge: { backgroundColor: '#F1F9EC', borderRadius: 10, paddingVertical: 2, paddingHorizontal: 7 },
  questBadgeTxt: { fontSize: 10, color: '#77C23D', fontWeight: '700' },
  emoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 6 },
  emoBadge: { backgroundColor: '#FDE1F9', borderRadius: 10, paddingVertical: 2, paddingHorizontal: 8 },
  emoBadgeTxt: { fontSize: 10, fontWeight: '600' },
  histNote: { lineHeight: 18 },
});
