import React from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { Image, ImageBackground, Pressable, ScrollView, Text, TextInput, View } from '../../../nuit/rn';
import { useBerryStyle } from '../../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../../theme/berry';
import { BoutonPrincipal } from '../../boutons';
import { useTexteEnMots } from '../../quetes/bonbons';
import { LARGEUR_MAX, useMesures } from '../Cadre';
import { DECOR } from '../dessins';
import { BoutonReglages, Bulle, Croix } from '../Tetes';
import { Fond } from './contenu';

const FONDS: Record<Fond, { couleur: string; image?: number }> = {
  nappe: { couleur: '#F9CDD3', image: require('../../../../assets/couture/nappe.webp') },
  jour: { couleur: '#A8D3FA', image: require('../../../../assets/dessins/pn-jour.webp') },
  nuit: { couleur: '#4B4380', image: require('../../../../assets/matin/fond-nuit.webp') },
  rose: { couleur: '#FFF1F3' }, creme: { couleur: '#FFF6E8' }, bleu: { couleur: '#EEF5FF' },
};

export function T({ v, t = 15, couleur = c.texte, titre, style }: { v: string; t?: number; couleur?: string; titre?: boolean; style?: object }) {
  const { text } = useBerryStyle();
  const dire = useTexteEnMots();
  return <Text style={[text(t, titre ? berryFonts.titre : berryFonts.bouton), { color: couleur, textAlign: 'center' }, style]}>{dire(v)}</Text>;
}

/** Une réponse sur son bout de papier. Entourée de rouge quand elle est choisie. */
export function Papier({ label, choisi, onPress, children, plusieurs, style }: { label: string; choisi?: boolean; onPress?: () => void; children: React.ReactNode; plusieurs?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole={plusieurs ? 'checkbox' : 'radio'} accessibilityLabel={label} accessibilityState={{ checked: !!choisi }} aria-checked={!!choisi}
      onPress={onPress} style={[s.papier, choisi && s.choisi, style]}
    >
      {children}
      {choisi && <Image source={require('../../../../assets/boutons/coche.webp')} accessible={false} style={s.coche} />}
    </Pressable>
  );
}

export function BoutonEcrire({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.ecrire}>
      <Image source={require('../../../../assets/pages/crayon.webp')} accessible={false} resizeMode="contain" style={{ width: 30, height: 30 }} />
      <T v={label} t={14} couleur={c.titre} />
    </Pressable>
  );
}

interface PropsPage {
  fond: Fond; avance: number; question: string; fermer: () => void; children: React.ReactNode;
  ecrire?: React.ReactNode;
  bouton: string; bloque?: boolean; suite: () => void;
  second?: { label: string; onPress: () => void };
}

/** La page d'une étape : la barre, Chérie et sa question, le jeu, puis les boutons. */
export function Page({ fond, avance, question, fermer, children, ecrire, bouton, bloque, suite, second }: PropsPage) {
  const { haut } = useMesures();
  const f = FONDS[fond];
  const contenu = (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.contenu, { paddingTop: haut + 4 }]}>
      <View style={s.colonne}>
        <View style={s.barre}>
          <View style={s.rond}><Croix onPress={fermer} /></View>
          <View accessible accessibilityRole="progressbar" accessibilityLabel="Avancée" accessibilityValue={{ min: 0, max: 100, now: Math.round(avance * 100) }} style={s.piste}>
            <View style={[s.rempli, { width: `${avance * 100}%` }]} />
          </View>
          <BoutonReglages />
        </View>
        <Bulle papier nom="Chérie" style={s.question}><T v={question} t={19} couleur={c.titre} titre /></Bulle>
        <View style={s.jeu}>{children}</View>
        {ecrire}
        {!!second && (
          <Pressable accessibilityRole="button" accessibilityLabel={second.label} onPress={second.onPress} style={s.second}><T v={second.label} t={14} /></Pressable>
        )}
        <BoutonPrincipal taille={17} label={bouton} disabled={bloque} onPress={suite} style={s.principal} />
      </View>
    </ScrollView>
  );
  return (
    <View style={[s.page, { backgroundColor: f.couleur }]}>
      {f.image ? <ImageBackground source={f.image} resizeMode="cover" style={s.page}>{contenu}</ImageBackground> : contenu}
    </View>
  );
}

/** La feuille pour écrire sa réponse. */
export function Feuille({ depart, garder, fermer }: { depart: string; garder: (texte: string) => void; fermer: () => void }) {
  const { text } = useBerryStyle();
  const [texte, setTexte] = React.useState(depart);
  return (
    <Page
      fond="nappe" avance={0} question={'Écris-le\ncomme tu veux.'} fermer={fermer} bouton="Garder" suite={() => garder(texte.trim())}
      second={{ label: 'Effacer', onPress: () => setTexte('') }}
    >
      <View style={s.feuille}>
        <TextInput
          value={texte} onChangeText={setTexte} multiline autoFocus maxLength={300} accessibilityLabel="Ta réponse"
          placeholder="Avec tes mots…" placeholderTextColor="#B98A98" style={[text(18, berryFonts.bouton), s.saisie]}
        />
      </View>
      <T v="Ça reste sur ton téléphone." t={13.5} />
      <Image source={DECOR.cherie} accessible={false} resizeMode="contain" style={{ alignSelf: 'center', width: 100, height: 145 }} />
    </Page>
  );
}

/** Un dessin étiré derrière son texte. */
export function Sur({ source, style, children }: { source: number; style: StyleProp<ViewStyle>; children: React.ReactNode }) {
  return (
    <View style={style}>
      <Image source={source} accessible={false} resizeMode="stretch" style={s.fondDessin} />
      {children}
    </View>
  );
}

export const s = StyleSheet.create({
  page: { flex: 1, width: '100%', height: '100%' },
  fondDessin: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  contenu: { flexGrow: 1, paddingBottom: 18 },
  colonne: { flexGrow: 1, width: '100%', maxWidth: LARGEUR_MAX, alignSelf: 'center', gap: 10 },
  barre: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 9 },
  rond: { backgroundColor: c.papier, borderRadius: 22 },
  piste: { flex: 1, height: 18, borderRadius: 10, padding: 2, backgroundColor: c.papier },
  rempli: { height: 14, borderRadius: 8, backgroundColor: '#D9254A' },
  question: { marginHorizontal: 18, marginTop: 8, paddingTop: 22, paddingBottom: 18 },
  jeu: { flexGrow: 1, justifyContent: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 4 },
  second: { alignSelf: 'center', minHeight: 40, minWidth: 180, justifyContent: 'center', backgroundColor: c.papier, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 6, boxShadow: '0px 3px 0px rgba(120,40,60,0.25)' },
  principal: { alignSelf: 'center', width: 300, maxWidth: '92%' },
  papier: { alignItems: 'center', justifyContent: 'center', gap: 4, padding: 9, backgroundColor: c.papier, borderRadius: 14, borderWidth: 3, borderColor: c.papier, boxShadow: '0px 4px 0px rgba(120,40,60,0.25)' },
  choisi: { borderColor: '#D70007' },
  coche: { position: 'absolute', right: -9, top: -10, width: 34, height: 30 },
  ecrire: { alignSelf: 'center', minHeight: 42, minWidth: 200, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: c.papier, borderRadius: 14, borderWidth: 2.5, borderStyle: 'dashed', borderColor: '#D9254A', paddingHorizontal: 12 },
  feuille: { backgroundColor: c.papier, borderRadius: 18, padding: 14, boxShadow: '0px 5px 0px rgba(120,40,60,0.25)' },
  saisie: { minHeight: 190, color: c.texte, textAlignVertical: 'top' },
});
