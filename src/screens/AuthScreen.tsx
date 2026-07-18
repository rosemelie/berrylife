import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Image, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { LangAccessIcons } from '../components';
import { AUTH_TEXT } from '../i18n/authScreen';
import { fonts } from '../theme';

// Écran d'entrée pour les nouveaux utilisateurs (carnet : logo + phrase de
// salutation IA + connexion mail/Google/Apple en actions principales, avec
// "inscription" et "je ne veux pas de compte" en liens secondaires — maquette
// fournie). UI seule pour l'instant, aucun appel réseau réel.
function isValidEmail(v: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

export function AuthScreen() {
  const store = useStore();
  const t = AUTH_TEXT[store.appLanguage];
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errEmail, setErrEmail] = useState('');
  const [errPassword, setErrPassword] = useState('');

  // "Inscription" — nouveau compte : passe par la création de profil complète (CreationCompte).
  const createAccount = () => {
    store.setWantsAccount(true);
    store.setHasCompletedAuth(true);
  };

  // "Je ne veux pas de compte" — invité local : passe aussi par CreationCompte,
  // mais sans les champs email/mot de passe/CGU (voir InformationDebutScreen).
  const continueAsGuest = () => {
    store.setWantsAccount(false);
    store.setAuthEmail('');
    store.setHasCompletedAuth(true);
  };

  // Connexion (mail/Google/Apple) — représente un compte déjà existant : on saute
  // toute la création de profil et le quiz, direct vers le panier du jour. Sans
  // backend réel il n'y a pas de profil à restaurer, donc ce raccourci est un
  // stub assumé plutôt qu'une vraie récupération de compte.
  const logIn = (email: string) => {
    store.setWantsAccount(true);
    store.setAuthEmail(email);
    store.setHasCompletedAuth(true);
    store.setHasProfileSetup(true);
    store.setHasOnboarded(true);
    store.setHasSeenAdaptationSuggestions(true);
  };

  const loginWithProvider = (provider: 'google' | 'apple') => {
    logIn(`compte-${provider}@berrylife.app`);
  };

  const submitEmailLogin = () => {
    let ok = true;
    if (!isValidEmail(email)) { setErrEmail(t.errEmail); ok = false; }
    else setErrEmail('');
    if (password.length < 6) { setErrPassword(t.errPassword); ok = false; }
    else setErrPassword('');
    if (!ok) return;
    logIn(email.trim());
  };

  return (
    <LinearGradient colors={['#FCDAF8', '#FCE8BA', '#CCE8B7']} style={s.root}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      <LangAccessIcons />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={s.top}>
          <Image source={require('../../assets/logojp.png')} style={s.logo} resizeMode="contain" />
          <Text style={s.greeting}>{t.greeting}</Text>
        </View>

        <View style={s.bottom}>
          {!showEmailForm ? (
            <>
              <TouchableOpacity style={s.providerBtn} onPress={() => setShowEmailForm(true)} activeOpacity={0.85}>
                <Text style={s.providerIcon}>✉️</Text>
                <Text style={s.providerTxt}>{t.mail}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.providerBtn} onPress={() => loginWithProvider('google')} activeOpacity={0.85}>
                <Text style={s.providerIcon}>🔵</Text>
                <Text style={s.providerTxt}>{t.google}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.providerBtn} onPress={() => loginWithProvider('apple')} activeOpacity={0.85}>
                <Text style={s.providerIcon}></Text>
                <Text style={s.providerTxt}>{t.apple}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={s.card}>
              <Text style={s.label}>{t.emailLabel}</Text>
              <TextInput
                style={[s.input, errEmail ? s.inputErr : null]}
                placeholder={t.emailPlaceholder}
                placeholderTextColor="#DE7CCB"
                value={email}
                onChangeText={v => { setEmail(v); setErrEmail(''); }}
                autoCapitalize="none"
                keyboardType="email-address"
                autoFocus
              />
              {!!errEmail && <Text style={s.errMsg}>{errEmail}</Text>}

              <Text style={[s.label, { marginTop: 12 }]}>{t.passwordLabel}</Text>
              <TextInput
                style={[s.input, errPassword ? s.inputErr : null]}
                placeholder="••••••••"
                placeholderTextColor="#DE7CCB"
                value={password}
                onChangeText={v => { setPassword(v); setErrPassword(''); }}
                secureTextEntry
              />
              {!!errPassword && <Text style={s.errMsg}>{errPassword}</Text>}

              <TouchableOpacity style={{ alignSelf: 'flex-end', marginTop: 8 }} activeOpacity={0.7}>
                <Text style={s.forgotTxt}>{t.forgotPassword}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={s.btnNext} onPress={submitEmailLogin} activeOpacity={0.85}>
                <Text style={s.btnNextTxt}>{t.submitLogin}</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={s.linkBtn} onPress={createAccount} activeOpacity={0.7}>
            <Text style={s.linkTxt}>{t.signup}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={s.guestBtn} onPress={continueAsGuest} activeOpacity={0.7}>
          <Text style={s.guestTxt}>{t.guest}</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const BD = '#470002';
const PURPLE = '#DE7CCB';
const BORDER = '#FCDAF8';

const s = StyleSheet.create({
  root: { flex: 1 },

  top: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  logo: { width: 300, height: 92, marginBottom: 20 },
  greeting: { fontFamily: fonts.body, fontSize: 19, color: '#5E1750', textAlign: 'center', lineHeight: 27 },

  bottom: { paddingHorizontal: 20, marginTop: 'auto' as any, marginBottom: 24 },

  providerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 16, borderWidth: 1.5, borderColor: BORDER,
    paddingVertical: 14, marginBottom: 12,
  },
  providerIcon: { fontSize: 16 },
  providerTxt: { fontFamily: fonts.bodyBold, fontSize: 14, color: BD },

  card: {
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: BORDER,
    padding: 18,
    marginBottom: 6,
  },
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
  forgotTxt: { fontFamily: fonts.body, fontSize: 12.5, color: PURPLE, fontWeight: '600' },

  btnNext: { paddingVertical: 14, backgroundColor: BD, borderRadius: 16, alignItems: 'center', marginTop: 14 },
  btnNextTxt: { fontFamily: fonts.heading, fontSize: 15, color: '#FEEEFC' },

  linkBtn: { alignSelf: 'center', padding: 8, marginTop: 4 },
  linkTxt: { fontFamily: fonts.bodyBold, fontSize: 13.5, color: '#5E1750', textDecorationLine: 'underline' },

  guestBtn: { alignSelf: 'center', paddingVertical: 16 },
  guestTxt: { fontFamily: fonts.bodyBold, fontSize: 12.5, color: '#5E1750', textDecorationLine: 'underline' },
});
