import React, { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import type { TexteInscription } from '../../i18n/inscription';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, Fleche } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Ajuste } from './Ajuste';
import { LAINE } from './Fil';

/** Jour et année comme on les écrit, mois de 1 à 12. */
export interface DateChoisie { jour?: number; mois?: number; annee?: number }
type Partie = keyof DateChoisie;

const CETTE_ANNEE = new Date().getFullYear();
const suite = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
const VALEURS: Record<Partie, number[]> = { jour: suite(31, i => i + 1), mois: suite(12, i => i + 1), annee: suite(107, i => CETTE_ANNEE - i) };
const DEPART: Record<Partie, number> = { jour: 1, mois: 1, annee: 2000 };
const PARTIES: Partie[] = ['jour', 'mois', 'annee'];

/** `AAAA-MM-JJ`, ou rien si la date n'est pas finie ou n'existe pas. */
export function ecrireDate({ jour, mois, annee }: DateChoisie) {
  if (!jour || !mois || !annee) return '';
  const d = new Date(annee, mois - 1, jour);
  if (d.getMonth() !== mois - 1 || d > new Date()) return '';
  return `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
}

interface Props { date: DateChoisie; onChange: (date: DateChoisie) => void; t: TexteInscription }
const nommer = (p: Partie, t: TexteInscription) => ({ jour: t.jour, mois: t.mois, annee: t.annee })[p];
const dire = (p: Partie, v: number, t: TexteInscription) => (p === 'mois' ? t.lesMois[v - 1] : String(v));

/** Une roue à faire défiler, ou à toucher. */
function Roue({ partie, valeur, onChange, t }: { partie: Partie; valeur?: number; onChange: (v: number) => void; t: TexteInscription }) {
  const { text } = useBerryStyle();
  const police = text(17, berryFonts.bouton);
  const pas = Math.max(44, (police.lineHeight ?? 24) + 14);
  const liste = VALEURS[partie];
  const roue = useRef<ScrollView>(null);
  const cible = useRef(-1);
  const repos = useRef<ReturnType<typeof setTimeout>>(undefined);
  const aller = (v: number, anime: boolean) => { cible.current = liste.indexOf(v) * pas; roue.current?.scrollTo({ y: cible.current, animated: anime }); };
  useEffect(() => { const m = setTimeout(() => aller(valeur ?? DEPART[partie], false), 0); return () => { clearTimeout(m); clearTimeout(repos.current); }; }, [pas]);
  const choisir = (v: number) => { onChange(v); aller(v, true); };
  return (
    <View style={[styles.roue, { height: pas * 3 }, partie === 'mois' && styles.roueMois]} accessibilityRole="radiogroup" accessibilityLabel={nommer(partie, t)}>
      <View style={[styles.milieu, { top: pas, height: pas }]} />
      <ScrollView
        ref={roue} nestedScrollEnabled showsVerticalScrollIndicator={false} snapToInterval={pas} decelerationRate="fast" scrollEventThrottle={16}
        contentContainerStyle={{ paddingVertical: pas }}
        onScroll={({ nativeEvent: { contentOffset: { y } } }) => {
          clearTimeout(repos.current);
          repos.current = setTimeout(() => { if (Math.abs(y - cible.current) > 3) choisir(liste[Math.max(0, Math.min(liste.length - 1, Math.round(y / pas)))]); }, 140);
        }}
      >
        {liste.map(v => (
          <Pressable key={v} accessibilityRole="radio" accessibilityLabel={dire(partie, v, t)} accessibilityState={{ checked: v === valeur }} aria-checked={v === valeur} onPress={() => choisir(v)} style={[styles.cran, { height: pas }]}>
            <Text numberOfLines={1} style={[police, { color: v === valeur ? c.titre : c.secondaire }, v !== valeur && styles.pale]}>{dire(partie, v, t)}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

export function Roues({ date, onChange, t }: Props) {
  return (
    <View style={styles.roues}>
      {PARTIES.map(p => <Roue key={p} partie={p} valeur={date[p]} onChange={v => onChange({ ...date, [p]: v })} t={t} />)}
    </View>
  );
}

const GATEAU = { source: require('../../../assets/pages/gateau.webp'), forme: 1170 / 1350 };
const ETAGES: Record<Partie, { y: number; l: number }> = { jour: { y: 0.296, l: 0.47 }, mois: { y: 0.555, l: 0.645 }, annee: { y: 0.815, l: 0.8 } };

/** Le gâteau d'anniversaire : un étage pour le jour, un pour le mois, un pour l'année. */
export function Gateau({ date, onChange, t }: Props) {
  const { text } = useBerryStyle();
  const [ouverte, setOuverte] = useState<Partie | null>(null);
  const changer = (p: Partie, sens: number) => {
    const l = VALEURS[p];
    const v = date[p];
    // Les années sont rangées de la plus récente à la plus ancienne.
    const i = v === undefined ? l.indexOf(DEPART[p]) : l.indexOf(v) + (p === 'annee' ? -sens : sens);
    onChange({ ...date, [p]: l[(i + l.length) % l.length] });
  };
  return (
    <>
      <Ajuste forme={GATEAU.forme} max={620}>
        {(l, h) => (
          <>
            <Image source={GATEAU.source} accessible={false} resizeMode="stretch" style={{ width: l, height: h }} />
            {PARTIES.map((p, i) => date[p] !== undefined && (
              <View key={p} style={[styles.flamme, { left: l * [0.376, 0.497, 0.619][i] - 11, top: h * 0.03 - 27 }]}>
                <Svg width={22} height={31} viewBox="0 0 24 34"><Path d="M12 1Q24 16 19 25Q16 32 12 32T5 25Q0 16 12 1Z" fill="#FFB52E" /><Path d="M12 14Q18 22 15.5 27Q14 30 12 30T8.5 27Q6 22 12 14Z" fill="#FFF2B8" /></Svg>
              </View>
            ))}
            {PARTIES.map(p => {
              const v = date[p];
              return (
                <View key={p} style={[styles.etage, { width: l * ETAGES[p].l, left: l * (1 - ETAGES[p].l) / 2, top: h * ETAGES[p].y - 29 }]}>
                  <Fleche sens="gauche" label={`${nommer(p, t)} : ${t.moins}`} onPress={() => changer(p, -1)} style={styles.fleche} />
                  <Pressable accessibilityRole="button" accessibilityLabel={`${nommer(p, t)} : ${v === undefined ? t.choisir : dire(p, v, t)}`} onPress={() => setOuverte(p)} style={styles.valeur}>
                    <Text numberOfLines={1} style={[text(19, berryFonts.bouton), { color: c.texte }]}>{v === undefined ? nommer(p, t) : dire(p, v, t)}</Text>
                  </Pressable>
                  <Fleche sens="droite" label={`${nommer(p, t)} : ${t.plus}`} onPress={() => changer(p, 1)} style={styles.fleche} />
                </View>
              );
            })}
          </>
        )}
      </Ajuste>
      <Fenetre titre={ouverte ? nommer(ouverte, t) : ''} visible={!!ouverte} onFermer={() => setOuverte(null)}>
        {ouverte && <View style={styles.roues}><Roue partie={ouverte} valeur={date[ouverte]} onChange={v => onChange({ ...date, [ouverte]: v })} t={t} /></View>}
        <BoutonPrincipal label={t.fini} onPress={() => setOuverte(null)} />
      </Fenetre>
    </>
  );
}

const styles = StyleSheet.create({
  roues: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 8 },
  roue: { flexGrow: 1, flexBasis: 0, maxWidth: 150, borderRadius: 18, borderWidth: 3, borderColor: LAINE, backgroundColor: c.blanc, overflow: 'hidden' },
  roueMois: { flexGrow: 1.7 },
  milieu: { position: 'absolute', left: 5, right: 5, borderRadius: 12, backgroundColor: '#FCDFE6' },
  cran: { alignItems: 'center', justifyContent: 'center' },
  pale: { opacity: 0.85 },
  etage: { position: 'absolute', height: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fleche: { width: 46, height: 50 },
  valeur: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  flamme: { position: 'absolute', pointerEvents: 'none' },
});
