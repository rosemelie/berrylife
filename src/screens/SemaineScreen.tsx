import React, { useState } from 'react';
import { ImageSourcePropType, StyleSheet } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image, Pressable, ScrollView, Text, View } from '../nuit/rn';
import { LienDiscret } from '../components/boutons';
import { Bouton, COULEURS, Dessin, DESSIN_ROUTINE, EnTete, useDessin, useEncre } from '../components/planning/commun';
import { BONBONS, LIGNES } from '../components/quetes/dessins';
import { ASemainer, estDue, JOURS, jourSemaine, majuscule, nomHeure, nomJour, plusJours, reglageDe, repartir, Sorte } from '../data/planning';
import { ALL_QUESTS } from '../data/quetes';
import { CouleurQuete, effectiveDateStr, estPerso, useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

const TISSU_SORTE: Record<Sorte, CouleurQuete> = { rdv: 'jaune', rendre: 'vert', proches: 'lilas' };
const DESSIN_SORTE: Record<Sorte, string> = { rdv: 'trajet', rendre: 'creation', proches: 'amis' };

/** Sept jours : ce qui est fixe, puis les grosses quêtes réparties sans mettre le bocal en dette. Rien ne bouge sans accord. */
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
  const routines = [
    ...ALL_QUESTS.filter(q => q.type === 'routine' && s.mesRoutines?.includes(q.id)).map(q => ({ id: q.id, nom: q.label, cout: s.coutsRoutines[q.id] ?? q.cost })),
    ...toutes.filter(q => estPerso(q) && q.type === 'routine' && !q.evenement).map(q => ({ id: q.id, nom: q.label, cout: q.cost })),
  ];
  // Aujourd'hui, ce qui est déjà fait est déjà sorti du bocal.
  const aFaire = (id: number, d: string) => d !== jour || !s.todayDoneIds.includes(id);
  const fixes = jours.map(d => ({
    jour: d, rdv: s.evenements.some(x => x.date === d && x.sorte === 'rdv'),
    fixes: [
      ...s.evenements.filter(x => x.date === d && aFaire(x.id, d)).map(x => ({ id: x.id, nom: x.heure ? `${x.nom}, ${nomHeure(x.heure)}` : x.nom, cout: x.cout, sorte: x.sorte })),
      ...routines.filter(q => aFaire(q.id, d) && estDue(reglageDe(q.id, s.reglages, jour), d)).map(q => {
        const r = reglageDe(q.id, s.reglages, jour);
        // Celles de tous les jours comptent dans le bocal, sans être redites chaque jour.
        return { ...q, quotidienne: !r || r.rythme === 'jours' };
      }),
    ],
  }));
  // Ce qui n'a pas de jour fixe : les missions et les gros efforts pas finis.
  const aPlacer: ASemainer[] = toutes
    .filter(q => (q.type === 'mission' || q.type === 'attaque') && !q.evenement && !s.todayDoneIds.includes(q.id))
    .map(q => ({ id: q.id, nom: q.label, cout: q.cost, echeance: q.echeance }));
  const { semaine, dehors } = repartir(fixes, aPlacer, leger, { reste: s.bonbonsCurrent, taille: s.bonbonsReference }, deplacees);
  const dette = semaine.find(j => j.soir < 0);
  // Ce qui ne tient pas attend la semaine d'après, sauf si sa date arrive avant, ou si elle ne tiendrait jamais.
  const trop = dehors.filter(q => q.cout > s.bonbonsReference);
  const pressees = dehors.filter(q => !trop.includes(q) && !!q.echeance && q.echeance <= jours[6]);
  const reportees = dehors.filter(q => !trop.includes(q) && !pressees.includes(q));
  const noms = (l: ASemainer[]) => l.map(q => `« ${q.nom} »`).join(', ').replace(/, ([^,]*)$/, ' et $1');

  const deplacer = (id: number, depuis: string) => setDeplacees(d => ({ ...d, [id]: jours[(jours.indexOf(depuis) + 1) % jours.length] }));
  const accepter = () => {
    s.appliquerSemaine([
      ...semaine.flatMap(j => j.placees.map(q => ({ id: q.id, jour: j.jour }))),
      ...reportees.map(q => ({ id: q.id, jour: plusJours(jour, 7) })),
    ]);
    setDeplacees({});
    nav.navigate('Quête');
  };

  const Ligne = ({ id, nom, cout, source, couleur, onPress }: { id: number; nom: string; cout: number; source: ImageSourcePropType; couleur?: CouleurQuete; onPress?: () => void }) => {
    const ma = s.apparences[id]?.couleur ?? couleur;
    const tissu = e.calm ? LIGNES.calme : ma ? COULEURS[ma].ligne : LIGNES.bleue;
    return (
      <Pressable accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={onPress ? `${nom}, changer de jour` : nom} disabled={!onPress} onPress={onPress} style={styles.ligne}>
        <Image source={tissu[0].source} resizeMode="stretch" accessible={false} style={styles.tissu} />
        <Dessin source={dessin(s.apparences[id]?.dessin) ?? source} taille={36} />
        <View style={styles.mots}>
          <Text style={e.t(14.5, berryFonts.titre)}>{nom}</Text>
          <View style={styles.bonbons}>
            {Array.from({ length: Math.min(cout, 10) }, (_, i) => <Image key={i} source={BONBONS.rose} accessible={false} style={styles.bonbon} />)}
          </View>
        </View>
        {onPress && <Text style={e.t(20, berryFonts.titre, e.titre)}>⇅</Text>}
      </Pressable>
    );
  };

  if (!visible) return null;
  return (
    <SafeAreaView edges={['top']} style={[styles.page, { backgroundColor: e.fond }]}>
      <ScrollView contentContainerStyle={styles.contenu}>
        <EnTete titre="Ma semaine" retour={() => nav.goBack()} />
        <Text accessibilityLiveRegion="polite" style={[...e.t(15.5, berryFonts.bouton, dette ? e.titre : undefined), styles.centre]}>
          {dette ? `Attention : ${dette.jour === jour ? 'aujourd’hui' : nomJour(dette.jour)}, ton bocal passe en dette.` : 'Tu as le temps de recharger : ton bocal ne passe jamais en dette.'}
        </Text>
        {semaine.map((j, i) => {
          const montrees = j.fixes.filter(q => !q.quotidienne);
          return (
            <View key={j.jour} style={styles.jour}>
              <View style={[styles.date, s.darkMode && styles.sombre]} accessible accessibilityLabel={i === 0 ? 'Aujourd’hui' : majuscule(nomJour(j.jour))}>
                <Text style={e.t(12, berryFonts.bouton, e.doux)}>{majuscule(JOURS[jourSemaine(j.jour)].slice(0, 3))}</Text>
                <Text style={e.t(20, berryFonts.titre, e.titre)}>{Number(j.jour.slice(8))}</Text>
              </View>
              <View style={styles.cases}>
                {montrees.map(q => <Ligne key={q.id} id={q.id} nom={q.nom} cout={q.cout} couleur={q.sorte ? TISSU_SORTE[q.sorte] : 'vert'} source={dessin(DESSIN_ROUTINE[q.id] ?? (q.sorte ? DESSIN_SORTE[q.sorte] : 'soleil'))!} />)}
                {j.placees.map(q => <Ligne key={q.id} id={q.id} nom={q.nom} cout={q.cout} couleur="lilas" source={dessin('creation')!} onPress={() => deplacer(q.id, j.jour)} />)}
                {!montrees.length && !j.placees.length && <View style={styles.leger}><Text style={e.t(14.5, berryFonts.bouton, e.doux)}>Jour léger</Text></View>}
              </View>
              <View style={styles.soir} accessible accessibilityLabel={`Le soir, il reste ${j.soir}`}>
                <Text style={e.t(11, berryFonts.bouton, e.doux)}>le soir</Text>
                <View style={styles.reste}><Text style={e.t(20, berryFonts.titre, e.titre)}>{j.soir < 0 ? `−${-j.soir}` : j.soir}</Text><Image source={BONBONS.rose} accessible={false} style={styles.petit} /></View>
                <View style={styles.jauge}><View style={[styles.plein, { width: `${Math.max(0, Math.min(1, j.soir / s.bonbonsReference)) * 100}%` }]} /></View>
              </View>
            </View>
          );
        })}
        {[
          reportees.length && `${noms(reportees)} ${reportees.length > 1 ? 'attendront' : 'attendra'} la semaine d’après.`,
          pressees.length && `${noms(pressees)} : pas assez d’énergie avant la date. Demande de l’aide ou repousse-la.`,
          trop.length && `${noms(trop)} : plus lourd que ton bocal d’une journée.`,
        ].filter(Boolean).map(t => <Text key={String(t)} style={[...e.t(15, berryFonts.bouton, e.titre), styles.centre]}>{t}</Text>)}
        {!aPlacer.length && <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>Aucune mission à répartir. Note-en une dans tes quêtes.</Text>}
        <Bouton label="Ça me va" onPress={accepter} />
        <Text style={[...e.t(14, berryFonts.bouton, e.doux), styles.centre]}>Touche une quête pour la changer de jour. Compté avec des nuits ordinaires et tes routines.</Text>
        <LienDiscret label={leger ? 'Proposer comme avant' : 'Proposer une semaine plus légère'} onPress={() => { setLeger(l => !l); setDeplacees({}); }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 14, paddingBottom: 30, gap: 10 },
  centre: { textAlign: 'center' },
  jour: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 62 },
  date: { width: 46, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: c.papier, boxShadow: `0px 4px 0px ${c.ombre}` },
  sombre: { backgroundColor: '#2a2233' },
  cases: { flex: 1, gap: 6 },
  ligne: { minHeight: 62, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6 },
  tissu: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  mots: { flex: 1 },
  bonbons: { flexDirection: 'row', flexWrap: 'wrap' },
  bonbon: { width: 15, height: 15 },
  leger: { height: 44, borderRadius: 18, borderWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB', alignItems: 'center', justifyContent: 'center' },
  soir: { width: 54, alignItems: 'center' },
  reste: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  petit: { width: 18, height: 18 },
  jauge: { width: 44, height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: '#F6D3DF' },
  plein: { height: '100%', backgroundColor: '#6FAE4A' },
});
