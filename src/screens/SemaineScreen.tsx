import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, ScrollView, Text, View } from '../nuit/rn';
import { LienDiscret } from '../components/boutons';
import { Bouton, Cout, Dessin, DESSIN_ROUTINE, EnTete, useDessin, useEncre } from '../components/planning/commun';
import { ASemainer, estDue, JourSemaine, majuscule, nomHeure, nomJour, plusJours, reglageDe, repartir } from '../data/planning';
import { adapterQuete, ALL_QUESTS } from '../data/quetes';
import { effectiveDateStr, estPerso, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** Sept jours : ce qui est fixe, puis le reste réparti sans surcharger une journée. Rien ne bouge sans accord. */
export function SemaineScreen() {
  const nav = useNavigation() as any;
  const visible = useIsFocused();
  const e = useEncre();
  const s = useStore();
  const dessin = useDessin();
  const jour = effectiveDateStr(s.bonbonResetHour);
  const [leger, setLeger] = useState(false);
  /** Les quêtes déplacées à la main. */
  const [deplacees, setDeplacees] = useState<Record<number, string>>({});
  const jours = Array.from({ length: 7 }, (_, i) => plusJours(jour, i));

  const toutes = [...s.todayBasket, ...s.enAttente.map(a => a.quete)].filter((q, i, l) => l.findIndex(x => x.id === q.id) === i);
  const routinesDe = (d: string) => [
    ...ALL_QUESTS.filter(q => q.type === 'routine' && s.mesRoutines?.includes(q.id)).map(q => ({ id: q.id, nom: q.label, cout: adapterQuete({ ...q, cost: s.coutsRoutines[q.id] ?? q.cost }, !!s.tcaModeDepuis).cost })),
    ...toutes.filter(q => estPerso(q) && q.type === 'routine').map(q => ({ id: q.id, nom: q.label, cout: q.cost })),
  ]
    // Celles de tous les jours ne sont pas redites : on ne montre que les espacées.
    .filter(q => { const r = reglageDe(q.id, s.reglages, jour); return !!r && r.rythme !== 'jours' && estDue(r, d); });
  const fixes: JourSemaine[] = jours.map(d => ({
    jour: d, placees: [], rdv: s.evenements.some(x => x.date === d && x.sorte === 'rdv'),
    fixes: [
      ...s.evenements.filter(x => x.date === d).map(x => ({ id: x.id, nom: x.heure ? `${x.nom}, ${nomHeure(x.heure)}` : x.nom, cout: x.cout })),
      ...routinesDe(d),
    ],
  }));
  // Ce qui n'a pas de jour fixe : les missions et les gros efforts pas finis.
  const aPlacer: ASemainer[] = toutes
    .filter(q => (q.type === 'mission' || q.type === 'attaque') && !q.evenement && !s.todayDoneIds.includes(q.id))
    .map(q => ({ id: q.id, nom: q.label, cout: q.cost, echeance: q.echeance }));
  const semaine = repartir(fixes, aPlacer.filter(q => !deplacees[q.id]), leger);
  aPlacer.filter(q => deplacees[q.id]).forEach(q => (semaine.find(j => j.jour === deplacees[q.id]) ?? semaine[0]).placees.push(q));

  const deplacer = (id: number, depuis: string) => setDeplacees(d => ({ ...d, [id]: jours[(jours.indexOf(depuis) + 1) % jours.length] }));
  const accepter = () => {
    s.appliquerSemaine(semaine.flatMap(j => j.placees.map(q => ({ id: q.id, jour: j.jour }))));
    setDeplacees({});
    nav.navigate('Quête');
  };

  if (!visible) return null;
  return (
    <SafeAreaView edges={['top']} style={[styles.page, { backgroundColor: e.fond }]}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <EnTete titre="Ma semaine" retour={() => nav.goBack()} />
        <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>Une proposition. Rien ne bouge sans ton accord.{'\n'}Touche une quête pour la changer de jour.</Text>
        <View style={[styles.papier, s.darkMode && styles.sombre]}>
          {semaine.map((j, i) => {
            const total = [...j.fixes, ...j.placees].reduce((somme, q) => somme + q.cout, 0);
            return (
              <View key={j.jour} style={styles.jour}>
                <View style={styles.tete}><Text style={e.t(18, berryFonts.titre, e.titre)}>{i === 0 ? 'Aujourd’hui' : majuscule(nomJour(j.jour))}</Text><Cout n={total} /></View>
                {j.fixes.map((q: any) => (
                  <View key={q.id} style={styles.item}>
                    <Dessin source={dessin(s.apparences[q.id]?.dessin ?? DESSIN_ROUTINE[q.id] ?? 'trajet')!} taille={28} />
                    <Text style={[...e.t(15.5), styles.nom]}>{q.nom}</Text>
                  </View>
                ))}
                {j.placees.map(q => (
                  <Pressable key={q.id} accessibilityRole="button" accessibilityLabel={`${q.nom}, changer de jour`} onPress={() => deplacer(q.id, j.jour)} style={styles.item}>
                    <Dessin source={dessin(s.apparences[q.id]?.dessin ?? 'creation')!} taille={28} />
                    <Text style={[...e.t(15.5), styles.nom]}>{q.nom}</Text>
                    <Text style={e.t(18, berryFonts.titre, e.titre)}>›</Text>
                  </Pressable>
                ))}
                {!j.fixes.length && !j.placees.length && <Text style={e.t(14.5, berryFonts.bouton, e.doux)}>Libre.</Text>}
                {j.rdv && !j.placees.length && <Text style={e.t(14.5, berryFonts.bouton, e.doux)}>Le rendez-vous suffit.</Text>}
              </View>
            );
          })}
        </View>
        {!aPlacer.length && <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>Aucune mission à répartir. Note-en une dans tes quêtes.</Text>}
        <Bouton label="Ça me va" onPress={accepter} />
        <LienDiscret label={leger ? 'Proposer comme avant' : 'Proposer une semaine plus légère'} onPress={() => { setLeger(l => !l); setDeplacees({}); }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 14, paddingBottom: 30, gap: 12 },
  centre: { textAlign: 'center' },
  papier: { borderRadius: 24, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  sombre: { backgroundColor: '#2a2233' },
  jour: { paddingVertical: 8, gap: 2, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  tete: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 34 },
  nom: { flex: 1 },
});
