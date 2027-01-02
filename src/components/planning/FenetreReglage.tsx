import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, TextInput, View } from '../../nuit/rn';
import { DEPART, enDate, enIso, jourSemaine, nomJour, prochaine, Reglage, reglageDe } from '../../data/planning';
import { ETAPES_ROUTINES, MINI } from '../../data/quetes';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Echelle, LienDiscret, MoinsPlus } from '../boutons';
import { Pastille } from '../boutons/Onglets';
import { BONBONS } from '../quetes/dessins';
import { Bouton, ChoixMoment, PageModale, useEncre } from './commun';

const RATEE = [{ id: 'demain', label: 'Demain' }, { id: 'attendre', label: 'La fois d’après' }] as const;
const UNITES = ['jours', 'semaines', 'mois'] as const;
type Unite = (typeof UNITES)[number];
const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const TOUS = [0, 1, 2, 3, 4, 5, 6];

/** Le rythme, le moment, les étapes et le coût d'une routine. */
export function FenetreReglage({ id, nom, cout, sansCout, onCout, onSupprimer, onFermer }: { id: number; nom: string; cout: number; /** Un repas avec « Cacher la nourriture » : il ne coûte rien. */ sansCout?: boolean; onCout: (n: number) => void; onSupprimer?: () => void; onFermer: () => void }) {
  const { reglages, etapes, setEtapes, reglerRoutine, bonbonResetHour } = useStore();
  const e = useEncre();
  const jour = effectiveDateStr(bonbonResetHour);
  const [r, setR] = useState<Reglage>(() => reglageDe(id, reglages, jour) ?? { rythme: DEPART[id]?.rythme ?? 'jours', jours: [], depuis: jour });
  const [noms, setNoms] = useState<string[]>(etapes[id] ?? ETAPES_ROUTINES[id] ?? []);
  const [plus, setPlus] = useState(false);
  const changer = (suite: Partial<Reglage>) => setR(avant => ({ ...avant, ...suite }));
  const unite: Unite = r.rythme === 'jours' || r.rythme === 'autre' ? 'jours' : r.rythme === 'mois' ? 'mois' : 'semaines';
  const nombre = r.rythme === 'autre' ? r.tous ?? 3 : r.rythme === 'deux' ? r.tous ?? 2 : r.rythme === 'mois' ? r.tous ?? 1 : 1;
  /** La ligne « Toutes les 2 semaines » : un nombre et une unité. */
  const regler = (u: Unite, n: number) => {
    const jours = r.jours.length ? r.jours : [jourSemaine(jour)];
    const depuis = u === unite ? r.depuis : jour;
    if (u === 'jours') changer({ rythme: n === 1 ? 'jours' : 'autre', tous: n, depuis: jour });
    else if (u === 'mois') changer({ rythme: 'mois', tous: n, depuis });
    else changer({ rythme: n === 1 ? 'certains' : 'deux', tous: n, depuis: jour, jours: n === 1 ? jours : jours.slice(0, 1) });
  };
  /** Le jour du mois, compté depuis le dernier mois assez long. */
  const jourDuMois = (n: number) => {
    const d = enDate(r.depuis);
    let m = d.getMonth();
    while (new Date(d.getFullYear(), m + 1, 0).getDate() < n) m -= 1;
    changer({ depuis: enIso(new Date(d.getFullYear(), m, n)) });
  };
  const allumes = r.rythme === 'jours' ? TOUS : r.rythme === 'certains' || r.rythme === 'deux' ? r.jours : [];
  /** Les sept bonbons : tous allumés, c'est tous les jours. Il en reste toujours au moins un. */
  const toucherJour = (j: number) => {
    if (r.rythme === 'deux') return changer({ jours: [j], depuis: jour });
    if (!allumes.length) return changer({ rythme: 'certains', jours: [j], depuis: jour });
    const jours = allumes.includes(j) ? allumes.filter(x => x !== j) : [...allumes, j];
    if (jours.length) changer({ rythme: jours.length === 7 ? 'jours' : 'certains', jours, depuis: jour });
  };
  const garder = () => {
    reglerRoutine(id, { ...r, pause: false });
    setEtapes(id, noms.map(n => n.trim()).filter(Boolean));
    onFermer();
  };
  const suivante = prochaine(r, effectiveDateStr(bonbonResetHour, -1));

  return (
    <PageModale titre={nom} onFermer={garder}>
      <View style={styles.carte}>
        <Text style={[...e.t(18, berryFonts.titre, e.titre), styles.centre]}>Quels jours ?</Text>
        <View style={styles.semaine}>
          {INITIALES.map((l, i) => {
            const on = allumes.includes(i);
            return (
              <Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={SEMAINE[i]} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => toucherJour(i)} style={styles.jour}>
                <Image source={BONBONS.rose} accessible={false} resizeMode="contain" style={[styles.bonbon, !on && styles.eteint]} />
                <Text style={e.t(16, berryFonts.titre, on ? e.titre : e.doux)}>{l}</Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.separation} />
        <View style={styles.phrase}>
          <Text style={e.t(17, berryFonts.bouton)}>{nombre === 1 ? 'Chaque' : unite === 'semaines' ? 'Toutes les' : 'Tous les'}</Text>
          <MoinsPlus petit nom="Tous les combien" valeur={nombre} min={1} max={unite === 'jours' ? 90 : 12} onChange={n => regler(unite, n)} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Compter en ${unite}. Toucher pour changer.`} onPress={() => regler(UNITES[(UNITES.indexOf(unite) + 1) % 3], nombre)} style={[styles.unite, { borderColor: e.titre }]}>
            <Text style={e.t(17, berryFonts.titre, e.titre)}>{nombre === 1 ? unite.replace(/(jour|semaine)s$/, '$1') : unite}</Text>
            <View style={[styles.chevron, { borderColor: e.titre }]} />
          </Pressable>
        </View>
        {r.rythme === 'mois' && (
          <View style={styles.phrase}>
            <Text style={e.t(17, berryFonts.bouton)}>le</Text>
            <MoinsPlus petit nom="Jour du mois" valeur={enDate(r.depuis).getDate()} min={1} max={31} onChange={jourDuMois} />
          </View>
        )}
        {r.rythme !== 'jours' && suivante < '9999' && <Text style={[...e.t(14.5, berryFonts.bouton, e.doux), styles.centre]}>La prochaine : {suivante === jour ? 'aujourd’hui' : nomJour(suivante)}.</Text>}
        {r.rythme !== 'jours' && (
          <>
            <Text style={[...e.t(15.5, berryFonts.titre, e.titre), styles.centre]}>Si je la rate, elle revient</Text>
            <Pastille label="Si je la rate" egales options={RATEE} actif={r.siRatee ?? 'attendre'} onChange={siRatee => changer({ siRatee })} />
          </>
        )}
      </View>

      <View style={styles.moment}>
        <Text style={[...e.t(18, berryFonts.titre, e.titre), styles.centre]}>Vers quel moment ?</Text>
        <ChoixMoment moment={r.moment} heure={r.heure} onChange={(moment, heure) => changer({ moment, heure })} />
      </View>

      {!sansCout && (
        <View style={styles.carte}>
          <Text style={[...e.t(18, berryFonts.titre, e.titre), styles.centre]}>Ça te prend combien d’énergie ?</Text>
          <Echelle valeur={cout} onChange={onCout} question={`Énergie demandée : ${nom}`} gauche="Rien" droite="Beaucoup" />
        </View>
      )}

      {plus ? (
        <View style={styles.carte}>
          <Text style={[...e.t(18, berryFonts.titre, e.titre), styles.centre]}>En petites étapes</Text>
        {noms.map((n, i) => (
          <View key={i} style={styles.etape}>
            <Text style={e.t(15, berryFonts.titre, e.titre)}>{i + 1}</Text>
            <TextInput accessibilityLabel={`Étape ${i + 1}`} value={n} onChangeText={v => setNoms(l => l.map((x, j) => (j === i ? v : x)))} maxLength={60} style={[...e.t(16), styles.champ]} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Retirer l’étape ${i + 1}`} onPress={() => setNoms(l => l.filter((_, j) => j !== i))} style={styles.retirer}><Text style={e.t(22, berryFonts.titre, e.titre)}>×</Text></Pressable>
          </View>
        ))}
        <LienDiscret taille={15} label="Ajouter une étape" onPress={() => setNoms(l => [...l, ''])} />
          {!!MINI[id] && <Text style={e.t(15, berryFonts.bouton, e.doux)}>Les jours durs : « {MINI[id].label} ».</Text>}
        </View>
      ) : <LienDiscret taille={15} label="Petites étapes" onPress={() => setPlus(true)} />}

      <Bouton label="C’est bon" onPress={garder} />
      <LienDiscret taille={15} label={r.pause ? 'Reprendre cette routine' : 'Mettre en pause quelque temps'} onPress={() => { reglerRoutine(id, { ...r, pause: !r.pause }); onFermer(); }} />
      {onSupprimer && <LienDiscret taille={15} label="Supprimer cette routine" onPress={onSupprimer} />}
    </PageModale>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: 26, padding: 14, gap: 10, backgroundColor: c.papier, boxShadow: `0px 5px 0px ${c.ombre}` },
  moment: { gap: 8 },
  centre: { textAlign: 'center' },
  semaine: { flexDirection: 'row' },
  jour: { flex: 1, alignItems: 'center', gap: 2, minHeight: 66 },
  bonbon: { width: 42, height: 42, maxWidth: '100%' },
  eteint: { opacity: 0.22 },
  separation: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA', marginTop: 4, marginBottom: 2 },
  phrase: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 },
  unite: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 40, borderBottomWidth: 2, borderStyle: 'dashed' },
  chevron: { width: 8, height: 8, borderRightWidth: 2.5, borderBottomWidth: 2.5, transform: [{ rotate: '45deg' }], marginTop: -4 },
  etape: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champ: { flex: 1, minHeight: 44, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB' },
  retirer: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
});
