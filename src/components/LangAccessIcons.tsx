import React, { useState } from 'react';
import { StyleSheet, Modal } from 'react-native';
import { View, Text, TouchableOpacity } from '../nuit/rn';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore, AppLanguage } from '../store/useStore';
import { fonts } from '../theme';

// Icônes rapides langue + accessibilité, groupées en haut à droite (maquette :
// les deux pastilles côte à côte). Réutilisé sur les écrans d'entrée (Splash,
// Auth) — chaque écran n'a qu'à poser <LangAccessIcons /> en haut de son arbre.
const LANGUAGES: { code: AppLanguage; label: string; short: string }[] = [
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'es', label: 'Español', short: 'ES' },
];

export function LangAccessIcons() {
  const store = useStore();
  const { appLanguage, setAppLanguage } = store;
  const [showLang, setShowLang] = useState(false);
  const [showAccess, setShowAccess] = useState(false);
  const currentLang = LANGUAGES.find(l => l.code === appLanguage) ?? LANGUAGES[0];

  return (
    <>
      <View style={s.row} pointerEvents="box-none">
        <TouchableOpacity style={s.langBtn} onPress={() => setShowLang(true)} activeOpacity={0.75}>
          <Text style={s.langTxt}>{currentLang.short}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.iconBtn} onPress={() => setShowAccess(true)} activeOpacity={0.75}>
          <Ionicons name="accessibility" size={21} color="#470002" />
        </TouchableOpacity>
      </View>

      {/* ── Modale langue ─────────────────────────────────────────── */}
      <Modal visible={showLang} transparent animationType="fade" onRequestClose={() => setShowLang(false)}>
        <TouchableOpacity style={s.modalBackdrop} activeOpacity={1} onPress={() => setShowLang(false)}>
          <View style={s.modalCard} onStartShouldSetResponder={() => true}>
            <Text style={s.modalTitle}>Langue</Text>
            {LANGUAGES.map(l => (
              <TouchableOpacity
                key={l.code}
                style={[s.modalRow, appLanguage === l.code && s.modalRowActive]}
                onPress={() => { setAppLanguage(l.code); setShowLang(false); }}
                activeOpacity={0.85}
              >
                <Text style={[s.modalRowTxt, appLanguage === l.code && s.modalRowTxtActive]}>{l.label}</Text>
                {appLanguage === l.code && <Text style={s.modalCheck}>✓</Text>}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── Modale accessibilité rapide ───────────────────────────── */}
      <Modal visible={showAccess} transparent animationType="fade" onRequestClose={() => setShowAccess(false)}>
        <TouchableOpacity style={s.modalBackdrop} activeOpacity={1} onPress={() => setShowAccess(false)}>
          <View style={s.modalCard} onStartShouldSetResponder={() => true}>
            <Text style={s.modalTitle}>Accessibilité</Text>

            <AccessToggleRow label="Mode overstimulé" value={store.overstimulatedMode} onToggle={store.toggleOverstimulated} />
            <AccessToggleRow label="Police dyslexie" value={store.dyslexiaFont} onToggle={store.toggleDyslexia} />
            <AccessToggleRow label="Réduire les animations" value={store.reduceAnimations} onToggle={() => store.toggle('reduceAnimations')} />
            <AccessToggleRow label="Retour haptique" value={store.hapticFeedback} onToggle={() => store.toggle('hapticFeedback')} />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

function AccessToggleRow({ label, value, onToggle }: { label: string; value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity style={s.modalRow} onPress={onToggle} activeOpacity={0.85}>
      <Text style={s.modalRowTxt}>{label}</Text>
      <View style={[s.tog, value && s.togOn]}>
        <View style={[s.togThumb, value && s.togThumbOn]} />
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  row: {
    position: 'absolute', top: 16, right: 20, flexDirection: 'row', gap: 10, zIndex: 20,
  },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#470002',
    alignItems: 'center', justifyContent: 'center',
  },
  langBtn: {
    height: 38, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center',
  },
  langTxt: { fontFamily: fonts.bodyBold, fontSize: 17, fontWeight: '800', color: '#470002' },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(71,0,2,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', maxWidth: 340, backgroundColor: '#FEEEFC', borderRadius: 20, padding: 18, borderWidth: 1.5, borderColor: '#FCDAF8' },
  modalTitle: { fontFamily: fonts.heading, fontSize: 17, color: '#470002', marginBottom: 10, textAlign: 'center' },
  modalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 6 },
  modalRowActive: { backgroundColor: 'rgba(222,124,203,0.12)', borderRadius: 12 },
  modalRowTxt: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#470002' },
  modalRowTxtActive: { color: '#DE7CCB' },
  modalCheck: { fontFamily: fonts.heading, fontSize: 15, color: '#DE7CCB' },

  tog: { width: 42, height: 24, backgroundColor: '#FCDAF8', borderRadius: 30, position: 'relative', justifyContent: 'center' },
  togOn: { backgroundColor: '#DE7CCB' },
  togThumb: { position: 'absolute', left: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: '#FEEEFC' },
  togThumbOn: { left: 21 },
});
