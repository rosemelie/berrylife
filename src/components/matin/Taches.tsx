import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, TextInput, View } from '../../nuit/rn';
import { cle, deviner, Tache } from '../../data/taches';
import { useStore } from '../../store/useStore';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Echelle, LienDiscret } from '../boutons';
import { useMotBonbon } from '../quetes/bonbons';
import { ChoixEcheance } from '../quetes/Echeance';
import { FenetreRoutines } from '../quetes/FenetreRoutines';
import { nomEcheance } from '../../data/echeance';
import { effectiveDateStr } from '../../store/useStore';

/** Après le bocal : ce que la personne a à faire. L'appli range et découpe. */
export function Taches({ finir }: { finir: (taches: Tache[]) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { top, bottom } = useSafeAreaInsets();
  const { aReprendre, habitudes, bonbonResetHour } = useStore();
  const aujourdhui = effectiveDateStr(bonbonResetHour);
  const [routines, setRoutines] = useState(false);
  // Ce qui n'était pas fini est déjà là : on l'enlève d'une croix si ça ne compte plus.
  const [taches, setTaches] = useState<Tache[]>(aReprendre);
  const [nom, setNom] = useState('');
  // `null` : pas touché, l'appli devine d'après les mots.
  const [coutChoisi, setCout] = useState<number | null>(null);
  /** `null` : pas touché. Les mots « urgent », « ce soir »… mettent aujourd'hui. */
  const [dateChoisie, setDate] = useState<string | null>(null);
  const devine = deviner(nom, habitudes);
  const cout = coutChoisi ?? devine.cout;
  const echeance = dateChoisie ?? (devine.presse ? aujourdhui : '');
  const presse = echeance === aujourdhui;
  const souvent = Object.values(habitudes).filter(h => h.fois >= 2 && !taches.some(t => cle(t.nom) === cle(h.nom))).sort((a, b) => b.fois - a.fois).slice(0, 4);

  const saisie: Tache | null = nom.trim() ? { nom: nom.trim(), cout, presse, echeance: echeance || undefined } : null;
  const ajouter = () => {
    if (!saisie) return;
    setTaches(l => [...l, saisie]);
    setNom(''); setCout(null); setDate(null);
  };
  return (
    <View style={styles.page}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.contenu, { paddingTop: top + 24 }]}>
        <Text accessibilityRole="header" style={[text(25, berryFonts.titre), styles.titre]}>Qu’as-tu à faire aujourd’hui ?</Text>
        <Text style={[text(15, berryFonts.bouton), styles.aide]}>Une chose à la fois. Je les mets en ordre et je les découpe.</Text>

        {taches.map((t, i) => (
          <View key={`${i}-${t.nom}`} style={styles.ligne}>
            <View style={styles.nom}>
              <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{t.presse ? '❗ ' : ''}{t.nom}</Text>
              {!!t.echeance && <Text style={[text(13, berryFonts.bouton), { color: c.titre }]}>{nomEcheance(t.echeance, aujourdhui)}</Text>}
              {!!t.reports && <Text style={[text(13, berryFonts.bouton), { color: c.aide }]}>{t.reports === 1 ? 'Pas finie la dernière fois' : `Attend depuis ${t.reports} jours`}</Text>}
            </View>
            <Text style={[text(13, berryFonts.bouton), { color: c.aide }]}>{mot(t.cout)}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Enlever ${t.nom}`} onPress={() => setTaches(l => l.filter((_, j) => j !== i))} style={styles.enlever}>
              <Text style={[text(18, berryFonts.titre), { color: c.titre }]}>×</Text>
            </Pressable>
          </View>
        ))}

        {!!souvent.length && (
          <View style={styles.rangee}>
            {souvent.map(h => (
              <Pressable key={h.nom} accessibilityRole="button" accessibilityLabel={`Ajouter ${h.nom}`} onPress={() => setTaches(l => [...l, { nom: h.nom, cout: h.cout, presse: false }])} style={styles.choix}>
                <Text style={[text(14, berryFonts.bouton), { color: c.texte }]}>+ {h.nom}</Text>
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.carte}>
          <TextInput value={nom} onChangeText={setNom} onSubmitEditing={ajouter} returnKeyType="done" maxLength={80} accessibilityLabel="Ma tâche"
            placeholder="Par exemple : finir mon dessin" placeholderTextColor="#B98A98" style={[text(17, berryFonts.bouton), styles.saisie]} />
          <Text style={[text(15, berryFonts.titre), styles.question]}>Ça te demande combien d’énergie ?</Text>
          <Echelle valeur={cout} min={0} onChange={setCout} question="Ça te demande combien d’énergie ?" gauche="très facile" droite="très dur" />
          <Text style={[text(14, berryFonts.bouton), styles.aide]}>{mot(cout)}</Text>
          <Text style={[text(15, berryFonts.titre), styles.question]}>C’est pour quand ?</Text>
          <ChoixEcheance valeur={echeance} onChange={setDate} />
          <BoutonSecondaire compact label="Ajouter" disabled={!saisie} onPress={ajouter} />
        </View>
      </ScrollView>
      <View style={[styles.bas, { paddingBottom: bottom + 12 }]}>
        <BoutonPrincipal label="Faire ma liste" disabled={!taches.length && !saisie} onPress={() => finir(saisie ? [...taches, saisie] : taches)} />
        <LienDiscret label="Rien de précis aujourd’hui" onPress={() => finir([])} />
        <LienDiscret taille={15} label="Choisir mes routines" onPress={() => setRoutines(true)} />
      </View>
      {routines && <FenetreRoutines onFermer={() => setRoutines(false)} />}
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
  question: { color: c.titre, textAlign: 'center', marginBottom: -4 },
  centre: { textAlign: 'center' },
  bas: { paddingHorizontal: 18, paddingTop: 8, gap: 4, width: '100%', maxWidth: 420, alignSelf: 'center' },
});
