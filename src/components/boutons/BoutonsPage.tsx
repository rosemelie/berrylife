import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BoutonPrincipal, BoutonSecondaire } from './BoutonPrincipal';

interface Bouton { label: string; onPress: () => void }

/** Les boutons du bas, toujours à la même place. Seul, le bouton rouge prend toute la ligne : il reste sous le doigt. */
export function BoutonsPage({ gauche, droite, style }: { gauche?: Bouton; droite: Bouton; style?: StyleProp<ViewStyle> }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.boutons, { paddingBottom: bottom + 14 }, style]}>
      {gauche && <BoutonSecondaire {...gauche} style={styles.gauche} />}
      <BoutonPrincipal {...droite} style={gauche ? styles.droite : styles.seul} />
    </View>
  );
}

const styles = StyleSheet.create({
  boutons: { width: '100%', maxWidth: 528, alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingHorizontal: 14, paddingTop: 10 },
  gauche: { flexGrow: 1, flexBasis: 104 },
  droite: { flexGrow: 1.6, flexBasis: 168 },
  seul: { flexGrow: 1 },
});
