import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Defs, ClipPath } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { getBonbonStade, STADE_LABEL } from '../data/bonbonStades';

// Jauges séparées physique / douleur (cahier des charges, section Bonbonnière — option).
// La jauge "mentale" n'est pas un état distinct : c'est la bonbonnière elle-même
// (bonbonsCurrent/bonbonsMax), affichée en bocal plutôt qu'en pot d'étoiles — pas de
// check-in indépendant à saisir, elle suit ce que fait déjà le test énergétique.
// Visuel repris du mockup validé (bocal / cœur / thermomètre) — voir "jauges_triple.html".
const HEART_PATH = 'M50 85 C20 65 0 45 0 25 C0 8 14 0 27 0 C38 0 47 6 50 15 C53 6 62 0 73 0 C86 0 100 8 100 25 C100 45 80 65 50 85 Z';

function painLabel(v: number) {
  if (v <= 2) return 'Aucune';
  if (v <= 4) return 'Légère';
  if (v <= 6) return 'Gênante';
  if (v <= 8) return 'Forte';
  return 'Intense';
}

function Stepper({ value, onChange, tint, borderColor }: { value: number; onChange: (v: number) => void; tint: string; borderColor: string }) {
  return (
    <View style={s.stepperRow}>
      <TouchableOpacity style={[s.stepBtn, { borderColor }]} onPress={() => onChange(value - 1)} activeOpacity={0.7} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Text style={[s.stepBtnTxt, { color: tint }]}>−</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[s.stepBtn, { borderColor }]} onPress={() => onChange(value + 1)} activeOpacity={0.7} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
        <Text style={[s.stepBtnTxt, { color: tint }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

export function EnergyGauges() {
  const { bonbonsCurrent, bonbonsMax, energyPhysical, energyPain, setEnergyGauge } = useStore();
  const th = useTheme();

  const mentalRatio = bonbonsMax > 0 ? Math.min(bonbonsCurrent / bonbonsMax, 1) : 0;
  const mentalStade = getBonbonStade(bonbonsCurrent, bonbonsMax);
  const physStade = getBonbonStade(energyPhysical, 10);
  const heartFillH = energyPhysical * 8.5;

  let hint = "Ajuste les jauges pour voir comment elles réagissent 💜";
  if (energyPhysical <= 3 && mentalRatio >= 0.6) {
    hint = "💜 Ton esprit est clair mais ton corps est à plat — privilégie des quêtes qui demandent peu d'effort physique aujourd'hui.";
  } else if (energyPain >= 7) {
    hint = "🩹 La douleur est forte aujourd'hui — repose-toi, aucune quête n'est obligatoire.";
  }

  return (
    <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
      <Text style={[s.title, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(14) }]}>🌡️ Mes jauges</Text>

      <View style={s.row}>
        {/* Mental — bocal, reflète la bonbonnière (pas de valeur indépendante) */}
        <View style={s.col}>
          <Text style={[s.colLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(11) }]}>🧠 Mental</Text>
          <View style={s.jarWrap}>
            <View style={[s.jarLid, { borderColor: th.textMain }]} />
            <View style={[s.jar, { borderColor: th.textMain }]}>
              <LinearGradient colors={['#F9B0F0', '#D558BC']} style={[s.jarFill, { height: `${mentalRatio * 100}%` as any }]} />
            </View>
          </View>
          <Text style={[s.val, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(13) }]}>{bonbonsCurrent}/{bonbonsMax}</Text>
          <Text style={[s.sub, { color: th.textSub, fontSize: th.fs(9) }]}>{STADE_LABEL[mentalStade]}</Text>
          <View style={s.stepperSpacer} />
        </View>

        {/* Physique — cœur */}
        <View style={s.col}>
          <Text style={[s.colLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(11) }]}>💪 Physique</Text>
          <View style={s.heartWrap}>
            <Svg width={48} height={44} viewBox="0 0 100 90">
              <Defs>
                <ClipPath id="heartClip"><Path d={HEART_PATH} /></ClipPath>
              </Defs>
              <Path d={HEART_PATH} fill="#FEEEFC" stroke={th.textMain} strokeWidth={4} />
              <Rect x={0} y={85 - heartFillH} width={100} height={heartFillH} fill="#DE7CCB" clipPath="url(#heartClip)" />
            </Svg>
          </View>
          <Text style={[s.val, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(13) }]}>{energyPhysical}/10</Text>
          <Text style={[s.sub, { color: th.textSub, fontSize: th.fs(9) }]}>{STADE_LABEL[physStade]}</Text>
          <Stepper value={energyPhysical} onChange={(v) => setEnergyGauge('energyPhysical', v)} tint="#DE7CCB" borderColor={th.cardBorder} />
        </View>

        {/* Douleur — thermomètre */}
        <View style={s.col}>
          <Text style={[s.colLabel, { color: th.textMain, fontFamily: th.bodyBold, fontSize: th.fs(11) }]}>🩹 Douleur</Text>
          <View style={s.thermoWrap}>
            <View style={[s.thermoTube, { borderColor: th.textMain }]}>
              <LinearGradient colors={['#F8CB62', '#FF2E35']} style={[s.thermoFill, { height: `${energyPain * 10}%` as any }]} />
            </View>
            <View style={[s.thermoBulb, { borderColor: th.textMain }]} />
          </View>
          <Text style={[s.val, { color: th.textMain, fontFamily: th.heading, fontSize: th.fs(13) }]}>{energyPain}/10</Text>
          <Text style={[s.sub, { color: th.textSub, fontSize: th.fs(9) }]}>{painLabel(energyPain)}</Text>
          <Stepper value={energyPain} onChange={(v) => setEnergyGauge('energyPain', v)} tint="#FF2E35" borderColor={th.cardBorder} />
        </View>
      </View>

      <Text style={[s.hint, { color: th.textSub, fontFamily: th.body, fontSize: th.fs(10) }]}>{hint}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    marginHorizontal: 16,
    marginTop: 10,
  },
  title: { textAlign: 'center', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  col: { flex: 1, alignItems: 'center', gap: 4 },
  colLabel: { marginBottom: 2 },

  jarWrap: { alignItems: 'center', height: 52, justifyContent: 'flex-end' },
  jarLid: { width: 28, height: 8, backgroundColor: '#F8CB62', borderWidth: 2, borderRadius: 4, marginBottom: -2, zIndex: 2 },
  jar: { width: 42, height: 48, borderWidth: 2.5, borderTopLeftRadius: 6, borderTopRightRadius: 6, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, backgroundColor: '#FEEEFC', overflow: 'hidden' },
  jarFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },

  heartWrap: { height: 52, alignItems: 'center', justifyContent: 'center' },

  thermoWrap: { alignItems: 'center', height: 52, justifyContent: 'flex-end' },
  thermoTube: { width: 14, height: 48, borderWidth: 2.5, borderRadius: 7, backgroundColor: '#FEEEFC', overflow: 'hidden' },
  thermoFill: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  thermoBulb: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#FF2E35', borderWidth: 2.5, marginTop: -4, zIndex: 2 },

  val: {},
  sub: {},

  stepperRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  stepperSpacer: { height: 22, marginTop: 4 },
  stepBtn: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  stepBtnTxt: { fontSize: 14, fontWeight: '700', lineHeight: 16 },

  hint: { textAlign: 'center', marginTop: 10, lineHeight: 15 },
});
