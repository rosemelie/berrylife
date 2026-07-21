import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing, fonts } from '../theme';
import {
  GARDEN_PLANTS, GARDEN_PLOT_COUNT, GARDEN_MILESTONES,
  findSpecies, getInstanceStage, getGardenMilestone, gardenLevel,
} from '../data/gardenPlants';

// Jardin — déplacé dans l'Accueil, retiré de la Safe Place (décision cahier des
// charges). Chaque plante plantée sur un des 8 emplacements a sa propre
// progression ; les quêtes alimentent une réserve commune de points de
// croissance, distribuée ensuite en arrosant une plante précise (voir
// useStore : growthPool / totalHarvests / plantedInstances).
//
// Scindé en deux composants : GardenGreenhouse (serre interactive, seule affichée
// en zone visuelle principale d'Accueil) et GardenProgress (barre de progression +
// paliers, affichée sur l'onglet Parcours) — auparavant un seul bloc.
export function GardenGreenhouse() {
  const {
    userName, gardenName, setGardenName, gardenEffectsEnabled, toggle,
    growthPool, totalHarvests, plantedInstances, plantSeed, waterPlant, harvestPlant,
  } = useStore();
  const th = useTheme();

  const [gardenSettingsOpen, setGardenSettingsOpen] = useState(false);
  const [gardenNameInput, setGardenNameInput] = useState(gardenName);
  const [seedModalPlot, setSeedModalPlot] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<any>(null);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (msg: string) => {
    clearTimeout(toastTimer.current);
    setToastMsg(msg);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2200);
  };

  const level = gardenLevel(totalHarvests);
  const hasButterfly = plantedInstances.some(i => getInstanceStage(findSpecies(i.speciesId), i.energy) >= 2);

  const instanceAt = (plotId: number) => plantedInstances.find(i => i.plotId === plotId) ?? null;

  const onPlotPress = (plotId: number) => {
    const instance = instanceAt(plotId);
    if (!instance) { setSeedModalPlot(plotId); return; }
    const species = findSpecies(instance.speciesId);
    const stage = getInstanceStage(species, instance.energy);
    if (stage >= 4) {
      if (harvestPlant(plotId)) showToast(`🌾 ${species.name} récoltée !`);
      return;
    }
    const before = stage;
    const watered = waterPlant(plotId);
    if (!watered) { showToast('Pas assez de points 💧 — complète une quête d’abord'); return; }
    const after = getInstanceStage(species, instanceAt(plotId)!.energy);
    if (after > before) {
      const names = ['Graine', 'Pousse', 'Floraison', 'Récolte', 'Verger'];
      showToast(`🌱 ${species.name} passe au stade ${names[after]} !`);
    } else {
      showToast(`💧 ${species.name} arrosée`);
    }
  };

  const plantChosenSeed = (speciesId: string) => {
    if (seedModalPlot === null) return;
    plantSeed(seedModalPlot, speciesId);
    setSeedModalPlot(null);
    showToast('🌱 Graine plantée !');
  };

  return (
    <View>
      <View style={[s.greenhouse, { borderColor: th.dark ? '#2D1D58' : '#8FCD60' }]}>
        <LinearGradient
          colors={th.dark ? ['#1B1236', '#1B1236'] : ['#D9EEC9', '#D9EEC9', '#CCE8B7']}
          locations={[0, 0.35, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={{ zIndex: 1 }}>
          <View style={s.headerRow}>
            <Text style={[s.headerTitle, { color: th.textMain, fontFamily: th.heading }]}>🌱 Mon Jardin</Text>
            <View style={s.headerBadges}>
              <View style={s.poolBadge}>
                <Text style={s.poolBadgeTxt}>💧 {growthPool}</Text>
              </View>
              <View style={s.levelBadge}>
                <Text style={s.levelBadgeTxt}>{level}</Text>
              </View>
            </View>
          </View>

          <View style={s.skyDecoRow}>
            <Text style={s.skyDecoEmoji}>☀️</Text>
            <Text style={[s.skyDecoEmoji, { fontSize: 16 }]}>☁️</Text>
            <Text style={s.skyDecoEmoji}>🐝</Text>
          </View>
          {hasButterfly && (
            <View style={s.butterflies}>
              <Text style={{ fontSize: 18 }}>🦋</Text>
              <Text style={{ fontSize: 14 }}>🦋</Text>
              <Text style={{ fontSize: 20 }}>🦋</Text>
            </View>
          )}

          <View style={s.plantsGrid}>
            {Array.from({ length: GARDEN_PLOT_COUNT }).map((_, plotId) => {
              const instance = instanceAt(plotId);
              if (!instance) {
                return (
                  <TouchableOpacity key={plotId} style={s.plotSlotEmpty} onPress={() => onPlotPress(plotId)} activeOpacity={0.8}>
                    <View style={s.plotPlus}><Text style={s.plotPlusTxt}>+</Text></View>
                    <Text style={s.plantName}>Planter</Text>
                  </TouchableOpacity>
                );
              }
              const species = findSpecies(instance.speciesId);
              const stage = getInstanceStage(species, instance.energy);
              const ripe = stage >= 4;
              return (
                <TouchableOpacity
                  key={plotId}
                  style={[s.plantSlot, ripe && s.plantSlotRipe]}
                  onPress={() => onPlotPress(plotId)}
                  activeOpacity={0.8}
                >
                  <View style={s.plantBed}>
                    <Text style={s.plantEmoji}>{species.stages[stage]}</Text>
                  </View>
                  <Text style={s.plantName}>{species.name}</Text>
                  <View style={s.stageDots}>
                    {species.stages.map((_, i) => (
                      <View key={i} style={[s.dot, i <= stage && s.dotFilled]} />
                    ))}
                  </View>
                  {ripe && <Text style={s.harvestHint}>Récolter 🌾</Text>}
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={s.gardenFooterRow}>
            <TouchableOpacity
              style={s.gardenUtilBtn}
              onPress={() => { setGardenNameInput(gardenName); setGardenSettingsOpen(true); }}
              activeOpacity={0.7}
            >
              <Ionicons name="settings-outline" size={15} color="#77C23D" />
            </TouchableOpacity>
            <View style={s.gardenNameBadge}>
              <Text style={s.gardenNameBadgeTxt}>jardin de{'\n'}{gardenName || userName || 'toi'}</Text>
            </View>
          </View>

          {gardenSettingsOpen && (
            <View style={s.gardenSettingsOverlay}>
              <Text style={s.gardenSettingsTitle}>⚙️ Paramètres du jardin</Text>
              <Text style={s.gardenSettingsLabel}>Nom de ton jardin</Text>
              <TextInput
                style={s.gardenSettingsInput}
                value={gardenNameInput}
                onChangeText={setGardenNameInput}
                placeholder={userName || 'toi'}
                placeholderTextColor="#8FCD60"
                onBlur={() => setGardenName(gardenNameInput.trim())}
              />
              <TouchableOpacity style={s.gardenSettingsToggleRow} onPress={() => toggle('gardenEffectsEnabled')} activeOpacity={0.8}>
                <Text style={s.gardenSettingsToggleLbl}>Petits effets rigolos 🐞✋💧</Text>
                <View style={[s.gardenTog, gardenEffectsEnabled && s.gardenTogOn]}>
                  <View style={[s.gardenTogDot, gardenEffectsEnabled && s.gardenTogDotOn]} />
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                style={s.gardenSettingsCloseBtn}
                onPress={() => { setGardenName(gardenNameInput.trim()); setGardenSettingsOpen(false); }}
                activeOpacity={0.85}
              >
                <Text style={s.gardenSettingsCloseBtnTxt}>OK</Text>
              </TouchableOpacity>
            </View>
          )}

          {toastMsg && (
            <View style={s.toast} pointerEvents="none">
              <Text style={s.toastTxt}>{toastMsg}</Text>
            </View>
          )}
        </View>
      </View>

      <Modal visible={seedModalPlot !== null} transparent animationType="slide" onRequestClose={() => setSeedModalPlot(null)}>
        <TouchableOpacity style={s.modalOverlay} activeOpacity={1} onPress={() => setSeedModalPlot(null)}>
          <TouchableOpacity style={s.modalSheet} activeOpacity={1} onPress={(e) => e.stopPropagation()}>
            <Text style={s.modalTitle}>🌱 Choisir une graine</Text>
            <ScrollView style={{ maxHeight: 360 }}>
              {GARDEN_PLANTS.map(species => {
                const unlocked = species.unlockLevel <= level;
                return (
                  <TouchableOpacity
                    key={species.id}
                    style={[s.seedOpt, !unlocked && s.seedOptLocked]}
                    activeOpacity={0.8}
                    onPress={() => unlocked ? plantChosenSeed(species.id) : showToast(`Débloqué au niveau ${species.unlockLevel} 🌱`)}
                  >
                    <Text style={s.seedOptEmoji}>{species.stages[4]}</Text>
                    <Text style={s.seedOptName}>{species.name}</Text>
                    {!unlocked && <Text style={s.seedOptLvl}>🔒 niveau {species.unlockLevel}</Text>}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={s.modalClose} onPress={() => setSeedModalPlot(null)} activeOpacity={0.85}>
              <Text style={s.modalCloseTxt}>Annuler</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

// Progression du jardin — paliers basés sur totalHarvests, pas sur un total de quêtes.
// Affichée sur l'onglet Parcours (retirée d'Accueil, qui ne garde que la serre interactive).
export function GardenProgress() {
  const { totalHarvests } = useStore();
  const th = useTheme();

  const milestone = getGardenMilestone(totalHarvests);
  const milestoneIdx = GARDEN_MILESTONES.findIndex(m => m.n === milestone.n);
  const nextMilestone = GARDEN_MILESTONES[Math.min(milestoneIdx + 1, GARDEN_MILESTONES.length - 1)];
  const isMaxMilestone = milestoneIdx === GARDEN_MILESTONES.length - 1;
  const progressPct = isMaxMilestone ? 100 : Math.round(
    Math.min(100, Math.max(0, ((totalHarvests - milestone.q) / (nextMilestone.q - milestone.q)) * 100))
  );

  return (
    <View>
      <View style={[s.progressCard, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
        <View style={s.progressHeaderRow}>
          <Text style={s.progressHeaderEmoji}>{milestone.e}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[s.progressHeaderName, { color: th.textMain, fontFamily: th.heading }]}>{milestone.n}</Text>
            <Text style={[s.progressHeaderSub, { color: th.textSub }]}>{totalHarvests} récolte{totalHarvests !== 1 ? 's' : ''} au total</Text>
          </View>
        </View>
        <View style={s.progressBarTrack}>
          <View style={[s.progressBarFill, { width: `${progressPct}%` as any }]} />
          <Text style={s.progressBarLabel}>{progressPct}%</Text>
        </View>
        {!isMaxMilestone && (
          <Text style={[s.progressNextHint, { color: th.textSub }]}>
            Encore {nextMilestone.q - totalHarvests} récolte{nextMilestone.q - totalHarvests !== 1 ? 's' : ''} avant « {nextMilestone.n} » {nextMilestone.e}
          </Text>
        )}
      </View>

      <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading, marginLeft: 4 }]}>🏆 Paliers du jardin</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 4 }}>
        {GARDEN_MILESTONES.map(ms => {
          const reached = totalHarvests >= ms.q;
          return (
            <View key={ms.n} style={[s.msChip, { backgroundColor: th.cardBg, borderColor: th.cardBorder }, reached && s.msChipDone]}>
              <Text style={{ fontSize: 22 }}>{ms.e}</Text>
              <Text style={[s.msChipName, { fontFamily: th.bodyBold, color: th.textSub }, reached && { color: '#DE7CCB' }]}>{ms.n}</Text>
              <Text style={[s.msChipReq, { fontFamily: th.body }]}>{ms.r}</Text>
              {reached && <Text style={{ fontSize: 10, color: '#DE7CCB', fontWeight: '700' }}>✓</Text>}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  cardTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.chocolateKisses, marginBottom: 6 },

  greenhouse: { borderRadius: 22, padding: 16, borderWidth: 2, marginBottom: 12, overflow: 'hidden' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  headerTitle: { fontSize: 16 },
  headerBadges: { flexDirection: 'row', gap: 6 },
  poolBadge: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1.5, borderColor: '#8FCD60' },
  poolBadgeTxt: { fontFamily: fonts.heading, fontSize: 12, color: '#5ab830' },
  levelBadge: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1.5, borderColor: '#8FCD60', minWidth: 30, alignItems: 'center' },
  levelBadgeTxt: { fontFamily: fonts.heading, fontSize: 12, color: '#A72A8E' },

  skyDecoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  skyDecoEmoji: { fontSize: 20 },
  butterflies: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', marginBottom: 6 },

  plantsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  plotSlotEmpty: { width: '22%', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: 14, padding: 8, alignItems: 'center', borderWidth: 1.5, borderColor: '#77C23D', borderStyle: 'dashed' },
  plotPlus: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  plotPlusTxt: { fontSize: 16, color: '#5ab830', fontWeight: '700' },
  plantSlot: { width: '22%', backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 14, padding: 8, alignItems: 'center', borderWidth: 1.5, borderColor: 'rgba(139,107,71,0.35)' },
  plantSlotRipe: { borderColor: '#DE7CCB', borderWidth: 2.5, backgroundColor: 'rgba(255,255,255,0.85)' },
  plantBed: { width: 44, height: 40, borderRadius: 8, backgroundColor: '#83216F', alignItems: 'center', justifyContent: 'center', marginBottom: 4, borderWidth: 2, borderColor: '#5E1750' },
  plantEmoji: { fontSize: 22 },
  plantName: { fontSize: 9, fontWeight: '700', color: colors.chocolateKisses, marginBottom: 4 },
  stageDots: { flexDirection: 'row', gap: 2 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#CCE8B7' },
  dotFilled: { backgroundColor: '#77C23D' },
  harvestHint: { fontSize: 8, fontWeight: '700', color: '#DE7CCB', marginTop: 2 },

  gardenFooterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 14 },
  gardenUtilBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.7)', alignItems: 'center', justifyContent: 'center' },
  gardenNameBadge: { backgroundColor: '#F9B0F0', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, transform: [{ rotate: '-3deg' }] },
  gardenNameBadgeTxt: { fontSize: 11, fontWeight: '700', color: '#FEEEFC', textAlign: 'center', lineHeight: 14 },

  gardenSettingsOverlay: {
    position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, zIndex: 5,
    backgroundColor: 'rgba(255,255,255,0.97)', borderRadius: 18, padding: 18, justifyContent: 'center',
  },
  gardenSettingsTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.chocolateKisses, marginBottom: 14, textAlign: 'center' },
  gardenSettingsLabel: { fontSize: 12, fontWeight: '700', color: '#77C23D', marginBottom: 6 },
  gardenSettingsInput: { borderWidth: 1.5, borderColor: '#A8D883', borderRadius: 12, padding: 10, fontSize: 13, marginBottom: 16, backgroundColor: '#FEEEFC', color: colors.chocolateKisses },
  gardenSettingsToggleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  gardenSettingsToggleLbl: { fontSize: 12, fontWeight: '600', color: colors.chocolateKisses, flex: 1, marginRight: 10 },
  gardenTog: { width: 42, height: 24, borderRadius: 12, backgroundColor: '#D9EEC9', padding: 2, justifyContent: 'center' },
  gardenTogOn: { backgroundColor: '#77C23D' },
  gardenTogDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#FEEEFC' },
  gardenTogDotOn: { transform: [{ translateX: 18 }] },
  gardenSettingsCloseBtn: { backgroundColor: '#77C23D', borderRadius: 12, paddingVertical: 10, alignItems: 'center' },
  gardenSettingsCloseBtnTxt: { color: '#FEEEFC', fontWeight: '700', fontSize: 13 },

  toast: {
    position: 'absolute', left: 12, right: 12, bottom: 8, alignItems: 'center',
    backgroundColor: 'rgba(70,21,28,0.92)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 12,
  },
  toastTxt: { color: '#FBDE9C', fontSize: 11, fontWeight: '700', textAlign: 'center' },

  progressCard: { borderRadius: 20, padding: 16, marginBottom: 12, borderWidth: 1.5 },
  progressHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  progressHeaderEmoji: { fontSize: 34 },
  progressHeaderName: { fontSize: 16 },
  progressHeaderSub: { fontSize: 11, marginTop: 1 },
  progressBarTrack: { height: 24, borderRadius: 12, backgroundColor: '#FDE1F9', overflow: 'hidden', justifyContent: 'center', marginBottom: 6 },
  progressBarFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: '#DE7CCB', borderRadius: 12 },
  progressBarLabel: { textAlign: 'center', fontSize: 11, fontWeight: '700', color: colors.chocolateKisses },
  progressNextHint: { textAlign: 'center', fontSize: 11, marginBottom: 4 },

  msChip: { backgroundColor: '#FEEEFC', borderRadius: 16, padding: 12, width: 100, alignItems: 'center', borderWidth: 1.5, borderColor: '#CCE8B7' },
  msChipDone: { backgroundColor: '#F1F9EC', borderColor: '#77C23D' },
  msChipName: { fontSize: 11, fontWeight: '700', color: '#8FCD60', marginTop: 4 },
  msChipReq: { fontSize: 9, color: '#8FCD60', marginTop: 2, textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(30,40,20,0.45)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#F7F0FC', borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 18, maxHeight: '75%' },
  modalTitle: { fontFamily: fonts.heading, fontSize: 16, color: colors.chocolateKisses, marginBottom: 12, textAlign: 'center' },
  seedOpt: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D0E8B8', borderRadius: 14, padding: 12, marginBottom: 8 },
  seedOptLocked: { opacity: 0.45 },
  seedOptEmoji: { fontSize: 24 },
  seedOptName: { flex: 1, fontFamily: fonts.heading, fontSize: 13, color: colors.chocolateKisses },
  seedOptLvl: { fontSize: 10, color: '#9a6a8a' },
  modalClose: { width: '100%', backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D0E8B8', borderRadius: 14, padding: 10, marginTop: 4, alignItems: 'center' },
  modalCloseTxt: { fontFamily: fonts.bodyBold, fontWeight: '700', color: colors.chocolateKisses },
});
