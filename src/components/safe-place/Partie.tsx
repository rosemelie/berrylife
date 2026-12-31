import React, { useState } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Text, TextInput, View } from '../../nuit/rn';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire, Etiquette, LienDiscret, ReponseSecondaire } from '../boutons';
import { CHECKBOX_CATEGORIES, PERSONNES_CATEGORIES, PRO_CATEGORIES } from './donneesPlan';
import { Carte, Case, DuvetDemande, Lien, Ligne } from './Elements';
import { joli, NUIT, PageViolette } from './PageViolette';
import type { NomPartie } from './pages';
import { COURTS, PARTIES } from './textes';
import { Plan } from './usePlanDeCrise';

const PREMIERS = 5;
const RESPIRER = 'Respirer profondément';

interface Props { partie: NomPartie; plan: Plan; retour: () => void; respirer: () => void }

/** 3. Une partie du plan : « Mes signes » et les autres. */
export function Partie(props: Props) {
  const { nom, question } = PARTIES.find(p => p.id === props.partie)!;
  const cat = CHECKBOX_CATEGORIES.find(x => x.key === props.partie);
  return (
    <PageViolette titre={nom} retour={props.retour}>
      <DuvetDemande>{question ?? cat?.prompt ?? nom}</DuvetDemande>
      {/* Le plan se lit en un instant. Avant, on n'affiche pas de cases vides qui changeraient toutes seules. */}
      {props.plan.pret && (cat ? <Cases {...props} options={cat.options} /> : <Contacts {...props} liste={props.partie === 'personnes' ? 'personnes' : 'professionnels'} />)}
      <BoutonPrincipal taille={16.5} label="C’est bon" onPress={props.retour} style={[styles.bouton, styles.fin]} />
    </PageViolette>
  );
}

function Cases({ partie, plan, respirer, options }: Props & { options: string[] }) {
  const { selected, other } = plan.cats[partie] ?? { selected: [], other: '' };
  const [tout, setTout] = useState(options.length <= PREMIERS || options.slice(PREMIERS).some(o => selected.includes(o)));
  const [ecrire, setEcrire] = useState(!!other);
  return (
    <View style={styles.lignes}>
      {(tout ? options : options.slice(0, PREMIERS)).map(o => {
        const cochee = selected.includes(o);
        return (
          <React.Fragment key={o}>
            <Ligne role="checkbox" texte={joli(COURTS[o] ?? o)} choisie={cochee} onPress={() => plan.toggleOption(partie, o)} gauche={<Case cochee={cochee} />} />
            {partie === 'seule' && o === RESPIRER && <Lien label="Ouvrir la respiration" taille={15} onPress={respirer} />}
          </React.Fragment>
        );
      })}
      {ecrire
        ? <Champ label="Autre" placeholder="Autre… (optionnel)" value={other} onChangeText={t => plan.updateOther(partie, t)} autoFocus={!other} style={styles.autre} />
        : <BoutonSecondaire taille={15.3} label="Écrire le mien" onPress={() => setEcrire(true)} style={[styles.bouton, styles.ecrire]} />}
      {!tout && <Lien label="Voir la suite" onPress={() => setTout(true)} style={styles.suite} />}
    </View>
  );
}

const CHAMPS = {
  personnes: [{ cle: 'prenom', mot: 'Prénom' }, { cle: 'contact', mot: 'Téléphone / pseudo…' }],
  professionnels: [{ cle: 'nom', mot: 'Nom / structure' }, { cle: 'contact', mot: 'Numéro…' }],
};

function Contacts({ plan, liste }: Props & { liste: 'personnes' | 'professionnels' }) {
  const { text } = useBerryStyle();
  return (
    <View style={styles.contacts}>
      {plan[liste].map((entree, i) => (
        <Carte key={i} style={styles.entree}>
          <Text style={[text(16, berryFonts.titre), styles.categorie]}>{entree.category}</Text>
          {CHAMPS[liste].map(({ cle, mot }) => (
            <Champ key={cle} label={`${mot.replace('…', '')}, ${entree.category}`} placeholder={mot} value={(entree as unknown as Record<string, string>)[cle] ?? ''} onChangeText={t => plan.modifier(liste, i, cle, t)} />
          ))}
          <View style={styles.actions}>
            {'isPriority' in entree && <Etiquette label="Contact prioritaire" selected={entree.isPriority} onPress={() => plan.setPriority(i)} />}
            <LienDiscret taille={15} label="Retirer" onPress={() => plan.retirer(liste, i)} />
          </View>
        </Carte>
      ))}
      <Text style={[text(15.3, berryFonts.bouton), styles.ajouter]}>Ajouter</Text>
      <View style={styles.choix}>
        {(liste === 'personnes' ? PERSONNES_CATEGORIES : PRO_CATEGORIES).map(x => <ReponseSecondaire key={x} action compact label={joli(x)} selected={false} onPress={() => plan.ajouter(liste, x)} />)}
      </View>
    </View>
  );
}

function Champ({ label, style, ...props }: { label: string; placeholder: string; value: string; onChangeText: (t: string) => void; autoFocus?: boolean; style?: StyleProp<ViewStyle> }) {
  const { text } = useBerryStyle();
  const [vise, setVise] = useState(false);
  const { lineHeight, ...police } = text(16, berryFonts.bouton);
  return (
    <View style={[styles.champ, vise && styles.vise, style]}>
      <TextInput {...props} accessibilityLabel={label} autoComplete="off" placeholderTextColor={c.bloque} onFocus={() => setVise(true)} onBlur={() => setVise(false)} style={[police, styles.saisie]} />
    </View>
  );
}

const styles = StyleSheet.create({
  lignes: { paddingHorizontal: 15, marginTop: 1 },
  bouton: { width: 302, maxWidth: '90%', alignSelf: 'center' },
  ecrire: { marginTop: 9, minHeight: 54, paddingTop: 7, paddingBottom: 13 },
  suite: { marginTop: 13 },
  fin: { marginTop: 18 },
  contacts: { paddingHorizontal: 15, marginTop: 6, gap: 10 },
  entree: { width: 356, alignItems: 'stretch', gap: 8 },
  categorie: { color: c.titre },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  ajouter: { color: NUIT.titre, textAlign: 'center' },
  choix: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  champ: { minHeight: 50, borderRadius: 18, borderWidth: 2, borderColor: '#F0A9C6', backgroundColor: c.blanc, justifyContent: 'center' },
  vise: { borderColor: c.titre },
  autre: { width: 350, maxWidth: '100%', alignSelf: 'center', marginTop: 9 },
  saisie: { minHeight: 46, paddingHorizontal: 16, color: c.texte, outlineStyle: 'none' as never, outlineWidth: 0 },
});
