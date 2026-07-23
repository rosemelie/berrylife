import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { colors, spacing, fonts } from '../theme';
import { COMPANIONS } from '../data/companions';

// Confirmation zone danger, cross-plateforme — Alert.alert() de react-native-web est un
// no-op silencieux sur navigateur (aucun effet, aucune erreur), donc inutilisable seul ;
// window.confirm() n'existe pas côté natif (iOS/Android). On bascule selon la plateforme.
function confirmDanger(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(message ? `${title}\n\n${message}` : title)) onConfirm();
  } else {
    Alert.alert(title, message, [
      { text: 'Annuler', style: 'cancel' },
      { text: confirmLabel, style: 'destructive', onPress: onConfirm },
    ]);
  }
}

// ── Composants ────────────────────────────────────────────────────────────────
function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <TouchableOpacity onPress={onToggle} style={[s.tog, value && s.togOn]} activeOpacity={0.8}>
      <View style={[s.togThumb, value && s.togThumbOn]} />
    </TouchableOpacity>
  );
}

const TEXT_SIZES = ['S', 'M', 'L', 'XL'] as const;
const COMP_ORDER = ['cherry', 'memelou', 'berry', 'mure', 'malika', 'olive'] as const;
const JAR_SIZES = [
  { key: 'petite',   label: 'Petite',   max: 10, emoji: '🫙' },
  { key: 'classique', label: 'Classique', max: 20, emoji: '🍯' },
  { key: 'large',    label: 'Large',    max: 25, emoji: '🏺' },
] as const;

// Menu de catégories — repris de la maquette d'origine (settings.html, "PAGES — un seul
// menu visible à la fois") jamais branché sur l'écran réel, qui était resté un seul long
// scroll. Chaque tuile ouvre sa page ; le bouton retour du header revient au menu, puis
// quitte l'écran Paramètres.
type CategoryKey = 'affichage' | 'accessibilite' | 'notifications' | 'personnalise' | 'compagnonne' | 'compte';
const CATEGORIES: { key: CategoryKey; iconName: keyof typeof Ionicons.glyphMap; iconColor: string; title: string; desc: string; iconBgLight: string; iconBgDark: string }[] = [
  { key: 'affichage',     iconName: 'eye-outline',            iconColor: '#A72A8E', title: 'Affichage',        desc: "Adapte le thème et le confort visuel de l'app",              iconBgLight: '#FDE1F9', iconBgDark: '#2D1D58' },
  { key: 'accessibilite', iconName: 'accessibility-outline',  iconColor: '#5ab830', title: 'Accessibilité',     desc: 'Rend la lecture et les interactions plus confortables',       iconBgLight: '#F1F9EC', iconBgDark: '#1B1236' },
  { key: 'notifications', iconName: 'notifications-outline',  iconColor: '#F5AE0A', title: 'Notifications',     desc: "Choisis quand l'app te sollicite dans la journée",           iconBgLight: '#FEF7E7', iconBgDark: '#1B1236' },
  { key: 'personnalise',  iconName: 'options-outline',        iconColor: '#6240BF', title: 'Personnalisé',      desc: 'Adapte Berry Life à ton quotidien et à ce que tu vis',        iconBgLight: '#EDE7FB', iconBgDark: '#1B1236' },
  { key: 'compagnonne',   iconName: 'heart-outline',          iconColor: '#DE7CCB', title: 'Ma compagnonne',     desc: "Choisis qui t'accompagne et comment elle te parle",          iconBgLight: '#FDE1F9', iconBgDark: '#1B1236' },
  { key: 'compte',        iconName: 'person-outline',         iconColor: '#3D6B1F', title: 'Compte & données',   desc: 'Gère tes données, ton compte et sa suppression',             iconBgLight: '#F1F9EC', iconBgDark: '#1B1236' },
];

export function SettingsScreen() {
  const store = useStore();
  const nav = useNavigation<any>();
  const [toast, setToast] = useState('');
  const [compOpen, setCompOpen] = useState(false);
  const [avoidInput, setAvoidInput] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(null);
  const activeCategoryMeta = CATEGORIES.find(c => c.key === activeCategory);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const buzz = () => {
    if (store.hapticFeedback && Platform.OS !== 'web') {
      Haptics.selectionAsync();
    }
  };

  const withBuzz = (fn: () => void) => () => { buzz(); fn(); };

  const sizeDown = withBuzz(() => {
    const i = TEXT_SIZES.indexOf(store.textSize);
    if (i > 0) store.setTextSize(TEXT_SIZES[i - 1]);
  });
  const sizeUp = withBuzz(() => {
    const i = TEXT_SIZES.indexOf(store.textSize);
    if (i < TEXT_SIZES.length - 1) store.setTextSize(TEXT_SIZES[i + 1]);
  });
  const selectJarSize = (max: number) => withBuzz(() => {
    store.setBonbonsReference(max);
  })();
  const customBons = (d: number) => withBuzz(() => {
    store.setBonbonsReference(store.bonbonsReference + d);
  })();
  const changeResetHourDown = withBuzz(() => store.setBonbonResetHour(store.bonbonResetHour - 1));
  const changeResetHourUp = withBuzz(() => store.setBonbonResetHour(store.bonbonResetHour + 1));

  // Applique les préférences visuelles à l'écran
  const dark = store.darkMode || store.overstimulatedMode;
  const bg = dark ? '#1B1236' : '#FEEEFC';
  const cardBg = dark ? '#1B1236' : '#FEEEFC';
  const cardBorder = dark ? '#2D1D58' : '#F9B0F0';
  const textColor = dark ? '#FEEEFC' : colors.chocolateKisses;
  const subColor = dark ? '#DE7CCB' : '#A72A8E';

  const fontFamily = store.dyslexiaFont ? 'OpenDyslexic' : fonts.body;
  const headingFont = store.dyslexiaFont ? 'Lexend_400Regular' : fonts.heading;
  const letterSpacing = store.letterSpacing ? 0.5 : 0;
  const sizeScale: Record<string, number> = { S: 0.85, M: 1, L: 1.15, XL: 1.3 };
  const scale = sizeScale[store.textSize] ?? 1;
  const fs = (base: number) => Math.round(base * scale);

  // Rangée générique — applique systématiquement police + espacement des lettres
  function SRow({ icon, bg: iconBg, title, desc, right, onPress }: {
    icon: string | React.ReactNode; bg: string; title: string; desc?: string; right: React.ReactNode; onPress?: () => void;
  }) {
    const Wrapper = onPress ? TouchableOpacity : View;
    return (
      <Wrapper style={s.srow} onPress={onPress} activeOpacity={0.8}>
        <View style={s.sleft}>
          <View style={[s.sicon, { backgroundColor: iconBg }]}>
            {typeof icon === 'string' ? <Text style={{ fontSize: 17 }}>{icon}</Text> : icon}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing }]}>{title}</Text>
            {desc && <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(11), letterSpacing }]}>{desc}</Text>}
          </View>
        </View>
        {right}
      </Wrapper>
    );
  }

  return (
    <SafeAreaView style={[s.root, { backgroundColor: bg }]} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header — le retour revient au menu de catégories tant qu'on est dans une
            page, puis quitte l'écran Paramètres une fois sur le menu lui-même. */}
        <View style={[s.header, { backgroundColor: dark ? '#1B1236' : '#FCDAF8', borderBottomColor: cardBorder }]}>
          <TouchableOpacity
            onPress={() => activeCategory ? setActiveCategory(null) : nav.goBack()}
            style={s.backBtn}
            activeOpacity={0.7}
          >
            <Text style={{ fontSize: 20, color: textColor }}>←</Text>
          </TouchableOpacity>
          <View>
            <Text style={[s.headerTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(20), letterSpacing }]}>
              {activeCategoryMeta ? activeCategoryMeta.title : 'Paramètres'}
            </Text>
            <Text style={[s.headerSub, { color: subColor, fontFamily: store.dyslexiaFont ? fontFamily : 'HachiMaruPop_400Regular', fontSize: fs(12), letterSpacing }]}>
              {activeCategoryMeta ? activeCategoryMeta.desc : 'Personnalise ton expérience'}
            </Text>
          </View>
        </View>

        <View style={s.content}>

          {/* ── MENU DE CATÉGORIES ── */}
          {!activeCategory && (
            <>
              <Text style={[s.menuHint, { color: subColor, fontFamily: fontFamily, letterSpacing }]}>Tape une catégorie pour voir ses réglages.</Text>
              <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
                {CATEGORIES.map((cat, i) => (
                  <React.Fragment key={cat.key}>
                    <SRow
                      icon={<Ionicons name={cat.iconName} size={19} color={cat.iconColor} />}
                      bg={dark ? cat.iconBgDark : cat.iconBgLight}
                      title={cat.title}
                      desc={cat.desc}
                      onPress={() => setActiveCategory(cat.key)}
                      right={<Text style={{ color: subColor, fontSize: 18 }}>›</Text>}
                    />
                    {i < CATEGORIES.length - 1 && <View style={[s.divider, { backgroundColor: cardBorder }]} />}
                  </React.Fragment>
                ))}
              </View>
              <View style={{ alignItems: 'center', marginTop: spacing.lg, marginBottom: spacing.xl }}>
                <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, letterSpacing }]}>Berry Life v1.0 · fait avec 💜</Text>
              </View>
            </>
          )}

          {/* ── AFFICHAGE ── */}
          {activeCategory === 'affichage' && (
          <>
          {/* ── MODE OVERSTIMULÉ (card spéciale jaune comme la maquette) ── */}
          <View style={[s.ovCard, store.overstimulatedMode && s.ovCardActive]}>
            <View style={s.ovTop}>
              <View style={{ flex: 1 }}>
                <Text style={[s.ovTitle, { fontFamily: headingFont, fontSize: fs(15), letterSpacing }]}>Mode "Overstimuled" 🔕</Text>
                <Text style={[s.ovDesc, { fontFamily: fontFamily, fontSize: fs(12), letterSpacing }]}>
                  Active-le si tu ressens une crise de surcharge sensorielle.{'\n'}
                  L'interface se débarrassera immédiatement des stimuli qui pourraient te déranger.
                </Text>
              </View>
              <Toggle value={store.overstimulatedMode} onToggle={withBuzz(store.toggleOverstimulated)} />
            </View>
            {store.overstimulatedMode && (
              <View style={s.ovActive}>
                <Text style={[s.ovActiveTxt, { fontFamily: fontFamily, fontSize: fs(11), letterSpacing }]}>✓ Mode actif — animations et décorations masquées</Text>
              </View>
            )}
          </View>

          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="🌙" bg={dark ? '#2D1D58' : '#FDE1F9'} title="Mode sombre"
              desc="Interface assombrie, reposante pour les yeux"
              right={<Toggle value={store.darkMode} onToggle={withBuzz(store.toggleDarkMode)} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🔤" bg={dark ? '#1B1236' : '#F1F9EC'} title="Taille du texte"
              desc={`Actuelle : ${store.textSize}`}
              right={
                <View style={s.stepper}>
                  <TouchableOpacity style={s.stepBtn} onPress={sizeDown}><Text style={s.stepTxt}>−</Text></TouchableOpacity>
                  <Text style={[s.stepVal, { color: textColor, fontFamily: headingFont, fontSize: fs(15), letterSpacing }]}>{store.textSize}</Text>
                  <TouchableOpacity style={s.stepBtn} onPress={sizeUp}><Text style={s.stepTxt}>+</Text></TouchableOpacity>
                </View>
              } />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🎞️" bg={dark ? '#1B1236' : '#FEF7E7'} title="Réduire les animations"
              desc="Pour les profils sensibles au mouvement"
              right={<Toggle value={store.reduceAnimations} onToggle={withBuzz(() => store.toggle('reduceAnimations'))} />} />
          </View>
          </>
          )}

          {/* ── ACCESSIBILITÉ ── */}
          {activeCategory === 'accessibilite' && (
          <>
          {/* Aperçu police */}
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder, padding: 14, marginBottom: 8 }]}>
            <Text style={[s.srowDesc, { marginBottom: 8, color: subColor, fontFamily: fontFamily, letterSpacing }]}>Aperçu de la police actuelle</Text>
            <View style={[s.fontPreview, { backgroundColor: dark ? '#2D1D58' : '#FEEEFC', borderColor: cardBorder }]}>
              <Text style={{
                fontFamily: fontFamily,
                fontSize: fs(15),
                letterSpacing: store.letterSpacing ? 1.5 : 0,
                color: textColor,
                lineHeight: 24,
              }}>
                {store.dyslexiaFont
                  ? 'OpenDyslexic activée — lecture facilitée ✨'
                  : 'Berry Life aide les cerveaux différents ✨'}
              </Text>
            </View>
          </View>

          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="📖" bg={dark ? '#2D1D58' : '#FEEEFC'} title="Police OpenDyslexic"
              desc={store.dyslexiaFont ? 'OpenDyslexic + Lexend activés' : 'Quicksand + Fredoka (par défaut)'}
              right={<Toggle value={store.dyslexiaFont} onToggle={withBuzz(store.toggleDyslexia)} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="↔️" bg={dark ? '#2D1D58' : '#F1F9EC'} title="Espacement des lettres"
              desc="Aère le texte pour mieux le lire"
              right={<Toggle value={store.letterSpacing} onToggle={withBuzz(() => store.toggle('letterSpacing'))} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🔊" bg={dark ? '#1B1236' : '#F1F9EC'} title="Retour haptique"
              desc="Vibration légère lors des actions"
              right={<Toggle value={store.hapticFeedback} onToggle={withBuzz(() => store.toggle('hapticFeedback'))} />} />
          </View>
          </>
          )}

          {/* ── NOTIFICATIONS ── */}
          {activeCategory === 'notifications' && (
          <>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="🌅" bg={dark ? '#1B1236' : '#FEF7E7'} title="Rappel du matin"
              desc="08:00 · Lancer ma journée"
              right={<Toggle value={store.notifMatin} onToggle={withBuzz(() => store.toggle('notifMatin'))} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🌙" bg={dark ? '#1B1236' : '#FDE1F9'} title="Rappel du soir"
              desc="21:00 · Faire le bilan"
              right={<Toggle value={store.notifSoir} onToggle={withBuzz(() => store.toggle('notifSoir'))} />} />
          </View>
          </>
          )}

          {/* ── PERSONNALISÉ (suivi personnel + sujets sensibles + énergie & étoiles) ── */}
          {activeCategory === 'personnalise' && (
          <>
          <Text style={[s.sep, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>🌸 Suivi personnel</Text>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="🌸" bg={dark ? '#1B1236' : '#FDE1F9'} title="Suivi de cycle menstruel"
              desc="Ajoute le calendrier de règles dans ton Journal"
              right={<Toggle value={store.tracksPeriods} onToggle={withBuzz(() => store.toggle('tracksPeriods'))} />} />
            <SRow icon="🌙" bg={dark ? '#1B1236' : '#EDE7FB'} title="Mode Jeûne"
              desc={store.jeuneModeActive ? 'Actif — appuie pour ajuster' : 'Jeûne religieux : quêtes adaptées, sans impact sur la Bonbonnière'}
              onPress={() => nav.navigate('ModeJeune')}
              right={<Text style={{ color: subColor, fontSize: 18 }}>›</Text>} />
          </View>

          <Text style={[s.sep, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>🌗 Sujets sensibles</Text>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="🌗" bg={dark ? '#1B1236' : '#EDE7FB'} title="Mode Accalmie"
              desc={store.accalmieModeActive ? 'Actif — journal de tendance disponible' : 'Fluctuations d\'énergie/humeur marquées : journal de tendance, sans alerte ni blocage'}
              onPress={() => nav.navigate('ModeAccalmie')}
              right={<Text style={{ color: subColor, fontSize: 18 }}>›</Text>} />
          </View>

          <Text style={[s.sep, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>⭐ Énergie & étoiles</Text>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder, padding: 13 }]}>
            <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing, marginBottom: 8 }]}>Vocabulaire</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                style={[s.vocabBtn, { borderColor: cardBorder }, store.bonbonVocabulary === 'bonbons' && s.vocabBtnActive]}
                onPress={withBuzz(() => store.setBonbonVocabulary('bonbons'))}
                activeOpacity={0.8}
              >
                <Text style={[s.srowTitle, { color: store.bonbonVocabulary === 'bonbons' ? '#DE7CCB' : textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing }]}>🍬 Bonbons</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.vocabBtn, { borderColor: cardBorder }, store.bonbonVocabulary === 'etoiles' && s.vocabBtnActive]}
                onPress={withBuzz(() => store.setBonbonVocabulary('etoiles'))}
                activeOpacity={0.8}
              >
                <Text style={[s.srowTitle, { color: store.bonbonVocabulary === 'etoiles' ? '#DE7CCB' : textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing }]}>⭐ Étoiles</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <View style={{ padding: 13 }}>
              <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing, marginBottom: 2 }]}>Taille de la bonbonnière</Text>
              <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(11), letterSpacing, marginBottom: 10 }]}>
                {JAR_SIZES.find(j => j.max === store.bonbonsReference)?.label ?? 'Personnalisée'} · {store.bonbonsReference} étoiles de référence
              </Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {JAR_SIZES.map(j => {
                  const active = store.bonbonsReference === j.max;
                  return (
                    <TouchableOpacity
                      key={j.key}
                      style={[s.jarSizeBtn, { borderColor: cardBorder }, active && s.jarSizeBtnActive]}
                      onPress={() => selectJarSize(j.max)}
                      activeOpacity={0.8}
                    >
                      <Text style={{ fontSize: 22 }}>{j.emoji}</Text>
                      <Text style={[s.srowTitle, { color: active ? '#DE7CCB' : textColor, fontFamily: headingFont, fontSize: fs(12), letterSpacing }]}>{j.label}</Text>
                      <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>{j.max} max</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(11), letterSpacing, marginTop: 12, marginBottom: 6 }]}>Ou choisis ta propre valeur</Text>
              <View style={s.stepper}>
                <TouchableOpacity style={s.stepBtn} onPress={() => customBons(-1)}><Text style={s.stepTxt}>−</Text></TouchableOpacity>
                <Text style={[s.stepVal, { color: textColor, fontFamily: headingFont, letterSpacing }]}>{store.bonbonsReference}</Text>
                <TouchableOpacity style={s.stepBtn} onPress={() => customBons(1)}><Text style={s.stepTxt}>+</Text></TouchableOpacity>
              </View>
            </View>
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <View style={{ padding: 13 }}>
              <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing, marginBottom: 2 }]}>Heure de réinitialisation</Text>
              <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(11), letterSpacing, marginBottom: 10 }]}>
                La bonbonnière se recharge chaque jour à {String(store.bonbonResetHour).padStart(2, '0')}:00
              </Text>
              <View style={s.stepper}>
                <TouchableOpacity style={s.stepBtn} onPress={changeResetHourDown}><Text style={s.stepTxt}>−</Text></TouchableOpacity>
                <Text style={[s.stepVal, { color: textColor, fontFamily: headingFont, letterSpacing }]}>{String(store.bonbonResetHour).padStart(2, '0')}:00</Text>
                <TouchableOpacity style={s.stepBtn} onPress={changeResetHourUp}><Text style={s.stepTxt}>+</Text></TouchableOpacity>
              </View>
            </View>
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🔔" bg={dark ? '#1B1236' : '#F1F9EC'} title="Alerte à 75% d'énergie"
              desc="Rappel doux pour lever le pied"
              right={<Toggle value={store.alertAt75} onToggle={withBuzz(() => store.toggle('alertAt75'))} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="👁️" bg={dark ? '#2D1D58' : '#FDE1F9'} title="Masquer si trop bas"
              desc="Sous 25%, remplace le chiffre par un message doux"
              right={<Toggle value={store.hideIfLow} onToggle={withBuzz(() => store.toggle('hideIfLow'))} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="📋" bg={dark ? '#2D1D58' : '#F1F9EC'} title="Quiz matinal"
              desc="Rappel quotidien (facultatif) — si tu le passes, ton énergie du jour reprend la moyenne de tes 7 derniers jours"
              right={<Toggle value={store.morningQuiz} onToggle={withBuzz(() => store.toggle('morningQuiz'))} />} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🎚️" bg={dark ? '#1B1236' : '#FEF7E7'} title="Jauges séparées"
              desc="Affiche 3 jauges distinctes (mental / physique / douleur) en plus de la bonbonnière"
              right={<Toggle value={store.separateGaugesEnabled} onToggle={withBuzz(() => store.toggle('separateGaugesEnabled'))} />} />
          </View>
          </>
          )}

          {/* ── COMPAGNON (menu déroulant) + MOTS À ÉVITER ── */}
          {activeCategory === 'compagnonne' && (
          <>
          {!store.canChangeCompanion() && (
            <View style={[s.infoBox, { backgroundColor: dark ? '#1B1236' : '#FDE1F9', borderColor: dark ? '#402A7E' : '#FCDAF8' }]}>
              <Text style={{ color: subColor, fontSize: fs(11), fontFamily: fontFamily, letterSpacing }}>🔒 Changement limité à une fois par jour. Reviens demain !</Text>
            </View>
          )}
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <TouchableOpacity style={s.srow} onPress={() => { buzz(); setCompOpen(o => !o); }} activeOpacity={0.8}>
              <View style={s.sleft}>
                <Text style={{ fontSize: 24 }}>{COMPANIONS[store.companion].emoji}</Text>
                <View style={{ flex: 1, marginLeft: 4 }}>
                  <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(13), letterSpacing }]}>{COMPANIONS[store.companion].name}</Text>
                  <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(11), letterSpacing }]}>{COMPANIONS[store.companion].perso}</Text>
                </View>
              </View>
              <Text style={{ color: '#DE7CCB', fontSize: 16 }}>{compOpen ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {compOpen && (
              <View style={{ borderTopWidth: 1.5, borderTopColor: cardBorder }}>
                {COMP_ORDER.map(key => {
                  const c = COMPANIONS[key];
                  const isSelected = store.companion === key;
                  const canChange = store.canChangeCompanion() || isSelected;
                  return (
                    <TouchableOpacity
                      key={key}
                      style={[s.compDropRow, isSelected && { backgroundColor: dark ? '#2D1D58' : '#FCDAF8' }, !canChange && { opacity: 0.4 }]}
                      onPress={() => { if (canChange) { buzz(); store.setCompanion(key); setCompOpen(false); } }}
                      activeOpacity={0.8}
                      disabled={!canChange}
                    >
                      <Text style={{ fontSize: 20 }}>{c.emoji}</Text>
                      <View style={{ flex: 1, marginLeft: 10 }}>
                        <Text style={[s.srowTitle, { color: textColor, fontFamily: headingFont, fontSize: fs(12), letterSpacing }]}>{c.name}</Text>
                        <Text style={[s.srowDesc, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>{c.perso}</Text>
                      </View>
                      {isSelected && <Text style={{ color: '#DE7CCB', fontSize: 16, fontWeight: '700' }}>✓</Text>}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          <Text style={[s.sep, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>🤐 Mots à éviter</Text>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder, padding: 14 }]}>
            <Text style={{ color: subColor, fontSize: fs(11), fontFamily: fontFamily, letterSpacing, marginBottom: 10 }}>
              Ta compagnonne évitera ces mots ou expressions dans ses messages.
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: store.avoidWords.length > 0 ? 12 : 0 }}>
              <TextInput
                style={[s.avoidInput, { color: textColor, borderColor: cardBorder, fontFamily: fontFamily, fontSize: fs(13) }]}
                placeholder="Ex : régime, poids…"
                placeholderTextColor={subColor}
                value={avoidInput}
                onChangeText={setAvoidInput}
                onSubmitEditing={() => { if (avoidInput.trim()) { buzz(); store.addAvoidWord(avoidInput); setAvoidInput(''); } }}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={[s.avoidAddBtn, { opacity: avoidInput.trim() ? 1 : 0.4 }]}
                disabled={!avoidInput.trim()}
                onPress={() => { buzz(); store.addAvoidWord(avoidInput); setAvoidInput(''); }}
                activeOpacity={0.8}
              >
                <Text style={{ color: '#FEEEFC', fontSize: 18, fontWeight: '700' }}>+</Text>
              </TouchableOpacity>
            </View>
            {store.avoidWords.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {store.avoidWords.map(word => (
                  <TouchableOpacity
                    key={word}
                    style={[s.avoidChip, { borderColor: cardBorder, backgroundColor: dark ? '#2D1D58' : '#FDE1F9' }]}
                    onPress={() => { buzz(); store.removeAvoidWord(word); }}
                    activeOpacity={0.75}
                  >
                    <Text style={{ color: textColor, fontSize: fs(12), fontFamily: fontFamily, letterSpacing }}>{word}</Text>
                    <Text style={{ color: subColor, fontSize: 13, marginLeft: 6 }}>✕</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
          </>
          )}

          {/* ── COMPTE ── */}
          {activeCategory === 'compte' && (
          <>
          <View style={[s.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <SRow icon="💾" bg={dark ? '#2D1D58' : '#F1F9EC'} title="Exporter mes données"
              desc="Télécharge un fichier JSON de ton historique"
              onPress={() => showToast('Export en cours… 📦')}
              right={<Text style={{ color: '#DE7CCB', fontSize: 18 }}>›</Text>} />
            <View style={[s.divider, { backgroundColor: cardBorder }]} />
            <SRow icon="🔒" bg={dark ? '#1B1236' : '#F1F9EC'} title="Confidentialité"
              desc="Tout est stocké localement sur ton appareil"
              onPress={() => nav.navigate('Confidentialite')}
              right={<Text style={{ color: '#DE7CCB', fontSize: 18 }}>›</Text>} />
          </View>

          <Text style={[s.sep, { color: subColor, fontFamily: fontFamily, fontSize: fs(10), letterSpacing }]}>⚠️ Zone danger</Text>
          <TouchableOpacity
            style={[s.dangerBtn, { marginBottom: 10 }]}
            onPress={() => confirmDanger(
              "Revoir l'inscription ?",
              "Revoir le flow d'inscription depuis le début.",
              'Revoir',
              () => {
                store.setHasProfileSetup(false);
                store.setHasOnboarded(false);
              }
            )}
          >
            <Text style={[s.dangerTxt, { fontFamily: fontFamily, fontSize: fs(13), letterSpacing }]}>🔄 Revoir l'inscription (test)</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={s.dangerBtn}
            onPress={() => confirmDanger(
              '⚠️ Réinitialiser',
              'Toutes tes données seront supprimées définitivement.',
              'Réinitialiser',
              () => {
                useStore.persist.clearStorage();
                store.resetAll();
                showToast('✅ Données réinitialisées');
              }
            )}
          >
            <Text style={[s.dangerTxt, { fontFamily: fontFamily, fontSize: fs(13), letterSpacing }]}>🗑️ Réinitialiser toutes les données</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.dangerBtn, { backgroundColor: dark ? '#1B1236' : '#FEEEFC', borderColor: dark ? '#5E1750' : '#D9EEC9' }]}
            onPress={() => confirmDanger(
              'Te déconnecter ?',
              '',
              'Se déconnecter',
              () => {
                store.setHasCompletedAuth(false);
                store.setWantsAccount(false);
                store.setAuthEmail('');
              }
            )}
          >
            <Text style={[s.dangerTxt, { color: '#8FCD60', fontFamily: fontFamily, fontSize: fs(13), letterSpacing }]}>🚪 Se déconnecter</Text>
          </TouchableOpacity>
          </>
          )}

          {toast !== '' && (
            <View style={s.toast}>
              <Text style={[s.toastTxt, { fontFamily: fontFamily, fontSize: fs(13), letterSpacing }]}>{toast}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
  header: { padding: spacing.lg, flexDirection: 'row', gap: spacing.md, alignItems: 'center', borderBottomWidth: 1.5 },
  backBtn: { padding: 4, marginRight: 2 },
  headerTitle: { fontFamily: fonts.heading, fontSize: 20 },
  headerSub: { fontSize: 11, marginTop: 1 },
  content: { padding: spacing.md, paddingBottom: 80 },

  sep: { fontFamily: fonts.bodyBold, fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8, marginTop: spacing.md, marginBottom: spacing.sm, borderBottomWidth: 1, borderBottomColor: '#F9B0F0', paddingBottom: 6 },
  menuHint: { fontSize: 11, marginBottom: 10, lineHeight: 16 },

  card: { borderRadius: 16, borderWidth: 1.5, overflow: 'hidden', marginBottom: spacing.sm },
  avoidInput: { flex: 1, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  avoidAddBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#DE7CCB', alignItems: 'center', justifyContent: 'center' },
  avoidChip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12 },
  srow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 13 },
  sleft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, marginRight: 10 },
  sicon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  srowTitle: { fontFamily: fonts.bodyBold, fontSize: 13, color: colors.chocolateKisses },
  srowDesc: { fontSize: 11, color: '#A72A8E', marginTop: 1, lineHeight: 15 },
  divider: { height: 1, marginLeft: 57 },

  tog: { width: 44, height: 24, borderRadius: 12, backgroundColor: '#F9B0F0' },
  togOn: { backgroundColor: '#DE7CCB' },
  togThumb: { position: 'absolute', width: 18, height: 18, borderRadius: 9, backgroundColor: '#FEEEFC', top: 3, left: 3, shadowColor: '#0A0613', shadowOpacity: 0.15, shadowRadius: 2, elevation: 2 },
  togThumbOn: { left: 23 },

  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, borderColor: '#DE7CCB', alignItems: 'center', justifyContent: 'center' },
  stepTxt: { color: '#DE7CCB', fontSize: 16, fontWeight: '700', lineHeight: 20 },
  stepVal: { fontFamily: fonts.heading, fontSize: 15, color: colors.chocolateKisses, minWidth: 28, textAlign: 'center' },

  fontPreview: { borderRadius: 12, padding: 14, borderWidth: 1.5 },
  jarSizeBtn: { flex: 1, alignItems: 'center', borderRadius: 14, borderWidth: 1.5, paddingVertical: 10, gap: 2 },
  vocabBtn: { flex: 1, alignItems: 'center', borderRadius: 14, borderWidth: 1.5, paddingVertical: 12 },
  vocabBtnActive: { borderColor: '#DE7CCB', backgroundColor: 'rgba(222,124,203,0.1)' },
  jarSizeBtnActive: { borderColor: '#DE7CCB', backgroundColor: 'rgba(192,96,192,0.1)' },

  compDropRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(192,96,192,0.12)' },

  // Mode Overstimuled — card jaune comme la maquette
  ovCard: { backgroundColor: '#FEF7E7', borderWidth: 2, borderColor: '#F8CB62', borderRadius: 18, padding: 16, marginBottom: spacing.sm },
  ovCardActive: { backgroundColor: '#FCE8BA', borderColor: '#F5AE0A' },
  ovTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  ovTitle: { fontFamily: fonts.heading, fontSize: 16, color: '#750004', marginBottom: 4 },
  ovDesc: { fontSize: 12, color: '#77C23D', lineHeight: 18, flex: 1 },
  ovActive: { marginTop: 10, backgroundColor: 'rgba(224,160,32,0.15)', borderRadius: 10, padding: 8 },
  ovActiveTxt: { fontSize: 11, color: '#750004', fontFamily: fonts.bodyBold },

  dangerBtn: { backgroundColor: '#FEF7E7', borderWidth: 1.5, borderColor: '#FBDE9C', borderRadius: 14, padding: 14, alignItems: 'center', marginBottom: spacing.sm },
  dangerTxt: { fontFamily: fonts.bodyBold, fontSize: 13, color: '#FF2E35' },

  toast: { position: 'absolute', bottom: 20, left: 20, right: 20, backgroundColor: colors.chocolateKisses, borderRadius: 16, padding: 14, alignItems: 'center' },
  toastTxt: { color: '#FEEEFC', fontFamily: fonts.bodyBold, fontSize: 13 },
  infoBox: { borderWidth: 1.5, borderRadius: 12, padding: 10, marginBottom: 8 },
});
