import React from 'react';
import { StyleSheet } from 'react-native';
import { View } from '../nuit/rn';
import { colors, radius, spacing } from '../theme';
import { BerryText } from './BerryText';
import { getBonbonStade, STADE_EMOJI, STADE_COLOR, BONBON_WORDS } from '../data/bonbonStades';
import { useStore } from '../store/useStore';

interface Props {
  current: number;
  max: number;
}

export function BonbonJauge({ current, max }: Props) {
  const hideIfLow = useStore((s) => s.hideIfLow);
  const vocabulary = useStore((s) => s.bonbonVocabulary);
  const words = BONBON_WORDS[vocabulary];
  const ratio = Math.max(0, Math.min(current / max, 1));
  const stade = getBonbonStade(current, max);
  const showAlert = ratio <= 0.25;
  // "Masquer si trop bas" (Paramètres) — cache le chiffre exact les jours difficiles
  const masked = hideIfLow && showAlert;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <BerryText variant="bodyBold">{STADE_EMOJI[stade]} {words.jar}</BerryText>
        {masked ? (
          <BerryText variant="caption">Prends soin de toi 💜</BerryText>
        ) : (
          <BerryText variant="caption">{current}/{max} {words.plural}</BerryText>
        )}
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: `${ratio * 100}%` as any,
              backgroundColor: STADE_COLOR[stade],
            },
          ]}
        />
      </View>

      {showAlert && (
        <BerryText variant="caption" color={colors.cerise} style={styles.alert}>
          ⚠️ Pense à lever le pied et à prioriser tes quêtes importantes !
        </BerryText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 16,
    backgroundColor: colors.chantilly,
    borderRadius: radius.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.textMuted,
  },
  fill: {
    height: '100%',
    borderRadius: radius.full,
  },
  alert: {
    marginTop: spacing.xs,
  },
});
