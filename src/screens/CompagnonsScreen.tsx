import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, Image,
} from 'react-native';
import { COMPANION_IMAGES } from '../data/companionImages';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing, fonts } from '../theme';
import { AnimatedCompanion } from '../components/AnimatedCompanion';

// ── Données exactes (compagnons.html) ────────────────────────────────────────
const COMPS = [
  {
    key: 'cherry',
    name: 'Chérie',
    emoji: '🍓',
    fruit: '🍓',
    jp: 'シェリー',
    perso: "L'Activiste passionnée",
    color1: '#FDE1F9', color2: '#FCDAF8',
    desc: "Chérie est directe, enthousiaste et toujours prête à agir. Elle ne supporte pas l'injustice et te pousse à dépasser tes limites — avec bienveillance. Quand tu doutes, elle croit en toi assez pour deux.",
    role: "La petite voix qui dit \"tu peux le faire\"",
    phrase: "\"Allez, on se lève. Même juste cinq minutes. C'est assez.\"",
    besoins: ['motivation','structure','action'],
    unlocked: true,
  },
  {
    key: 'memelou',
    name: 'Meme-lou',
    emoji: '🍈',
    fruit: '🍈',
    jp: 'メメルー',
    perso: "La Sage solitaire",
    color1: '#D9EEC9', color2: '#FCE8BA',
    desc: "Meme-lou est douce, patiente et ne juge jamais. Elle préfère les petits pas aux grandes révolutions. Elle t'écoute vraiment, sans chercher à résoudre — juste à comprendre.",
    role: "La présence apaisante qui ne te bouscule pas",
    phrase: "\"Tu fais déjà tellement. Respire. C'est correct d'être fatigué·e.\"",
    besoins: ['écoute','repos','douceur'],
    unlocked: true,
  },
  {
    key: 'berry',
    name: 'Berry',
    emoji: '🫐',
    fruit: '🫐',
    jp: 'ベリー',
    perso: "La Médiatrice bienveillante",
    color1: '#F1F9EC', color2: '#F9B0F0',
    desc: "Berry est calme, réfléchie et un peu mystérieuse. Elle voit les deux côtés de chaque situation et t'aide à trouver l'équilibre. Elle parle peu, mais ce qu'elle dit compte.",
    role: "Celle qui t'aide à voir clair dans le chaos",
    phrase: "\"Ce que tu ressens a du sens. Prenons le temps de comprendre pourquoi.\"",
    besoins: ['clarté','équilibre','introspection'],
    unlocked: true,
  },
  {
    key: 'mure',
    name: 'Mûre',
    emoji: '🍇',
    fruit: '🍇',
    jp: 'ミュール',
    perso: "La Gardienne protectrice",
    color1: '#FDE1F9', color2: '#FCDAF8',
    desc: "Mûre est intense, loyale et un peu sauvage. Elle ressent tout très fort et ne te laissera jamais tomber. Elle comprend la douleur des émotions débordantes — parce qu'elle vit pareil.",
    role: "Celle qui reste quand tout le monde part",
    phrase: "\"Je suis là. Je reste. Tu n'as pas à gérer ça seule.\"",
    besoins: ['protection','intensité','loyauté'],
    unlocked: true,
  },
  {
    key: 'malika',
    name: 'Malika',
    emoji: '🥝',
    fruit: '🥝',
    jp: 'マリカ',
    perso: "L'Exploratrice audacieuse",
    color1: '#F1F9EC', color2: '#CCE8B7',
    desc: "Malika est curieuse, créative et toujours en mouvement. Elle transforme l'ennui en aventure et les obstacles en défis. Elle ne connaît pas encore bien la peur — ou elle fait semblant.",
    role: "Celle qui te dit \"et si on essayait ?\"",
    phrase: "\"La routine, c'est bien. Mais une petite surprise de temps en temps, c'est mieux non ?\"",
    besoins: ['créativité','découverte','spontanéité'],
    unlocked: false,
  },
  {
    key: 'olive',
    name: 'Olive',
    emoji: '🫒',
    fruit: '🫒',
    jp: 'オリーブ',
    perso: "La Déculpabilisante tranquille",
    color1: '#F1F9EC', color2: '#D9EEC9',
    desc: "Olive est la plus tranquille de toutes. Elle ne juge pas, elle n'accélère pas. Elle t'accueille exactement là où tu en es, sans attente ni pression.",
    role: "Celle qui dit \"tu n'as pas à mériter le repos\"",
    phrase: "\"tu n'as pas à mériter le repos. tu y as droit simplement parce que tu existes.\"",
    besoins: ['déculpabilisation','calme','acceptation'],
    unlocked: false,
  },
];

const QUOTES: Record<string, string[]> = {
  cherry: [
    "\"Allez, on se lève. Même juste cinq minutes. C'est assez.\"",
    "\"Tu n'as pas besoin d'être parfaite. Tu as besoin d'essayer.\"",
  ],
  olive: [
    "\"tu n'as pas à mériter le repos. tu y as droit simplement parce que tu existes.\"",
    "\"aujourd'hui n'a pas besoin d'être productif pour avoir de la valeur.\"",
  ],
  memelou: [
    "\"Tu fais déjà tellement. Respire. C'est correct d'être fatigué·e.\"",
    "\"Prends soin de toi d'abord. Le reste peut attendre.\"",
  ],
  berry: [
    "\"Ce que tu ressens a du sens. Prenons le temps de comprendre pourquoi.\"",
    "\"Il n'y a pas de mauvaise émotion. Juste des signaux à écouter.\"",
  ],
  mure: [
    "\"Je suis là. Je reste. Tu n'as pas à gérer ça seule.\"",
    "\"Ressentir fort, c'est pas un défaut. C'est une force.\"",
  ],
  malika: [
    "\"La routine, c'est bien. Mais une petite surprise de temps en temps, c'est mieux non ?\"",
    "\"Qu'est-ce qu'il se passerait si tu disais oui pour une fois ?\"",
  ],
};

export function CompagnonsScreen() {
  const { companion, setCompanion } = useStore();
  const th = useTheme();
  const [sel, setSel] = useState<string>(companion || 'memelou');
  const comp = COMPS.find(c => c.key === sel) || COMPS[1];
  const quotes = QUOTES[sel] || [];

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Header */}
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>💜 Mes compagnonnes</Text>
          <Text style={[s.sub, { color: th.textSub, fontFamily: th.subtitle }]}>choisir ta partenaire de voyage</Text>
        </View>

        {/* Sélecteur horizontal */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
          {COMPS.map(c => (
            <TouchableOpacity
              key={c.key}
              style={[s.selector, { backgroundColor: th.cardBg, borderColor: th.cardBorder }, sel === c.key && s.selectorActive, !c.unlocked && { opacity: 0.5 }]}
              onPress={() => c.unlocked && setSel(c.key)}
              disabled={!c.unlocked}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize: 28 }}>{c.emoji}</Text>
              <Text style={[s.selName, sel === c.key && { color: '#DE7CCB' }]}>{c.name}</Text>
              {!c.unlocked && <Text style={{ fontSize: 9, color: '#DE7CCB' }}>🔒</Text>}
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Illustration */}
        {th.dark ? (
          <View style={[s.illustration, { backgroundColor: th.cardBg }]}>
            {COMPANION_IMAGES[comp.key] ? (
              <AnimatedCompanion source={COMPANION_IMAGES[comp.key]} style={s.compImage} />
            ) : (
              <Text style={s.bigEmoji}>{comp.emoji}</Text>
            )}
          </View>
        ) : comp.key === 'malika' ? (
          <View style={s.illustration}>
            <Image source={require('../../assets/autres_img/kiwibackgound.png')} style={s.illustrationBg} resizeMode="cover" />
            {COMPANION_IMAGES[comp.key] ? (
              <AnimatedCompanion source={COMPANION_IMAGES[comp.key]} style={s.compImage} />
            ) : (
              <Text style={s.bigEmoji}>{comp.emoji}</Text>
            )}
            <Text style={[s.jpText, { fontFamily: th.heading, fontSize: th.fs(14) }]}>{comp.jp}</Text>
          </View>
        ) : (
          <LinearGradient colors={[comp.color1, comp.color2]} style={s.illustration}>
            {COMPANION_IMAGES[comp.key] ? (
              <AnimatedCompanion source={COMPANION_IMAGES[comp.key]} style={s.compImage} />
            ) : (
              <Text style={s.bigEmoji}>{comp.emoji}</Text>
            )}
            <Text style={[s.jpText, { fontFamily: th.heading, fontSize: th.fs(14) }]}>{comp.jp}</Text>
          </LinearGradient>
        )}

        {/* Info */}
        <View style={[s.infoCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
          <View style={s.infoHeader}>
            <View style={s.fruitBadge}><Text style={{ fontSize: 16 }}>{comp.fruit}</Text></View>
            <View>
              <Text style={[s.compName, { color: th.textMain, fontFamily: th.heading }]}>{comp.name}</Text>
              <Text style={s.compPerso}>{comp.perso}</Text>
            </View>
            {comp.key === companion && (
              <View style={s.activeBadge}><Text style={s.activeBadgeTxt}>✓ Active</Text></View>
            )}
          </View>
          <Text style={[s.roleTag, { fontFamily: th.bodyBold, fontSize: th.fs(11) }]}>{comp.role}</Text>
          <Text style={[s.compDesc, { color: th.textSub }]}>{comp.desc}</Text>
          <View style={s.bTag}>
            {comp.besoins.map((b,i) => (
              <View key={i} style={s.besoinChip}><Text style={s.besoinTxt}>{b}</Text></View>
            ))}
          </View>
        </View>

        {/* Citation */}
        {th.dark ? (
          <View style={[s.quoteCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
            <Text style={[s.quoteTitle, { color: th.textMain, fontFamily: th.bodyBold }]}>💬 Ce qu'elle dirait</Text>
            {quotes.map((q,i) => (
              <Text key={i} style={[s.quoteText, { color: th.textSub }]}>{q}</Text>
            ))}
          </View>
        ) : (
          <View style={s.quoteCardBoxWrap}>
            <Image source={require('../../assets/autres_img/dialogbox.png')} style={s.quoteCardBg} resizeMode="stretch" />
            <View style={s.quoteCardContent}>
              <Text style={s.quoteTitleOnBox}>💬 Ce qu'elle dirait</Text>
              {quotes.map((q,i) => (
                <Text key={i} style={s.quoteTextOnBox}>{q}</Text>
              ))}
            </View>
          </View>
        )}

        {/* Bouton sélectionner */}
        {comp.unlocked ? (
          companion === comp.key ? (
            <View style={s.selectedState}>
              <Text style={[s.selectedTxt, { fontFamily: th.bodyBold, fontSize: th.fs(13) }]}>✅ {comp.name} est ta compagnonne active</Text>
            </View>
          ) : (
            <TouchableOpacity style={s.selectBtn} onPress={() => setCompanion(comp.key as import('../store/useStore').CompanionKey)}>
              <Text style={[s.selectBtnTxt, { fontFamily: th.heading, fontSize: th.fs(16) }]}>Choisir {comp.name}</Text>
            </TouchableOpacity>
          )
        ) : (
          <View style={[s.selectBtn, { backgroundColor: '#FCDAF8' }]}>
            <Text style={[s.selectBtnTxt, { fontFamily: th.heading, fontSize: th.fs(16), color: '#DE7CCB' }]}>🔒 Non disponible</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  header: { backgroundColor: '#FCDAF8', padding: spacing.lg, alignItems: 'center' },
  title: { fontFamily: fonts.heading, fontSize: 22, color: colors.chocolateKisses },
  sub: { fontSize: 11, color: '#83216F', marginTop: 2 },

  selector: { backgroundColor: '#FEEEFC', borderRadius: 16, padding: 12, width: 80, alignItems: 'center', borderWidth: 1.5, borderColor: '#FCDAF8' },
  selectorActive: { borderColor: '#DE7CCB', backgroundColor: '#FCDAF8', transform: [{ scale: 1.06 }] },
  selName: { fontSize: 10, fontWeight: '700', color: '#A72A8E', marginTop: 4 },

  illustration: { height: 260, alignItems: 'center', justifyContent: 'flex-end', marginHorizontal: spacing.md, borderRadius: 20, marginBottom: 12, overflow: 'hidden' },
  illustrationBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.5 },
  bigEmoji: { fontSize: 72 },
  compImage: { width: 200, height: 240 },
  jpText: { fontSize: 14, color: 'rgba(70,21,28,0.4)', fontFamily: fonts.heading, marginTop: 4 },

  infoCard: { backgroundColor: '#FEEEFC', marginHorizontal: spacing.md, borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#FCDAF8', marginBottom: 10 },
  infoHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  fruitBadge: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FDE1F9', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#FCDAF8' },
  compName: { fontFamily: fonts.heading, fontSize: 18, color: colors.chocolateKisses },
  compPerso: { fontSize: 11, color: '#A72A8E', fontStyle: 'italic' },
  activeBadge: { marginLeft: 'auto' as any, backgroundColor: '#F1F9EC', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10, borderWidth: 1, borderColor: '#77C23D' },
  activeBadgeTxt: { fontSize: 10, color: '#77C23D', fontWeight: '700' },
  roleTag: { fontSize: 11, color: '#DE7CCB', fontStyle: 'italic', marginBottom: 8, fontFamily: fonts.bodyBold },
  compDesc: { fontSize: 12, color: '#5E1750', lineHeight: 20, marginBottom: 12 },
  bTag: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  besoinChip: { backgroundColor: '#FDE1F9', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 10, borderWidth: 1, borderColor: '#FCDAF8' },
  besoinTxt: { fontSize: 10, color: '#A72A8E', fontWeight: '600' },

  quoteCard: { backgroundColor: '#FEEEFC', marginHorizontal: spacing.md, borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: '#FCDAF8', marginBottom: 12 },
  quoteTitle: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.chocolateKisses, marginBottom: 8 },
  quoteText: { fontSize: 12, color: '#83216F', lineHeight: 22, fontStyle: 'italic', marginBottom: 4 },

  quoteCardBoxWrap: { marginHorizontal: spacing.md, marginBottom: 12, minHeight: 130 },
  quoteCardBg: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  quoteCardContent: { padding: 22, paddingRight: 30 },
  quoteTitleOnBox: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FEEEFC', marginBottom: 8 },
  quoteTextOnBox: { fontSize: 12, color: '#FDE1F9', lineHeight: 22, fontStyle: 'italic', marginBottom: 4 },

  selectBtn: { backgroundColor: '#DE7CCB', marginHorizontal: spacing.md, borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: 10 },
  selectBtnTxt: { fontFamily: fonts.heading, fontSize: 16, color: '#FEEEFC' },
  selectedState: { backgroundColor: '#F1F9EC', marginHorizontal: spacing.md, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#77C23D' },
  selectedTxt: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#77C23D' },
});
