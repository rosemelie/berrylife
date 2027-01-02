import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet } from 'react-native';
import { Image, Pressable, Text, View } from '../../nuit/rn';
import Svg, { Path } from 'react-native-svg';
import { DESSINS_COMPAGNONS } from '../../data/dessinsCompagnons';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useMouvementReduit, useSansAnimation } from '../../hooks/useSansAnimation';
import { effectiveDateStr, useStore } from '../../store/useStore';
import { majuscule, nomJour } from '../../data/planning';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal } from '../boutons';
import { FondImage, Taille } from '../boutons/FondImage';
import { VISUELS } from '../boutons/visuels';
import { ZoneCaresse } from '../entree/objets';

const MUR = require('../../../assets/chambre/mur.webp');
const COLLINE = require('../../../assets/chambre/colline.webp');
const ROND = require('../../../assets/chambre/des.webp');
const PENSER = require('../../../assets/chambre/penser.webp');
const CALENDRIER = require('../../../assets/chambre/calendrier.webp');
const COEUR = 'M15 26Q-3 13 3 5Q9 -1 15 7Q21 -1 27 5Q33 13 15 26Z';
const CHATOUILLES = ['Ça chatouille !', 'Hihi, arrête !', 'Haha !'];
const MERCIS = ['Hihi !', 'Pat pat !', 'Encore !', 'Ça fait du bien…'];

/** Le dessin fait 560 sur 1084. On en montre `h` de haut, en laissant `bas` sous l'écran. */
const MUR_VU = { l: 560, h: 745, bas: 40 };

interface Props {
  page: Taille;
  /** Agrandissement de la maquette, dessinée sur 390 de large. */
  k: number;
  parler: () => void;
  descendre: () => void;
  calendrier: () => void;
  /** Le grand bouton : ce qu'il y a à faire maintenant. */
  maintenant?: { label: string; onPress: () => void };
}

/** La chambre : le compagnon en grand. On peut lui caresser la tête et lui parler. */
export function Haut({ page, k, parler, descendre, calendrier, maintenant }: Props) {
  const evenements = useStore(s => s.evenements);
  const jour = effectiveDateStr(useStore(s => s.bonbonResetHour));
  const prochain = [...evenements].filter(x => x.date >= jour).sort((a, b) => a.date.localeCompare(b.date) || (a.heure ?? '').localeCompare(b.heure ?? ''))[0];
  const { text, calm } = useBerryStyle();
  const { companion, userName } = useStore();
  const { nom, corps, content } = DESSINS_COMPAGNONS[companion];
  const immobile = useSansAnimation();
  const [taille, setTaille] = useState<Taille>();
  const mouvement = !useMouvementReduit();
  const [caresses, setCaresses] = useState(0);
  const [merci, setMerci] = useState<string | null>(null);
  const [coeurs, setCoeurs] = useState<number[]>([]);
  const bond = useRef(new Animated.Value(0)).current;
  const tortille = useRef(new Animated.Value(0)).current;
  const fleche = useRef(new Animated.Value(0)).current;
  const suite = useRef({ n: 0, quand: 0 }).current;
  // Il respire tout le temps, et cligne des yeux quand le dessin « yeux fermés » existe.
  const souffle = useRef(new Animated.Value(0)).current;
  const [cligne, setCligne] = useState(false);
  const ferme = DESSINS_COMPAGNONS[companion].ferme;
  useEffect(() => {
    if (immobile) return;
    const a = Animated.loop(Animated.sequence([1, 0].map(v => Animated.timing(souffle, { toValue: v, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: false }))));
    a.start();
    return () => { a.stop(); souffle.setValue(0); };
  }, [immobile, souffle]);
  useEffect(() => {
    if (immobile || !ferme) return;
    let rouvrir: ReturnType<typeof setTimeout>;
    const m = setInterval(() => { setCligne(true); rouvrir = setTimeout(() => setCligne(false), 140); }, 3800);
    return () => { clearInterval(m); clearTimeout(rouvrir); setCligne(false); };
  }, [immobile, ferme]);

  useEffect(() => {
    if (immobile) return;
    const a = Animated.loop(Animated.sequence([0, 1].map(v => Animated.timing(fleche, { toValue: 1 - v, duration: 1200, easing: Easing.inOut(Easing.quad), useNativeDriver: false }))));
    a.start();
    return () => { a.stop(); fleche.setValue(0); };
  }, [immobile, fleche]);

  useEffect(() => {
    if (!caresses) return;
    const m = setTimeout(() => setMerci(null), 2200);
    return () => clearTimeout(m);
  }, [caresses]);

  const caresser = () => {
    const t = Date.now();
    if (t - suite.quand > 4000) suite.n = 0;
    suite.quand = t;
    setMerci(MERCIS[Math.min(MERCIS.length - 1, Math.floor(suite.n / 3))]);
    suite.n += 1;
    setCaresses(n => n + 1);
    if (!immobile) setCoeurs(l => [...l, t + suite.n / 100]);
    if (!mouvement) return;
    bond.setValue(0);
    Animated.timing(bond, { toValue: 1, duration: 330, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };

  /** Toucher le ventre : le compagnon se tortille. */
  const chatouiller = () => {
    setMerci(m => CHATOUILLES[(CHATOUILLES.indexOf(m ?? '') + 1) % CHATOUILLES.length]);
    setCaresses(n => n + 1);
    if (!mouvement) return;
    tortille.setValue(0);
    Animated.timing(tortille, { toValue: 1, duration: 620, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };

  // On recule assez pour voir la fenêtre entière. Le lit part du bord gauche : si l'écran est large, c'est le mur de droite qui s'allonge.
  const kMur = Math.max(page.h / MUR_VU.h, page.l / MUR_VU.l);
  const gaucheMur = Math.min(0, (page.l - 390 * kMur) / 2);
  const kColline = Math.max(k, page.l / 1200);
  const prenom = userName.trim();
  const milieu = page.l / 2;
  const cadre = (x: number, bas: number, l: number, h: number) => ({ position: 'absolute', left: milieu + (x - 195) * k, bottom: bas * k, width: l * k, height: h * k }) as const;

  return (
    <View accessibilityLabel={`La chambre de ${nom}`} style={[styles.haut, { height: page.h, backgroundColor: calm ? '#FFF3F6' : '#FFDCE9' }]}>
      {calm
        ? <Image source={COLLINE} accessible={false} resizeMode="stretch" style={[styles.decor, { width: 1200 * kColline, height: 660 * kColline, left: milieu - 600 * kColline, bottom: -505 * kColline }]} />
        : <Image source={MUR} accessible={false} resizeMode="stretch" style={[styles.decor, { width: MUR_VU.l * kMur, height: 1084 * kMur, left: gaucheMur, bottom: -MUR_VU.bas * kMur }]} />}

      <Pressable accessibilityRole="button" accessibilityLabel={prochain ? `Mon planning. Prochain : ${prochain.nom}, ${nomJour(prochain.date)}` : 'Mon planning'} onPress={calendrier} style={[cadre(274, 430, 110, 118), styles.calendrier]}>
        <Image source={CALENDRIER} accessible={false} resizeMode="contain" style={{ width: 82 * k, height: 78 * k }} />
        {prochain && (
          <View style={styles.prochain}>
            <Text style={[text(13, berryFonts.titre), { color: c.titre }]}>{prochain.date === jour ? 'Aujourd’hui' : majuscule(nomJour(prochain.date))}</Text>
            <Text numberOfLines={1} style={[text(12, berryFonts.bouton), { color: c.texte }]}>{prochain.nom}</Text>
          </View>
        )}
      </Pressable>

      {corps && (
        <>
          <View style={[cadre(115, 52, 160, 28), styles.ombre]} />
          <Animated.View
            style={[cadre(45, 64, 300, 400), styles.dessin, {
              transformOrigin: '50% 100%',
              transform: [
                { rotate: tortille.interpolate({ inputRange: [0, 0.15, 0.35, 0.55, 0.75, 1], outputRange: ['0deg', '-4deg', '4deg', '-3deg', '2deg', '0deg'] }) },
                { scaleX: bond.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.04, 1] }) },
                { scaleY: bond.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 0.94, 1] }) },
                { scaleY: souffle.interpolate({ inputRange: [0, 1], outputRange: [1, 1.018] }) },
              ],
            }]}
          >
            <Image source={corps} accessibilityLabel={nom} resizeMode="contain" style={[styles.plein, { opacity: (merci && content) || cligne ? 0 : 1 }]} />
            {ferme && <Image source={ferme} accessible={false} resizeMode="contain" style={[styles.plein, { opacity: cligne ? 1 : 0 }]} />}
            {content && <Image source={content} accessible={false} resizeMode="contain" style={[styles.plein, { opacity: merci ? 1 : 0 }]} />}
          </Animated.View>
          <ZoneCaresse label={`Caresser la tête de ${nom}`} style={cadre(76, 252, 238, 200)} pas={58 * k} onCaresse={caresser} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Chatouiller le ventre de ${nom}`} onPress={chatouiller} style={cadre(120, 146, 150, 100)} />
          {coeurs.map((id, i) => <Coeur key={id} rang={i} k={k} cadre={cadre(180, 400, 30, 28)} fini={() => setCoeurs(l => l.filter(x => x !== id))} />)}
        </>
      )}

      {/* En bas au milieu ; la largeur est limitée pour ne pas toucher l'icône. */}
      <View
        accessibilityLiveRegion="polite" onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}
        style={[styles.bulle, { alignSelf: 'center', maxWidth: 196 * k, bottom: (calm ? 74 : 88) * k + (maintenant ? 62 : 0) }]}
      >
        <FondImage visuels={VISUELS.bulle} taille={taille} />
        <Text style={[text(20, berryFonts.bouton), styles.texte]}>{merci ?? (prenom ? `Coucou ${prenom}\u00A0!` : 'Coucou\u00A0!')}</Text>
      </View>

      <Pressable accessibilityRole="button" accessibilityLabel={`Parler à ${nom}`} onPress={parler} style={({ pressed }) => [cadre(296, maintenant ? 78 + 72 / k : 78, 84, 80), pressed && styles.appui]}>
        <Image source={PENSER} accessible={false} resizeMode="stretch" style={styles.plein} />
      </Pressable>

      {maintenant && <BoutonPrincipal label={maintenant.label} onPress={maintenant.onPress} style={[styles.maintenant, { bottom: (calm ? 14 : 28) * k + 56 }]} />}
      <View style={[styles.boutons, { bottom: (calm ? 14 : 28) * k }]}>
        <Animated.View style={{ transform: [{ translateY: fleche.interpolate({ inputRange: [0, 1], outputRange: [0, 5] }) }] }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Descendre à la commode" onPress={descendre} style={styles.fleche}>
            <Image source={ROND} accessible={false} resizeMode="stretch" style={styles.plein} />
            <View><Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#D70007" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round"><Path d="M4 8l8 8l8-8" /></Svg></View>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

function Coeur({ rang, k, cadre, fini }: { rang: number; k: number; cadre: object; fini: () => void }) {
  const t = useRef(new Animated.Value(0)).current;
  const fin = useRef(fini);
  const dx = useRef((rang % 2 ? 1 : -1) * (20 + ((rang * 23) % 60))).current;
  useEffect(() => {
    const a = Animated.timing(t, { toValue: 1, duration: 1100, easing: Easing.out(Easing.quad), useNativeDriver: false });
    a.start(({ finished }) => { if (finished) fin.current(); });
    return () => a.stop();
  }, [t]);
  return (
    <Animated.View style={[cadre, styles.dessin, {
      opacity: t.interpolate({ inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] }),
      transform: [
        { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [dx * k * 0.5, dx * k] }) },
        { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -90 * k] }) },
      ],
    }]}>
      <Svg width="100%" height="100%" viewBox="-2 -2 34 32"><Path d={COEUR} fill={dx > 0 ? '#D70007' : '#F285C0'} stroke="#fff" strokeWidth={2.5} /></Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  haut: { overflow: 'hidden' },
  calendrier: { alignItems: 'center' },
  maintenant: { position: 'absolute', alignSelf: 'center', minWidth: 236, minHeight: 62, zIndex: 2 },
  prochain: { marginTop: 2, maxWidth: '100%', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, borderWidth: 2.5, borderColor: '#562618', backgroundColor: c.papier, alignItems: 'center' },
  decor: { position: 'absolute', pointerEvents: 'none' },
  dessin: { pointerEvents: 'none' },
  plein: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' },
  ombre: { borderRadius: '50%', backgroundColor: 'rgba(70,21,28,0.2)', pointerEvents: 'none' },
  bulle: { position: 'absolute', minWidth: 150, paddingTop: 15, paddingBottom: 21, paddingHorizontal: 20, pointerEvents: 'none' },
  texte: { textAlign: 'center', color: c.bulle },
  boutons: { position: 'absolute', alignSelf: 'center', alignItems: 'center', gap: 4, width: '100%' },
  appui: { transform: [{ translateY: 3 }], opacity: 0.88 },
  fleche: { width: 48, height: 50, paddingBottom: 5, alignItems: 'center', justifyContent: 'center' },
});
