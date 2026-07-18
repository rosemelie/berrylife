import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { CREATION_TEXT } from '../i18n/creationCompte';
import { fonts } from '../theme';

// ── Données ────────────────────────────────────────────────────────────────────

const NEURODIV_IDS = ['tdah', 'anxiete', 'autisme', 'fatigue', 'dyslexie', 'trans', 'burnout'];
const GENDER_IDS = ['femme', 'homme', 'nb', 'fluide', 'autre'];
const PRONOUN_IDS = ['iel', 'elle', 'il', 'mixte', 'autre'];

const STEPS = 4;

// ── Validation ─────────────────────────────────────────────────────────────────

function calcAge(dob: string): number {
  const d = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

// ── Composants réutilisables ───────────────────────────────────────────────────

function Toggle({ value, onToggle, color = '#DE7CCB' }: { value: boolean; onToggle: () => void; color?: string }) {
  return (
    <TouchableOpacity
      style={[s.tog, value && { backgroundColor: color }]}
      onPress={onToggle}
      activeOpacity={0.8}
    >
      <View style={[s.togThumb, value && s.togThumbOn]} />
    </TouchableOpacity>
  );
}

function BadgeBtn({ label, active, onToggle, disabled }: { label: string; active: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <TouchableOpacity
      style={[s.badge, active && s.badgeActive, disabled && { opacity: 0.4 }]}
      onPress={onToggle}
      activeOpacity={0.8}
      disabled={disabled}
    >
      <Text style={[s.badgeTxt, active && s.badgeTxtActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Screen principal ───────────────────────────────────────────────────────────

export function InformationDebutScreen() {
  const store = useStore();
  const t = CREATION_TEXT[store.appLanguage];

  const [step, setStep] = useState(1);
  const [refused, setRefused] = useState(false);

  // Page 1 — Création de compte
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [cguAccepted, setCguAccepted] = useState(false);
  const [dob, setDob] = useState('');
  const [dobDisplay, setDobDisplay] = useState(''); // format affiché JJ/MM/AAAA

  // Page 2 — Identité & particularités
  const [gender, setGender] = useState('');
  const [pronouns, setPronouns] = useState('iel');
  const [neurodivs, setNeurodivs] = useState<string[]>([]);
  const [noAnswer, setNoAnswer] = useState(false);

  // Page 3 — Options de confort
  const [reglesMode, setReglesMode] = useState(false);
  const [customOn, setCustomOn] = useState(false);
  const [customDateDisplay, setCustomDateDisplay] = useState('');
  const [vocab, setVocab] = useState<'bonbons' | 'etoiles'>('bonbons');

  // Erreurs
  const [errName, setErrName] = useState('');
  const [errEmail, setErrEmail] = useState('');
  const [errPassword, setErrPassword] = useState('');
  const [errDob, setErrDob] = useState('');
  const [errCgu, setErrCgu] = useState('');

  const progress = (step / STEPS) * 100;

  const toggleNeuroDivs = (id: string) => {
    setNeurodivs(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const toggleNoAnswer = () => {
    setNoAnswer(v => !v);
    setNeurodivs([]);
  };

  // Formate la saisie date JJ/MM/AAAA → YYYY-MM-DD
  const makeDateHandler = (setDisplay: (v: string) => void, setIso: (v: string) => void) => (text: string) => {
    const digits = text.replace(/\D/g, '');
    let formatted = digits;
    if (digits.length > 2) formatted = digits.slice(0, 2) + '/' + digits.slice(2);
    if (digits.length > 4) formatted = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4, 8);
    setDisplay(formatted);
    if (digits.length === 8) {
      setIso(`${digits.slice(4, 8)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`);
    } else {
      setIso('');
    }
  };
  const handleDobChange = makeDateHandler(setDobDisplay, setDob);
  const handleCustomDateChange = makeDateHandler(setCustomDateDisplay, (iso) => store.setCustomDate(iso));

  // Retour à l'écran d'entrée (choix inscription/connexion/passer) depuis la page 1.
  const goBackToAuth = () => store.setHasCompletedAuth(false);

  const validateStep1 = () => {
    let ok = true;
    if (!name.trim()) { setErrName(t.errName); ok = false; }
    else setErrName('');

    if (store.wantsAccount) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setErrEmail(t.errEmail); ok = false; }
      else setErrEmail('');

      if (password.length < 6) { setErrPassword(t.errPasswordShort); ok = false; }
      else if (password !== passwordConfirm) { setErrPassword(t.errPasswordMismatch); ok = false; }
      else setErrPassword('');

      if (!cguAccepted) { setErrCgu(t.errCgu); ok = false; }
      else setErrCgu('');
    }

    if (!dob) { setErrDob(t.errDob); ok = false; }
    else setErrDob('');

    if (!ok) return;

    const age = calcAge(dob);
    if (age < 13) {
      setRefused(true);
      return;
    }
    store.setRestrictedMode(age >= 13 && age <= 14);
    store.setUserName(name.trim());
    store.setUserDob(dob);
    if (store.wantsAccount) store.setAuthEmail(email.trim());
    setStep(2);
  };

  const finalize = () => {
    store.setUserGender(gender);
    store.setUserPronouns(pronouns);
    store.setUserNeurodivergences(neurodivs);
    if (reglesMode) store.toggle('reglesModeActive');
    store.setCustomDateEnabled(customOn);
    store.setBonbonVocabulary(vocab);
    store.setHasProfileSetup(true);
    // La suite (suggestions d'adaptation puis quiz compagnon) est pilotée
    // automatiquement par AppNavigator selon les flags du store — pas de nav manuelle.
  };

  // ── Refus d'âge (-13 ans) ────────────────────────────────────────────────
  if (refused) {
    return (
      <SafeAreaView style={s.root} edges={['top', 'bottom']}>
        <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />
        <View style={s.refusedWrap}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🚫</Text>
          <Text style={s.headTitle}>{t.refusedTitle}</Text>
          <Text style={[s.headSub, { marginTop: 8 }]}>{t.refusedSub}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.root} edges={['top', 'bottom']}>
      <Image source={require('../../assets/fond fruit.png')} style={s.fruitBg} resizeMode="repeat" />

      {step === 1 && (
        <TouchableOpacity style={s.backBtn} onPress={goBackToAuth} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={22} color={BD} />
        </TouchableOpacity>
      )}

      {/* Barre de progression */}
      <View style={s.progressBar}>
        <View style={[s.progressFill, { width: `${progress}%` as any }]} />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

        {/* ── PAGE 1 : Création de compte ───────────────────────── */}
        {step === 1 && (
          <View>
            <Image source={require('../../assets/logojp.png')} style={s.logo} resizeMode="contain" />
            <View style={s.header}>
              <Text style={s.headTitle}>{t.page1Title}</Text>
              <Text style={s.headSub}>{t.page1Sub}</Text>
            </View>
            <View style={s.card}>
              <Text style={s.cardTitle}>{t.cardTitle1}</Text>

              <Text style={s.label}>{t.nameLabel}</Text>
              <TextInput
                style={[s.input, errName ? s.inputErr : null]}
                placeholder={t.namePlaceholder}
                placeholderTextColor="#DE7CCB"
                value={name}
                onChangeText={v => { setName(v); setErrName(''); }}
                autoFocus
              />
              {!!errName && <Text style={s.errMsg}>{errName}</Text>}

              {store.wantsAccount && (
                <>
                  <Text style={[s.label, { marginTop: 14 }]}>{t.emailLabel}</Text>
                  <TextInput
                    style={[s.input, errEmail ? s.inputErr : null]}
                    placeholder={t.emailPlaceholder}
                    placeholderTextColor="#DE7CCB"
                    value={email}
                    onChangeText={v => { setEmail(v); setErrEmail(''); }}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                  {!!errEmail && <Text style={s.errMsg}>{errEmail}</Text>}

                  <Text style={[s.label, { marginTop: 14 }]}>{t.passwordLabel}</Text>
                  <TextInput
                    style={s.input}
                    placeholder="••••••••"
                    placeholderTextColor="#DE7CCB"
                    value={password}
                    onChangeText={v => { setPassword(v); setErrPassword(''); }}
                    secureTextEntry
                  />
                  <Text style={[s.label, { marginTop: 10 }]}>{t.passwordConfirmLabel}</Text>
                  <TextInput
                    style={[s.input, errPassword ? s.inputErr : null]}
                    placeholder="••••••••"
                    placeholderTextColor="#DE7CCB"
                    value={passwordConfirm}
                    onChangeText={v => { setPasswordConfirm(v); setErrPassword(''); }}
                    secureTextEntry
                  />
                  {!!errPassword && <Text style={s.errMsg}>{errPassword}</Text>}
                </>
              )}

              <Text style={[s.label, { marginTop: 14 }]}>{t.dobLabel}</Text>
              <TextInput
                style={[s.input, errDob ? s.inputErr : null]}
                placeholder={t.dobPlaceholder}
                placeholderTextColor="#DE7CCB"
                value={dobDisplay}
                onChangeText={handleDobChange}
                keyboardType="numeric"
                maxLength={10}
              />
              {!!errDob && <Text style={s.errMsg}>{errDob}</Text>}

              {store.wantsAccount && (
                <>
                  <TouchableOpacity style={s.cguRow} onPress={() => { setCguAccepted(v => !v); setErrCgu(''); }} activeOpacity={0.8}>
                    <View style={[s.checkbox, cguAccepted && s.checkboxOn]}>
                      {cguAccepted && <Text style={{ color: '#FEEEFC', fontSize: 12, fontWeight: '700' }}>✓</Text>}
                    </View>
                    <Text style={s.cguTxt}>{t.cguText}</Text>
                  </TouchableOpacity>
                  {!!errCgu && <Text style={s.errMsg}>{errCgu}</Text>}
                </>
              )}
            </View>
            <View style={s.navBtns}>
              <TouchableOpacity style={[s.btnNext, { flex: 1 }]} onPress={validateStep1} activeOpacity={0.85}>
                <Text style={s.btnNextTxt}>{t.next}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── PAGE 2 : Identité & particularités ─────────────────── */}
        {step === 2 && (
          <View>
            <View style={s.header}>
              <Text style={s.headTitle}>{t.page2Title}</Text>
              <Text style={s.headSub}>{t.page2Sub}</Text>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>{t.identityCard}</Text>

              <Text style={s.label}>{t.genderLabel}</Text>
              <View style={s.selectRow}>
                {GENDER_IDS.map(id => (
                  <TouchableOpacity
                    key={id}
                    style={[s.badge, gender === id && s.badgeActive]}
                    onPress={() => setGender(gender === id ? '' : id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.badgeTxt, gender === id && s.badgeTxtActive]}>{t.genderOptions[id]}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={[s.label, { marginTop: 14 }]}>{t.pronounsLabel}</Text>
              <View style={s.selectRow}>
                {PRONOUN_IDS.map(id => (
                  <TouchableOpacity
                    key={id}
                    style={[s.badge, pronouns === id && s.badgeActive]}
                    onPress={() => setPronouns(id)}
                    activeOpacity={0.8}
                  >
                    <Text style={[s.badgeTxt, pronouns === id && s.badgeTxtActive]}>{t.pronounOptions[id]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>{t.particularitiesCard}</Text>
              <Text style={s.settingP}>{t.particularitiesSub}</Text>
              <View style={[s.selectRow, { marginTop: 10 }]}>
                {NEURODIV_IDS.map(id => (
                  <BadgeBtn
                    key={id}
                    label={t.neurodivs[id]}
                    active={neurodivs.includes(id)}
                    onToggle={() => toggleNeuroDivs(id)}
                    disabled={noAnswer}
                  />
                ))}
              </View>
              <TouchableOpacity style={s.cguRow} onPress={toggleNoAnswer} activeOpacity={0.8}>
                <View style={[s.checkbox, noAnswer && s.checkboxOn]}>
                  {noAnswer && <Text style={{ color: '#FEEEFC', fontSize: 12, fontWeight: '700' }}>✓</Text>}
                </View>
                <Text style={s.cguTxt}>{t.noAnswer}</Text>
              </TouchableOpacity>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>{t.accessibilityCard}</Text>
              <View style={s.settingRow}>
                <Text style={[s.settingP, { flex: 1, paddingRight: 12 }]}>{t.dyslexiaLabel}</Text>
                <Toggle value={store.dyslexiaFont} onToggle={store.toggleDyslexia} />
              </View>
              <View style={[s.settingRow, { marginTop: 10 }]}>
                <Text style={[s.settingP, { flex: 1, paddingRight: 12 }]}>{t.overstimLabel}</Text>
                <Toggle value={store.overstimulatedMode} onToggle={store.toggleOverstimulated} color="#F7BD36" />
              </View>
            </View>

            <View style={s.navBtns}>
              <TouchableOpacity style={s.btnPrev} onPress={() => setStep(1)} activeOpacity={0.8}>
                <Text style={s.btnPrevTxt}>{t.back}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.btnNext} onPress={() => setStep(3)} activeOpacity={0.85}>
                <Text style={s.btnNextTxt}>{t.next}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── PAGE 3 : Options de confort ────────────────────────── */}
        {step === 3 && (
          <View>
            <View style={s.header}>
              <Text style={s.headTitle}>{t.page3Title}</Text>
              <Text style={s.headSub}>{t.page3Sub}</Text>
            </View>
            <View style={s.card}>
              <Text style={s.cardTitle}>{t.periodsCard}</Text>
              <View style={s.settingRow}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={s.settingH}>{t.periodsTitle}</Text>
                  <Text style={s.settingP}>{t.periodsDesc}</Text>
                </View>
                <Toggle value={reglesMode} onToggle={() => setReglesMode(v => !v)} color="#D70007" />
              </View>
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>{t.customCard}</Text>
              <View style={s.settingRow}>
                <View style={{ flex: 1, paddingRight: 12 }}>
                  <Text style={s.settingH}>{t.customTitle}</Text>
                  <Text style={s.settingP}>{t.customDesc}</Text>
                </View>
                <Toggle value={customOn} onToggle={() => setCustomOn(v => !v)} color="#77C23D" />
              </View>
              {customOn && (
                <TextInput
                  style={[s.input, { marginTop: 12 }]}
                  placeholder={t.dobPlaceholder}
                  placeholderTextColor="#DE7CCB"
                  value={customDateDisplay}
                  onChangeText={handleCustomDateChange}
                  keyboardType="numeric"
                  maxLength={10}
                />
              )}
            </View>

            <View style={s.card}>
              <Text style={s.cardTitle}>{t.vocabCard}</Text>
              <Text style={[s.settingP, { marginBottom: 10 }]}>{t.vocabQuestion}</Text>
              <View style={s.selectRow}>
                <TouchableOpacity
                  style={[s.badge, vocab === 'bonbons' && s.badgeActive]}
                  onPress={() => setVocab('bonbons')}
                  activeOpacity={0.8}
                >
                  <Text style={[s.badgeTxt, vocab === 'bonbons' && s.badgeTxtActive]}>{t.vocabBonbons}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.badge, vocab === 'etoiles' && s.badgeActive]}
                  onPress={() => setVocab('etoiles')}
                  activeOpacity={0.8}
                >
                  <Text style={[s.badgeTxt, vocab === 'etoiles' && s.badgeTxtActive]}>{t.vocabEtoiles}</Text>
                </TouchableOpacity>
              </View>
              <Text style={[s.settingP, { marginTop: 8 }]}>{t.vocabNote}</Text>
            </View>

            <View style={s.privacyNote}>
              <Text style={s.privacyNoteTxt}>{t.privacyNote}</Text>
            </View>

            <View style={s.navBtns}>
              <TouchableOpacity style={s.btnPrev} onPress={() => setStep(2)} activeOpacity={0.8}>
                <Text style={s.btnPrevTxt}>{t.back}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.btnNext} onPress={() => setStep(4)} activeOpacity={0.85}>
                <Text style={s.btnNextTxt}>{t.createCocoon}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ── PAGE 4 : Bienvenue ─────────────────────────────────── */}
        {step === 4 && (
          <View>
            <View style={s.header}>
              <Text style={s.headTitle}>{t.welcomeTitle}</Text>
              <Text style={s.headSub}>{t.welcomeSub}</Text>
            </View>
            <View style={[s.card, { alignItems: 'center' }]}>
              <Text style={{ fontSize: 48, marginBottom: 16 }}>🍓</Text>
              <Text style={[s.settingH, { textAlign: 'center', marginBottom: 8 }]}>
                {t.welcomeGreeting.replace('{name}', name || 'toi')}
              </Text>
              <Text style={[s.settingP, { textAlign: 'center', marginBottom: 20 }]}>{t.welcomeDesc}</Text>

              {/* Résumé paramètres activés */}
              <View style={s.summaryBox}>
                {store.overstimulatedMode && (
                  <Text style={s.summaryItem}>{t.summaryOverstim}</Text>
                )}
                {reglesMode && (
                  <Text style={s.summaryItem}>{t.summaryPeriods}</Text>
                )}
                {store.restrictedMode && (
                  <Text style={s.summaryItem}>{t.summaryRestricted}</Text>
                )}
                {neurodivs.length > 0 && (
                  <Text style={s.summaryItem}>{t.summaryNeurodivs(neurodivs.length)}</Text>
                )}
              </View>
            </View>
            <View style={s.navBtns}>
              <TouchableOpacity style={s.btnNext} onPress={finalize} activeOpacity={0.85}>
                <Text style={s.btnNextTxt}>{t.meetCompanion}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const BD = '#470002';
const PURPLE = '#DE7CCB';
const BORDER = '#FCDAF8';

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FDE1F9' },
  fruitBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.4 },

  backBtn: {
    position: 'absolute', top: 16, left: 16, zIndex: 20,
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center',
  },

  logo: { width: 220, height: 68, alignSelf: 'center', marginTop: 20, marginBottom: 6 },

  progressBar: { height: 6, backgroundColor: 'rgba(122,182,72,0.2)', marginHorizontal: 20, marginTop: 16, borderRadius: 10, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: '#77C23D', borderRadius: 10 },

  refusedWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },

  header: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 10, alignItems: 'center' },
  headTitle: { fontFamily: fonts.heading, fontSize: 22, color: BD, marginBottom: 6, textAlign: 'center' },
  headSub: { fontFamily: fonts.body, fontSize: 13.5, color: '#5E1750', textAlign: 'center', lineHeight: 20 },

  card: {
    backgroundColor: 'rgba(255,255,255,0.75)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: BORDER,
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 6,
    padding: 20,
  },
  cardTitle: { fontFamily: fonts.heading, color: BD, fontSize: 16, marginBottom: 14 },

  label: { fontFamily: fonts.body, fontSize: 13, fontWeight: '600', color: BD, marginBottom: 8 },

  input: {
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 14,
    padding: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    color: BD,
    backgroundColor: '#FEEEFC',
    marginBottom: 4,
  },
  inputErr: { borderColor: '#D70007' },
  errMsg: { color: '#D70007', fontSize: 12, fontWeight: '600', marginBottom: 8, paddingLeft: 4 },

  cguRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: BORDER, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FEEEFC' },
  checkboxOn: { backgroundColor: PURPLE, borderColor: PURPLE },
  cguTxt: { fontFamily: fonts.body, fontSize: 12.5, color: BD, flex: 1 },

  selectRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  badge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: BORDER,
    backgroundColor: '#FEEEFC',
  },
  badgeActive: { backgroundColor: PURPLE, borderColor: PURPLE },
  badgeTxt: { fontFamily: fonts.body, fontSize: 12.5, color: BD },
  badgeTxtActive: { color: '#FEEEFC', fontWeight: '600' },

  settingRow: { flexDirection: 'row', alignItems: 'center' },
  settingH: { fontFamily: fonts.body, fontSize: 14, color: BD, fontWeight: '600', marginBottom: 4 },
  settingP: { fontFamily: fonts.body, fontSize: 11.5, color: '#402A7E', lineHeight: 18 },

  privacyNote: { backgroundColor: 'rgba(119,194,61,0.1)', borderRadius: 14, marginHorizontal: 16, padding: 12, marginBottom: 6 },
  privacyNoteTxt: { fontFamily: fonts.body, fontSize: 11, color: '#2D5A0F', lineHeight: 16 },

  tog: { width: 46, height: 26, backgroundColor: '#FCDAF8', borderRadius: 30, position: 'relative', justifyContent: 'center' },
  togThumb: { position: 'absolute', left: 3, width: 20, height: 20, borderRadius: 10, backgroundColor: '#FEEEFC' },
  togThumbOn: { left: 23 },

  navBtns: { flexDirection: 'row', gap: 12, marginHorizontal: 16, marginTop: 12 },
  btnNext: {
    flex: 1,
    paddingVertical: 15,
    backgroundColor: BD,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnNextTxt: { fontFamily: fonts.heading, fontSize: 16, color: '#FEEEFC' },
  btnPrev: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderWidth: 1.5,
    borderColor: BORDER,
    borderRadius: 16,
    alignItems: 'center',
  },
  btnPrevTxt: { fontFamily: fonts.heading, fontSize: 16, color: BD },

  summaryBox: { backgroundColor: 'rgba(192,96,192,0.08)', borderRadius: 14, padding: 14, gap: 6, alignSelf: 'stretch' },
  summaryItem: { fontFamily: fonts.body, fontSize: 13, color: BD },
});
