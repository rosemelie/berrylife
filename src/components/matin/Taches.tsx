import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { cle, deviner, Tache } from '../../data/taches';
import { useStore } from '../../store/useStore';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Echelle, LienDiscret } from '../boutons';
import { imageNette } from '../boutons/imageNette';
import { BONBONS } from '../quetes/dessins';
import { DEFAUT, PAR_TYPE } from '../quetes/LigneQuete';
import { MOMENTS, variationDe } from '../commode/preparation';
import { useMotBonbon } from '../quetes/bonbons';
import { ChoixEcheance } from '../quetes/Echeance';
import { NomQuete, Partie } from '../quetes/Formulaire';
import { parPriorite } from '../quetes/types';
import { FenetreRoutines } from '../quetes/FenetreRoutines';
import { nomEcheance } from '../../data/echeance';
import { effectiveDateStr } from '../../store/useStore';
import { useTexteCommode } from '../../i18n/commode';

const majuscule = (nom: string) => nom.charAt(0).toUpperCase() + nom.slice(1);

/** Après le bocal : ce que la personne a à faire. L'appli range et découpe. */
export function Taches({ finir }: { finir: (taches: Tache[]) => void }) {
  const { text } = useBerryStyle();
  const mot = useMotBonbon();
  const { top, bottom } = useSafeAreaInsets();
  const { aReprendre, habitudes, bonbonResetHour, todayBasket, reglesModeActive, sickModeActive } = useStore();
  const { t: mots } = useTexteCommode();
  const prevues = todayBasket.filter(q => q.prevue).sort(parPriorite);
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

  /** Une journée déjà prévue se lit d'abord : la saisie attend qu'on la demande. */
  const [ouverte, setOuverte] = useState(!prevues.length);
  const groupes = [...MOMENTS, undefined].map(moment => ({ moment, quetes: prevues.filter(q => q.moment === moment) })).filter(g => g.quetes.length);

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
        <Text style={[text(15, berryFonts.bouton), styles.aide]}>{prevues.length ? 'Ta journée est prête. Tu peux ajouter une tâche, ou la commencer comme ça.' : 'Une chose à la fois. Je les mets en ordre et je les découpe.'}</Text>

        {!!prevues.length && (
          <View style={styles.carte}>
            <Text accessibilityRole="header" style={[text(20, berryFonts.titre), styles.centre, { color: c.titre }]}>Déjà prévu</Text>
            {groupes.map(({ moment, quetes }) => (
              <View key={moment ?? 'libre'} style={styles.groupe}>
                <Text accessibilityRole="header" style={[text(17, berryFonts.titre), styles.moment]}>{moment ? mots.moments[moment] : 'Quand tu veux'}</Text>
                {quetes.map(q => {
                  const v = variationDe(q, reglesModeActive, sickModeActive);
                  return (
                    <View key={q.id} accessible accessibilityLabel={v ? `${q.label}, ${v > 0 ? 'rend' : 'demande'} ${mot(Math.abs(v))}` : q.label} style={styles.prevue}>
                      <Image source={imageNette(BONBONS[(PAR_TYPE[q.type] ?? DEFAUT).bonbon])} accessible={false} style={styles.etoile} />
                      <Text style={[text(16, berryFonts.bouton), styles.nomPrevue]}>{majuscule(q.label)}</Text>
                      {!!v && <Text style={[text(16, berryFonts.bouton), { color: c.texte }]}>{v > 0 ? '+' : '−'}{Math.abs(v)}</Text>}
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        )}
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

        {ouverte ? (<>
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
          <Partie premiere titre="Ma tâche">
            <NomQuete value={nom} onChangeText={setNom} onSubmitEditing={ajouter} maxLength={80} variation={-cout} accessibilityLabel="Ma tâche" placeholder="Ex. : dessiner" />
          </Partie>
          <Partie titre="Ça te prend combien d’énergie ?">
            <Echelle valeur={cout} min={0} onChange={setCout} question="Ça te prend combien d’énergie ?" gauche="Rien" droite="Beaucoup" />
          </Partie>
          <Partie titre="C’est pour quand ?">
            <ChoixEcheance valeur={echeance} onChange={setDate} />
          </Partie>
          <BoutonSecondaire compact label="Ajouter" disabled={!saisie} onPress={ajouter} />
        </View>
        </>) : <BoutonSecondaire label="+ Ajouter une tâche" onPress={() => setOuverte(true)} />}
      </ScrollView>
      <View style={[styles.bas, { paddingBottom: bottom + 12 }]}>
        <BoutonPrincipal label="Faire ma liste" disabled={!taches.length && !saisie && !prevues.length} onPress={() => finir(saisie ? [...taches, saisie] : taches)} />
        {!prevues.length && <LienDiscret label="Rien de précis aujourd’hui" onPress={() => finir([])} />}
        <LienDiscret taille={15} label="Choisir mes routines" onPress={() => setRoutines(true)} />
      </View>
      {routines && <FenetreRoutines onFermer={() => setRoutines(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FCE3E9' },
  contenu: { paddingHorizontal: 18, paddingBottom: 16, gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' },
  titre: { color: c.titre, textAlign: 'center', paddingHorizontal: 40 },
  aide: { color: c.texte, textAlign: 'center' },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: c.papier, borderRadius: 16, paddingLeft: 14, paddingRight: 4, minHeight: 48 },
  nom: { flex: 1, paddingVertical: 8 },
  enlever: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  carte: { backgroundColor: c.papier, borderRadius: 28, padding: 18, gap: 12, boxShadow: `0px 5px 0px ${c.ombre}` },
  rangee: { flexDirection: 'row', justifyContent: 'center', gap: 8, flexWrap: 'wrap' },
  choix: { minHeight: 44, minWidth: 86, paddingHorizontal: 12, borderRadius: 14, borderWidth: 2, borderColor: '#D9254A', alignItems: 'center', justifyContent: 'center' },
  groupe: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6', paddingTop: 10, gap: 2 },
  moment: { color: c.titre },
  prevue: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 38, paddingVertical: 3 },
  etoile: { width: 26, height: 26 },
  nomPrevue: { flex: 1, color: c.texte },
  centre: { textAlign: 'center' },
  bas: { paddingHorizontal: 18, paddingTop: 8, gap: 4, width: '100%', maxWidth: 420, alignSelf: 'center' },
});
