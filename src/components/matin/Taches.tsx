import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, TextInput, View } from '../../nuit/rn';
import { cle, coutDe, deviner, Tache, TAILLES } from '../../data/taches';
import { useStore } from '../../store/useStore';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, LienDiscret } from '../boutons';
import { useMotBonbon } from '../quetes/bonbons';

/** Après le bocal : ce que la personne a à faire. L'appli range et découpe. */
export function Taches({ finir }: { finir: (taches: Tache[]) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { top, bottom } = useSafeAreaInsets();
  const { aReprendre, habitudes } = useStore();
  // Ce qui n'était pas fini est déjà là : on l'enlève d'une croix si ça ne compte plus.
  const [taches, setTaches] = useState<Tache[]>(aReprendre);
  const [nom, setNom] = useState('');
  // `null` : pas touché, l'appli devine d'après les mots.
  const [tailleChoisie, setTaille] = useState<Tache['taille'] | null>(null);
  const [presseChoisi, setPresse] = useState<boolean | null>(null);
  const devine = deviner(nom, habitudes);
  const taille = tailleChoisie ?? devine.taille;
  const presse = presseChoisi ?? devine.presse;
  const souvent = Object.values(habitudes).filter(h => h.fois >= 2 && !taches.some(t => cle(t.nom) === cle(h.nom))).sort((a, b) => b.fois - a.fois).slice(0, 4);

  const saisie: Tache | null = nom.trim() ? { nom: nom.trim(), taille, presse } : null;
  const ajouter = () => {
    if (!saisie) return;
    setTaches(l => [...l, saisie]);
    setNom(''); setTaille(null); setPresse(null);
  };
  const choix = (label: string, sous: string, coche: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="radio" accessibilityLabel={`${label}, ${sous}`} accessibilityState={{ checked: coche }} aria-checked={coche} onPress={onPress} style={[styles.choix, styles.reponse, coche && styles.choisi]}>
      <Text style={[text(15, berryFonts.bouton), styles.centre, { color: coche ? c.blanc : c.texte }]}>{label}</Text>
      <Text style={[text(12, berryFonts.bouton), styles.centre, { color: coche ? c.blanc : c.aide }]}>{sous}</Text>
    </Pressable>
  );

  return (
    <View style={styles.page}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.contenu, { paddingTop: top + 24 }]}>
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>Qu’as-tu à faire aujourd’hui ?</Text>
        <Text style={[text(15, berryFonts.bouton), styles.aide]}>Une chose à la fois. Je les mets en ordre et je les découpe.</Text>

        {taches.map((t, i) => (
          <View key={`${i}-${t.nom}`} style={styles.ligne}>
            <View style={styles.nom}>
              <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{t.presse ? '❗ ' : ''}{t.nom}</Text>
              {!!t.reports && <Text style={[text(13, berryFonts.bouton), { color: c.aide }]}>{t.reports === 1 ? 'Pas finie la dernière fois' : `Attend depuis ${t.reports} jours`}</Text>}
            </View>
            <Text style={[text(13, berryFonts.bouton), { color: c.aide }]}>{mot(coutDe(t))}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Enlever ${t.nom}`} onPress={() => setTaches(l => l.filter((_, j) => j !== i))} style={styles.enlever}>
              <Text style={[text(18, berryFonts.titre), { color: c.titre }]}>×</Text>
            </Pressable>
          </View>
        ))}

        {!!souvent.length && (
          <View style={styles.rangee}>
            {souvent.map(h => (
              <Pressable key={h.nom} accessibilityRole="button" accessibilityLabel={`Ajouter ${h.nom}`} onPress={() => setTaches(l => [...l, { nom: h.nom, taille: h.taille, presse: false }])} style={styles.choix}>
                <Text style={[text(14, berryFonts.bouton), { color: c.texte }]}>+ {h.nom}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.carte}>
          <TextInput value={nom} onChangeText={setNom} onSubmitEditing={ajouter} returnKeyType="done" maxLength={80} accessibilityLabel="Ma tâche"
            placeholder="Par exemple : finir mon dessin" placeholderTextColor="#B98A98" style={[text(17, berryFonts.bouton), styles.saisie]} />
          <Text style={[text(15, berryFonts.titre), styles.question]}>Ça te demande combien d’énergie ?</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="Ça te demande combien d’énergie ?" style={styles.rangee}>
            {TAILLES.map(t => choix(t.label, mot(t.cout), taille === t.id, () => setTaille(t.id)))}
          </View>
          <Text style={[text(15, berryFonts.titre), styles.question]}>C’est pour quand ?</Text>
          <View accessibilityRole="radiogroup" accessibilityLabel="C’est pour quand ?" style={styles.rangee}>
            {choix('Aujourd’hui', 'sans faute', presse, () => setPresse(true))}
            {choix('Quand je peux', 'rien ne presse', !presse, () => setPresse(false))}
          </View>
          <BoutonSecondaire compact label="Ajouter" disabled={!saisie} onPress={ajouter} />
        </View>
      </ScrollView>
      <View style={[styles.bas, { paddingBottom: bottom + 12 }]}>
        <BoutonPrincipal label="Faire ma liste" disabled={!taches.length && !saisie} onPress={() => finir(saisie ? [...taches, saisie] : taches)} />
        <LienDiscret label="Rien de précis aujourd’hui" onPress={() => finir([])} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF1F3' },
  contenu: { paddingHorizontal: 18, paddingBottom: 16, gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  titre: { color: c.titre, textAlign: 'center', paddingHorizontal: 40 },
  aide: { color: c.texte, textAlign: 'center' },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.papier, borderRadius: 16, paddingLeft: 14, paddingRight: 4, minHeight: 48 },
  nom: { flex: 1, paddingVertical: 8 },
  enlever: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  carte: { backgroundColor: c.papier, borderRadius: 20, padding: 14, gap: 12 },
  saisie: { minHeight: 48, borderBottomWidth: 2, borderColor: '#EFB3CB', color: c.texte },
  rangee: { flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  choix: { minHeight: 44, minWidth: 86, paddingHorizontal: 12, borderRadius: 14, borderWidth: 2, borderColor: '#D9254A', alignItems: 'center', justifyContent: 'center' },
  choisi: { backgroundColor: '#D9254A' },
  reponse: { flex: 1, minHeight: 54, paddingHorizontal: 6, paddingVertical: 6 },
  question: { color: c.titre, textAlign: 'center', marginBottom: -4 },
  centre: { textAlign: 'center' },
  bas: { paddingHorizontal: 18, paddingTop: 8, gap: 4, width: '100%', maxWidth: 420, alignSelf: 'center' },
});
