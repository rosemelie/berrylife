import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput,
  KeyboardAvoidingView, Platform, Alert, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing, fonts } from '../theme';
import { COMPANIONS } from '../data/companions';
import { CrisisInterruptCard } from '../components';
import { CrisisTheme, getCrisisResource } from '../data/crisisResources';

// Backend proxy (api/chat.ts, Vercel serverless) — jamais d'appel direct à l'API Anthropic
// depuis le client, la clé n'existe que côté serveur. Vide = chemin relatif /api/chat (le
// déploiement web sert l'app et l'API depuis le même domaine) ; à renseigner uniquement
// pour un futur build natif ou pour pointer vers une instance `vercel dev` locale.
const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || '';

const QUICK_BTNS = [
  "Je ne sais pas par quoi commencer",
  "Je ne vais pas bien",
];

const DAILY_MSG_LIMIT = 20;

// resourceTheme : posé sur un message bot précis quand la détection à 3 branches
// (api/chat.ts) classe le tour en branche 2 (événement passé) — affiche une suggestion
// de ressource ciblée sous CE message, jamais un numéro écrit par le modèle lui-même.
interface ChatMsg { from: 'user' | 'bot'; text: string; resourceTheme?: CrisisTheme | null }

export function CompagnonChatScreen() {
  const { companion, restrictedMode, userName, isPremium } = useStore();
  const th = useTheme();
  const nav = useNavigation() as any;
  const comp = COMPANIONS[companion];

  const [messages, setMessages] = useState<ChatMsg[]>([
    { from: 'bot', text: `Coucou 💜 Je suis là. Comment tu te sens aujourd'hui ? Tu peux tout me dire, sans filtre.` },
    { from: 'bot', text: `Petite précision avant de commencer : je suis une IA généraliste bienveillante, pas un·e professionnel·le de santé. Je peux t'écouter, t'encourager et t'aider à avancer — mais pour un vrai suivi, parle à quelqu'un de qualifié 💜` },
  ]);
  const [input, setInput] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const limitReached = sentCount >= DAILY_MSG_LIMIT;

  // Détection de contenu sensible à 3 branches (brief dédié) — branche 1 déclenche la
  // carte d'interruption, épinglée pour le reste de la session une fois apparue (jamais
  // remise à zéro silencieusement, cf. brief : "reste visible/épinglée").
  const [crisisActive, setCrisisActive] = useState(false);
  const [crisisTheme, setCrisisTheme] = useState<CrisisTheme | null>(null);

  // Appelle le proxy backend (jamais l'API Anthropic directement) et affiche la réponse
  // au fil du streaming plutôt que d'attendre le message complet.
  const sendMsg = async (txt?: string) => {
    const text = txt || input.trim();
    if (!text || limitReached) return;
    setInput('');
    const history: ChatMsg[] = [...messages, { from: 'user', text }];
    setMessages(history);
    setSentCount(c => c + 1);

    // Bulle vide, remplie progressivement au fur et à mesure des chunks reçus.
    setMessages(m => [...m, { from: 'bot', text: '' }]);

    try {
      const res = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companion, isPremium, userName, messages: history }),
      });
      // Le serveur de dev Metro (npm run web) n'exécute pas les fonctions serverless Vercel :
      // une route /api inconnue y répond en 200 avec le HTML de l'app (fallback SPA), pas une
      // vraie 404 — sans ce garde-fou, ce HTML s'afficherait tel quel dans la bulle du
      // compagnon. Un vrai backend renvoie toujours text/plain (voir api/chat.ts).
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !res.body || !contentType.includes('text/plain')) {
        throw new Error(`Réponse inattendue (HTTP ${res.status}, ${contentType})`);
      }

      // Signal de sécurité — jamais dans le corps du message (voir api/chat.ts), lu ici
      // avant de consommer le flux. branch=1 épingle la carte d'interruption ; branch=2
      // accroche une suggestion de ressource ciblée sous CE message une fois reçu.
      const branch = Number(res.headers.get('X-Berry-Branch') || '0');
      const theme = (res.headers.get('X-Berry-Theme') as CrisisTheme | null) || null;
      if (branch === 1) {
        setCrisisActive(true);
        setCrisisTheme(theme);
        // Fire-and-forget — ne bloque jamais l'affichage, aucune conséquence si ça échoue.
        fetch(`${API_BASE_URL}/api/crisis-log`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ branch: 1 }),
        }).catch(() => {});
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        const soFar = acc;
        setMessages(m => {
          const copy = [...m];
          copy[copy.length - 1] = { from: 'bot', text: soFar };
          return copy;
        });
      }
      if (branch === 2) {
        setMessages(m => {
          const copy = [...m];
          copy[copy.length - 1] = { ...copy[copy.length - 1], resourceTheme: theme };
          return copy;
        });
      }
    } catch {
      setMessages(m => {
        const copy = [...m];
        copy[copy.length - 1] = { from: 'bot', text: "Désolée, je n'ai pas pu répondre — réessaie dans un instant 💜" };
        return copy;
      });
    }
  };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <View style={[s.topbar, { backgroundColor: th.headerBg }]}>
        <View style={s.compHeader}>
          <View style={s.compAvatar}>
            <Text style={{ fontSize: 26 }}>{comp.emoji}</Text>
          </View>
          <View style={s.compNameWrap}>
            <Text style={[s.compName, { color: th.textMain, fontFamily: th.heading }]}>{comp.name}</Text>
            <Text style={s.compSub}>
              <Text style={{ color: '#77C23D' }}>● </Text>en ligne · là pour toi
            </Text>
          </View>
          <TouchableOpacity style={s.changeBtn} onPress={() => nav.navigate('Compagnons')}>
            <Text style={s.changeBtnTxt}>changer</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Carte d'interruption (branche 1) — épinglée hors du ScrollView pour rester
          visible même quand on scrolle les messages, jamais "un message parmi d'autres". */}
      {crisisActive && <CrisisInterruptCard theme={crisisTheme} />}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 20 }}>
          {/* Limite de messages + Premium */}
          <View style={s.limitBanner}>
            <Text style={s.limitTxt}>
              💬 {sentCount}/{DAILY_MSG_LIMIT} messages aujourd'hui
              {limitReached ? ' — limite atteinte' : ''}
            </Text>
            <TouchableOpacity style={s.premiumBtn} onPress={() => Alert.alert('✨ Berry Life Premium', 'Bientôt disponible : messages illimités, compagnonnes supplémentaires et plus encore.')}>
              <Text style={s.premiumBtnTxt}>✨ Passer Premium — messages illimités</Text>
            </TouchableOpacity>
          </View>

          {/* Messages */}
          <View style={{ gap: 10, marginBottom: 10 }}>
            {messages.map((msg, i) => (
              <View key={i} style={[s.msgRow, msg.from === 'user' && s.msgRowUser]}>
                {msg.from === 'bot' && (
                  <View style={s.msgAva}><Text style={{ fontSize: 15 }}>{comp.emoji}</Text></View>
                )}
                <View style={{ maxWidth: '75%' }}>
                  <View style={[s.bubble, { maxWidth: undefined }, msg.from === 'user' ? s.bubbleUser : [s.bubbleBot, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]]}>
                    <Text style={[s.bubbleTxt, { color: msg.from === 'user' ? '#FEEEFC' : th.textMain, fontFamily: th.body, fontSize: th.fs(12) }]}>{msg.text}</Text>
                  </View>
                  {/* Branche 2 (événement passé) — ressource ciblée sous CE message,
                      jamais un numéro écrit par le modèle lui-même (voir api/chat.ts). */}
                  {msg.resourceTheme !== undefined && msg.resourceTheme !== null && (() => {
                    const resource = getCrisisResource(msg.resourceTheme!);
                    return (
                      <TouchableOpacity
                        style={[s.resourceChip, { borderColor: th.cardBorder }]}
                        onPress={() => Linking.openURL(resource.numbers[0].link)}
                        activeOpacity={0.85}
                      >
                        <Text style={s.resourceChipTxt}>💜 {resource.label} — 📞 {resource.numbers[0].label}</Text>
                        <Text style={s.resourceChipSub}>{resource.description}</Text>
                      </TouchableOpacity>
                    );
                  })()}
                </View>
                {msg.from === 'user' && (
                  <View style={s.msgAva}><Text style={{ fontSize: 15 }}>👤</Text></View>
                )}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Quick replies — juste au-dessus de la saisie */}
        {!limitReached && (
          <View style={s.quickBtns}>
            {QUICK_BTNS.map((txt, i) => (
              <TouchableOpacity key={i} style={s.qbtn} onPress={() => sendMsg(txt)}>
                <Text style={s.qbtnTxt}>{txt}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Mode restreint 13-14 ans — pas de chat libre, phrases pré-écrites uniquement */}
        {restrictedMode ? (
          <Text style={s.restrictedNote}>🔒 Le chat libre est disponible à partir de 15 ans — utilise les phrases toutes prêtes ci-dessus.</Text>
        ) : (
          <View style={[s.inputBar, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <TextInput
              style={[s.textInput, { backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body, fontSize: th.fs(12) }, limitReached && { opacity: 0.5 }]}
              value={input}
              onChangeText={setInput}
              placeholder={limitReached ? 'Limite de messages atteinte pour aujourd\'hui' : 'Écris ce que tu ressens…'}
              placeholderTextColor="#DE7CCB"
              multiline
              editable={!limitReached}
            />
            <TouchableOpacity style={[s.sendBtn, limitReached && { opacity: 0.5 }]} onPress={() => sendMsg()} disabled={limitReached}>
              <Text style={{ color: '#FEEEFC', fontSize: 18 }}>➤</Text>
            </TouchableOpacity>
          </View>
        )}
        <Text style={s.disclaimer}>
          {comp.name} est bienveillante, pas un·e professionnel·le de santé. Si un signal de danger actuel est détecté, des ressources d'aide s'affichent automatiquement — sinon : 3114.
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  topbar: { backgroundColor: '#FCDAF8', padding: spacing.lg },

  compHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  compAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FCDAF8' },
  compNameWrap: { flex: 1, alignItems: 'center' },
  compName: { fontFamily: fonts.heading, fontSize: 16, color: colors.chocolateKisses },
  compSub: { fontSize: 10, color: '#A72A8E' },
  changeBtn: { backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: 14, paddingVertical: 5, paddingHorizontal: 10 },
  changeBtnTxt: { fontSize: 10, color: '#A72A8E', fontWeight: '700' },

  limitBanner: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 14, padding: 10, marginBottom: 12 },
  limitTxt: { fontSize: 11, color: '#A72A8E', fontWeight: '600', marginBottom: 6 },
  premiumBtn: { backgroundColor: '#DE7CCB', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, alignSelf: 'flex-start' },
  premiumBtnTxt: { color: '#FEEEFC', fontSize: 10, fontWeight: '700' },

  quickBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: spacing.md, paddingTop: 8 },
  qbtn: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 10 },
  qbtnTxt: { fontSize: 10, color: '#A72A8E' },

  msgRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  msgRowUser: { flexDirection: 'row-reverse' },
  msgAva: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble: { maxWidth: '75%', padding: 9, borderRadius: 16 },
  bubbleBot: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderBottomLeftRadius: 4 },
  bubbleUser: { backgroundColor: '#DE7CCB', borderBottomRightRadius: 4 },
  bubbleTxt: { fontSize: 12, lineHeight: 18, color: colors.chocolateKisses, fontFamily: fonts.body },

  resourceChip: { marginTop: 5, backgroundColor: 'rgba(167,42,142,0.08)', borderWidth: 1.5, borderRadius: 12, padding: 9 },
  resourceChipTxt: { fontSize: 11, fontWeight: '700', color: '#A72A8E', marginBottom: 2 },
  resourceChipSub: { fontSize: 9.5, color: '#A72A8E' },

  inputBar: { flexDirection: 'row', gap: 8, padding: spacing.sm, borderTopWidth: 1.5 },
  textInput: { flex: 1, borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 14, padding: 9, fontSize: 12, fontFamily: fonts.body, color: colors.text, maxHeight: 80, backgroundColor: '#FEEEFC' },
  sendBtn: { backgroundColor: '#DE7CCB', borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { fontSize: 9, color: '#DE7CCB', textAlign: 'center', paddingBottom: 6 },
  restrictedNote: { fontSize: 10.5, color: '#A72A8E', textAlign: 'center', paddingHorizontal: spacing.md, paddingVertical: 8 },
});
