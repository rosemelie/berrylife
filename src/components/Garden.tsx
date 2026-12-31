import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Modal } from 'react-native';
import { View, Text, TouchableOpacity, TextInput, ScrollView } from '../nuit/rn';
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
      <View style={[s.greenhouse, th.dark && s.greenhouseDark]}>
        {/* Ciel → herbe, façon petit diorama plutôt qu'un simple aplat vert */}
        <LinearGradient
          colors={th.dark ? ['#140A24', '#1B1236', '#1B1236'] : ['#CDEEFB', '#E9F6D8', '#CFE9AE']}
          locations={[0, 0.42, 1]}
          style={StyleSheet.absoluteFill}
        />
        {!th.dark && (
          <>
            {/* Halo de soleil — deux cercles superposés pour un effet de lueur douce */}
            <View style={s.sunGlowOuter} pointerEvents="none" />
            <View style={s.sunGlowInner} pointerEvents="none" />
            <Text style={[s.skyDeco, s.cloud1]} pointerEvents="none">☁️</Text>
            <Text style={[s.skyDeco, s.beeDeco]} pointerEvents="none">🐝</Text>
          </>
        )}

        <View style={{ zIndex: 1 }}>
          <View style={s.headerRow}>
            <View style={[s.titleChip, th.dark && s.titleChipDark]}>
              <Text style={[s.headerTitle, { color: th.dark ? th.textMain : '#3D6B1F', fontFamily: th.heading }]}>🌱 Mon Jardin</Text>
            </View>
            <View style={s.headerBadges}>
              <View style={s.poolBadge}>
                <Text style={s.poolBadgeTxt}>💧 {growthPool}</Text>
              </View>
              <View style={s.levelBadge}>
                <Text style={s.levelBadgeTxt}>{level}</Text>
              </View>
            </View>
          </View>

          {hasButterfly && (
            <View style={s.butterflies}>
              <Text style={{ fontSize: 18 }}>🦋</Text>
              <Text style={{ fontSize: 14 }}>🦋</Text>
              <Text style={{ fontSize: 20 }}>🦋</Text>
            </View>
          )}

          {/* Un seul parterre de terre continu (plate-bande) plutôt que des pots
              individuels flottants — chaque emplacement n'est qu'une zone tactile
              transparente posée dessus, avec juste un petit monticule sous la plante. */}
          <View style={s.soilBed}>
            <LinearGradient colors={['#A9754A', '#8B5E3C', '#6E4527']} locations={[0, 0.55, 1]} style={StyleSheet.absoluteFill} />
            <View style={s.soilFurrow1} />
            <View style={s.soilFurrow2} />
            <View style={s.plantsGrid}>
              {Array.from({ length: GARDEN_PLOT_COUNT }).map((_, plotId) => {
                const instance = instanceAt(plotId);
                if (!instance) {
                  return (
                    <TouchableOpacity key={plotId} style={s.plotSlotEmpty} onPress={() => onPlotPress(plotId)} activeOpacity={0.8}>
                      <View style={s.plotMound}>
                        <Text style={s.plotSprout}>🌱</Text>
                      </View>
                      <Text style={s.plantNameOnSoil}>Planter</Text>
                    </TouchableOpacity>
                  );
                }
                const species = findSpecies(instance.speciesId);
                const stage = getInstanceStage(species, instance.energy);
                const ripe = stage >= 4;
                return (
                  <TouchableOpacity
                    key={plotId}
                    style={s.plantSlot}
                    onPress={() => onPlotPress(plotId)}
                    activeOpacity={0.8}
                  >
                    <View style={[s.plantMound, ripe && s.plantMoundRipe]}>
                      <Text style={s.plantEmoji}>{species.stages[stage]}</Text>
                    </View>
                    <Text style={s.plantNameOnSoil}>{species.name}</Text>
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
          </View>

          {/* Petite clôture + brins d'herbe — sépare la plate-bande du reste de la pelouse,
              plutôt qu'une bande d'herbe vide sans détail. */}
          <View style={s.fenceRow} pointerEvents="none">
            {Array.from({ length: 7 }).map((_, i) => (
              <View key={i} style={s.fencePost}><View style={s.fencePostCap} /></View>
            ))}
          </View>
          <View style={s.grassTuftsRow} pointerEvents="none">
            <Text style={s.grassTuft}>🌾</Text>
            <Text style={s.grassTuft}>🍀</Text>
            <Text style={s.grassTuft}>🌼</Text>
            <Text style={s.grassTuft}>🌾</Text>
          </View>

          <View style={s.gardenFooterRow}>
            <TouchableOpacity
              style={s.gardenUtilBtn} hitSlop={10}
              accessibilityRole="button" accessibilityLabel="Réglages du jardin"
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

  // Diorama façon petit jeu mignon : contours francs, couleurs saturées, décor de scène
  // (soleil, nuages, abeille) plutôt qu'un simple aplat vert plat.
  greenhouse: {
    borderRadius: 26, padding: 16, paddingTop: 14, borderWidth: 3, borderColor: '#3D6B1F',
    marginBottom: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 5 }, elevation: 6,
  },
  greenhouseDark: { borderColor: '#402A7E' },

  // Décalé sous la rangée d'en-tête (pas dans le coin haut-droite : les icônes globales
  // overstimulé/boutique/réglages de l'app, toujours au-dessus de tous les écrans, y flottent).
  sunGlowOuter: { position: 'absolute', top: 48, right: -16, width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(248,203,98,0.35)' },
  sunGlowInner: { position: 'absolute', top: 60, right: 4, width: 36, height: 36, borderRadius: 18, backgroundColor: '#FBDE6E', borderWidth: 2, borderColor: '#F5AE0A' },
  // Positionnées dans l'espace visible entre la pastille de titre et les badges
  // (voir headerRow, justify-content: space-between) — pas derrière eux.
  skyDeco: { position: 'absolute' },
  cloud1: { top: 10, left: '40%', fontSize: 20 },
  beeDeco: { top: 30, left: '52%', fontSize: 14, opacity: 0.9 },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  titleChip: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 2, borderColor: '#8FCD60' },
  titleChipDark: { backgroundColor: '#2D1D58', borderColor: '#402A7E' },
  headerTitle: { fontSize: 15 },
  headerBadges: { flexDirection: 'row', gap: 6 },
  poolBadge: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 2, borderColor: '#8FCD60', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  poolBadgeTxt: { fontFamily: fonts.heading, fontSize: 12, color: '#5ab830' },
  levelBadge: { backgroundColor: '#FEEEFC', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 2, borderColor: '#8FCD60', minWidth: 32, alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
  levelBadgeTxt: { fontFamily: fonts.heading, fontSize: 12, color: '#A72A8E' },

  butterflies: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', marginBottom: 6 },

  // Un seul parterre de terre continu sous toutes les plantes (plate-bande), plutôt que
  // des pots individuels flottants sur l'herbe — chaque plante repose sur un petit
  // monticule creusé dans la même terre, comme une vraie planche de jardin.
  soilBed: {
    backgroundColor: '#9C6B42', borderRadius: 18, borderWidth: 2, borderColor: '#6E4527',
    padding: 10, paddingTop: 12, overflow: 'hidden', position: 'relative',
  },
  soilFurrow1: { position: 'absolute', left: 10, right: 10, top: '38%', height: 3, borderRadius: 2, backgroundColor: 'rgba(94,62,34,0.35)' },
  soilFurrow2: { position: 'absolute', left: 10, right: 10, top: '72%', height: 3, borderRadius: 2, backgroundColor: 'rgba(94,62,34,0.35)' },

  plantsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  plotSlotEmpty: { width: '22%', aspectRatio: 0.86, alignItems: 'center', justifyContent: 'center' },
  plotMound: {
    width: 42, height: 20, borderRadius: 12, backgroundColor: '#7A4E2C', borderWidth: 1.5, borderColor: '#5E3E22',
    alignItems: 'center', justifyContent: 'center', marginBottom: 4,
  },
  plotSprout: { fontSize: 14, opacity: 0.8 },
  plantSlot: { width: '22%', aspectRatio: 0.86, alignItems: 'center', justifyContent: 'center' },
  plantMound: {
    width: 46, height: 22, borderRadius: 13, backgroundColor: '#7A4E2C', borderWidth: 1.5, borderColor: '#5E3E22',
    alignItems: 'center', justifyContent: 'flex-start', marginBottom: 4,
    shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1,
  },
  plantMoundRipe: { borderColor: '#DE7CCB', borderWidth: 2 },
  plantEmoji: { fontSize: 24, marginTop: -14 },
  plantNameOnSoil: { fontSize: 9, fontWeight: '700', color: '#FEEEFC', marginBottom: 3, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },
  stageDots: { flexDirection: 'row', gap: 2 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotFilled: { backgroundColor: '#F1F9EC' },
  harvestHint: { fontSize: 8, fontWeight: '700', color: '#FEEEFC', marginTop: 2, textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 },

  fenceRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 6, marginTop: 10 },
  fencePost: { width: 5, height: 16, borderRadius: 2, backgroundColor: '#C99A63', borderWidth: 1, borderColor: '#8B5E3C' },
  fencePostCap: { position: 'absolute', top: -4, left: -1.5, width: 8, height: 5, borderRadius: 2, backgroundColor: '#C99A63', borderWidth: 1, borderColor: '#8B5E3C' },
  grassTuftsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 4 },
  grassTuft: { fontSize: 13, opacity: 0.85 },

  gardenFooterRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 14 },
  gardenUtilBtn: {
    width: 28, height: 28, borderRadius: 14, backgroundColor: '#FEEEFC', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#8FCD60', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  gardenNameBadge: {
    backgroundColor: '#F9B0F0', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 2, borderColor: '#DE7CCB',
    transform: [{ rotate: '-3deg' }], shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 4, shadowOffset: { width: 0, height: 3 }, elevation: 3,
  },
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
