import React, { useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CrisisInterruptCard } from '../components';
import { BoutonRond, BulleCompagnon, MessageCompagnon, MessageMoi } from '../components/boutons';
import { BarreEcrire, FeuilleAide, ReponsesRapides, RessourceCiblee } from '../components/parler';
import { COMPANIONS } from '../data/companions';
import { DESSINS_COMPAGNONS } from '../data/dessinsCompagnons';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useDiscussion } from '../hooks/useDiscussion';
import { useSansAnimation } from '../hooks/useSansAnimation';
import { useTheme } from '../hooks/useTheme';
import { useStore } from '../store/useStore';
import { berryFonts, berryPalettes, couleursBoutons as c } from '../theme/berry';

const DECOR = require('../../assets/dessins/pn-jour.webp');
const NAPPE = require('../../assets/dessins/pn-nappe.webp');
const DENTELLE = require('../../assets/dessins/pn-di-dent.webp');
const DECOR_RATIO = 1704 / 786;

// Deux mises en page pour la même conversation :
// - « scène » (Normal) : le pique-nique, le compagnon en grand et sa dernière réplique ;
// - « discussion » (Overstimulated, mode sombre, « Relire ») : les messages l'un sous l'autre.
// Dès que la carte d'aide apparaît on passe en discussion : elle reste épinglée en haut et
// les messages se lisent entiers dessous.
export function CompagnonChatScreen() {
  const nav = useNavigation() as any;
  const insets = useSafeAreaInsets();
  const { companion, restrictedMode, darkMode, zeroEnergieMode } = useStore();
  const { calm, text } = useBerryStyle();
  const th = useTheme();
  const sansAnimation = useSansAnimation();
  const { messages, envoyer, attente, reste, limitReached, crisisActive, crisisTheme } = useDiscussion();
  const dessin = DESSINS_COMPAGNONS[companion];

  const [relire, setRelire] = useState(false);
  const [aide, setAide] = useState(false);
  const [ecrit, setEcrit] = useState(false);
  const [page, setPage] = useState({ l: 0, h: 0 });
  const [zone, setZone] = useState(0);
  const [bas, setBas] = useState(0);
  const [bulle, setBulle] = useState(142);
  const defile = useRef<ScrollView>(null);

  const simple = calm || darkMode;
  const petitEcran = page.h > 0 && page.h < 700;
  const couleurTexte = darkMode ? th.textMain : undefined;
  const fond = darkMode ? th.bg : berryPalettes.doux.page;
  const bord = darkMode ? th.cardBorder : '#F3DAD8';

  const dernierBot = [...messages].reverse().find(m => m.from === 'bot')!;
  // Sur un petit écran, un message lié à la sécurité et sa ressource ne tiennent pas dans la scène.
  const discussion = simple || relire || crisisActive || (petitEcran && !!dernierBot.entier);
  const nappe = discussion && !simple;
  const dernierMoi = [...messages].reverse().find(m => m.from === 'user')?.text;
  const image = messages.length === 1 ? dessin.content ?? dessin.corps : dessin.corps;

  const envoie = (texte: string) => envoyer(texte);
  const retour = () => {
    if (relire && !simple && !crisisActive) setRelire(false);
    else nav.navigate('Accueil');
  };

  const reponses = (
    <ReponsesRapides
      dernier={dernierMoi}
      disabled={attente}
      reponses={!limitReached}
      onEnvoyer={envoie}
      onAide={() => setAide(true)}
      onRelire={!discussion && messages.length > 2 ? () => setRelire(true) : undefined}
    />
  );
  const note = reste <= 5 && (
    <Text style={[text(15, berryFonts.bouton), styles.note]}>
      {reste > 1 ? `Encore ${reste} messages pour aujourd’hui.`
        : reste === 1 ? 'Encore 1 message pour aujourd’hui.'
          : `C’est tout pour aujourd’hui. ${dessin.nom} sera là demain.`}
    </Text>
  );

  // Le compagnon prend la place qui reste au-dessus de la bulle, sans jamais disparaître.
  const hautScene = insets.top + 54;
  const hauteurImage = Math.round(Math.max(120, Math.min(440, (zone - hautScene - bulle - bas) / 0.6)));
  const decorL = Math.max(page.l, page.h / DECOR_RATIO);

  return (
    <View
      style={[styles.page, { backgroundColor: nappe || !discussion ? berryPalettes.decor.page : fond }]}
      onLayout={({ nativeEvent: { layout } }) => setPage({ l: layout.width, h: layout.height })}
    >
      {!discussion && (
        <Image
          source={DECOR}
          accessible={false}
          style={{ position: 'absolute', bottom: 0, left: (page.l - decorL) / 2, width: decorL, height: decorL * DECOR_RATIO }}
        />
      )}
      {nappe && <Image source={NAPPE} resizeMode="repeat" accessible={false} style={[StyleSheet.absoluteFill, styles.plein]} />}

      <View
        style={[
          styles.entete, { paddingTop: insets.top + 3 },
          !discussion ? styles.enteteScene : nappe ? styles.enteteNappe : { backgroundColor: fond, borderBottomWidth: 1.5, borderBottomColor: bord },
        ]}
      >
        <BoutonRond icone="retour" label={relire && !simple && !crisisActive ? 'Retour au pique-nique' : 'Retour à l’accueil'} onPress={retour} />
        {discussion ? (
          <View style={styles.titre}>
            <View style={styles.tete}>
              {dessin.corps
                ? <Image source={dessin.corps} style={styles.teteImage} resizeMode="contain" accessible={false} />
                : <Text aria-hidden style={styles.teteEmoji}>{COMPANIONS[companion].emoji}</Text>}
            </View>
            <Text accessibilityRole="header" style={[text(20, berryFonts.titre), styles.nom, { color: couleurTexte ?? c.titre }]}>{dessin.nom}</Text>
          </View>
        ) : <View style={styles.titre} />}
        <BoutonRond icone="reglages" label="Paramètres" onPress={() => nav.navigate('Paramètres')} />
      </View>
      {nappe && <Image source={DENTELLE} resizeMode="repeat" accessible={false} style={styles.dentelle} />}

      {/* Rappel du Mode Zéro Énergie : ailleurs il est posé en haut à gauche, où se trouve ici le retour. */}
      {zeroEnergieMode && (
        <Pressable
          accessibilityRole="button"
          onPress={() => nav.navigate('ZeroEnergie')}
          style={[styles.zero, !discussion && { position: 'absolute', top: insets.top + 8, zIndex: 3 }]}
        >
          <Text style={[text(14, berryFonts.bouton), styles.zeroTexte]}>Mode Zéro Énergie actif</Text>
        </Pressable>
      )}

      {/* Carte d'interruption (branche 1) — épinglée hors du ScrollView pour rester
          visible même quand on scrolle les messages, jamais "un message parmi d'autres". */}
      {crisisActive && <CrisisInterruptCard theme={crisisTheme} />}

      <KeyboardAvoidingView style={styles.corps} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          key={discussion ? 'discussion' : 'scene'}
          ref={defile}
          style={styles.corps}
          keyboardShouldPersistTaps="handled"
          onLayout={e => setZone(e.nativeEvent.layout.height)}
          onContentSizeChange={() => { if (discussion && messages.length > 1) defile.current?.scrollToEnd({ animated: !sansAnimation }); }}
          contentContainerStyle={discussion ? styles.discussion : [styles.scene, { paddingTop: hautScene }]}
        >
          {discussion ? (
            <>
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
            </>
          ) : (
            <>
              <BulleCompagnon
                compagnon={dessin.bulle}
                nom={dessin.nom}
                image={image}
                hauteurImage={hauteurImage}
                texte={dernierBot.text}
                entier={dernierBot.entier}
                attente={attente}
                onHauteurBulle={setBulle}
              />
              <View style={styles.sousBulle} onLayout={e => setBas(e.nativeEvent.layout.height)}>
                {!attente && dernierBot.resourceTheme && <RessourceCiblee theme={dernierBot.resourceTheme} />}
                {dernierMoi && <MessageMoi>{dernierMoi}</MessageMoi>}
                {reponses}
                {note}
              </View>
            </>
          )}
        </ScrollView>

        <View
          style={[
            styles.pied, { paddingBottom: Math.max(8, insets.bottom) },
            discussion && !nappe && { backgroundColor: fond, borderTopWidth: 1.5, borderTopColor: bord },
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
                style={({ pressed }) => [styles.aide, !discussion && styles.aideScene, pressed && styles.appuye]}
              >
                <Text style={[text(14, berryFonts.bouton), styles.aideTexte, { color: couleurTexte ?? c.secondaire }]}>
                  {simple || petitEcran ? `${dessin.nom} est une IA.  ` : `${dessin.nom} est une IA, pas une personne ni un médecin.\nBesoin de parler à quelqu’un\u00A0?  `}
                  <Text style={[styles.lien, { color: couleurTexte ?? c.titre }]}>{simple || petitEcran ? 'Besoin d’aide\u00A0?' : '3114\u00A0ou\u00A015'}</Text>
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
  enteteScene: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'box-none' },
  enteteNappe: { backgroundColor: '#FFDDE8' },
  titre: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, pointerEvents: 'none' },
  tete: { width: 46, height: 46, overflow: 'hidden' },
  teteImage: { width: 46, height: 66 },
  teteEmoji: { fontSize: 32, lineHeight: 44, textAlign: 'center' },
  nom: { flexShrink: 1 },
  dentelle: { width: '100%', height: 28 },
  zero: { alignSelf: 'center', minHeight: 44, justifyContent: 'center', marginTop: 6, paddingHorizontal: 16, borderRadius: 22, backgroundColor: '#4A3F5C' },
  zeroTexte: { color: c.blanc },
  scene: { flexGrow: 1, justifyContent: 'flex-end', paddingHorizontal: 14 },
  sousBulle: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingTop: 10, paddingBottom: 8, gap: 10 },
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
  aideScene: { backgroundColor: 'rgba(255,246,248,0.85)' },
  aideTexte: { textAlign: 'center' },
  lien: { textDecorationLine: 'underline' },
  appuye: { opacity: 0.7 },
});
