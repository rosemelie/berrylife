import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Rect, Defs, ClipPath } from 'react-native-svg';
import { colors } from '../theme';

// Fonds "maximalist" jour/nuit — utilisés en fond d'écran plein écran (comme un vrai
// wallpaper) : le placeholder Jardin et les autres blocs flottent par-dessus, ils ne
// sont pas dans une zone à part. Bascule au tap sur le badge. Cf. assets/prototype/.
const BG_JOUR = require('../../assets/fonds/fond-jour-maximalist.png');
const BG_NUIT = require('../../assets/fonds/fond-nuit-maximalist.png');

// ─────────────────────────────────────────────────────────────────────────────
// PROTOTYPE VISUEL — disposition + habillage graphique, AUCUNE logique métier réelle.
// Pas de store, pas de navigation réelle, pas de vraies jauges (valeurs figées ici).
// Les formes des jauges (bocal / cœur / thermomètre) reprennent le langage visuel déjà
// établi par components/EnergyGauges.tsx, pour rester cohérent avec le reste de l'app.
// Isolé de HomeScreen.tsx — ne pas brancher sur un vrai flux utilisateur.
// ─────────────────────────────────────────────────────────────────────────────

const TABS = [
  { key: 'safeplace', label: 'Safe Place', icon: 'shield-checkmark-outline' },
  { key: 'ia',        label: 'IA',         icon: 'sparkles-outline' },
  { key: 'accueil',   label: 'Accueil',    icon: 'home-outline' },
  { key: 'quete',     label: 'Quête',      icon: 'basket-outline' },
  { key: 'journal',   label: 'Journal',    icon: 'book-outline' },
  { key: 'parcours',  label: 'Parcours',   icon: 'person-circle-outline' }, // rond plus grand, cf. wireframe
] as const;

const HEART_PATH = 'M50 85 C20 65 0 45 0 25 C0 8 14 0 27 0 C38 0 47 6 50 15 C53 6 62 0 73 0 C86 0 100 8 100 25 C100 45 80 65 50 85 Z';

export function HomeScreenPrototype() {
  const [activeTab, setActiveTab] = useState<typeof TABS[number]['key']>('accueil');
  const [toast, setToast] = useState<string | null>(null);
  const [isNight, setIsNight] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1400);
  };

  return (
    <View style={s.root}>
      {/* Fond d'écran plein écran — l'image fait la taille d'un téléphone, donc "cover"
          sur tout l'écran ne recadre quasiment rien (aspect quasi identique).
          width/height 100% + objectFit explicite : sur web, RN Image applique parfois sa
          taille native (1440×3200) et ignore resizeMode sans ce forçage — bug déjà rencontré. */}
      <Image
        source={isNight ? BG_NUIT : BG_JOUR}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%', objectFit: 'cover' } as any]}
      />

      <TouchableOpacity
        style={[s.bgBadge, isNight && s.bgBadgeNight]}
        onPress={() => setIsNight(v => !v)}
        activeOpacity={0.85}
      >
        <Ionicons name={isNight ? 'moon' : 'sunny'} size={13} color={isNight ? '#FFD9D9' : '#F5AE0A'} />
        <Text style={[s.bgBadgeTxt, isNight && s.bgBadgeTxtNight]}>{isNight ? 'nuit' : 'jour'} — tap pour changer</Text>
      </TouchableOpacity>

      {/* ── Zone visuelle principale : placeholder Jardin, flotte au-dessus du fond ── */}
      <View style={s.jardin}>
        <Ionicons name="leaf-outline" size={30} color="#FEEEFC" style={{ marginBottom: 6 }} />
        <Text style={s.jardinTxt}>image</Text>
        <Text style={s.jardinSub}>illustration du Jardin</Text>

        <TouchableOpacity
          style={[s.headerIcon, { right: 66 }]}
          onPress={() => showToast('clic détecté — overstimulé')}
          activeOpacity={0.7}
        >
          <Ionicons name="pulse-outline" size={20} color={colors.blueberry} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[s.headerIcon, { right: 12 }]}
          onPress={() => showToast('clic détecté — réglages')}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={20} color={colors.blueberry} />
        </TouchableOpacity>

        {/* petit repère décoratif en bas à gauche, cf. wireframe */}
        <View style={s.jardinDot} />
      </View>

      {/* ── Contenu — jauges/résumé/bannière flottent aussi au-dessus du fond ── */}
      <View style={s.body}>
        {/* Jauges — mêmes formes que le vrai composant EnergyGauges (bocal/cœur/thermomètre),
            valeurs figées ici pour l'habillage visuel uniquement. */}
        <View style={s.jaugesRow}>
          <TouchableOpacity style={s.jauge} onPress={() => showToast('clic détecté — jauge mentale')} activeOpacity={0.7}>
            <Text style={s.jaugeLabel}>🧠 Mental</Text>
            <View style={s.jarWrap}>
              <View style={s.jarLid} />
              <View style={s.jar}>
                <LinearGradient colors={['#F9B0F0', '#D558BC']} style={[s.jarFill, { height: '70%' }]} />
              </View>
            </View>
            <Text style={s.jaugeVal}>7/10</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.jauge} onPress={() => showToast('clic détecté — jauge physique')} activeOpacity={0.7}>
            <Text style={s.jaugeLabel}>💪 Physique</Text>
            <View style={s.heartWrap}>
              <Svg width={40} height={36} viewBox="0 0 100 90">
                <Defs>
                  <ClipPath id="heartClipProto"><Path d={HEART_PATH} /></ClipPath>
                </Defs>
                <Path d={HEART_PATH} fill="#FEEEFC" stroke={colors.raspberry} strokeWidth={4} />
                <Rect x={0} y={85 - 45} width={100} height={45} fill={colors.raspberry} clipPath="url(#heartClipProto)" />
              </Svg>
            </View>
            <Text style={s.jaugeVal}>5/10</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.jauge} onPress={() => showToast('clic détecté — jauge douleur')} activeOpacity={0.7}>
            <Text style={s.jaugeLabel}>🩹 Douleur</Text>
            <View style={s.thermoWrap}>
              <View style={s.thermoTube}>
                <LinearGradient colors={['#F8CB62', '#FF2E35']} style={[s.thermoFill, { height: '20%' }]} />
              </View>
              <View style={s.thermoBulb} />
            </View>
            <Text style={s.jaugeVal}>2/10</Text>
          </TouchableOpacity>
        </View>

        {/* Bloc statut — texte statique */}
        <View style={[s.statusBlock, isNight && s.statusBlockNight]}>
          <View style={s.statusHeaderRow}>
            <Ionicons name="sparkles" size={16} color={isNight ? '#FCE4E4' : colors.raspberry} />
            <Text style={[s.statusTitle, isNight && s.statusTitleNight]}>Résumé du jour</Text>
          </View>
          <Text style={[s.statusLine, isNight && s.statusLineNight]}>
            Texte de résumé statique placeholder ipsum — deuxième ligne placeholder, troisième ligne plus courte.
          </Text>
        </View>

        {/* Bannière pleine largeur avec CTA aligné à droite */}
        <LinearGradient colors={['#DE7CCB', '#A72A8E']} style={s.banner}>
          <View style={s.bannerTextWrap}>
            <Ionicons name="chatbubble-ellipses" size={18} color="#FEEEFC" />
            <Text style={s.bannerTxt}>Besoin de parler maintenant ?</Text>
          </View>
          <TouchableOpacity
            style={s.bannerBtn}
            onPress={() => showToast('clic détecté — besoin de parler')}
            activeOpacity={0.8}
          >
            <Text style={s.bannerBtnTxt}>bouton</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>

      {/* ── Navigation du bas — 6 onglets, changement d'état visuel uniquement ── */}
      <View style={s.tabBar}>
        {TABS.map(tab => {
          const active = activeTab === tab.key;
          const isParcours = tab.key === 'parcours';
          const iconColor = active ? colors.raspberry : '#7A6A6A';
          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                s.tabItem,
                isParcours && s.tabItemParcours,
                active && (isParcours ? s.tabItemParcoursActive : s.tabItemActive),
              ]}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.75}
            >
              <Ionicons name={tab.icon as any} size={isParcours ? 24 : 18} color={isParcours ? '#FEEEFC' : iconColor} />
              {!isParcours && <Text style={[s.tabTxt, active && s.tabTxtActive]}>{tab.label}</Text>}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── Toast de feedback (pas de vraie action derrière) ── */}
      {toast && (
        <View style={s.toast} pointerEvents="none">
          <Text style={s.toastTxt}>{toast}</Text>
        </View>
      )}
    </View>
  );
}

const GREY_LINE = '#B9B9B9';

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF', position: 'relative' },

  bgBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 20,
    paddingVertical: 6, paddingHorizontal: 12, marginTop: 8,
  },
  bgBadgeNight: { backgroundColor: 'rgba(0,0,0,0.55)' },
  bgBadgeTxt: { fontSize: 12, fontWeight: '700', color: '#7A2F5C' },
  bgBadgeTxtNight: { color: '#FFD9D9' },

  jardin: {
    width: '100%',
    aspectRatio: 400 / 320,
    backgroundColor: colors.blueberry,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  jardinTxt: { color: '#FEEEFC', fontSize: 20, fontWeight: '700' },
  jardinSub: { color: 'rgba(254,238,252,0.7)', fontSize: 11, marginTop: 2 },
  jardinDot: { position: 'absolute', bottom: 10, left: 12, width: 10, height: 10, borderRadius: 5, backgroundColor: 'rgba(254,238,252,0.5)' },

  headerIcon: {
    position: 'absolute', top: 12,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center', justifyContent: 'center',
  },

  body: { padding: 16, paddingTop: 14, gap: 14, flex: 1 },

  jaugesRow: { flexDirection: 'row', gap: 10 },
  jauge: {
    flex: 1, aspectRatio: 0.82,
    backgroundColor: 'rgba(255,255,255,0.88)', borderRadius: 16,
    alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8,
  },
  jaugeLabel: { fontSize: 10.5, fontWeight: '700', color: '#4A0E12' },
  jaugeVal: { fontSize: 12, fontWeight: '700', color: '#4A0E12' },

  jarWrap: { alignItems: 'center', height: 44, justifyContent: 'flex-end' },
  jarLid: { width: 24, height: 7, backgroundColor: '#F8CB62', borderWidth: 2, borderColor: '#4A0E12', borderRadius: 4, marginBottom: -2, zIndex: 2 },
  jar: { width: 36, height: 40, borderWidth: 2, borderColor: '#4A0E12', borderTopLeftRadius: 6, borderTopRightRadius: 6, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, backgroundColor: '#FEEEFC', overflow: 'hidden' },
  jarFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },

  heartWrap: { height: 44, alignItems: 'center', justifyContent: 'center' },

  thermoWrap: { alignItems: 'center', height: 44, justifyContent: 'flex-end' },
  thermoTube: { width: 12, height: 40, borderWidth: 2, borderColor: '#4A0E12', borderRadius: 6, backgroundColor: '#FEEEFC', overflow: 'hidden' },
  thermoFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  thermoBulb: { width: 15, height: 15, borderRadius: 8, backgroundColor: '#FF2E35', borderWidth: 2, borderColor: '#4A0E12', marginTop: -3, zIndex: 2 },

  statusBlock: { gap: 6, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 14, padding: 12 },
  statusBlockNight: { backgroundColor: 'rgba(20,10,10,0.62)' },
  statusHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusTitle: { fontSize: 16, fontWeight: '700', color: '#4A0E12' },
  statusTitleNight: { color: '#FCE4E4' },
  statusLine: { fontSize: 12, color: '#6E6E6E', lineHeight: 17 },
  statusLineNight: { color: '#E8C7C7' },

  banner: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderRadius: 14, padding: 18, minHeight: 90,
  },
  bannerTextWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, marginRight: 10 },
  bannerTxt: { color: '#FEEEFC', fontSize: 14, fontWeight: '600', flex: 1 },
  bannerBtn: { backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 8, paddingVertical: 8, paddingHorizontal: 16 },
  bannerBtnTxt: { color: colors.raspberry, fontSize: 11, fontWeight: '700' },

  tabBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderTopWidth: 1, borderTopColor: GREY_LINE,
    backgroundColor: 'rgba(255,255,255,0.95)',
    paddingVertical: 8, paddingHorizontal: 6,
  },
  tabItem: {
    width: 50, alignItems: 'center', justifyContent: 'center', gap: 2,
    paddingVertical: 6, borderRadius: 16,
  },
  tabItemActive: { backgroundColor: 'rgba(222,124,203,0.16)' },
  tabItemParcours: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: '#A72A8E',
  },
  tabItemParcoursActive: { backgroundColor: colors.raspberry },
  tabTxt: { fontSize: 8, color: '#7A6A6A', fontWeight: '600', textAlign: 'center' },
  tabTxtActive: { color: colors.raspberry },

  toast: {
    position: 'absolute', bottom: 100, alignSelf: 'center',
    backgroundColor: 'rgba(20,20,20,0.85)', borderRadius: 10,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  toastTxt: { color: '#FFF', fontSize: 12, fontWeight: '600' },
});
