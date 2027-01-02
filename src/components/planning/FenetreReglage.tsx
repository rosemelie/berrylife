import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Pressable, Text, TextInput, View } from '../../nuit/rn';
import { DEPART, enDate, jourSemaine, momentDe, nomJour, nomRythme, prochaine, Reglage, reglageDe, Rythme } from '../../data/planning';
import { ETAPES_ROUTINES, MINI } from '../../data/quetes';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Echelle, LienDiscret, MoinsPlus } from '../boutons';
import { Pastille } from '../boutons/Onglets';
import { Fenetre } from '../entree/Fenetre';
import { BONBONS } from '../quetes/dessins';
import { Bouton, ChoixMoment, PageModale, useEncre } from './commun';

/** « Autre rythme » reste en dernier : ses boutons − et + s'ouvrent juste dessous. */
const RYTHMES = [
  { v: 'certains', label: 'Chaque semaine' },
  { v: 'deux', label: 'Une semaine sur deux' },
  { v: 'mois', label: 'Une fois par mois' },
  { v: 'autre', label: 'Tous les quelques jours' },
] as const;

/** Le rythme dessiné : un bonbon allumé quand la routine revient. */
const Frise = ({ allumes, legende }: { allumes: boolean[]; legende?: string[] }) => {
  const e = useEncre();
  return (
    <View style={styles.frise}>
      {allumes.map((on, i) => (
        <View key={i} style={styles.pas}>
          <Image source={BONBONS.rose} accessible={false} resizeMode="contain" style={[legende ? styles.moyen : styles.petit, !on && styles.eteint]} />
          {legende && <Text style={e.t(12.5, berryFonts.bouton, e.doux)}>{legende[i]}</Text>}
        </View>
      ))}
    </View>
  );
};
const RATEE = [{ id: 'demain', label: 'Demain' }, { id: 'attendre', label: 'La fois d’après' }] as const;
const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const SEMAINE = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const TOUS = [0, 1, 2, 3, 4, 5, 6];

/** Le rythme, le moment, les étapes et le coût d'une routine. */
export function FenetreReglage({ id, nom, cout, onCout, onSupprimer, onFermer }: { id: number; nom: string; cout: number; onCout: (n: number) => void; onSupprimer?: () => void; onFermer: () => void }) {
  const { reglages, etapes, setEtapes, reglerRoutine, bonbonResetHour } = useStore();
  const e = useEncre();
  const jour = effectiveDateStr(bonbonResetHour);
  const [r, setR] = useState<Reglage>(() => reglageDe(id, reglages, jour) ?? { rythme: DEPART[id]?.rythme ?? 'jours', jours: [], depuis: jour, moment: momentDe(id) });
  const [noms, setNoms] = useState<string[]>(etapes[id] ?? ETAPES_ROUTINES[id] ?? []);
  const [autres, setAutres] = useState(false);
  const [plus, setPlus] = useState(false);
  const changer = (suite: Partial<Reglage>) => setR(avant => ({ ...avant, ...suite }));
  const choisirRythme = (rythme: Rythme) => changer({ rythme, depuis: jour, jours: rythme === 'certains' || rythme === 'deux' ? (r.jours.length ? r.jours.slice(0, rythme === 'deux' ? 1 : 7) : [jourSemaine(jour)]) : r.jours });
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
        {r.rythme !== 'jours' && r.rythme !== 'certains' && <Text style={[...e.t(15.5, berryFonts.titre, e.titre), styles.centre]}>{nomRythme(r)}</Text>}
        {r.rythme !== 'jours' && suivante < '9999' && <Text style={[...e.t(14.5, berryFonts.bouton, e.doux), styles.centre]}>La prochaine : {suivante === jour ? 'aujourd’hui' : nomJour(suivante)}.</Text>}
        <LienDiscret taille={15} label="Une semaine sur deux, une fois par mois…" onPress={() => setAutres(true)} />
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

      <View style={styles.carte}>
        <Text style={[...e.t(18, berryFonts.titre, e.titre), styles.centre]}>Elle me prend</Text>
        <Echelle valeur={cout} onChange={onCout} question={`Énergie demandée : ${nom}`} gauche="Rien" droite="Beaucoup" />
      </View>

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

      {autres && (
        <Fenetre enBas titre="Tous les combien ?" visible onFermer={() => setAutres(false)} pied={<Bouton label="C’est bon" onPress={() => setAutres(false)} />}>
          <View accessibilityRole="radiogroup" accessibilityLabel="Tous les combien ?" style={styles.rythmes}>
            {RYTHMES.map(({ v, label }) => {
              const on = r.rythme === v || (v === 'certains' && r.rythme === 'jours');
              const tous = r.tous ?? 3;
              return (
                <View key={v} style={[styles.rythme, on && { backgroundColor: e.calm ? '#E9DDF6' : '#FBDCE6' }]}>
                  <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => { if (!on) choisirRythme(v); }} style={styles.choixRythme}>
                    <Text style={e.t(16.5, on ? berryFonts.titre : berryFonts.bouton, on ? e.titre : undefined)}>{label}</Text>
                    {v === 'autre'
                      ? <Frise allumes={Array.from({ length: 12 }, (_, i) => i % Math.min(tous, 12) === 0)} />
                      : <Frise legende={['sem. 1', 'sem. 2', 'sem. 3', 'sem. 4']} allumes={[0, 1, 2, 3].map(i => v === 'certains' || (v === 'deux' ? i % 2 === 0 : i === 0))} />}
                  </Pressable>
                  {on && v === 'mois' && <MoinsPlus nom="Jour du mois" valeur={enDate(r.depuis).getDate()} min={1} max={31} affichage={`Le ${enDate(r.depuis).getDate()}`} onChange={n => changer({ depuis: `2027-01-${String(n).padStart(2, '0')}` })} />}
                  {on && v === 'autre' && <MoinsPlus nom="Nombre de jours" valeur={tous} min={2} max={90} affichage={`Tous les ${tous} jours`} onChange={n => changer({ tous: n, depuis: jour })} />}
                </View>
              );
            })}
          </View>
        </Fenetre>
      )}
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
  rythmes: { gap: 6 },
  rythme: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, gap: 6 },
  choixRythme: { gap: 4 },
  frise: { flexDirection: 'row', justifyContent: 'space-between' },
  pas: { alignItems: 'center' },
  moyen: { width: 34, height: 34 },
  petit: { width: 22, height: 22 },
  etape: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champ: { flex: 1, minHeight: 44, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB' },
  retirer: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
});
