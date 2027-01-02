import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, TextInput, View } from '../../nuit/rn';
import { DEPART, enDate, jourSemaine, momentDe, nomJour, prochaine, Reglage, reglageDe, Rythme } from '../../data/planning';
import { ETAPES_ROUTINES, MINI } from '../../data/quetes';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { Echelle, LienDiscret, MoinsPlus } from '../boutons';
import { OngletsCarnet } from '../boutons/Onglets';
import { Partie } from '../quetes/Formulaire';
import { Bouton, Choix, ChoixMoment, PageModale, Rangee, useEncre } from './commun';

/** « Autre rythme » reste en dernier : ses boutons − et + s'ouvrent juste dessous. */
const RYTHMES = [
  { v: 'jours', label: 'Tous les jours', dessin: 'soleil', couleur: 'jaune' },
  { v: 'certains', label: 'Certains jours', dessin: 'calendrier', couleur: 'vert' },
  { v: 'deux', label: 'Toutes les 2 semaines', dessin: 'calendrier', couleur: 'bleu', chiffre: '2' },
  { v: 'mois', label: 'Tous les mois', dessin: 'lune', couleur: 'lilas' },
  { v: 'autre', label: 'Autre rythme', dessin: 'idee', couleur: 'peche' },
] as const;
const ONGLETS = [{ id: 'rythme', label: 'Rythme' }, { id: 'moment', label: 'Moment' }, { id: 'energie', label: 'Énergie' }, { id: 'etapes', label: 'Étapes' }] as const;
const INITIALES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Le rythme, le moment, les étapes et le coût d'une routine. */
export function FenetreReglage({ id, nom, cout, onCout, onSupprimer, onFermer }: { id: number; nom: string; cout: number; onCout: (n: number) => void; onSupprimer?: () => void; onFermer: () => void }) {
  const { reglages, etapes, setEtapes, reglerRoutine, bonbonResetHour } = useStore();
  const e = useEncre();
  const jour = effectiveDateStr(bonbonResetHour);
  const [r, setR] = useState<Reglage>(() => reglageDe(id, reglages, jour) ?? { rythme: DEPART[id]?.rythme ?? 'jours', jours: [], depuis: jour, moment: momentDe(id) });
  const [noms, setNoms] = useState<string[]>(etapes[id] ?? ETAPES_ROUTINES[id] ?? []);
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]['id']>('rythme');
  const changer = (suite: Partial<Reglage>) => setR(avant => ({ ...avant, ...suite }));
  const choisirRythme = (rythme: Rythme) => changer({ rythme, depuis: jour, jours: rythme === 'certains' || rythme === 'deux' ? (r.jours.length ? r.jours.slice(0, rythme === 'deux' ? 1 : 7) : [jourSemaine(jour)]) : r.jours });
  const toucherJour = (j: number) => changer({ jours: r.rythme === 'deux' ? [j] : r.jours.includes(j) ? r.jours.filter(x => x !== j) : [...r.jours, j], depuis: jour });
  const garder = () => {
    reglerRoutine(id, { ...r, pause: false });
    setEtapes(id, noms.map(n => n.trim()).filter(Boolean));
    onFermer();
  };
  const suivante = prochaine(r, effectiveDateStr(bonbonResetHour, -1));

  return (
    <PageModale titre={nom} onFermer={garder}>
      <OngletsCarnet label="Réglages de la routine" options={ONGLETS} actif={onglet} onChange={setOnglet}>
      <View style={styles.page}>
      {onglet === 'rythme' && <>
      <Partie premiere titre="Tous les combien ?">
        <Rangee label="Tous les combien ?">
          {RYTHMES.map(({ v, ...choix }) => <Choix key={v} {...choix} coche={r.rythme === v} onPress={() => choisirRythme(v)} />)}
        </Rangee>
        {(r.rythme === 'certains' || r.rythme === 'deux') && (
          <View style={styles.semaine}>
            {INITIALES.map((l, i) => {
              const on = r.jours.includes(i);
              return (
                <Pressable key={i} accessibilityRole="checkbox" accessibilityLabel={['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'][i]} accessibilityState={{ checked: on }} aria-checked={on} onPress={() => toucherJour(i)} style={[styles.jour, on && styles.jourOn]}>
                  <Text style={e.t(17, berryFonts.titre, on ? '#FFFFFF' : undefined)}>{l}</Text>
                </Pressable>
              );
            })}
          </View>
        )}
        {r.rythme === 'mois' && <MoinsPlus nom="Jour du mois" valeur={enDate(r.depuis).getDate()} min={1} max={31} affichage={`Le ${enDate(r.depuis).getDate()}`} onChange={n => changer({ depuis: `2027-01-${String(n).padStart(2, '0')}` })} />}
        {r.rythme === 'autre' && <MoinsPlus nom="Nombre de jours" valeur={r.tous ?? 3} min={2} max={90} affichage={`Tous les ${r.tous ?? 3} jours`} onChange={n => changer({ tous: n, depuis: jour })} />}
        {r.rythme !== 'jours' && suivante < '9999' && <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>La prochaine : {suivante === jour ? 'aujourd’hui' : nomJour(suivante)}.</Text>}
      </Partie>

      {r.rythme !== 'jours' && (
        <Partie titre="Si ce n’est pas fait ce jour-là">
          <Rangee>
            <Choix dessin="lit" couleur="bleu" label="La garder pour demain" coche={r.siRatee === 'demain'} onPress={() => changer({ siRatee: 'demain' })} />
            <Choix dessin="escargot" couleur="peche" label="Attendre la prochaine fois" coche={r.siRatee !== 'demain'} onPress={() => changer({ siRatee: 'attendre' })} />
          </Rangee>
        </Partie>
      )}
      </>}

      {onglet === 'moment' && <Partie premiere titre="À quel moment ?">
        <ChoixMoment moment={r.moment} heure={r.heure} onChange={(moment, heure) => changer({ moment, heure })} />
      </Partie>}

      {onglet === 'energie' && <Partie premiere titre="Ce qu’elle te prend">
        <Echelle valeur={cout} onChange={onCout} question={`Énergie demandée : ${nom}`} gauche="Rien" droite="Beaucoup" />
      </Partie>}

      {onglet === 'etapes' && <Partie premiere titre="En petites étapes">
        {noms.map((n, i) => (
          <View key={i} style={styles.etape}>
            <Text style={e.t(15, berryFonts.titre, e.titre)}>{i + 1}</Text>
            <TextInput accessibilityLabel={`Étape ${i + 1}`} value={n} onChangeText={v => setNoms(l => l.map((x, j) => (j === i ? v : x)))} maxLength={60} style={[...e.t(16), styles.champ]} />
            <Pressable accessibilityRole="button" accessibilityLabel={`Retirer l’étape ${i + 1}`} onPress={() => setNoms(l => l.filter((_, j) => j !== i))} style={styles.retirer}><Text style={e.t(22, berryFonts.titre, e.titre)}>×</Text></Pressable>
          </View>
        ))}
        <LienDiscret taille={15} label="Ajouter une étape" onPress={() => setNoms(l => [...l, ''])} />
        {!!MINI[id] && <Text style={e.t(15, berryFonts.bouton, e.doux)}>Les jours durs : « {MINI[id].label} ».</Text>}
      </Partie>}
      </View>
      </OngletsCarnet>
      <Bouton label="C’est bon" onPress={garder} />
      <LienDiscret taille={15} label={r.pause ? 'Reprendre cette routine' : 'Mettre en pause quelque temps'} onPress={() => { reglerRoutine(id, { ...r, pause: !r.pause }); onFermer(); }} />
      {onSupprimer && <LienDiscret taille={15} label="Supprimer cette routine" onPress={onSupprimer} />}
    </PageModale>
  );
}

const styles = StyleSheet.create({
  page: { gap: 12 },
  centre: { textAlign: 'center' },
  semaine: { flexDirection: 'row', gap: 4 },
  jour: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: c.blanc, borderWidth: 2, borderColor: '#F3C9DA' },
  jourOn: { backgroundColor: c.titre, borderColor: c.titre },
  etape: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  champ: { flex: 1, minHeight: 44, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB' },
  retirer: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
});
