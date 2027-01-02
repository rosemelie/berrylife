import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, TextInput, View } from '../../nuit/rn';
import { momentDe, nomRythme, ongletDe, Onglet, reglageDe } from '../../data/planning';
import { adapterQuete, ALL_QUESTS, MINI, PETIT_REPAS } from '../../data/quetes';
import { effectiveDateStr, estPerso, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { LienDiscret, OngletsCarnet } from '../boutons';
import { Bouton, Cout, Dessin, DESSIN_ROUTINE, PageModale, useDessin, useEncre } from '../planning/commun';
import { FenetreReglage } from '../planning/FenetreReglage';

/** Rangées comme une journée : le matin, puis la journée, puis le soir. */
const ORDRE = [12, 14, 39, 10, 37, 11, 47, 48, 26, 27, 38, 49, 13, 28, 50, 15, 51, 35, 52, 53, 54, 55, 56, 57, 58];
const ROUTINES = ALL_QUESTS.filter(q => q.type === 'routine' && q.id !== PETIT_REPAS)
  .sort((a, b) => ORDRE.indexOf(a.id) - ORDRE.indexOf(b.id));
const ONGLETS = [{ id: 'matin', label: 'Matin' }, { id: 'journee', label: 'Journée' }, { id: 'soir', label: 'Soir' }, { id: 'parfois', label: 'Parfois' }] as const;

/** Rien n'est coché d'avance : seules les routines choisies sont proposées. */
export function FenetreRoutines({ onFermer }: { onFermer: () => void }) {
  const s = useStore();
  const e = useEncre();
  const dessin = useDessin();
  const jour = effectiveDateStr(s.bonbonResetHour);
  const [onglet, setOnglet] = useState<Onglet>(() => (new Date().getHours() < 12 ? 'matin' : new Date().getHours() < 18 ? 'journee' : 'soir'));
  const [choix, setChoix] = useState<number[]>(s.mesRoutines ?? []);
  const [reglee, setReglee] = useState<number | null>(null);
  const [nom, setNom] = useState<string | null>(null);

  // Les siennes : dans la liste du jour, ou en attente de leur jour.
  const siennes = [...s.todayBasket, ...s.enAttente.map(a => a.quete)]
    .filter(q => estPerso(q) && q.type === 'routine' && !q.evenement)
    .filter((q, i, l) => l.findIndex(x => x.id === q.id) === i);
  const toutes = [
    ...ROUTINES.map(q => ({ id: q.id, nom: q.label, cout: adapterQuete({ ...q, cost: s.coutsRoutines[q.id] ?? q.cost }, !!s.tcaModeDepuis).cost, choisie: choix.includes(q.id), perso: false })),
    ...siennes.map(q => ({ id: q.id, nom: q.label, cout: q.cost, choisie: true, perso: true })),
  ];
  const visibles = toutes.filter(q => ongletDe(q.id, s.reglages[q.id]) === onglet);
  const basculer = (id: number) => setChoix(avant => (avant.includes(id) ? avant.filter(x => x !== id) : [...avant, id]));
  const garder = () => { s.setMesRoutines(choix); onFermer(); };
  const ajouter = () => {
    const t = nom?.trim();
    if (t) {
      const id = s.ajouterRoutine(t, 1);
      const moment = onglet === 'matin' ? 'matin' : onglet === 'soir' ? 'soir' : 'apresMidi';
      s.reglerRoutine(id, { rythme: onglet === 'parfois' ? 'certains' : 'jours', jours: onglet === 'parfois' ? [5] : [], depuis: jour, moment });
    }
    setNom(null);
  };
  const ouverte = toutes.find(q => q.id === reglee);

  return (
    <PageModale titre="Mes routines" onFermer={garder}>
      <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>Coche celles que tu veux. Touche un nom pour régler son rythme.</Text>
      <OngletsCarnet label="Moment" options={ONGLETS} actif={onglet} onChange={setOnglet}>
        {visibles.map(q => {
          const reglage = reglageDe(q.id, s.reglages, jour);
          const source = dessin(s.apparences[q.id]?.dessin ?? DESSIN_ROUTINE[q.id] ?? 'soleil')!;
          return (
            <View key={q.id} style={styles.routine}>
              <Pressable
                accessibilityRole="button" accessibilityLabel={`Régler : ${q.nom}`} style={styles.corps}
                onPress={() => { if (!q.choisie) basculer(q.id); setReglee(q.id); }}
              >
                <Dessin source={source} taille={36} />
                <View style={styles.mots}>
                  <Text style={e.t(16.5)}>{q.nom}</Text>
                  <Text style={e.t(13.5, berryFonts.bouton, q.choisie ? e.titre : e.doux)}>{q.choisie ? nomRythme(reglage) : MINI[q.id] ? `Petite version : ${MINI[q.id].label.toLowerCase()}` : nomRythme(reglage)}</Text>
                </View>
                {q.choisie && <Cout n={q.cout} />}
              </Pressable>
              {!q.perso && (
                <Pressable accessibilityRole="checkbox" accessibilityLabel={q.nom} accessibilityState={{ checked: q.choisie }} aria-checked={q.choisie} onPress={() => basculer(q.id)} style={[styles.case, q.choisie && styles.cochee]}>
                  <Text style={e.t(22, berryFonts.titre, q.choisie ? '#FFFFFF' : c.secondaire)}>{q.choisie ? '✓' : '+'}</Text>
                </Pressable>
              )}
            </View>
          );
        })}
        {!visibles.length && <Text style={[...e.t(15, berryFonts.bouton, e.doux), styles.centre]}>Rien ici pour le moment.</Text>}
      </OngletsCarnet>
      {nom === null ? <LienDiscret label="+ Écrire ma propre routine" onPress={() => setNom('')} /> : (
        <View style={styles.nouvelle}>
          <TextInput autoFocus accessibilityLabel="Nom de la routine" placeholder="Ce que tu veux faire" value={nom} onChangeText={setNom} onSubmitEditing={ajouter} maxLength={60} returnKeyType="done" style={[...e.t(17), styles.champ]} />
          <LienDiscret label="Ajouter" onPress={ajouter} />
        </View>
      )}
      <Bouton label="Garder mes routines" onPress={garder} />
      {ouverte && (
        <FenetreReglage
          id={ouverte.id} nom={ouverte.nom} cout={ouverte.cout}
          sansCout={!!s.tcaModeDepuis && !ouverte.perso && adapterQuete({ id: ouverte.id, label: ouverte.nom, cost: 1 }, true).cost === 0}
          onCout={n => (ouverte.perso ? s.updateQuestCost(ouverte.id, n) : s.setCoutRoutine(ouverte.id, n))}
          onSupprimer={ouverte.perso ? () => { s.retirerRoutine(ouverte.id); setReglee(null); } : undefined}
          onFermer={() => setReglee(null)}
        />
      )}
    </PageModale>
  );
}

const styles = StyleSheet.create({
  centre: { textAlign: 'center' },
  routine: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  corps: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, minHeight: 54 },
  mots: { flex: 1 },
  case: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  cochee: { backgroundColor: c.titre },
  nouvelle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  champ: { flex: 1, minHeight: 46, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB' },
});
