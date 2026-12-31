import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { TextInput, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonRond } from '../boutons';

const HAUTEUR_MAX = 104;

interface Props {
  /** Le bouton est posé dans le champ (discussion) ou à côté (pique-nique). */
  dedans: boolean;
  occupe: boolean;
  /** Renvoie faux si le message n'est pas parti : le texte reste alors dans le champ. */
  onEnvoyer: (texte: string) => boolean;
  onEcrit: (ecrit: boolean) => void;
}

export function BarreEcrire({ dedans, occupe, onEnvoyer, onEcrit }: Props) {
  const { text } = useBerryStyle();
  const police = text(17, berryFonts.bouton);
  // Sous 16 points, Safari zoome sur la page quand on touche le champ.
  const taille = Math.max(16, police.fontSize ?? 16);
  const ligne = Math.max(24, police.lineHeight ?? 24);
  const [saisie, setSaisie] = useState('');
  const [hauteur, setHauteur] = useState(0);
  const [actif, setActif] = useState(false);
  // Quitter le champ remet le pied de page : on attend un peu, sinon « Envoyer » bouge sous le doigt.
  const minuteur = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  const envoyer = () => {
    if (!onEnvoyer(saisie)) return;
    setSaisie('');
    setHauteur(0);
  };

  return (
    <View style={styles.barre}>
      <View style={[styles.champ, dedans && styles.champDedans, actif && styles.champActif]}>
        <TextInput
          accessibilityLabel="Ton message"
          value={saisie}
          onChangeText={setSaisie}
          onContentSizeChange={e => setHauteur(e.nativeEvent.contentSize.height)}
          onFocus={() => { clearTimeout(minuteur.current); setActif(true); onEcrit(true); }}
          onBlur={() => { setActif(false); minuteur.current = setTimeout(() => onEcrit(false), 250); }}
          placeholder="Écris ici…"
          placeholderTextColor={c.bloque}
          multiline
          numberOfLines={1}
          style={[police, styles.texte, { fontSize: taille, lineHeight: ligne, height: Math.min(HAUTEUR_MAX, Math.max(ligne, saisie ? hauteur : 0)) }]}
        />
      </View>
      <BoutonRond
        icone="envoyer"
        label="Envoyer"
        disabled={occupe}
        onPress={envoyer}
        style={dedans && styles.boutonDedans}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  barre: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  champ: {
    flex: 1, minHeight: 58, justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 20,
    borderRadius: 29, borderWidth: 2.5, borderColor: '#F0B6C9', backgroundColor: c.papier,
  },
  champActif: { borderColor: c.titre },
  champDedans: { paddingRight: 64 },
  texte: { color: c.texte, padding: 0, margin: 0, textAlignVertical: 'top', ...(Platform.OS === 'web' && { outlineStyle: 'none' as any }) },
  boutonDedans: { position: 'absolute', right: 6, bottom: 4, width: 48, height: 50, minHeight: 50 },
});
