import React from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, View } from '../../nuit/rn';
import { changerMode } from '../VoileMode';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { useTexteEntree } from '../../hooks/useTexteEntree';
import { berryFonts, berryPalettes, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, ReponseSecondaire } from '../boutons';
import { Fenetre } from './Fenetre';

export type ContenuBol = 'soupe' | 'etoiles';

interface Props {
  visible: boolean;
  onFermer: () => void;
  /** Seulement sur la première page. */
  bol?: ContenuBol;
  onBol?: (bol: ContenuBol) => void;
  /** Les options propres à une page. */
  children?: React.ReactNode;
}

export function FenetreReglages({ visible, onFermer, bol, onBol, children }: Props) {
  const store = useStore();
  const { text } = useBerryStyle();
  const t = useTexteEntree();
  const grand = store.textSize === 'L' || store.textSize === 'XL';
  return (
    <Fenetre titre={t.reglages} visible={visible} onFermer={onFermer}>
      <View>
        <Ligne label="Overstimulated" aide={t.overstimulated} actif={store.overstimulatedMode} onChange={changerMode} />
        <Ligne label={t.sansAnimation} actif={store.reduceAnimations} onChange={() => store.toggle('reduceAnimations')} />
        <Ligne label={t.grand} actif={grand} onChange={() => store.setTextSize(grand ? 'M' : 'L')} />
        <Ligne label={t.dyslexie} actif={store.dyslexiaFont} onChange={store.toggleDyslexia} />
      </View>
      {/* Pour qui préfère ne pas voir de nourriture. En Overstimulated, le bol d'étoiles n'est pas encore dessiné. */}
      {onBol && !store.overstimulatedMode && (
        <View style={styles.bol} accessibilityRole="radiogroup" accessibilityLabel={t.dansLeBol}>
          <Text style={[text(17, berryFonts.bouton), styles.titreBol]}>{t.dansLeBol}</Text>
          <ReponseSecondaire label={t.soupe} selected={bol === 'soupe'} onPress={() => onBol('soupe')} style={styles.choix} />
          <ReponseSecondaire label={t.etoiles} selected={bol === 'etoiles'} onPress={() => onBol('etoiles')} style={styles.choix} />
        </View>
      )}
      {children}
      <BoutonPrincipal label={t.ok} onPress={onFermer} />
    </Fenetre>
  );
}

export function Ligne({ label, aide, actif, onChange, sansCouture }: { label: string; aide?: string; actif: boolean; onChange: () => void; sansCouture?: boolean }) {
  const { text } = useBerryStyle();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={aide ? `${label}. ${aide}` : label}
      accessibilityState={{ checked: actif }}
      aria-checked={actif}
      onPress={onChange}
      style={[styles.ligne, sansCouture && { borderBottomWidth: 0 }]}
    >
      <View style={styles.textes}>
        <Text style={[text(17, berryFonts.bouton), { color: c.texte }]}>{label}</Text>
        {!!aide && <Text style={[text(14, berryFonts.bouton), { color: c.secondaire }]}>{aide}</Text>}
      </View>
      <View style={[styles.rail, actif && styles.railActif]}><View style={styles.rond} /></View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ligne: {
    minHeight: 54, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA',
  },
  textes: { flex: 1 },
  rail: { width: 54, height: 32, borderRadius: 16, padding: 3, alignItems: 'flex-start', backgroundColor: berryPalettes.decor.switchOff },
  railActif: { alignItems: 'flex-end', backgroundColor: berryPalettes.decor.switchOn },
  rond: { width: 26, height: 26, borderRadius: 13, backgroundColor: c.blanc },
  bol: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  titreBol: { width: '100%', color: c.texte },
  choix: { flexGrow: 1, flexBasis: 110 },
});
