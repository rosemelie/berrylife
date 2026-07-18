import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, fonts, colors } from '../theme';

// Plan de crise — 100% local, jamais envoyé nulle part (voir politique de
// confidentialité, section "Traitement spécifique du Plan de crise"). Stocké
// dans des clés AsyncStorage dédiées, volontairement séparées du store zustand
// principal, pour rester exclu par construction d'une éventuelle sync/compte future.
// TODO: chiffrer avant écriture (Web Crypto / équivalent RN), voir politique de
// confidentialité section "Traitement spécifique du Plan de crise". Export JSON
// chiffré par mot de passe utilisateur (jamais stocké par l'app) à ajouter, idéalement
// depuis les Paramètres.

type CategoryState = { selected: string[]; other: string };
type PersonEntry = { category: string; prenom: string; contact: string; isPriority: boolean };
type ProEntry = { category: string; nom: string; contact: string };

const CHECKBOX_CATEGORIES: { key: string; emoji: string; title: string; prompt: string; options: string[] }[] = [
  {
    key: 'signes', emoji: '🔎', title: 'Mes signes avant-coureurs',
    prompt: 'Comment je sais que ça devient difficile pour moi ?',
    options: ["Je n'arrive plus à dormir / je dors trop", "Je m'isole, j'évite les gens", "Je rumine, je n'arrête pas de penser à la même chose", "Je ne mange plus normalement (trop ou plus assez)", "Je pleure facilement, ou au contraire je ne ressens plus rien", "Je deviens irritable, tout m'agace", "J'ai des pensées noires", "Je néglige mon corps (hygiène, soins)", "Je consomme plus (alcool, écrans, etc.) pour fuir"],
  },
  {
    key: 'pas_aide', emoji: '🚫', title: "Ce qui ne m'aide PAS",
    prompt: "Pour éviter qu'on te propose ça sans le vouloir.",
    options: ["Qu'on me dise « pense à autre chose »", "Qu'on me pose plein de questions", 'Rester seule trop longtemps'],
  },
  {
    key: 'seule', emoji: '🧘', title: 'Ce que je peux faire seule, tout de suite',
    prompt: "Des petites choses qui m'aident à tenir dans l'instant.",
    options: ['Respirer profondément', 'Sortir marcher, même 5 minutes', 'Écouter de la musique précise', 'Prendre une douche ou me laver le visage', 'Écrire ce que je ressens', 'Serrer un objet doux, une peluche, un coussin', 'Regarder quelque chose de familier et rassurant', "Boire un verre d'eau, manger quelque chose de simple"],
  },
  {
    key: 'lieux', emoji: '🌳', title: "Lieux ou activités qui m'aident",
    prompt: 'Des endroits ou occupations qui me changent les idées.',
    options: ['Un parc, être dehors', 'Chez un proche', 'Un endroit précis', 'Dessiner, créer', 'Bouger, faire du sport', 'Un endroit calme et familier chez moi'],
  },
  {
    key: 'securite', emoji: '🔒', title: 'Rendre mon environnement plus sûr',
    prompt: "Qu'est-ce qui pourrait t'aider à te sentir en sécurité chez toi ?",
    options: ["Demander à quelqu'un de garder certains objets pour moi le temps que ça aille mieux", "Rester avec quelqu'un plutôt que seul·e", 'Éviter certains lieux pour un temps'],
  },
];

const PERSONNES_CATEGORIES = ['Famille', 'Ami·e proche', 'Camarade', 'Partenaire', 'Autre'];
const PRO_CATEGORIES = ['Médecin traitant', 'Psychologue ou psychiatre', 'Infirmier·ère scolaire', "Service d'écoute (3114)", 'Autre'];

const URGENCY_LEVELS: { key: 'ca_va' | 'difficile' | 'urgent'; emoji: string; label: string }[] = [
  { key: 'ca_va', emoji: '🙂', label: 'Ça va' },
  { key: 'difficile', emoji: '😕', label: 'Difficile' },
  { key: 'urgent', emoji: '🆘', label: 'Urgent' },
];

const SEULE_PHRASES: Record<string, { text: string; type: 'breathing' | 'generic' }> = {
  'Respirer profondément': { text: 'Essaie de respirer avec moi, doucement, pendant 1 minute.', type: 'breathing' },
  'Sortir marcher, même 5 minutes': { text: 'Sors marcher, même juste 5 minutes, même juste devant chez toi.', type: 'generic' },
  'Prendre une douche ou me laver le visage': { text: "Va prendre une douche, ou juste te passer un peu d'eau fraîche sur le visage.", type: 'generic' },
  'Écrire ce que je ressens': { text: 'Écris ce que tu ressens, même en vrac, sans te relire.', type: 'generic' },
  'Serrer un objet doux, une peluche, un coussin': { text: 'Va chercher un objet doux à serrer contre toi — une peluche, un coussin.', type: 'generic' },
  'Regarder quelque chose de familier et rassurant': { text: 'Regarde quelque chose de familier et rassurant, une série ou une vidéo que tu connais déjà.', type: 'generic' },
  "Boire un verre d'eau, manger quelque chose de simple": { text: "Bois un verre d'eau, ou mange quelque chose de simple.", type: 'generic' },
  'Écouter de la musique précise': { text: 'Mets la musique qui t\'aide, celle que tu as en tête.', type: 'generic' },
};

type Suggestion = { text: string; type: 'breathing' | 'contact' | 'call3114' | 'generic' };

const emptyCat = (): CategoryState => ({ selected: [], other: '' });

async function crisisGet<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem('berry_crisis_' + key);
  if (!raw) return fallback;
  try { return JSON.parse(raw) as T; } catch { return fallback; }
}
function crisisSet(key: string, value: unknown) {
  // TODO: chiffrer avant écriture, voir politique de confidentialité section
  // "Traitement spécifique du Plan de crise".
  AsyncStorage.setItem('berry_crisis_' + key, JSON.stringify(value));
}

export function CrisisPlan({ onGoToRespiration }: { onGoToRespiration: () => void }) {
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState<'a' | 'b'>('a');
  const [urgency, setUrgencyState] = useState<'ca_va' | 'difficile' | 'urgent' | null>(null);
  const [cats, setCats] = useState<Record<string, CategoryState>>({});
  const [personnes, setPersonnes] = useState<PersonEntry[]>([]);
  const [professionnels, setProfessionnels] = useState<ProEntry[]>([]);
  const [suggestionPool, setSuggestionPool] = useState<Suggestion[]>([]);
  const [suggestionIdx, setSuggestionIdx] = useState(0);
  const [feedbackDone, setFeedbackDone] = useState(false);
  const otherTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const entryTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    (async () => {
      const u = await crisisGet<'ca_va' | 'difficile' | 'urgent' | null>('urgency', null);
      const loadedCats: Record<string, CategoryState> = {};
      for (const c of CHECKBOX_CATEGORIES) loadedCats[c.key] = await crisisGet(c.key, emptyCat());
      const p = await crisisGet<PersonEntry[]>('personnes', []);
      const pro = await crisisGet<ProEntry[]>('professionnels', []);
      setUrgencyState(u);
      setCats(loadedCats);
      setPersonnes(p);
      setProfessionnels(pro);
      setLoaded(true);
    })();
  }, []);

  const setUrgency = (key: 'ca_va' | 'difficile' | 'urgent') => {
    setUrgencyState(key);
    crisisSet('urgency', key);
  };

  const toggleOption = (catKey: string, opt: string) => {
    setCats(prev => {
      const cur = prev[catKey] || emptyCat();
      const selected = cur.selected.includes(opt) ? cur.selected.filter(o => o !== opt) : [...cur.selected, opt];
      const next = { ...cur, selected };
      crisisSet(catKey, next);
      return { ...prev, [catKey]: next };
    });
  };

  const updateOther = (catKey: string, text: string) => {
    setCats(prev => ({ ...prev, [catKey]: { ...(prev[catKey] || emptyCat()), other: text } }));
    clearTimeout(otherTimers.current[catKey]);
    otherTimers.current[catKey] = setTimeout(() => {
      setCats(prev => { crisisSet(catKey, prev[catKey]); return prev; });
    }, 500);
  };

  const addPersonne = (category: string) => {
    setPersonnes(prev => {
      const next = [...prev, { category, prenom: '', contact: '', isPriority: prev.length === 0 }];
      crisisSet('personnes', next);
      return next;
    });
  };
  const addPro = (category: string) => {
    setProfessionnels(prev => {
      const next = [...prev, { category, nom: '', contact: '' }];
      crisisSet('professionnels', next);
      return next;
    });
  };
  const updatePersonne = (idx: number, field: 'prenom' | 'contact', value: string) => {
    setPersonnes(prev => {
      const next = prev.map((e, i) => i === idx ? { ...e, [field]: value } : e);
      clearTimeout(entryTimers.current['personnes' + idx]);
      entryTimers.current['personnes' + idx] = setTimeout(() => crisisSet('personnes', next), 500);
      return next;
    });
  };
  const updatePro = (idx: number, field: 'nom' | 'contact', value: string) => {
    setProfessionnels(prev => {
      const next = prev.map((e, i) => i === idx ? { ...e, [field]: value } : e);
      clearTimeout(entryTimers.current['pro' + idx]);
      entryTimers.current['pro' + idx] = setTimeout(() => crisisSet('professionnels', next), 500);
      return next;
    });
  };
  const setPriority = (idx: number) => {
    setPersonnes(prev => {
      const next = prev.map((e, i) => ({ ...e, isPriority: i === idx }));
      crisisSet('personnes', next);
      return next;
    });
  };
  const removePersonne = (idx: number) => {
    setPersonnes(prev => { const next = prev.filter((_, i) => i !== idx); crisisSet('personnes', next); return next; });
  };
  const removePro = (idx: number) => {
    setProfessionnels(prev => { const next = prev.filter((_, i) => i !== idx); crisisSet('professionnels', next); return next; });
  };

  const buildSuggestionPool = (): Suggestion[] => {
    const seule = cats.seule || emptyCat();
    const pool: Suggestion[] = [];
    seule.selected.forEach(opt => { if (SEULE_PHRASES[opt]) pool.push(SEULE_PHRASES[opt]); });
    if (seule.other) pool.push({ text: seule.other, type: 'generic' });
    const prio = personnes.find(p => p.isPriority);
    if (prio) pool.push({ text: `Tu peux contacter ${prio.category.toLowerCase()} — ${prio.prenom || prio.category} — quand tu veux.`, type: 'contact' });
    // Rien coché en Vue A : 3-4 actions universelles par défaut plutôt qu'une
    // pool à un seul élément (respirer, boire de l'eau, 3114, contact si connu).
    if (pool.length === 0) {
      pool.push({ text: 'Essaie de respirer avec moi, doucement, pendant 1 minute.', type: 'breathing' });
      pool.push({ text: "Bois un verre d'eau, doucement.", type: 'generic' });
    }
    pool.push({ text: 'Tu peux appeler le 3114, ils sont là pour ça.', type: 'call3114' });
    return pool;
  };

  const openCrisisB = () => {
    setSuggestionPool(buildSuggestionPool());
    setSuggestionIdx(0);
    setFeedbackDone(false);
    setView('b');
  };
  const closeCrisisB = () => setView('a');
  const nextSuggestion = () => setSuggestionIdx(i => (i + 1) % Math.max(1, suggestionPool.length));
  const currentSuggestion = suggestionPool[suggestionIdx % Math.max(1, suggestionPool.length)];

  const startSuggestion = () => {
    if (!currentSuggestion) return;
    if (currentSuggestion.type === 'breathing') { closeCrisisB(); onGoToRespiration(); }
    else if (currentSuggestion.type === 'contact') {
      const prio = personnes.find(p => p.isPriority);
      if (prio?.contact) Linking.openURL('sms:' + prio.contact.replace(/\s/g, ''));
    } else if (currentSuggestion.type === 'call3114') Linking.openURL('tel:3114');
    else nextSuggestion();
  };
  const sendFeedback = (helped: boolean) => {
    crisisGet<{ timestamp: number; helped: boolean }[]>('feedback_log', []).then(log => {
      crisisSet('feedback_log', [...log, { timestamp: Date.now(), helped }].slice(-50));
    });
    setFeedbackDone(true);
  };
  const priorityContact = personnes.find(p => p.isPriority);
  const startLabel = !currentSuggestion ? 'Commencer'
    : currentSuggestion.type === 'breathing' ? 'Commencer'
    : currentSuggestion.type === 'contact' ? 'Écrire maintenant'
    : currentSuggestion.type === 'call3114' ? 'Appeler'
    : "C'est fait";

  if (!loaded) return null;

  if (view === 'b') {
    return (
      <View style={b.root}>
        <Text style={b.line}>Tu es là. C'est déjà beaucoup. 💜</Text>

        <TouchableOpacity style={b.callBtn} onPress={() => Linking.openURL('tel:3114')} activeOpacity={0.85}>
          <Text style={b.callBtnTxt}>📞 Appeler le 3114</Text>
          <Text style={b.callBtnSub}>Prévention du suicide · gratuit · 24h/24</Text>
        </TouchableOpacity>

        <View style={b.card}>
          <Text style={b.suggestion}>{currentSuggestion?.text}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
            <TouchableOpacity style={b.btn} onPress={startSuggestion} activeOpacity={0.85}>
              <Text style={b.btnTxt}>{startLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[b.btn, b.btnSecondary]} onPress={nextSuggestion} activeOpacity={0.85}>
              <Text style={[b.btnTxt, b.btnSecondaryTxt]}>Autre chose →</Text>
            </TouchableOpacity>
          </View>
        </View>

        {priorityContact?.contact ? (
          <TouchableOpacity style={b.priorityBtn} onPress={() => Linking.openURL('sms:' + priorityContact.contact.replace(/\s/g, ''))} activeOpacity={0.85}>
            <Text style={b.priorityTxt}>Écrire à <Text style={{ fontWeight: '700', color: '#fff' }}>{priorityContact.prenom || priorityContact.category}</Text></Text>
          </TouchableOpacity>
        ) : null}

        <View style={b.numsRow}>
          <TouchableOpacity style={b.numBtn} onPress={() => Linking.openURL('tel:15')} activeOpacity={0.85}>
            <Text style={b.numVal}>15</Text><Text style={b.numLbl}>SAMU</Text>
          </TouchableOpacity>
          <TouchableOpacity style={b.numBtn} onPress={() => Linking.openURL('tel:112')} activeOpacity={0.85}>
            <Text style={b.numVal}>112</Text><Text style={b.numLbl}>Urgence EU</Text>
          </TouchableOpacity>
          <TouchableOpacity style={b.numBtn} onPress={() => Linking.openURL('sms:114')} activeOpacity={0.85}>
            <Text style={b.numVal}>114</Text><Text style={b.numLbl}>SMS urgence</Text>
          </TouchableOpacity>
        </View>

        {feedbackDone ? (
          <Text style={b.thanks}>Merci 💜</Text>
        ) : (
          <View style={{ alignItems: 'center', marginBottom: 6 }}>
            <Text style={b.fbPrompt}>Ça t'a aidé ?</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity style={b.fbBtn} onPress={() => sendFeedback(true)}><Text style={b.fbBtnTxt}>Oui</Text></TouchableOpacity>
              <TouchableOpacity style={b.fbBtn} onPress={() => sendFeedback(false)}><Text style={b.fbBtnTxt}>Non</Text></TouchableOpacity>
            </View>
          </View>
        )}

        <TouchableOpacity onPress={closeCrisisB} activeOpacity={0.7}>
          <Text style={b.back}>← Revenir à mon plan</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View>
      <View style={a.devnote}>
        <Text style={a.devnoteTxt}>⚠️ Contenu de travail — à faire relire et valider par un professionnel de santé mentale qualifié avant toute mise en ligne publique.</Text>
      </View>

      <View style={a.privacy}>
        <Text style={{ fontSize: 14 }}>🔒</Text>
        <Text style={a.privacyTxt}>Ce plan reste privé, stocké uniquement sur ton appareil. Personne d'autre n'y a accès. Il ne remplace pas un suivi professionnel.</Text>
      </View>

      <TouchableOpacity style={a.helpBtn} onPress={openCrisisB} activeOpacity={0.85}>
        <Text style={a.helpBtnTxt}>🆘 J'ai besoin d'aide maintenant</Text>
      </TouchableOpacity>

      <View style={a.card}>
        <Text style={a.cardTitle}>📍 Comment tu te sens là, tout de suite ?</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {URGENCY_LEVELS.map(u => (
            <TouchableOpacity
              key={u.key}
              style={[a.urgencyBtn, urgency === u.key && a.urgencyBtnActive]}
              onPress={() => setUrgency(u.key)}
              activeOpacity={0.8}
            >
              <Text style={[a.urgencyTxt, urgency === u.key && a.urgencyTxtActive]}>{u.emoji} {u.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {urgency === 'urgent' && (
          <TouchableOpacity style={a.urgencyJump} onPress={openCrisisB} activeOpacity={0.85}>
            <Text style={a.urgencyJumpTxt}>C'est urgent → j'ai besoin d'aide maintenant</Text>
          </TouchableOpacity>
        )}
      </View>

      {CHECKBOX_CATEGORIES.slice(0, 3).map(cat => (
        <CheckboxCategory key={cat.key} cat={cat} state={cats[cat.key] || emptyCat()} onToggle={toggleOption} onOther={updateOther} onGoToRespiration={onGoToRespiration} />
      ))}

      <EntryCategory
        emoji="💬" title="Personnes de confiance"
        prompt="À qui je peux écrire ou téléphoner, même juste pour parler d'autre chose. Touche ★ pour désigner ton contact prioritaire."
        categories={PERSONNES_CATEGORIES}
        entries={personnes}
        fields={[{ key: 'prenom', placeholder: 'Prénom' }, { key: 'contact', placeholder: 'Téléphone / pseudo…' }]}
        hasPriority
        onAdd={addPersonne}
        onUpdate={(idx, field, value) => updatePersonne(idx, field as 'prenom' | 'contact', value)}
        onPriority={setPriority}
        onRemove={removePersonne}
      />

      <EntryCategory
        emoji="🩺" title="Professionnels que je peux contacter"
        prompt="Médecin, psy, infirmier·ère scolaire, service d'écoute…"
        categories={PRO_CATEGORIES}
        entries={professionnels}
        fields={[{ key: 'nom', placeholder: 'Nom / structure' }, { key: 'contact', placeholder: 'Numéro…' }]}
        onAdd={addPro}
        onUpdate={(idx, field, value) => updatePro(idx, field as 'nom' | 'contact', value)}
        onRemove={removePro}
      />

      {CHECKBOX_CATEGORIES.slice(3).map(cat => (
        <CheckboxCategory key={cat.key} cat={cat} state={cats[cat.key] || emptyCat()} onToggle={toggleOption} onOther={updateOther} onGoToRespiration={onGoToRespiration} />
      ))}

      <Text style={a.finalReminder}>Ce plan ne remplace pas un suivi professionnel.{'\n'}En cas de danger immédiat, appelle le 15 ou le 112.</Text>
    </View>
  );
}

function CheckboxCategory({ cat, state, onToggle, onOther, onGoToRespiration }: {
  cat: { key: string; emoji: string; title: string; prompt: string; options: string[] };
  state: CategoryState;
  onToggle: (catKey: string, opt: string) => void;
  onOther: (catKey: string, text: string) => void;
  onGoToRespiration: () => void;
}) {
  const [otherVal, setOtherVal] = useState(state.other);
  useEffect(() => { setOtherVal(state.other); }, [state.other]);
  return (
    <View style={a.card}>
      <Text style={a.cardTitle}>{cat.emoji} {cat.title}</Text>
      <Text style={a.cardPrompt}>{cat.prompt}</Text>
      <View style={{ gap: 6, marginBottom: 8 }}>
        {cat.options.map(opt => {
          const active = state.selected.includes(opt);
          return (
            <TouchableOpacity key={opt} style={[a.opt, active && a.optActive]} onPress={() => onToggle(cat.key, opt)} activeOpacity={0.8}>
              <View style={[a.chk, active && a.chkActive]}>{active && <Text style={{ color: '#fff', fontSize: 10 }}>✓</Text>}</View>
              <Text style={a.optTxt}>{opt}</Text>
              {cat.key === 'seule' && opt === 'Respirer profondément' && (
                <TouchableOpacity onPress={onGoToRespiration}><Text style={a.optLink}>→ Respiration</Text></TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
      <TextInput
        style={a.otherInput}
        placeholder="Autre… (optionnel)"
        placeholderTextColor="#9a6a8a"
        value={otherVal}
        onChangeText={(t) => { setOtherVal(t); onOther(cat.key, t); }}
      />
    </View>
  );
}

function EntryCategory({ emoji, title, prompt, categories, entries, fields, hasPriority, onAdd, onUpdate, onPriority, onRemove }: {
  emoji: string; title: string; prompt: string; categories: string[];
  entries: (PersonEntry | ProEntry)[];
  fields: { key: string; placeholder: string }[];
  hasPriority?: boolean;
  onAdd: (category: string) => void;
  onUpdate: (idx: number, field: string, value: string) => void;
  onPriority?: (idx: number) => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <View style={a.card}>
      <Text style={a.cardTitle}>{emoji} {title}</Text>
      <Text style={a.cardPrompt}>{prompt}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
        {categories.map(c => (
          <TouchableOpacity key={c} style={a.chip} onPress={() => onAdd(c)} activeOpacity={0.8}>
            <Text style={a.chipTxt}>+ {c}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {entries.map((entry, idx) => (
        <View key={idx} style={a.entry}>
          <Text style={a.entryCat}>{entry.category}</Text>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
            {fields.map(f => (
              <TextInput
                key={f.key}
                style={a.entryInput}
                placeholder={f.placeholder}
                placeholderTextColor="#9a6a8a"
                value={(entry as any)[f.key]}
                onChangeText={(v) => onUpdate(idx, f.key, v)}
              />
            ))}
            {hasPriority && onPriority && (
              <TouchableOpacity onPress={() => onPriority(idx)}>
                <Text style={[a.star, (entry as PersonEntry).isPriority && a.starActive]}>{(entry as PersonEntry).isPriority ? '★' : '☆'}</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity onPress={() => onRemove(idx)}><Text style={a.remove}>Retirer</Text></TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

const a = StyleSheet.create({
  devnote: { backgroundColor: '#FFF3D0', borderWidth: 1.5, borderColor: '#D8B860', borderStyle: 'dashed', borderRadius: 12, padding: 10, marginBottom: spacing.sm },
  devnoteTxt: { fontSize: 10, color: '#7A5A1A', lineHeight: 15 },

  privacy: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', backgroundColor: '#F0E8FC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 12, padding: 10, marginBottom: spacing.sm },
  privacyTxt: { flex: 1, fontSize: 10.5, color: '#6A4A7A', lineHeight: 15 },

  helpBtn: { backgroundColor: colors.chocolateKisses, borderRadius: 14, paddingVertical: 12, alignItems: 'center', marginBottom: spacing.md },
  helpBtnTxt: { color: '#FBDE9C', fontFamily: fonts.heading, fontSize: 14 },

  card: { backgroundColor: '#FEEEFC', borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1.5, borderColor: '#FCDAF8' },
  cardTitle: { fontFamily: fonts.heading, fontSize: 13, color: colors.chocolateKisses, marginBottom: 6 },
  cardPrompt: { fontSize: 10.5, color: '#9A6A8A', marginBottom: 8, lineHeight: 15 },

  urgencyBtn: { flex: 1, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  urgencyBtnActive: { backgroundColor: '#FDE1F9', borderColor: '#DE7CCB' },
  urgencyTxt: { fontSize: 11, fontWeight: '700', color: '#9A6A8A' },
  urgencyTxtActive: { color: '#A72A8E' },
  urgencyJump: { backgroundColor: colors.chocolateKisses, borderRadius: 12, paddingVertical: 10, alignItems: 'center', marginTop: 8 },
  urgencyJumpTxt: { color: '#FBDE9C', fontFamily: fonts.heading, fontSize: 12 },

  opt: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F8F0FC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 10 },
  optActive: { backgroundColor: '#FDE1F9', borderColor: '#DE7CCB' },
  optTxt: { flex: 1, fontSize: 11.5, color: colors.chocolateKisses },
  optLink: { fontSize: 10, color: '#A72A8E', textDecorationLine: 'underline' },
  chk: { width: 16, height: 16, borderRadius: 5, borderWidth: 1.5, borderColor: '#FCDAF8', backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chkActive: { backgroundColor: '#DE7CCB', borderColor: '#DE7CCB' },
  otherInput: { borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 10, padding: 9, fontSize: 12, color: colors.chocolateKisses, backgroundColor: '#F8F0FC' },

  chip: { backgroundColor: '#F8F0FC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
  chipTxt: { fontSize: 11, color: colors.chocolateKisses },
  entry: { backgroundColor: '#F8F0FC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 12, padding: 10, marginBottom: 8, gap: 6 },
  entryCat: { fontSize: 9.5, fontWeight: '700', color: '#A72A8E' },
  entryInput: { flex: 1, borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 8, padding: 7, fontSize: 11.5, color: colors.chocolateKisses, backgroundColor: '#fff' },
  star: { fontSize: 18, color: '#D8C8E0' },
  starActive: { color: '#E8A020' },
  remove: { fontSize: 10, color: '#C07090', textDecorationLine: 'underline' },

  finalReminder: { fontSize: 10, color: '#9A6A8A', textAlign: 'center', lineHeight: 16, marginTop: 4, marginBottom: 20 },
});

const b = StyleSheet.create({
  root: { backgroundColor: '#1C1220', borderRadius: 16, padding: 16, minHeight: 500 },
  line: { fontSize: 13, color: '#C9A8D8', textAlign: 'center', marginBottom: 16 },
  callBtn: { backgroundColor: '#FBDE9C', borderRadius: 16, padding: 16, alignItems: 'center', marginBottom: 18 },
  callBtnTxt: { fontFamily: fonts.heading, fontSize: 17, color: '#3A2408' },
  callBtnSub: { fontFamily: fonts.body, fontSize: 10, fontWeight: '600', color: '#3A2408', marginTop: 2 },
  card: { backgroundColor: '#2A1F30', borderRadius: 14, padding: 16, marginBottom: 14, alignItems: 'center' },
  suggestion: { color: '#E8D8F0', fontSize: 13, lineHeight: 20, textAlign: 'center', marginBottom: 14 },
  btn: { backgroundColor: '#C060C0', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 18 },
  btnTxt: { color: '#fff', fontFamily: fonts.heading, fontSize: 13 },
  btnSecondary: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#6A5578' },
  btnSecondaryTxt: { color: '#C9A8D8' },
  priorityBtn: { backgroundColor: '#2A1F30', borderWidth: 1.5, borderColor: '#5A4568', borderRadius: 12, padding: 12, alignItems: 'center', marginBottom: 14 },
  priorityTxt: { color: '#E8D8F0', fontSize: 13 },
  numsRow: { flexDirection: 'row', gap: 6, marginBottom: 16 },
  numBtn: { flex: 1, backgroundColor: '#2A1F30', borderWidth: 1.5, borderColor: '#5A4568', borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  numVal: { fontFamily: fonts.heading, fontSize: 14, color: '#fff' },
  numLbl: { fontSize: 8, color: '#A898B8', marginTop: 1 },
  fbPrompt: { fontSize: 10, color: '#8A7898', marginBottom: 6 },
  fbBtn: { backgroundColor: '#2A1F30', borderWidth: 1.5, borderColor: '#5A4568', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 14 },
  fbBtnTxt: { color: '#C9A8D8', fontSize: 11 },
  thanks: { fontSize: 11, color: '#8AA878', textAlign: 'center', marginBottom: 6 },
  back: { textAlign: 'center', color: '#8A7898', fontSize: 11, paddingVertical: 6 },
});
