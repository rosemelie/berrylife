import React, { useState, useRef } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput, Animated,
} from 'react-native';
import { COMPANION_IMAGES } from '../data/companionImages';
import { AnimatedCompanion } from '../components/AnimatedCompanion';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore, CompanionKey } from '../store/useStore';
import { colors, spacing, fonts } from '../theme';

// ── Données exactes (questionnaire.html) ─────────────────────────────────────

const SCALE_QS = [
  {
    id:'energie',
    statement:"J'ai l'énergie de faire les choses que j'aime.",
  },
  {
    id:'procra_a',
    statement:"Tu remets à plus tard des choses que tu as pourtant envie de faire.",
  },
  {
    id:'procra_b',
    statement:"Même motivée, tu n'arrives pas à commencer une tâche.",
  },
  {
    id:'emo',
    statement:"Mes émotions me submergent d'un coup.",
  },
  {
    id:'social',
    statement:"Voir du monde me redonne de l'énergie.",
  },
  {
    id:'creatif',
    statement:"Je crée ou j'imagine quelque chose dans ma journée.",
  },
  {
    id:'structure',
    statement:"J'ai besoin d'un cadre clair pour avancer.",
  },
  {
    id:'sensibilite',
    statement:"Je ressens l'humeur des gens autour de moi.",
  },
  {
    id:'autocritique',
    statement:"Je suis dure avec moi-même quand j'échoue.",
  },
  {
    id:'soutien',
    statement:"Je sais vers qui me tourner quand ça ne va pas.",
  },
  {
    id:'humour',
    statement:"Je relativise les situations difficiles avec humour.",
  },
];

// 5 circles: large on extremes, small in center — app palette (rose → blueberry)
const LIKERT_SIZES  = [38, 30, 22, 30, 38];
const LIKERT_COLORS = ['#F7BD36','#F9B0F0','#DE7CCB','#6240BF','#DE7CCB'];

// ── QCM (5 questions, choix unique) ────────────────────────────────────────
const QCM_QS: { id:string; question:string; options:{ id:string; icon:string; label:string; sub:string; scores:Record<string,number> }[] }[] = [
  {
    id: 'pousse',
    question: "Qu'est-ce qui te pousse le plus à avancer ?",
    options: [
      { id:'encouragement', icon:'⚡', label:"Un peu d'élan",       sub:"Encouragements",            scores:{ cherry:18 } },
      { id:'comprehension', icon:'🤝', label:"Me sentir comprise",  sub:"Sans jugement",              scores:{ memelou:18 } },
      { id:'clarte',        icon:'🔍', label:"Voir clair",          sub:"Prendre du recul",           scores:{ berry:18 } },
      { id:'presence',      icon:'🛡️', label:"Une présence stable", sub:"Peu importe quoi",           scores:{ mure:18 } },
      { id:'liberte',       icon:'🎲', label:"Sortir de la routine",sub:"Essayer autre chose",        scores:{ malika:18 } },
    ],
  },
  {
    id: 'soutien_type',
    question: "Quand ça ne va pas, ce qui t'aide le plus c'est…",
    options: [
      { id:'action',         icon:'🚀', label:"Qu'on me pousse à agir",  sub:"Passer à l'action",        scores:{ cherry:18 } },
      { id:'ecoute',         icon:'👂', label:"Qu'on m'écoute",          sub:"Sans chercher à résoudre",  scores:{ memelou:18 } },
      { id:'recul',          icon:'🧭', label:"Qu'on m'aide à réfléchir",sub:"Prendre du recul",          scores:{ berry:18 } },
      { id:'presence_const', icon:'🤍', label:"Qu'on reste près de moi",sub:"En silence",                scores:{ mure:18 } },
      { id:'acceptation',    icon:'🌿', label:"Qu'on me dise que c'est normal", sub:"Sans pression",     scores:{ olive:18 } },
    ],
  },
  {
    id: 'apres_journee',
    question: "Après une journée difficile, tu préfères…",
    options: [
      { id:'parler',   icon:'💬', label:"En parler",            sub:"Avec quelqu'un",            scores:{ cherry:10, berry:10 } },
      { id:'seule',    icon:'🌙', label:"Rester seule",         sub:"Au calme",                  scores:{ memelou:10, olive:10 } },
      { id:'creer',    icon:'🎨', label:"Créer quelque chose",  sub:"Avec mes mains",            scores:{ mure:10, malika:10 } },
      { id:'distraire',icon:'🎮', label:"Me changer les idées", sub:"Penser à autre chose",      scores:{ malika:14 } },
    ],
  },
  {
    id: 'rythme',
    question: "Ton rythme idéal au quotidien, c'est plutôt…",
    options: [
      { id:'structure', icon:'🎯', label:"Des objectifs clairs", sub:"Étape par étape",       scores:{ cherry:10, berry:10 } },
      { id:'flexible',  icon:'🌊', label:"Souple",               sub:"Selon mon énergie",      scores:{ memelou:10, olive:10 } },
      { id:'spontane',  icon:'✨', label:"Spontané",             sub:"Sans trop planifier",    scores:{ malika:10, mure:10 } },
    ],
  },
  {
    id: 'communication',
    question: "Tu préfères qu'on te parle…",
    options: [
      { id:'directe', icon:'🗣️', label:"Directement",       sub:"Sans tourner autour du pot",  scores:{ cherry:12, berry:12 } },
      { id:'douce',   icon:'🌸', label:"Doucement",          sub:"Avec des mots rassurants",     scores:{ memelou:12, olive:12 } },
      { id:'intense', icon:'🔥', label:"Avec sincérité",     sub:"Même si c'est intense",        scores:{ mure:16 } },
      { id:'legere',  icon:'😄', label:"Avec légèreté",      sub:"Un peu d'humour",              scores:{ malika:16 } },
    ],
  },
];

// ── Compagnonnes exactes (questionnaire.html) ─────────────────────────────────
const COMPS_DATA: Record<string, {
  name: string; emoji: string; color1: string; color2: string;
  perso: string; desc: string; phrase: string; besoins: string[]; fruit: string;
}> = {
  cherry: {
    name:'Chérie', emoji:'🍓', fruit:'🍓', color1:'#FDE1F9', color2:'#FCDAF8',
    perso:"L'Activiste passionnée",
    desc:"Chérie est directe, enthousiaste et toujours prête à agir. Elle ne supporte pas l'injustice et te pousse à dépasser tes limites — avec bienveillance.",
    phrase:"\"Allez, on se lève. Même juste cinq minutes.\"",
    besoins:['motivation','structure','action'],
  },
  memelou: {
    name:'Meme-lou', emoji:'🍈', fruit:'🍈', color1:'#D9EEC9', color2:'#FCE8BA',
    perso:"La Sage solitaire",
    desc:"Meme-lou est douce, patiente et ne juge jamais. Elle t'écoute vraiment, sans chercher à résoudre.",
    phrase:"\"Tu fais déjà tellement. Respire.\"",
    besoins:['écoute','repos','douceur'],
  },
  berry: {
    name:'Berry', emoji:'🫐', fruit:'🫐', color1:'#F1F9EC', color2:'#F9B0F0',
    perso:"La Médiatrice bienveillante",
    desc:"Berry est calme, réfléchie et un peu mystérieuse. Elle voit les deux côtés de chaque situation.",
    phrase:"\"Ce que tu ressens a du sens.\"",
    besoins:['clarté','équilibre','introspection'],
  },
  mure: {
    name:'Mûre', emoji:'🍇', fruit:'🍇', color1:'#FDE1F9', color2:'#FCDAF8',
    perso:"La Gardienne protectrice",
    desc:"Mûre est intense, loyale et un peu sauvage. Elle ne te laissera jamais tomber.",
    phrase:"\"Je suis là. Je reste.\"",
    besoins:['protection','intensité','loyauté'],
  },
  olive: {
    name:'Olive', emoji:'🫒', fruit:'🫒', color1:'#F1F9EC', color2:'#D9EEC9',
    perso:"La Présence sans jugement",
    desc:"Olive est la plus tranquille de toutes. Elle ne juge pas, elle n'accélère pas. Elle t'accueille exactement là où tu en es.",
    phrase:"\"tu n'as pas à mériter le repos.\"",
    besoins:['déculpabilisation','calme','acceptation'],
  },
  malika: {
    name:'Malika', emoji:'🥝', fruit:'🥝', color1:'#F1F9EC', color2:'#D9EEC9',
    perso:"La Poète bienveillante",
    desc:"Malika est apaisante et inspirante. Elle utilise un vocabulaire soigné, parfois poétique, toujours enveloppant et bienveillant.",
    phrase:"\"les plus grands esprits savaient aussi s'arreter pour contempler.\"",
    besoins:['silence','soutien','peu de stimuli'],
  },
};

// ── Calcul des scores ─────────────────────────────────────────────────────────
type Scores = Record<string, number>;

function computeScores(answers: Record<string, any>): Scores {
  // Échelle à 5 niveaux (0-4), 2 = neutre. INV = inversé (4-x).
  const MID = 2, INV = (x: number) => 4 - x;
  const {
    energie=MID, procra_a=MID, procra_b=MID, emo=MID, social=MID, creatif=MID, structure=MID, sensibilite=MID,
    autocritique=MID, soutien=MID, humour=MID,
  } = answers;
  // Seules les compagnonnes déverrouillées par défaut
  const s: Scores = { berry:0, memelou:0, mure:0, cherry:0, olive:0, malika:0 };

  // procra_a = procrastination par manque de motivation (2a) → Meme-lou/Mûre/Malika, comme
  // l'ancienne question unique "procra". procra_b = blocage exécutif malgré la motivation (2b,
  // nouvelle question distincte) → Berry/Chérie : Chérie récompense l'absence de ce blocage
  // (élan naturel, comme avant), Berry récompense sa présence (besoin de clarté pour dépasser
  // le blocage, nouveau terme).
  s.berry   += structure*3 + INV(social)*2 + energie*2 + emo*3 + soutien*2 + procra_b*2;
  s.memelou += INV(energie)*3 + procra_a*3 + social*2 + autocritique*3;
  s.mure    += INV(energie)*2 + social*3 + creatif*2 + procra_a*2 + sensibilite*3 + humour*2;
  s.cherry  += energie*3 + structure*3 + INV(emo)*2 + creatif*2 + INV(procra_b)*2;
  s.olive   += INV(energie)*3 + sensibilite*3 + INV(structure)*2 + autocritique*4;
  s.malika  += INV(energie)*2 + sensibilite*4 + INV(social)*2 + procra_a*2 + humour*2;

  // Bonus QCM (5 questions à choix multiples)
  const qcmAnswers: Record<string, string[]> = answers.qcm || {};
  for (const q of QCM_QS) {
    const chosenIds = qcmAnswers[q.id] || [];
    for (const id of chosenIds) {
      const opt = q.options.find(o => o.id === id);
      if (opt) { for (const [k,v] of Object.entries(opt.scores)) s[k] = (s[k]||0) + v; }
    }
  }

  // Normalise 0-100
  const max = Math.max(...Object.values(s), 1);
  for (const k of Object.keys(s)) s[k] = Math.round((s[k] / max) * 100);
  return s;
}

function pickComp(scores: Scores): string {
  return Object.entries(scores).sort((a,b) => b[1]-a[1])[0][0];
}

// ── Étapes ────────────────────────────────────────────────────────────────────
type Step = 'splash' | { kind:'scale'; idx:number } | { kind:'mcq'; idx:number } | 'result';

export function OnboardingScreen() {
  const { setCompanion, setHasOnboarded, userName } = useStore();
  const [step, setStep] = useState<Step>('splash');
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [multi, setMulti] = useState<string[]>([]);
  const [scores, setScores] = useState<Scores>({});
  const VALID_COMPS = ['cherry','memelou','berry','mure','olive','malika'];
  const [winner, setWinner] = useState('memelou');

  const advance = () => {
    if (step === 'splash') { setStep({ kind:'scale', idx:0 }); return; }
    if (typeof step === 'object' && step.kind === 'scale') {
      if (step.idx < SCALE_QS.length - 1) { setStep({ kind:'scale', idx: step.idx+1 }); }
      else { setStep({ kind:'mcq', idx:0 }); }
      return;
    }
    if (typeof step === 'object' && step.kind === 'mcq') {
      if (step.idx < QCM_QS.length - 1) {
        setStep({ kind:'mcq', idx: step.idx+1 });
      } else {
        const s = computeScores(answers);
        setScores(s);
        const picked = pickComp(s);
        setWinner(VALID_COMPS.includes(picked) ? picked : 'memelou');
        setStep('result');
      }
      return;
    }
  };

  const setScale = (id: string, val: number) => {
    setAnswers(a => ({ ...a, [id]: val }));
  };

  const setMcq = (qId: string, optId: string) => {
    setAnswers(a => {
      const current: string[] = a.qcm?.[qId] || [];
      const next = current.includes(optId) ? current.filter(x => x !== optId) : [...current, optId];
      return { ...a, qcm: { ...(a.qcm || {}), [qId]: next } };
    });
  };

  const goBack = () => {
    if (typeof step === 'object' && step.kind === 'scale') {
      if (step.idx === 0) setStep('splash');
      else setStep({ kind: 'scale', idx: step.idx - 1 });
    } else if (typeof step === 'object' && step.kind === 'mcq') {
      if (step.idx === 0) setStep({ kind: 'scale', idx: SCALE_QS.length - 1 });
      else setStep({ kind: 'mcq', idx: step.idx - 1 });
    }
  };

  const finish = () => {
    setCompanion(winner as CompanionKey);
    setHasOnboarded(true);
  };

  // ── SPLASH ──────────────────────────────────────────────────────────────
  if (step === 'splash') {
    return (
      <SafeAreaView style={s.root} edges={['top','bottom']}>
        <LinearGradient colors={['#FCDAF8','#FCE8BA','#CCE8B7']} style={s.splash}>
          <Text style={s.splashTitle}>Berry Life 🍓</Text>
          <Text style={s.splashSub}>Trouve ta compagnonne idéale</Text>
          <Text style={s.splashJp}>ベリーライフ</Text>

          <Text style={s.splashHint}>Bonjour {userName || 'toi'} ! Trouve ta compagnonne idéale ✨</Text>

          <TouchableOpacity style={s.startBtn} onPress={advance}>
            <Text style={s.startBtnTxt}>✨ Commencer le quiz</Text>
          </TouchableOpacity>
          <Text style={s.splashHint}>~3 minutes · sans mauvaises réponses</Text>
        </LinearGradient>
      </SafeAreaView>
    );
  }

  // ── QUESTION ÉCHELLE ────────────────────────────────────────────────────
  if (typeof step === 'object' && step.kind === 'scale') {
    const q = SCALE_QS[step.idx];
    const mid = Math.floor(LIKERT_SIZES.length / 2);
    const current = answers[q.id] ?? mid;
    return (
      <SafeAreaView style={s.root} edges={['top','bottom']}>
        <View style={s.qWrap}>
          <Text style={s.progress}>{step.idx + 1} / {SCALE_QS.length}</Text>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: `${((step.idx+1)/SCALE_QS.length)*100}%` as any }]} />
          </View>
          <Text style={s.qTitle}>{q.statement}</Text>
          <View style={s.likertRow}>
            <Text style={s.likertEnd}>Jamais</Text>
            <View style={s.likertCircles}>
              {LIKERT_SIZES.map((size,i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setScale(q.id, i)}
                  activeOpacity={0.7}
                  style={s.likertHit}
                >
                  <View style={[
                    s.likertCircle,
                    { width: size, height: size, borderRadius: size/2, borderColor: LIKERT_COLORS[i] },
                    current===i && { backgroundColor: LIKERT_COLORS[i] },
                  ]} />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[s.likertEnd, { textAlign:'right' }]}>Toujours</Text>
          </View>
          <TouchableOpacity onPress={() => { setScale(q.id, mid); advance(); }} style={{ alignSelf: 'center', marginTop: 14 }}>
            <Text style={s.skipHint}>Je ne sais pas</Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
            <TouchableOpacity style={s.btnPrev} onPress={goBack}>
              <Text style={s.btnPrevTxt}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.mainBtn, { flex: 1 }]}
              onPress={() => { setScale(q.id, current); advance(); }}
            >
              <Text style={s.mainBtnTxt}>Suivant →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ── QUESTION QCM ─────────────────────────────────────────────────────────
  if (typeof step === 'object' && step.kind === 'mcq') {
    const q = QCM_QS[step.idx];
    const chosen: string[] = answers.qcm?.[q.id] || [];
    return (
      <SafeAreaView style={s.root} edges={['top','bottom']}>
        <ScrollView contentContainerStyle={s.qWrap}>
          <Text style={s.progress}>{step.idx + 1} / {QCM_QS.length}</Text>
          <View style={s.progressBar}>
            <View style={[s.progressFill, { width: `${((step.idx+1)/QCM_QS.length)*100}%` as any }]} />
          </View>
          <Text style={s.qTitle}>{q.question}</Text>
          <Text style={s.qSub}>Plusieurs réponses possibles</Text>
          <View style={{ width: '100%', gap: 10, marginTop: 16 }}>
            {q.options.map(o => {
              const active = chosen.includes(o.id);
              return (
                <TouchableOpacity
                  key={o.id}
                  style={[s.mcqCard, active && s.mcqCardActive]}
                  onPress={() => setMcq(q.id, o.id)}
                  activeOpacity={0.8}
                >
                  <View style={[s.mcqIconWrap, active && s.mcqIconWrapActive]}>
                    <Text style={{ fontSize: 18 }}>{o.icon}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.mcqLabel, active && { color: '#DE7CCB' }]}>{o.label}</Text>
                    <Text style={s.mcqSub}>{o.sub}</Text>
                  </View>
                  <View style={[s.mcqCheck, active && s.mcqCheckActive]}>
                    {active && <Text style={{ color: '#FEEEFC', fontSize: 12, fontWeight: '700' }}>✓</Text>}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24, width: '100%' }}>
            <TouchableOpacity style={s.btnPrev} onPress={goBack}>
              <Text style={s.btnPrevTxt}>← Retour</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.mainBtn, { flex: 1, opacity: chosen.length > 0 ? 1 : 0.35 }]}
              onPress={advance}
              disabled={chosen.length === 0}
            >
              <Text style={s.mainBtnTxt}>{step.idx < QCM_QS.length - 1 ? 'Suivant →' : 'Voir le résultat →'}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ── RÉSULTAT ─────────────────────────────────────────────────────────────
  const comp = COMPS_DATA[winner];
  const ranking = Object.entries(scores).sort((a,b) => b[1]-a[1]);

  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        <LinearGradient colors={[comp.color1, comp.color2]} style={s.resultHero}>
          {COMPANION_IMAGES[winner] ? (
            <AnimatedCompanion source={COMPANION_IMAGES[winner]} style={s.resultImage} />
          ) : (
            <Text style={{ fontSize: 72 }}>{comp.emoji}</Text>
          )}
          <Text style={s.resultName}>{comp.name}</Text>
          <Text style={s.resultPerso}>{comp.perso}</Text>
        </LinearGradient>

        <View style={s.resultCard}>
          <Text style={s.resultDesc}>{comp.desc}</Text>
          <Text style={s.resultPhrase}>{comp.phrase}</Text>
          <View style={s.bTag}>
            {comp.besoins.map((b,i) => (
              <View key={i} style={s.besoinChip}><Text style={s.besoinTxt}>{b}</Text></View>
            ))}
          </View>
        </View>

        {/* Scores des compagnonnes */}
        <View style={s.resultCard}>
          <Text style={s.scoresTitle}>Tes affinités</Text>
          {ranking.map(([k,v]) => (
            <View key={k} style={{ marginBottom: 8 }}>
              <View style={{ flexDirection:'row', alignItems:'center', gap:6, marginBottom:3 }}>
                <Text style={{ fontSize:14 }}>{COMPS_DATA[k]?.emoji}</Text>
                <Text style={{ fontFamily:fonts.bodyBold, fontSize:12, color:colors.chocolateKisses }}>{COMPS_DATA[k]?.name}</Text>
                <Text style={{ fontSize:11, color:'#A72A8E', marginLeft:'auto' as any }}>{v}%</Text>
              </View>
              <View style={s.scoreBar}>
                <View style={[s.scoreFill, { width:`${v}%` as any, backgroundColor: k===winner?'#DE7CCB':'#FCDAF8' }]} />
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity style={[s.mainBtn, { margin: spacing.md }]} onPress={finish}>
          <Text style={s.mainBtnTxt}>✨ Commencer avec {comp.name}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.skipLink, { alignSelf:'center', marginBottom:20 }]}
          onPress={() => { setStep('splash'); setAnswers({}); setMulti([]); }}>
          <Text style={s.skipTxt}>↺ Recommencer</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: 12 },
  splashTitle: { fontFamily: fonts.heading, fontSize: 42, color: colors.chocolateKisses },
  splashSub: { fontSize: 16, color: '#83216F', fontFamily: fonts.bodyBold },
  splashJp: { fontSize: 12, color: 'rgba(70,21,28,0.35)', fontFamily: fonts.heading, marginBottom: 20 },
  nameCard: { backgroundColor: 'rgba(255,255,255,0.8)', borderRadius: 16, padding: 16, width: '100%', borderWidth: 1.5, borderColor: '#FCDAF8' },
  nameLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.chocolateKisses, marginBottom: 8 },
  nameInput: { borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 12, padding: 10, fontSize: 15, fontFamily: fonts.body, color: colors.chocolateKisses },
  startBtn: { backgroundColor: '#DE7CCB', borderRadius: 14, paddingVertical: 14, paddingHorizontal: 36 },
  startBtnTxt: { fontFamily: fonts.heading, fontSize: 18, color: '#FEEEFC' },
  splashHint: { fontSize: 11, color: '#A72A8E' },

  qWrap: { flex: 1, padding: spacing.lg, alignItems: 'center', justifyContent: 'center' },
  progress: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#A72A8E', marginBottom: 6 },
  progressBar: { width: '100%', height: 6, backgroundColor: '#FDE1F9', borderRadius: 3, overflow: 'hidden', marginBottom: 24 },
  progressFill: { height: '100%', backgroundColor: '#DE7CCB', borderRadius: 3 },
  qTitle: { fontFamily: fonts.heading, fontSize: 19, color: colors.chocolateKisses, textAlign: 'center', marginBottom: 36, lineHeight: 26 },
  qSub: { fontSize: 12, color: '#A72A8E', textAlign: 'center', marginBottom: 14 },
  skipHint: { fontSize: 11, color: '#DE7CCB', textDecorationLine: 'underline' },
  likertRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', gap: 10 },
  likertEnd: { width: 64, fontSize: 11, fontWeight: '700', color: '#A72A8E', lineHeight: 14 },
  likertCircles: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, flex: 1 },
  likertHit: { alignItems: 'center', justifyContent: 'center', padding: 4 },
  likertCircle: { borderWidth: 2 },
  skipLink: { marginTop: 24, padding: 8 },
  skipTxt: { fontSize: 12, color: '#DE7CCB', textDecorationLine: 'underline' },
  skipSplash: { marginTop: 12, padding: 8, alignSelf: 'center' },
  skipSplashTxt: { fontSize: 12, color: '#DE7CCB', textDecorationLine: 'underline' },

  multiWrap: { padding: spacing.lg, gap: 10, paddingBottom: 60 },
  mcqCard: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  mcqCardActive: { backgroundColor: '#FEEEFC', borderColor: '#DE7CCB' },
  mcqIconWrap: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FEEEFC', alignItems: 'center', justifyContent: 'center' },
  mcqIconWrapActive: { backgroundColor: '#FCDAF8' },
  mcqLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.chocolateKisses },
  mcqSub: { fontSize: 11, color: '#DE7CCB', marginTop: 1 },
  mcqCheck: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center' },
  mcqCheckActive: { backgroundColor: '#DE7CCB', borderColor: '#DE7CCB' },

  multiOpt: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  multiOptActive: { backgroundColor: '#FCDAF8', borderColor: '#DE7CCB' },
  multiOptTxt: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.chocolateKisses, flex: 1 },
  mainBtn: { backgroundColor: '#DE7CCB', borderRadius: 14, padding: 14, alignItems: 'center' },
  btnPrev: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, borderWidth: 1.5, borderColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center' },
  btnPrevTxt: { fontFamily: fonts.heading, fontSize: 15, color: '#470002' },
  styleCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 16, borderWidth: 1.5, borderColor: '#FCDAF8', padding: 16, marginBottom: 10 },
  styleCardActive: { borderColor: '#DE7CCB', backgroundColor: 'rgba(192,96,192,0.08)' },
  styleEmoji: { fontSize: 30 },
  styleLabel: { fontFamily: fonts.bodyBold, fontSize: 14, color: '#470002', marginBottom: 3 },
  styleDesc: { fontFamily: fonts.body, fontSize: 12, color: '#A72A8E', lineHeight: 17 },
  mainBtnTxt: { fontFamily: fonts.heading, fontSize: 16, color: '#FEEEFC' },

  gachaOpt: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  gachaLbl: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.chocolateKisses },

  resultHero: { paddingVertical: 20, alignItems: 'center', minHeight: 280 },
  resultImage: { width: 220, height: 240 },
  fruitBadge: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEEEFC', alignItems: 'center', justifyContent: 'center', marginTop: -16, marginBottom: 8 },
  resultName: { fontFamily: fonts.heading, fontSize: 32, color: colors.chocolateKisses },
  resultPerso: { fontSize: 13, color: '#83216F', fontStyle: 'italic', marginTop: 4 },
  resultCard: { backgroundColor: '#FEEEFC', margin: spacing.md, marginTop: 0, marginBottom: 10, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#FCDAF8' },
  resultDesc: { fontSize: 13, color: '#5E1750', lineHeight: 22, marginBottom: 12 },
  resultPhrase: { fontSize: 12, color: '#A72A8E', fontStyle: 'italic', marginBottom: 12 },
  bTag: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  besoinChip: { backgroundColor: '#FDE1F9', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10, borderWidth: 1, borderColor: '#FCDAF8' },
  besoinTxt: { fontSize: 10, color: '#A72A8E', fontWeight: '600' },
  scoresTitle: { fontFamily: fonts.heading, fontSize: 14, color: colors.chocolateKisses, marginBottom: 10 },
  scoreBar: { height: 8, backgroundColor: '#FDE1F9', borderRadius: 4, overflow: 'hidden' },
  scoreFill: { height: '100%', borderRadius: 4 },
});
