import React, { useRef, useState } from 'react';
import { PanResponder, StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { CGU } from '../../data/cgu';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import type { TexteInscription } from '../../i18n/inscription';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { LAINE, Prise, useEspace } from './Fil';
import { GLISSER_WEB } from '../entree/ObjetAGlisser';

type Trait = { x: number; y: number }[];
const H = 72;
const coeur = (l: number): Trait => Array.from({ length: 41 }, (_, i) => {
  const a = (i / 40) * 2 * Math.PI;
  return { x: l / 2 + 2.05 * 16 * Math.sin(a) ** 3, y: 31 - 1.9 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) };
});
const longueur = (traits: Trait[]) => traits.reduce((s, t) => s + t.reduce((d, p, i) => (i ? d + Math.hypot(p.x - t[i - 1].x, p.y - t[i - 1].y) : 0), 0), 0);

/** L'accord : trois phrases, les CGU, et la signature au doigt. Un cœur suffit. */
export function Accord({ signe, onSigne, t }: { signe: boolean; onSigne: (v: boolean) => void; t: TexteInscription }) {
  const { calm, text } = useBerryStyle();
  const espace = useEspace();
  const [lire, setLire] = useState(false);
  const [traits, setTraits] = useState<Trait[]>([]);
  const dessin = useRef<Trait[]>([]);
  const largeur = useRef(280);
  const poser = (l: Trait[]) => { dessin.current = l; setTraits(l); };
  const fini = useRef(onSigne);
  fini.current = onSigne;

  const doigt = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: ({ nativeEvent: { locationX: x, locationY: y } }) => poser([...dessin.current, [{ x, y }]]),
    onPanResponderMove: (_, { dx, dy }) => {
      const l = dessin.current;
      const [debut] = l[l.length - 1];
      const p = { x: Math.max(3, Math.min(largeur.current - 3, debut.x + dx)), y: Math.max(3, Math.min(H - 3, debut.y + dy)) };
      poser([...l.slice(0, -1), [...l[l.length - 1], p]]);
    },
    onPanResponderRelease: () => fini.current(longueur(dessin.current) > 45),
  })).current;

  return (
    <>
      <View style={calm ? { gap: espace(38), marginTop: espace(74), marginBottom: espace(30) } : styles.liste}>
        {(calm ? t.accordMoi : t.accordListe).map((l, i) => (calm ? (
          <View key={l} style={styles.ligne}>
            <Prise cle={`point${i}`} style={styles.perle} />
            <Text style={[text(19, berryFonts.bouton), styles.phrase, styles.reste]}>{l}</Text>
          </View>
        ) : <Text key={l} style={[text(15.5, berryFonts.bouton), styles.phrase]}>{l}</Text>))}
      </View>
      <LienDiscret taille={calm ? 17.5 : 15.5} label={t.cgu} onPress={() => setLire(true)} />
      {calm ? <Text style={[text(16, berryFonts.bouton), styles.petit, { marginTop: espace(14) }]}>{t.veutDire}</Text> : (
        <>
          <View onLayout={e => { largeur.current = e.nativeEvent.layout.width; }} style={styles.zone}>
            {!traits.length && !signe && <Text style={[text(19, berryFonts.bouton), styles.ici]}>{t.signe}</Text>}
            <Svg width="100%" height={H} style={styles.encre}>
              {(traits.length || !signe ? traits : [coeur(largeur.current)]).map((l, i) => (
                <Path key={i} d={l.map((p, j) => `${j ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('') + (l.length < 2 ? 'l.1 0' : '')} stroke={c.titre} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
              ))}
            </Svg>
            {/* Seule cette vitre reçoit le doigt : le trait part toujours de là où on touche. */}
            <View {...doigt.panHandlers} accessible={false} style={[StyleSheet.absoluteFill, GLISSER_WEB]} />
          </View>
          <View style={styles.bas}>
          <Text style={[text(14, berryFonts.bouton), styles.petit]}>{t.enSignant}</Text>
          {signe || traits.length
            ? <LienDiscret taille={15.5} label={t.effacer} onPress={() => { poser([]); onSigne(false); }} />
            : <LienDiscret taille={15.5} label={t.coeur} onPress={() => { poser([coeur(largeur.current)]); onSigne(true); }} />}
          </View>
        </>
      )}
      <FenetreCgu visible={lire} onFermer={() => setLire(false)} />
    </>
  );
}

/** Les CGU en entier : l'essentiel d'abord. */
export function FenetreCgu({ visible, onFermer }: { visible: boolean; onFermer: () => void }) {
  const { text } = useBerryStyle();
  const p = (s: string) => <Text key={s} style={[text(16, berryFonts.bouton), styles.para]}>{s}</Text>;
  const h = (s: string) => <Text key={s} accessibilityRole="header" style={[text(18, berryFonts.titre), styles.partie]}>{s}</Text>;
  return (
    <Fenetre titre="Les CGU" visible={visible} onFermer={onFermer}>
      {p(CGU.etat)}
      {h('En bref')}
      {CGU.enBref.map(p)}
      {h('Le texte complet')}
      {p(CGU.intro)}
      {CGU.parties.map(({ titre, texte }) => <React.Fragment key={titre}>{h(titre)}{texte.map(p)}</React.Fragment>)}
      <BoutonPrincipal label="J’ai fini de lire" onPress={onFermer} />
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  liste: { marginHorizontal: -8 },
  ligne: { flexDirection: 'row', alignItems: 'center', gap: 12, marginLeft: -8 },
  perle: { width: 18, height: 18, borderRadius: 9, borderWidth: 5, borderColor: LAINE, backgroundColor: c.blanc },
  reste: { flex: 1 },
  bas: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 12 },
  phrase: { textAlign: 'center', color: c.texte },
  petit: { textAlign: 'center', color: c.aide },
  zone: { height: H, borderBottomWidth: 3, borderStyle: 'dotted', borderColor: c.ombre, alignItems: 'center', justifyContent: 'center' },
  ici: { color: '#9A6478', pointerEvents: 'none' },
  encre: { position: 'absolute', left: 0, top: 0, pointerEvents: 'none' },
  para: { color: c.texte },
  partie: { color: c.titre, marginTop: 6 },
});
