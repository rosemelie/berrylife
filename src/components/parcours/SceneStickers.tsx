import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, StyleSheet } from 'react-native';
import { Image, Text, TextInput, View } from '../../nuit/rn';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import type { TexteInscription } from '../../i18n/inscription';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Choix, STICKERS, styleSaisie } from './Champs';
import { A_GLISSER, auClavier, Eclats, Repere, Scene } from './Scene';

const CARNET = require('../../../assets/pages/carnet.webp');
const PINCE = { ouverte: require('../../../assets/pages/pince-ouverte.webp'), fermee: require('../../../assets/pages/pince-fermee.webp') };

/** Milieu du sticker sur le carnet, et son angle. */
export type PlaceSticker = [number, number, number];
export const PLACES: Record<'genre' | 'pronoms', PlaceSticker> = { genre: [262, 226, -3], pronoms: [150, 306, 2] };
const PLANCHE = [[106, 516], [286, 516], [106, 590], [286, 590], [106, 664], [286, 664]];
const ANGLES = [-1.5, 1.5, 1, -1.5, 1, -1.5];
/** La pince posée en bas de la feuille : x, y, angle, taille. */
const REPOS = [116, 726, -90, 0.56];
const LIBRE = '';

const tailleMot = (mot: string) => 17.5 * Math.min(1, 9.5 / Math.max(...mot.split(/[ -]/).map(m => m.length)), mot.length > 18 ? 0.8 : mot.length > 10 ? 0.92 : 1);
function DessinSticker({ rang, label }: { rang: number; label: string }) {
  const t = tailleMot(label);
  return (
    <>
      <Image source={STICKERS[rang]} accessible={false} resizeMode="stretch" style={styles.sticker} />
      <View style={styles.mot}><Text numberOfLines={2} style={[styles.lettres, { fontSize: t, lineHeight: t * 1.08 }]}>{label}</Text></View>
    </>
  );
}

export interface SurCarnet { rang: number; label: string; place: PlaceSticker }
/** La page du carnet, dans les mesures de la maquette : 394 sur 414. */
export function Carnet({ nom, jour, stickers = [] }: { nom: string; jour?: string; stickers?: SurCarnet[] }) {
  return (
    <View style={styles.carnet}>
      <Image source={CARNET} accessible={false} resizeMode="stretch" style={styles.carnet} />
      <Text numberOfLines={1} style={[styles.nom, nom.length > 10 && styles.nomLong]}>{nom}</Text>
      {!!jour && <Text numberOfLines={1} style={styles.jour}>{jour}</Text>}
      {stickers.map(s => (
        <View key={s.rang + s.label} style={[styles.boite, { left: s.place[0] - 90, top: s.place[1] - 46, transform: [{ rotate: `${s.place[2]}deg` }] }]}><DessinSticker rang={s.rang} label={s.label} /></View>
      ))}
    </View>
  );
}

interface Props {
  titre: string; aide: string; options: Choix[];
  valeur: string; onChange: (v: string) => void;
  place: PlaceSticker; onPlace: (p: PlaceSticker) => void; parDefaut: PlaceSticker;
  carnet: React.ComponentProps<typeof Carnet>;
  t: TexteInscription;
}

type Corps = { x: Animated.Value; y: Animated.Value; r: Animated.Value; s: Animated.Value; p: PlaceSticker };

/** On attrape un sticker avec la pince, et on le colle où on veut sur le carnet. */
export function SceneStickers({ titre, aide, options, valeur, onChange, place, onPlace, parDefaut, carnet, t }: Props) {
  const immobile = useMouvementReduit();
  const [message, setMessage] = useState(aide);
  const [tenu, setTenu] = useState<string | null>(null);
  const [saisie, setSaisie] = useState<string | null>(null);
  const [eclat, setEclat] = useState<{ n: number; x: number; y: number } | null>(null);
  const motLibre = valeur && !options.some(o => o.id === valeur) ? valeur : '';
  const tous = [...options, { id: LIBRE, label: motLibre || t.ecrire }];
  const choisi = motLibre ? LIBRE : valeur || null;
  const chez = (i: number): PlaceSticker => [PLANCHE[i][0], PLANCHE[i][1], ANGLES[i]];
  const cible = (id: string, i: number) => (choisi === id || (id === LIBRE && saisie !== null) ? place : chez(i));

  const corps = useRef<Record<string, Corps>>({}).current;
  tous.forEach(({ id }, i) => {
    if (corps[id]) return;
    const p = cible(id, i);
    corps[id] = { x: new Animated.Value(p[0]), y: new Animated.Value(p[1]), r: new Animated.Value(p[2]), s: new Animated.Value(1), p };
  });
  const mettre = (b: Corps, p: PlaceSticker, doux: boolean, s = 1) => {
    b.p = p;
    [[b.x, p[0]], [b.y, p[1]], [b.r, p[2]], [b.s, s]].forEach(([v, n]) => {
      if (doux && !immobile) Animated.timing(v as Animated.Value, { toValue: n as number, duration: 220, easing: Easing.out(Easing.back(1.3)), useNativeDriver: false }).start();
      else { (v as Animated.Value).stopAnimation(); (v as Animated.Value).setValue(n as number); }
    });
  };
  const ranger = () => tous.forEach(({ id }, i) => { if (tenue.current !== id) mettre(corps[id], cible(id, i), true); });
  useEffect(ranger, [valeur, place, saisie]);

  // La pince suit le doigt, avec un petit retard.
  const pince = useRef({ v: REPOS.map(n => new Animated.Value(n)), ou: [...REPOS], vers: [...REPOS], tour: 0, seule: false }).current;
  const tenue = useRef<string | null>(null);
  const minuteurs = useRef<ReturnType<typeof setTimeout>[]>([]);
  const suivre = () => {
    if (pince.tour) return;
    const pas = () => {
      const vite = immobile ? 1 : tenue.current !== null ? 0.42 : 0.26;
      let reste = 0;
      const avant = pince.ou[0];
      pince.ou.forEach((n, i) => {
        const e = pince.vers[i] - n;
        const fini = Math.abs(e) < (i < 3 ? 0.08 : 0.002);
        pince.ou[i] = fini ? pince.vers[i] : n + e * vite;
        if (!fini) reste++;
        pince.v[i].setValue(pince.ou[i]);
      });
      if (tenue.current !== null) {
        const b = corps[tenue.current];
        const penche = immobile ? 0 : b.p[2] * 0.8 + Math.max(-14, Math.min(14, (pince.ou[0] - avant) * 1.1)) * 0.2;
        mettre(b, [pince.ou[0] - 68, pince.ou[1] - 4, Math.abs(penche) < 0.06 ? 0 : penche], false, 1.06);
        if (b.p[2]) reste++;
      }
      pince.tour = reste ? requestAnimationFrame(pas) : 0;
    };
    pince.tour = requestAnimationFrame(pas);
  };
  useEffect(() => () => { cancelAnimationFrame(pince.tour); minuteurs.current.forEach(clearTimeout); }, [pince]);
  const aller = (p: number[]) => { pince.vers = p; suivre(); };
  const suisDoigt = ({ x, y }: { x: number; y: number }) => aller([x - 28, y - 70, 0, 0.86]);
  const repos = () => aller([...REPOS]);

  const lever = (id: string) => { tenue.current = id; setTenu(id); setMessage(t.colleOu); suivre(); };
  const poser = (id: string, [x, y, r]: PlaceSticker) => {
    const p: PlaceSticker = [Math.max(98, Math.min(292, x)), Math.max(70, Math.min(366, y)), Math.max(-9, Math.min(9, r || Math.random() * 8 - 4))];
    onPlace(p);
    if (id === LIBRE && !motLibre) { setSaisie(''); return; }
    if (choisi !== id) onChange(id);
    if (!immobile) setEclat(e => ({ n: (e?.n ?? 0) + 1, x: p[0], y: p[1] }));
    setMessage(t.colleFait);
  };
  const retirer = (id: string) => { if (choisi === id) onChange(''); setMessage(aide); const i = tous.findIndex(o => o.id === id); mettre(corps[id], chez(i), true); };
  const lacher = () => {
    const id = tenue.current;
    tenue.current = null;
    setTenu(null);
    if (id === null) return;
    const p = corps[id].p;
    if (p[1] < 396 && p[0] > 0 && p[0] < 390) poser(id, p); else retirer(id);
  };
  /** Toucher un sticker : la pince fait le trajet toute seule. */
  const toutSeul = (id: string) => {
    if (pince.seule) return;
    pince.seule = true;
    const [x, y] = corps[id].p;
    const pris = choisi === id;
    const i = tous.findIndex(o => o.id === id);
    const apres = (f: () => void, ms: number) => { minuteurs.current.push(setTimeout(f, immobile ? 0 : ms)); };
    aller([x + 68, y + 4, 0, 0.86]);
    apres(() => {
      lever(id);
      const b = pris ? chez(i) : parDefaut;
      aller([b[0] + 68, b[1] + 4, 0, 0.86]);
      apres(() => {
        tenue.current = null;
        setTenu(null);
        if (pris) retirer(id); else poser(id, [...parDefaut]);
        repos();
        pince.seule = false;
      }, 520);
    }, 300);
  };
  const actions = useRef({ lever, lacher, toutSeul, suisDoigt, repos, retirer });
  actions.current = { lever, lacher, toutSeul, suisDoigt, repos, retirer };

  const finSaisie = () => {
    const mot = (saisie ?? '').trim();
    setSaisie(null);
    if (mot) { onChange(mot); setMessage(t.colleFait); } else setMessage(aide);
  };

  return (
    <>
      <Scene titre={titre} aide={message} onSurvol={p => { if (tenue.current === null && !pince.seule) { if (p) suisDoigt(p); else repos(); } }}>
        {repere => (
          <>
            <Carnet {...carnet} />
            {PLANCHE.map(([x, y]) => <View key={`${x}-${y}`} style={[styles.trou, { left: x - 79, top: y - 29 }]} />)}
            <View accessibilityRole="radiogroup" accessibilityLabel={titre} style={styles.tous}>
              {tous.map((o, i) => (
                <Attrape key={o.id} id={o.id} label={o.label} rang={i} b={corps[o.id]} choisi={choisi === o.id} tenu={tenu === o.id} repere={repere} actions={actions} occupee={() => pince.seule} />
              ))}
            </View>
            {eclat && <Eclats key={eclat.n} x={eclat.x} y={eclat.y} />}
            <Animated.View style={[styles.pince, { transform: [
              { translateX: Animated.subtract(pince.v[0], 22) }, { translateY: Animated.subtract(pince.v[1], 14) },
              { rotate: pince.v[2].interpolate({ inputRange: [-90, 0], outputRange: ['-90deg', '0deg'] }) }, { scale: pince.v[3] },
            ] }]}>
              <Image source={PINCE.ouverte} accessible={false} style={[styles.pinceDessin, tenu !== null && styles.cache]} />
              <Image source={PINCE.fermee} accessible={false} style={[styles.pinceDessin, tenu === null && styles.cache]} />
            </Animated.View>
          </>
        )}
      </Scene>
      <Fenetre titre={titre} visible={saisie !== null} onFermer={() => setSaisie(null)}>
        <TextInput
          autoFocus value={saisie ?? ''} onChangeText={setSaisie} maxLength={24} accessibilityLabel={t.tonMot} placeholder={t.tonMot} placeholderTextColor={c.bloque} onSubmitEditing={finSaisie}
          style={styleSaisie}
        />
        <BoutonPrincipal label={t.fini} onPress={finSaisie} />
      </Fenetre>
    </>
  );
}

interface Actions { lever: (id: string) => void; lacher: () => void; toutSeul: (id: string) => void; suisDoigt: (p: { x: number; y: number }) => void; repos: () => void; retirer: (id: string) => void }
function Attrape({ id, label, rang, b, choisi, tenu, repere, actions, occupee }: { id: string; label: string; rang: number; b: Corps; choisi: boolean; tenu: boolean; repere: Repere; actions: React.RefObject<Actions>; occupee: () => boolean }) {
  const gestes = useMemo(() => {
    let leve = false;
    let ignore = false;
    const fin = () => { if (leve) actions.current.lacher(); leve = false; if (repere.tactile()) actions.current.repos(); };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => { leve = false; ignore = occupee(); repere.mesurer(); },
      onPanResponderMove: (_, g) => {
        if (ignore || (!leve && Math.hypot(g.dx, g.dy) < 6)) return;
        if (!leve) { leve = true; actions.current.lever(id); }
        actions.current.suisDoigt(repere.vers(g.moveX, g.moveY));
      },
      onPanResponderRelease: () => { if (ignore) return; if (leve) fin(); else actions.current.toutSeul(id); },
      onPanResponderTerminate: () => { if (!ignore) fin(); },
    }).panHandlers;
  }, [id, repere, actions, occupee]);
  return (
    <Animated.View style={[styles.boite, tenu && styles.leve, { transform: [
      { translateX: Animated.subtract(b.x, 90) }, { translateY: Animated.subtract(b.y, 46) },
      { rotate: b.r.interpolate({ inputRange: [-90, 90], outputRange: ['-90deg', '90deg'] }) }, { scale: b.s },
    ] }]}>
      <DessinSticker rang={rang} label={label} />
      <View
        {...gestes} {...auClavier(() => actions.current.toutSeul(id))}
        accessible accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: choisi }} aria-checked={choisi} style={[styles.attrape, A_GLISSER]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  carnet: { position: 'absolute', left: 0, top: 0, width: 394, height: 414, pointerEvents: 'none' },
  nom: { position: 'absolute', left: 166, top: 100, maxWidth: 180, fontFamily: berryFonts.titre, fontSize: 30, lineHeight: 40, color: c.titre, transform: [{ rotate: '-2deg' }] },
  nomLong: { fontSize: 21 },
  jour: { position: 'absolute', left: 168, top: 142, fontFamily: berryFonts.bouton, fontSize: 18, lineHeight: 24, color: '#3C7A1E', transform: [{ rotate: '-2deg' }] },
  tous: { position: 'absolute', left: 0, top: 0, width: 390, height: 762, pointerEvents: 'box-none' },
  boite: { position: 'absolute', left: 0, top: 0, width: 180, height: 96, transformOrigin: '50% 48%', pointerEvents: 'box-none' },
  leve: { zIndex: 5 },
  attrape: { position: 'absolute', left: 6, top: 12, width: 168, height: 68, borderRadius: 34 },
  sticker: { position: 'absolute', left: 0, top: 0, width: 180, height: 96, pointerEvents: 'none' },
  mot: { position: 'absolute', left: 72, right: 18, top: 25, height: 42, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  lettres: { textAlign: 'center', color: c.texte, fontFamily: berryFonts.bouton },
  trou: { position: 'absolute', width: 158, height: 58, borderWidth: 3, borderStyle: 'dashed', borderColor: '#CBA0DA', borderRadius: 30, pointerEvents: 'none' },
  pince: { position: 'absolute', left: 0, top: 0, width: 90, height: 300, zIndex: 7, transformOrigin: '22px 14px', pointerEvents: 'none' },
  pinceDessin: { position: 'absolute', left: 0, top: 0, width: 90, height: 300 },
  cache: { opacity: 0 },
});
