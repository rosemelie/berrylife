import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Pressable, Text, TextInput, View } from '../../nuit/rn';
import { LienDiscret, Echelle } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Partie } from '../quetes/Formulaire';
import { BONBONS } from '../quetes/dessins';
import { Bouton, Tuile, ChoixMoment, Dessin, Rangee, useEncre } from './commun';
import { enDate, majuscule, MOIS, nomHeure, nomJour, plusJours, Sorte, SORTES } from '../../data/planning';
import { effectiveDateStr, Moment, useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';

interface Ligne { id: number; nom: string; date: string; heure?: string; note?: string; sorte: Sorte; evenement: boolean }

/** Un dessin par sorte. */
const HABITS = { rdv: { dessin: 'calendrier' }, rendre: { dessin: 'cible' }, proches: { dessin: 'coeurs' } } as const;

/** Les rendez-vous, ce qu'il faut rendre, les proches. Les routines de tous les jours n'y sont pas. */
/** `court` : sur l'accueil, les sept jours qui viennent ; « Voir le mois » ouvre le mois, sans légende ni jours à venir. */
export function Calendrier({ court }: { court?: boolean }) {
  const e = useEncre();
  const s = useStore();
  const jour = effectiveDateStr(s.bonbonResetHour);
  const [mois, setMois] = useState(() => jour.slice(0, 7));
  const [choisi, setChoisi] = useState(jour);
  const [ajout, setAjout] = useState(false);
  const [enMois, setEnMois] = useState(false);

  // Les rendez-vous, plus les quêtes qui ont une date.
  const lignes: Ligne[] = [
    ...s.evenements.map(x => ({ id: x.id, nom: x.nom, date: x.date, heure: x.heure, note: x.note, sorte: x.sorte, evenement: true })),
    ...[...s.todayBasket, ...s.enAttente.map(a => a.quete)].filter(q => q.echeance && !s.todayDoneIds.includes(q.id)).map(q => ({ id: q.id, nom: q.label, date: q.echeance!, heure: q.heure, sorte: 'rendre' as Sorte, evenement: false })),
  ].sort((a, b) => a.date.localeCompare(b.date) || (a.heure ?? '').localeCompare(b.heure ?? ''));

  const premier = `${mois}-01`;
  const d = enDate(premier);
  const vides = (d.getDay() + 6) % 7;
  const nombre = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  const cases = [...Array(vides).fill(''), ...Array.from({ length: nombre }, (_, i) => `${mois}-${String(i + 1).padStart(2, '0')}`)];
  const tourner = (n: number) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); setMois(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}`); };
  const duJour = lignes.filter(l => l.date === choisi);
  const aVenir = lignes.filter(l => l.date > choisi).slice(0, 4);
  const dans = (date: string) => { const n = Math.round((enDate(date).getTime() - enDate(jour).getTime()) / 86400000); return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : n > 1 ? `dans ${n} j` : 'passé'; };

  const ligne = (l: Ligne) => (
    <View key={`${l.id}-${l.date}`} style={styles.ligne}>
      <Dessin source={BONBONS[SORTES[l.sorte].bonbon]} taille={28} />
      <View style={styles.mots}>
        <Text style={e.t(16.5)}>{l.nom}</Text>
        <Text style={e.t(13.5, berryFonts.bouton, e.doux)}>{majuscule(nomJour(l.date))}{l.heure ? `, ${nomHeure(l.heure)}` : ''}</Text>
        {!!l.note && <Text style={e.t(14, berryFonts.bouton, e.doux)}>{l.note}</Text>}
        {l.evenement && l.date === choisi && <LienDiscret taille={14} label="Enlever" onPress={() => s.retirerEvenement(l.id)} />}
      </View>
      <Text style={e.t(13.5, berryFonts.titre, e.titre)}>{dans(l.date)}</Text>
    </View>
  );

  if (court && !enMois) {
    const semaine = Array.from({ length: 7 }, (_, i) => plusJours(jour, i));
    // Le jour touché, ou sinon le prochain rendez-vous.
    const montrees = duJour.length ? duJour : aVenir.slice(0, 1);
    return (
      <>
        <View style={styles.semaine}>
          {semaine.map(date => {
            const pris = date === choisi;
            return (
              <Pressable key={date} accessibilityRole="button" accessibilityLabel={nomJour(date)} accessibilityState={{ selected: pris }} onPress={() => setChoisi(date)} style={[styles.jour, date === jour && styles.auj, pris && styles.choisie]}>
                <Text style={e.t(13, berryFonts.titre, pris ? '#FFFFFF' : e.doux)}>{nomJour(date).slice(0, 3)}</Text>
                <Text style={e.t(21, berryFonts.titre, pris ? '#FFFFFF' : undefined)}>{Number(date.slice(8))}</Text>
                <View style={styles.points}>{lignes.filter(l => l.date === date).slice(0, 2).map(l => <Dessin key={l.id} source={BONBONS[SORTES[l.sorte].bonbon]} taille={14} />)}</View>
              </Pressable>
            );
          })}
        </View>
        {montrees.length ? montrees.map(ligne) : <Text style={e.t(15, berryFonts.bouton, e.doux)}>Rien de prévu pour le moment.</Text>}
        <View style={styles.liensCourts}>
          <LienDiscret label="Voir le mois" onPress={() => setEnMois(true)} />
          <LienDiscret label="+ Ajouter" onPress={() => setAjout(true)} />
        </View>
        {ajout && <NouvelEvenement date={choisi} onFermer={() => setAjout(false)} />}
      </>
    );
  }

  return (
    <>
        <View style={styles.partie}>
          <View style={styles.mois}>
            <Pressable accessibilityRole="button" accessibilityLabel="Mois précédent" onPress={() => tourner(-1)} style={styles.fleche}><Text style={e.t(26, berryFonts.titre, e.doux)}>‹</Text></Pressable>
            <Text style={e.t(19, berryFonts.titre)}>{majuscule(MOIS[d.getMonth()])} {d.getFullYear()}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Mois suivant" onPress={() => tourner(1)} style={styles.fleche}><Text style={e.t(26, berryFonts.titre, e.doux)}>›</Text></Pressable>
          </View>
          <View style={styles.grille}>
            {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((l, i) => <Text key={`e${i}`} style={[...e.t(13, berryFonts.titre, e.doux), styles.col]}>{l}</Text>)}
            {cases.map((date, i) => date ? (
              <Pressable key={date} accessibilityRole="button" accessibilityLabel={nomJour(date)} accessibilityState={{ selected: date === choisi }} onPress={() => setChoisi(date)} style={[styles.col, styles.date, date === jour && styles.auj, date === choisi && styles.choisie]}>
                <Text style={e.t(16, berryFonts.bouton, date === choisi ? '#FFFFFF' : undefined)}>{Number(date.slice(8))}</Text>
                <View style={styles.points}>{lignes.filter(l => l.date === date).slice(0, 3).map(l => <Dessin key={l.id} source={BONBONS[SORTES[l.sorte].bonbon]} taille={12} />)}</View>
              </Pressable>
            ) : <View key={`v${i}`} style={[styles.col, styles.date]} />)}
          </View>
          {!court && <View style={styles.legende}>{(Object.keys(SORTES) as Sorte[]).map(k => <View key={k} style={styles.cle}><Dessin source={BONBONS[SORTES[k].bonbon]} taille={15} /><Text style={e.t(13)}>{SORTES[k].nom}</Text></View>)}</View>}
        </View>

        <View style={[styles.partie, styles.couture]}>
          <Text accessibilityRole="header" style={e.t(19, berryFonts.titre, e.titre)}>{majuscule(nomJour(choisi))}</Text>
          {duJour.length ? duJour.map(ligne) : <Text style={e.t(15, berryFonts.bouton, e.doux)}>Rien de prévu ce jour-là.</Text>}
          {!court && !!aVenir.length && <Text accessibilityRole="header" style={[...e.t(19, berryFonts.titre, e.titre), styles.suite]}>À venir</Text>}
          {!court && aVenir.map(ligne)}
        </View>

        <Bouton label="+ Ajouter ce jour-là" onPress={() => setAjout(true)} />
        {court && <View style={styles.liensCourts}><LienDiscret label="Voir la semaine" onPress={() => setEnMois(false)} /></View>}
      {ajout && <NouvelEvenement date={choisi} onFermer={() => setAjout(false)} />}
    </>
  );
}

function NouvelEvenement({ date, onFermer }: { date: string; onFermer: () => void }) {
  const e = useEncre();
  const ajouter = useStore(s => s.ajouterEvenement);
  const [nom, setNom] = useState('');
  const [note, setNote] = useState('');
  const [sorte, setSorte] = useState<Sorte>('rdv');
  const [quand, setQuand] = useState<{ moment?: Moment; heure?: string }>({});
  const [cout, setCout] = useState(3);
  const [vide, setVide] = useState(false);
  const valider = () => {
    if (!nom.trim()) return setVide(true);
    ajouter({ nom: nom.trim(), date, sorte, cout, heure: quand.heure, note: note.trim() || undefined });
    onFermer();
  };
  return (
    <Fenetre enBas titre={majuscule(nomJour(date))} visible onFermer={onFermer} pied={<><Bouton label="Ajouter" onPress={valider} /><LienDiscret label="Annuler" onPress={onFermer} /></>}>
      <TextInput accessibilityLabel="Nom" placeholder="Médecin, anniversaire…" value={nom} onChangeText={v => { setNom(v); setVide(false); }} maxLength={60} style={[...e.t(18), styles.champ]} />
      {vide && <Text style={e.t(15, berryFonts.bouton, e.titre)}>Écris d’abord un nom.</Text>}
      <Rangee label="Quelle sorte ?">{(Object.keys(SORTES) as Sorte[]).map(k => <Tuile key={k} {...HABITS[k]} label={SORTES[k].nom} coche={sorte === k} onPress={() => setSorte(k)} />)}</Rangee>
      <Partie titre="À quel moment ?"><ChoixMoment {...quand} onChange={(moment, heure) => setQuand({ moment, heure })} /></Partie>
      <Partie titre="Ce que ça va te prendre"><Echelle valeur={cout} onChange={setCout} question="Énergie demandée" gauche="Rien" droite="Beaucoup" /></Partie>
      <Partie titre="Quoi prévoir ?">
        <TextInput accessibilityLabel="Quoi prévoir" placeholder="Carte vitale, mes questions…" value={note} onChangeText={setNote} maxLength={140} multiline style={[...e.t(16), styles.champ]} />
      </Partie>
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  partie: { gap: 8 },
  semaine: { flexDirection: 'row', gap: 3 },
  jour: { flex: 1, alignItems: 'center', minHeight: 72, paddingVertical: 5, borderRadius: 14, gap: 1 },
  liensCourts: { flexDirection: 'row', justifyContent: 'space-evenly' },
  couture: { paddingTop: 12, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#F0A9C6' },
  mois: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fleche: { width: 48, height: 40, alignItems: 'center', justifyContent: 'center' },
  grille: { flexDirection: 'row', flexWrap: 'wrap' },
  col: { width: '14.28%', textAlign: 'center' },
  date: { height: 44, alignItems: 'center', paddingTop: 2, borderRadius: 14 },
  auj: { borderWidth: 2, borderColor: c.titre },
  choisie: { backgroundColor: c.titre },
  points: { flexDirection: 'row', gap: 1 },
  legende: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-evenly', gap: 8 },
  cle: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ligne: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  mots: { flex: 1 },
  suite: { marginTop: 8 },
  champ: { minHeight: 46, borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#EFB3CB' },
});
