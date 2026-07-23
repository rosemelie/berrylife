import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, Modal, ScrollView, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { CREATION_TEXT } from '../i18n/creationCompte';

const BG_JOUR = require('../../assets/fonds/fond-jour-maximalist.png');
const BG_NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');

// Écran de création de profil façon "visual novel" (maquette otome game) : chaque
// question posée à l'ancien formulaire (InformationDebutScreen historique) devient une
// étape de dialogue — bulles de choix à gauche pour les questions à réponse fermée,
// petit panneau de saisie pour les réponses libres (prénom, date, mot de passe...).
// Mêmes champs, même validation, même store qu'avant — seule la présentation change.
// Fond fraise jour/nuit — masqué en Mode Overstimulé (juste la couleur, pas de motif),
// même convention que AuthScreen/SplashScreen/HomeScreen. Le "personnage" otome game
// reste à intégrer par-dessus plus tard (illustrations pas encore disponibles).

const NEURODIV_IDS = ['tdah', 'anxiete', 'autisme', 'fatigue', 'dyslexie', 'trans', 'burnout'];
const GENDER_IDS = ['femme', 'homme', 'nb', 'fluide', 'autre'];
const PRONOUN_IDS = ['iel', 'elle', 'il', 'mixte', 'autre'];

function calcAge(dob: string): number {
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

type ChoiceOpt = { id: string; label: string };
type Step =
  | { id: string; dialogue: string; type: 'text'; value: string; onChange: (v: string) => void; placeholder: string; secure?: boolean; keyboardType?: 'default' | 'email-address' | 'numeric'; error?: string; maxLength?: number }
  | { id: string; dialogue: string; type: 'choice'; options: ChoiceOpt[]; selected: string[]; multi?: boolean; onSelect: (id: string) => void; error?: string }
  | { id: string; dialogue: string; type: 'end' };

export function InformationDebutScreen() {
  const store = useStore();
  const th = useTheme();
  const t = CREATION_TEXT[store.appLanguage];

  const [stepIndex, setStepIndex] = useState(0);
  const [refused, setRefused] = useState(false);
  const [showAccess, setShowAccess] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [cguAccepted, setCguAccepted] = useState<string[]>([]);
  const [dob, setDob] = useState('');
  const [dobDisplay, setDobDisplay] = useState('');
  const [gender, setGender] = useState<string[]>([]);
  const [pronouns, setPronouns] = useState<string[]>(['iel']);
  const [neurodivs, setNeurodivs] = useState<string[]>([]);
  const [reglesMode, setReglesMode] = useState<string[]>([]);
  const [customOn, setCustomOn] = useState<string[]>([]);
  const [customDateDisplay, setCustomDateDisplay] = useState('');
  const [customDate, setCustomDateIso] = useState('');
  const [vocab, setVocab] = useState<string[]>(['bonbons']);

  const [errName, setErrName] = useState('');
  const [errEmail, setErrEmail] = useState('');
  const [errPassword, setErrPassword] = useState('');
  const [errDob, setErrDob] = useState('');
  const [errCgu, setErrCgu] = useState('');

  const makeDateHandler = (setDisplay: (v: string) => void, setIso: (v: string) => void) => (text: string) => {
    const digits = text.replace(/\D/g, '');
    let formatted = digits;
    if (digits.length > 2) formatted = digits.slice(0, 2) + '/' + digits.slice(2);
    if (digits.length > 4) formatted = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8);
    setDisplay(formatted);
    setIso(digits.length === 8 ? `${digits.slice(4, 8)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}` : '');
  };
  const handleDobChange = makeDateHandler(setDobDisplay, setDob);
  const handleCustomDateChange = makeDateHandler(setCustomDateDisplay, setCustomDateIso);

  const toggle = (list: string[], setList: (v: string[]) => void, id: string, multi?: boolean) => {
    if (!multi) { setList([id]); return; }
    setList(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  };

  const goBackToAuth = () => store.setHasCompletedAuth(false);

  const finalize = () => {
    store.setUserGender(gender[0] ?? '');
    store.setUserPronouns(pronouns[0] ?? 'iel');
    store.setUserNeurodivergences(neurodivs);
    if (reglesMode[0] === 'oui') store.toggle('reglesModeActive');
    store.setCustomDateEnabled(customOn[0] === 'oui');
    if (customOn[0] === 'oui') store.setCustomDate(customDate);
    store.setBonbonVocabulary(vocab[0] as 'bonbons' | 'etoiles');
    store.setHasProfileSetup(true);
    // La suite (suggestions d'adaptation puis quiz compagnon) est pilotée
    // automatiquement par AppNavigator selon les flags du store — pas de nav manuelle.
  };

  // ── Séquence de dialogue — recalculée à chaque rendu pour refléter les choix faits
  // en cours de route (ex: la question "date personnalisée" n'apparaît que si "Oui"
  // a été choisi juste avant), sans désynchroniser stepIndex.
  const steps: Step[] = [
    { id: 'name', dialogue: t.nameLabel, type: 'text', value: name, onChange: v => { setName(v); setErrName(''); }, placeholder: t.namePlaceholder, error: errName },
    ...(store.wantsAccount ? [
      { id: 'email', dialogue: t.emailLabel, type: 'text', value: email, onChange: (v: string) => { setEmail(v); setErrEmail(''); }, placeholder: t.emailPlaceholder, keyboardType: 'email-address', error: errEmail } as Step,
      { id: 'password', dialogue: t.passwordLabel, type: 'text', value: password, onChange: (v: string) => setPassword(v), placeholder: '••••••••', secure: true } as Step,
      { id: 'passwordConfirm', dialogue: t.passwordConfirmLabel, type: 'text', value: passwordConfirm, onChange: (v: string) => { setPasswordConfirm(v); setErrPassword(''); }, placeholder: '••••••••', secure: true, error: errPassword } as Step,
      { id: 'cgu', dialogue: t.cguText, type: 'choice', options: [{ id: 'oui', label: '✓ ' + t.next }, { id: 'non', label: '✕' }], selected: cguAccepted, onSelect: (id: string) => { setCguAccepted([id]); setErrCgu(''); }, error: errCgu } as Step,
    ] : []),
    { id: 'dob', dialogue: t.dobLabel, type: 'text', value: dobDisplay, onChange: handleDobChange, placeholder: t.dobPlaceholder, keyboardType: 'numeric', maxLength: 10, error: errDob },
    { id: 'gender', dialogue: t.genderLabel, type: 'choice', options: GENDER_IDS.map(id => ({ id, label: t.genderOptions[id] })), selected: gender, onSelect: id => toggle(gender, setGender, id) },
    { id: 'pronouns', dialogue: t.pronounsLabel, type: 'choice', options: PRONOUN_IDS.map(id => ({ id, label: t.pronounOptions[id] })), selected: pronouns, onSelect: id => toggle(pronouns, setPronouns, id) },
    { id: 'neurodivs', dialogue: t.particularitiesSub, type: 'choice', multi: true, options: [...NEURODIV_IDS.map(id => ({ id, label: t.neurodivs[id] })), { id: 'aucune', label: t.noAnswer }], selected: neurodivs, onSelect: id => id === 'aucune' ? setNeurodivs(neurodivs.includes('aucune') ? [] : ['aucune']) : toggle(neurodivs.filter(x => x !== 'aucune'), setNeurodivs, id, true) },
    { id: 'regles', dialogue: t.periodsDesc, type: 'choice', options: [{ id: 'oui', label: t.next }, { id: 'non', label: '✕' }], selected: reglesMode, onSelect: id => setReglesMode([id]) },
    { id: 'customToggle', dialogue: t.customDesc, type: 'choice', options: [{ id: 'oui', label: t.next }, { id: 'non', label: '✕' }], selected: customOn, onSelect: id => setCustomOn([id]) },
    ...(customOn[0] === 'oui' ? [
      { id: 'customDate', dialogue: t.customTitle, type: 'text', value: customDateDisplay, onChange: handleCustomDateChange, placeholder: t.dobPlaceholder, keyboardType: 'numeric', maxLength: 10 } as Step,
    ] : []),
    { id: 'vocab', dialogue: t.vocabQuestion, type: 'choice', options: [{ id: 'bonbons', label: t.vocabBonbons }, { id: 'etoiles', label: t.vocabEtoiles }], selected: vocab, onSelect: id => setVocab([id]) },
    { id: 'welcome', dialogue: t.welcomeGreeting.replace('{name}', name || 'toi'), type: 'end' },
  ];

  const clampedIndex = Math.min(stepIndex, steps.length - 1);
  const step = steps[clampedIndex];
  const progress = ((clampedIndex + 1) / steps.length) * 100;

  const goBack = () => {
    setDropdownOpen(false);
    if (clampedIndex === 0) goBackToAuth();
    else setStepIndex(clampedIndex - 1);
  };

  const advance = () => {
    if (step.type === 'text') {
      if (step.id === 'name' && !name.trim()) { setErrName(t.errName); return; }
      if (step.id === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErrEmail(t.errEmail); return; }
      if (step.id === 'passwordConfirm') {
        if (password.length < 6) { setErrPassword(t.errPasswordShort); return; }
        if (password !== passwordConfirm) { setErrPassword(t.errPasswordMismatch); return; }
      }
      if (step.id === 'dob') {
        if (!dob) { setErrDob(t.errDob); return; }
        const age = calcAge(dob);
        if (age < 13) { setRefused(true); return; }
        store.setRestrictedMode(age >= 13 && age <= 14);
        store.setUserName(name.trim());
        store.setUserDob(dob);
        if (store.wantsAccount) store.setAuthEmail(email.trim());
      }
    }
    if (step.type === 'choice') {
      if (step.id === 'cgu' && store.wantsAccount && cguAccepted[0] !== 'oui') { setErrCgu(t.errCgu); return; }
      if (step.id === 'neurodivs' && neurodivs.length === 0) { return; }
    }
    if (step.type === 'end') { finalize(); return; }
    setDropdownOpen(false);
    setStepIndex(clampedIndex + 1);
  };

  // Choix simple : sélectionner une ligne du menu déroulant referme celui-ci et
  // avance directement (rythme "visual novel"). Choix multiple (particularités) :
  // on coche/décoche sans fermer, "Suivant" confirme explicitement.
  const onChoicePress = (id: string) => {
    if (step.type !== 'choice') return;
    step.onSelect(id);
    if (!step.multi) {
      setDropdownOpen(false);
      setTimeout(() => setStepIndex(i => i + 1), store.reduceAnimations ? 0 : 150);
    }
  };

  if (refused) {
    return (
      <View style={[s.root, { backgroundColor: th.bg }]}>
        <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
          <View style={s.refusedWrap}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>🚫</Text>
            <Text style={[s.dialogueTxt, { color: th.textMain, fontFamily: th.heading, fontSize: 20, textAlign: 'center' }]}>{t.refusedTitle}</Text>
            <Text style={[s.dialogueTxt, { color: th.textSub, fontFamily: th.body, textAlign: 'center', marginTop: 10 }]}>{t.refusedSub}</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={[s.root, { backgroundColor: th.bg }]}>
      {!store.overstimulatedMode && (
        <Image
          source={th.dark ? BG_NUIT : BG_JOUR}
          resizeMode="cover"
          style={[s.bgImg, { width: '100%', height: '100%', objectFit: 'cover' } as any]}
        />
      )}

      <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
        {/* Icônes overstimulé / accessibilité */}
        <View style={s.topIcons} pointerEvents="box-none">
          <TouchableOpacity
            style={[s.iconBtn, store.overstimulatedMode && s.iconBtnActive]}
            onPress={store.toggleOverstimulated}
            activeOpacity={0.75}
          >
            <Ionicons name={store.overstimulatedMode ? 'pulse' : 'pulse-outline'} size={18} color={store.overstimulatedMode ? '#FEEEFC' : '#470002'} />
          </TouchableOpacity>
          <TouchableOpacity style={s.iconBtn} onPress={() => setShowAccess(true)} activeOpacity={0.75}>
            <Ionicons name="accessibility-outline" size={18} color="#470002" />
          </TouchableOpacity>
        </View>

        {/* Bandeau titre de l'étape + progression */}
        <View style={s.episodeBar}>
          <Text style={[s.episodeTxt, { fontFamily: th.bodyBold }]} numberOfLines={1}>{t.page1Title}</Text>
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${progress}%` as any }]} />
          </View>
        </View>

        <View style={s.stage}>
          {/* Icônes "affinité" — décoratives pour l'instant (esprit otome game),
              pas encore reliées à une vraie jauge. */}
          <View style={s.affinityCol}>
            {[0, 1, 2].map(i => (
              <View key={i} style={s.affinityDot}>
                <Ionicons name="heart" size={16} color="#DE7CCB" />
              </View>
            ))}
          </View>

          {/* Case réponse, flottante en bas à droite — saisie libre pour les questions
              texte, liste déroulante pour les questions à choix. */}
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.answerWrap}>
            {step.type === 'text' && (
              <View style={s.answerPanel}>
                <TextInput
                  style={[s.textInput, { fontFamily: th.body }, step.error ? s.textInputErr : null]}
                  placeholder={step.placeholder}
                  placeholderTextColor="#DE7CCB"
                  value={step.value}
                  onChangeText={step.onChange}
                  secureTextEntry={step.secure}
                  keyboardType={step.keyboardType ?? 'default'}
                  maxLength={step.maxLength}
                  autoCapitalize={step.keyboardType === 'email-address' ? 'none' : undefined}
                  autoFocus
                />
              </View>
            )}

            {step.type === 'choice' && (
              <View style={s.answerPanel}>
                <TouchableOpacity style={s.dropdownHead} onPress={() => setDropdownOpen(v => !v)} activeOpacity={0.8}>
                  <Text style={[s.dropdownHeadTxt, { fontFamily: th.body }]} numberOfLines={1}>
                    {step.selected.length > 0
                      ? step.options.filter(o => step.selected.includes(o.id)).map(o => o.label).join(', ')
                      : 'Choisis une réponse'}
                  </Text>
                  <Ionicons name={dropdownOpen ? 'chevron-up' : 'chevron-down'} size={18} color={BD} />
                </TouchableOpacity>
                {dropdownOpen && (
                  <ScrollView style={s.dropdownList} nestedScrollEnabled showsVerticalScrollIndicator={false}>
                    {step.options.map(opt => {
                      const active = step.selected.includes(opt.id);
                      return (
                        <TouchableOpacity
                          key={opt.id}
                          style={s.dropdownRow}
                          onPress={() => onChoicePress(opt.id)}
                          activeOpacity={0.8}
                        >
                          <Text style={[s.dropdownRowTxt, { fontFamily: active ? th.bodyBold : th.body }, active && s.dropdownRowTxtActive]}>{opt.label}</Text>
                          {active && <Ionicons name="checkmark" size={16} color={PURPLE} />}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            )}
          </KeyboardAvoidingView>
        </View>

        {/* Boîte de dialogue */}
        <View style={s.dialogueBox}>
          {!!(step.type !== 'end' && (step as any).error) && (
            <Text style={[s.errMsg, { fontFamily: th.bodyBold }]}>{(step as any).error}</Text>
          )}
          <Text style={[s.dialogueTxt, { fontFamily: th.body }]}>{step.dialogue}</Text>
          <View style={s.dialogueFooter}>
            <TouchableOpacity onPress={goBack} activeOpacity={0.7}>
              <Text style={[s.backTxt, { fontFamily: th.bodyBold }]}>{t.back}</Text>
            </TouchableOpacity>
            {(step.type === 'text' || step.type === 'end' || (step.type === 'choice' && step.multi)) && (
              <TouchableOpacity style={s.nextBtn} onPress={advance} activeOpacity={0.85}>
                <Text style={[s.nextTxt, { fontFamily: th.heading }]}>{step.type === 'end' ? t.meetCompanion : t.next}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </SafeAreaView>

      {/* Modale accessibilité rapide */}
      <Modal visible={showAccess} transparent animationType="fade" onRequestClose={() => setShowAccess(false)}>
        <TouchableOpacity style={s.modalBackdrop} activeOpacity={1} onPress={() => setShowAccess(false)}>
          <View style={s.modalCard} onStartShouldSetResponder={() => true}>
            <Text style={[s.modalTitle, { fontFamily: th.heading }]}>{t.accessibilityCard}</Text>
            <TouchableOpacity style={s.modalRow} onPress={store.toggleDyslexia} activeOpacity={0.85}>
              <Text style={[s.modalRowTxt, { fontFamily: th.bodyBold }]}>{t.dyslexiaLabel}</Text>
              <View style={[s.tog, store.dyslexiaFont && s.togOn]}><View style={[s.togThumb, store.dyslexiaFont && s.togThumbOn]} /></View>
            </TouchableOpacity>
            <TouchableOpacity style={s.modalRow} onPress={() => store.toggle('reduceAnimations')} activeOpacity={0.85}>
              <Text style={[s.modalRowTxt, { fontFamily: th.bodyBold }]}>Réduire les animations</Text>
              <View style={[s.tog, store.reduceAnimations && s.togOn]}><View style={[s.togThumb, store.reduceAnimations && s.togThumbOn]} /></View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const BD = '#470002';
const PURPLE = '#DE7CCB';
const BORDER = '#FCDAF8';

const s = StyleSheet.create({
  root: { flex: 1 },
  bgImg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 0 },
  safe: { flex: 1 },

  topIcons: { position: 'absolute', top: 16, right: 20, flexDirection: 'row', gap: 10, zIndex: 20 },
  iconBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: BD,
    alignItems: 'center', justifyContent: 'center',
  },
  iconBtnActive: { backgroundColor: '#8FCD60', borderColor: '#8FCD60' },

  episodeBar: {
    marginHorizontal: 16, marginTop: 64, backgroundColor: 'rgba(71,0,2,0.75)',
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 10, gap: 6,
  },
  episodeTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 13, color: '#FEEEFC' },
  progressTrack: { height: 4, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#F8CB62', borderRadius: 4 },

  stage: { flex: 1, flexDirection: 'row' },

  // Icônes "affinité" décoratives, empilées à gauche et centrées verticalement
  // (esprit otome game).
  affinityCol: { position: 'absolute', top: 0, bottom: 0, left: 16, justifyContent: 'center', gap: 10, zIndex: 5 },
  affinityDot: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.85)', borderWidth: 1.5, borderColor: BORDER,
    alignItems: 'center', justifyContent: 'center',
  },

  answerWrap: { position: 'absolute', bottom: 16, right: 16, left: '30%' },
  answerPanel: {
    backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 18, borderWidth: 1.5, borderColor: BORDER,
    padding: 14,
  },
  textInput: {
    borderWidth: 1.5, borderColor: BORDER, borderRadius: 14, padding: 11,
    fontFamily: 'Quicksand_400Regular', fontSize: 14, color: BD, backgroundColor: '#FEEEFC',
  },
  textInputErr: { borderColor: '#D70007' },

  // Case réponse en liste déroulante (questions à choix) — un en-tête tappable qui
  // ouvre/ferme une liste d'options repliée dans le même panneau.
  dropdownHead: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 1.5, borderColor: BORDER, borderRadius: 14, padding: 11, backgroundColor: '#FEEEFC',
  },
  dropdownHeadTxt: { fontFamily: 'Quicksand_500Medium', fontSize: 13.5, color: BD, flex: 1, paddingRight: 8 },
  dropdownList: { maxHeight: 220, marginTop: 8 },
  dropdownRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 11, paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: BORDER,
  },
  dropdownRowTxt: { fontFamily: 'Quicksand_400Regular', fontSize: 13.5, color: BD, flex: 1, paddingRight: 8 },
  dropdownRowTxtActive: { fontFamily: 'Quicksand_700Bold', color: PURPLE },

  dialogueBox: {
    margin: 16, marginTop: 8, backgroundColor: 'rgba(71,0,2,0.9)', borderRadius: 20, padding: 18,
  },
  dialogueTxt: { fontFamily: 'Quicksand_500Medium', fontSize: 15, color: '#FEEEFC', lineHeight: 21 },
  errMsg: { color: '#FF8A8A', fontSize: 12, fontFamily: 'Quicksand_700Bold', marginBottom: 6 },
  dialogueFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  backTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 13, color: '#DE7CCB', textDecorationLine: 'underline' },
  nextBtn: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 20, paddingVertical: 10 },
  nextTxt: { fontFamily: 'Fredoka_400Regular', fontSize: 14, color: BD },

  refusedWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },

  modalBackdrop: { flex: 1, backgroundColor: 'rgba(71,0,2,0.35)', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modalCard: { width: '100%', maxWidth: 340, backgroundColor: '#FEEEFC', borderRadius: 20, padding: 18, borderWidth: 1.5, borderColor: BORDER },
  modalTitle: { fontFamily: 'Fredoka_400Regular', fontSize: 17, color: BD, marginBottom: 10, textAlign: 'center' },
  modalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 6 },
  modalRowTxt: { fontFamily: 'Quicksand_700Bold', fontSize: 14, color: BD, flex: 1, paddingRight: 12 },
  tog: { width: 42, height: 24, backgroundColor: '#FCDAF8', borderRadius: 30, position: 'relative', justifyContent: 'center' },
  togOn: { backgroundColor: PURPLE },
  togThumb: { position: 'absolute', left: 3, width: 18, height: 18, borderRadius: 9, backgroundColor: '#FEEEFC' },
  togThumbOn: { left: 21 },
});
