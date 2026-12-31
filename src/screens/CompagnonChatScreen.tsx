import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CrisisInterruptCard } from '../components';
import { BoutonRond, LienDiscret, MessageCompagnon, MessageMoi } from '../components/boutons';
import { BarreEcrire, FeuilleAide, ReponsesRapides, RessourceCiblee } from '../components/parler';
import { COMPANIONS } from '../data/companions';
import { DESSINS_COMPAGNONS } from '../data/dessinsCompagnons';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useDiscussion } from '../hooks/useDiscussion';
import { useSansAnimation } from '../hooks/useSansAnimation';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { berryFonts, berryPalettes, couleursBoutons as c } from '../theme/berry';

const NAPPE = require('../../assets/dessins/pn-nappe.webp');
const DENTELLE = require('../../assets/dessins/pn-di-dent.webp');

// Les messages l'un sous l'autre, sur la nappe (fond uni en Overstimulated et en sombre).
// La carte d'aide, dès qu'elle apparaît, reste épinglée en haut.
export function CompagnonChatScreen() {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const { companion, restrictedMode, darkMode } = useStore();
  const { calm, text } = useBerryStyle();
  const th = useTheme();
  const sansAnimation = useSansAnimation();
  const { messages, envoyer, attente, reste, limitReached, crisisActive, crisisTheme } = useDiscussion();
  const dessin = DESSINS_COMPAGNONS[companion];

  const [aide, setAide] = useState(false);
  const [ecrit, setEcrit] = useState(false);
  const defile = useRef<ScrollView>(null);

  const simple = calm || darkMode;
  const couleurTexte = darkMode ? th.textMain : undefined;
  const fond = darkMode ? th.bg : berryPalettes.doux.page;
  const bord = darkMode ? th.cardBorder : '#F3DAD8';

  const nappe = !simple;
  const dernierMoi = [...messages].reverse().find(m => m.from === 'user')?.text;
  const envoie = (texte: string) => envoyer(texte);

  const reponses = (
    <ReponsesRapides
      dernier={dernierMoi}
      disabled={attente}
      reponses={!limitReached}
      onEnvoyer={envoie}
      onAide={() => setAide(true)}
    />
  );
  const note = reste <= 5 && (
    <Text style={[text(15, berryFonts.bouton), styles.note]}>
      {reste > 1 ? `Encore ${reste} messages pour aujourd’hui.`
        : reste === 1 ? 'Encore 1 message pour aujourd’hui.'
          : `C’est tout pour aujourd’hui. ${dessin.nom} sera là demain.`}
    </Text>
  );

  return (
    <View style={[styles.page, { backgroundColor: nappe ? berryPalettes.decor.page : fond }]}>
      {nappe && <Image source={NAPPE} resizeMode="repeat" accessible={false} style={[StyleSheet.absoluteFill, styles.plein]} />}

      <View
        style={[
          styles.entete, { paddingTop: insets.top + 3 },
          nappe ? styles.enteteNappe : { backgroundColor: fond, borderBottomWidth: 1.5, borderBottomColor: bord },
        ]}
      >
        <BoutonRond icone="retour" label="Retour à l’accueil" onPress={() => nav.navigate('Accueil')} />
        <View style={styles.titre}>
          <View style={styles.tete}>
            {dessin.corps
              ? <Image source={dessin.corps} style={styles.teteImage} resizeMode="contain" accessible={false} />
              : <Text aria-hidden style={styles.teteEmoji}>{COMPANIONS[companion].emoji}</Text>}
          </View>
          <Text accessibilityRole="header" style={[text(20, berryFonts.titre), styles.nom, { color: couleurTexte ?? c.titre }]}>{dessin.nom}</Text>
        </View>
        <BoutonRond icone="reglages" label="Paramètres" onPress={() => nav.navigate('Paramètres')} />
      </View>
      {nappe && <Image source={DENTELLE} resizeMode="repeat" accessible={false} style={styles.dentelle} />}

      {/* Carte d'interruption (branche 1) — épinglée hors du ScrollView pour rester
          visible même quand on scrolle les messages, jamais "un message parmi d'autres". */}
      {crisisActive && <CrisisInterruptCard theme={crisisTheme} />}

      <KeyboardAvoidingView style={styles.corps} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={defile}
          style={styles.corps}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => { if (messages.length > 1) defile.current?.scrollToEnd({ animated: !sansAnimation }); }}
          contentContainerStyle={styles.discussion}
        >
          {simple && dessin.corps && (
            <Image source={dessin.content ?? dessin.corps} style={styles.grand} resizeMode="contain" accessible={false} />
          )}
          <View style={styles.messages} accessibilityLiveRegion="polite">
            {messages.map((m, i) => (m.from === 'user' ? <MessageMoi key={i}>{m.text}</MessageMoi> : (
              <View key={i} style={styles.reponse}>
                <MessageCompagnon compagnon={dessin.bulle} nom={dessin.nom} tete={dessin.corps} emoji={COMPANIONS[companion].emoji} couleurTexte={couleurTexte}>
                  {m.text}
                </MessageCompagnon>
                {m.resourceTheme && <View style={styles.decale}><RessourceCiblee theme={m.resourceTheme} /></View>}
              </View>
            )))}
            {attente && (
              <MessageCompagnon compagnon={dessin.bulle} nom={dessin.nom} tete={dessin.corps} emoji={COMPANIONS[companion].emoji} couleurTexte={couleurTexte}>
                …
              </MessageCompagnon>
            )}
          </View>
          {!attente && <View style={styles.decale}>{reponses}</View>}
          {note}
          {limitReached && !restrictedMode && !crisisActive && <LienDiscret label="Voir le Premium" onPress={() => nav.navigate('Premium')} />}
        </ScrollView>

        <View
          style={[
            styles.pied, { paddingBottom: Math.max(8, insets.bottom) },
            !nappe && { backgroundColor: fond, borderTopWidth: 1.5, borderTopColor: bord },
            nappe && styles.piedNappe,
          ]}
        >
          <View style={styles.colonne}>
            {/* Mode restreint 13-14 ans — pas de chat libre, phrases pré-écrites uniquement */}
            {restrictedMode ? (
              <Text style={[text(15, berryFonts.bouton), styles.restreint]}>
                🔒 Le chat libre est disponible à partir de 15 ans — utilise les phrases toutes prêtes ci-dessus.
              </Text>
            ) : !limitReached && (
              <BarreEcrire dedans={simple} occupe={attente} onEnvoyer={envoie} onEcrit={setEcrit} />
            )}
            {!ecrit && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${dessin.nom} est une IA, pas une personne ni un médecin. Besoin d’aide ?`}
                onPress={() => setAide(true)}
                style={({ pressed }) => [styles.aide, pressed && styles.appuye]}
              >
                <Text style={[text(14, berryFonts.bouton), styles.aideTexte, { color: couleurTexte ?? c.secondaire }]}>
                  {simple ? `${dessin.nom} est une IA.  ` : `${dessin.nom} est une IA, pas une personne ni un médecin.\nBesoin de parler à quelqu’un\u00A0?  `}
                  <Text style={[styles.lien, { color: couleurTexte ?? c.titre }]}>{simple ? 'Besoin d’aide\u00A0?' : '3114\u00A0ou\u00A015'}</Text>
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>

      <FeuilleAide visible={aide} nom={dessin.nom} onFermer={() => setAide(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  plein: { width: '100%', height: '100%' },
  corps: { flex: 1 },
  entete: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, paddingBottom: 3, zIndex: 2 },
  enteteNappe: { backgroundColor: '#FFDDE8' },
  titre: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, pointerEvents: 'none' },
  tete: { width: 46, height: 46, overflow: 'hidden' },
  teteImage: { width: 46, height: 66 },
  teteEmoji: { fontSize: 32, lineHeight: 44, textAlign: 'center' },
  nom: { flexShrink: 1 },
  dentelle: { width: '100%', height: 28 },
  discussion: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, gap: 14 },
  grand: { alignSelf: 'center', width: 150, height: 190 },
  messages: { gap: 18 },
  reponse: { gap: 10 },
  decale: { paddingLeft: 52 },
  note: { alignSelf: 'center', textAlign: 'center', color: c.secondaire, backgroundColor: c.papier, borderRadius: 14, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 5 },
  pied: { paddingHorizontal: 12, paddingTop: 8 },
  piedNappe: { backgroundColor: '#FFF6F8' },
  colonne: { width: '100%', maxWidth: 620, alignSelf: 'center', gap: 6 },
  restreint: { textAlign: 'center', color: c.secondaire, backgroundColor: c.papier, borderRadius: 16, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 8 },
  aide: { minHeight: 44, justifyContent: 'center', borderRadius: 16, paddingHorizontal: 6, paddingVertical: 4 },
  aideTexte: { textAlign: 'center' },
  lien: { textDecorationLine: 'underline' },
  appuye: { opacity: 0.7 },
});
