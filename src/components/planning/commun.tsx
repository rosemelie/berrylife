import React from 'react';
import { ImageSourcePropType, Modal, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { Moment, useStore, CouleurQuete } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret, MoinsPlus } from '../boutons';
import { Visuel } from '../boutons/visuels';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { lavande } from '../quetes/bonbons';
import { BONBONS, LIGNES } from '../quetes/dessins';
import { nomHeure } from '../../data/planning';

/** Les dessins au contour brun, rangés par thème. */
export const DESSINS_QUETES: Record<string, { nom: string; source: ImageSourcePropType }> = {
  dents: { nom: 'Dents', source: require('../../../assets/pages/cf-i-dents.webp') },
  douche: { nom: 'Douche', source: require('../../../assets/mondes/icone-douche.webp') },
  dormir: { nom: 'Dormir', source: require('../../../assets/mondes/icone-dormir.webp') },
  boisson: { nom: 'Boisson', source: require('../../../assets/mondes/icone-the.webp') },
  menage: { nom: 'Ménage', source: require('../../../assets/mondes/icone-menage.webp') },
  courses: { nom: 'Courses', source: require('../../../assets/mondes/icone-courses.webp') },
  plantes: { nom: 'Plantes', source: require('../../../assets/mondes/icone-nature.webp') },
  doudou: { nom: 'Doudou', source: require('../../../assets/mondes/icone-doudou.webp') },
  trajet: { nom: 'Trajet', source: require('../../../assets/mondes/icone-bus.webp') },
  appel: { nom: 'Appel', source: require('../../../assets/mondes/icone-appels.webp') },
  amis: { nom: 'Amis', source: require('../../../assets/mondes/icone-monde.webp') },
  creation: { nom: 'Création', source: require('../../../assets/mondes/icone-dessin.webp') },
  soleil: { nom: 'Soleil', source: require('../../../assets/mondes/icone-me-recharge.webp') },
  lune: { nom: 'Lune', source: require('../../../assets/pages/cf-i-lune.webp') },
  coeurs: { nom: 'Soin', source: require('../../../assets/pages/cf-i-coeurs.webp') },
};
export const GROUPES_DESSINS: [string, string[]][] = [
  ['Moi', ['dents', 'douche', 'dormir', 'boisson', 'coeurs', 'soleil', 'lune', 'doudou']],
  ['La maison', ['menage', 'courses', 'plantes']],
  ['Dehors et les autres', ['trajet', 'appel', 'amis', 'creation']],
];
/** Le dessin habituel d'une routine de l'application. */
export const DESSIN_ROUTINE: Record<number, string> = {
  12: 'soleil', 14: 'boisson', 39: 'plantes', 10: 'soleil', 37: 'douche', 11: 'dents', 47: 'coeurs', 48: 'coeurs', 26: 'douche', 27: 'douche', 38: 'coeurs',
  49: 'soleil', 13: 'courses', 28: 'courses', 50: 'doudou', 15: 'dormir', 51: 'menage', 35: 'menage', 52: 'trajet', 53: 'appel', 54: 'lune', 55: 'dormir',
  56: 'dormir', 57: 'plantes', 58: 'menage',
};

/** Le dessin choisi (celui de l'application ou un des siens). */
export function useDessin() {
  const miens = useStore(s => s.mesDessins);
  return (cle?: string): ImageSourcePropType | undefined => (!cle ? undefined : miens[cle] ? { uri: miens[cle] } : DESSINS_QUETES[cle]?.source);
}

const tissu = (source: number): Visuel[] => [{ l: 236, h: 64, source, entiere: true }];
export const COULEURS: Record<CouleurQuete, { nom: string; ligne: Visuel[] }> = {
  rose: { nom: 'Rose', ligne: tissu(require('../../../assets/pages/cf-l-escargot.webp')) },
  bleu: { nom: 'Bleu', ligne: LIGNES.bleue },
  jaune: { nom: 'Jaune', ligne: LIGNES.jaune },
  lilas: { nom: 'Lilas', ligne: tissu(require('../../../assets/pages/cf-l-coeurs.webp')) },
  vert: { nom: 'Vert', ligne: LIGNES.verte },
  peche: { nom: 'Pêche', ligne: tissu(require('../../../assets/pages/cf-l-livre.webp')) },
};

export const Dessin = ({ source, taille }: { source: ImageSourcePropType; taille: number }) => <Image source={source} accessible={false} resizeMode="contain" style={{ width: taille, height: taille }} />;

export function useEncre() {
  const { calm, text } = useBerryStyle();
  const dark = useStore(s => s.darkMode);
  return {
    calm,
    t: (n: number, f: Parameters<typeof text>[1] = berryFonts.bouton, couleur?: string) => [text(n, f), { color: couleur ?? (calm ? lavande.texte : c.texte) }],
    titre: dark ? '#FFB3C4' : calm ? lavande.titre : c.titre,
    doux: dark ? '#E9DDF2' : calm ? lavande.doux : c.secondaire,
    fond: dark ? '#1a1520' : calm ? lavande.fond : '#FDEFF3',
  };
}

/** Un bonbon et ce qu'il prend : « −3 ». */
export function Cout({ n }: { n: number }) {
  const { t, doux } = useEncre();
  if (!n) return <Text style={t(14, berryFonts.bouton, doux)}>0</Text>;
  return <View style={styles.cout}><Text style={t(15.5)}>−{n}</Text><Dessin source={BONBONS.rose} taille={20} /></View>;
}

export function Bouton({ label, onPress }: { label: string; onPress: () => void }) {
  const { calm } = useBerryStyle();
  const B = calm ? BoutonLavande : BoutonPrincipal;
  return <B label={label} onPress={onPress} />;
}
/** Les dessins des choix : un par réponse, pour les reconnaître sans tout lire. */
export const DESSINS_CHOIX = {
  soleil: require('../../../assets/mondes/icone-me-recharge.webp'),
  nuage: require('../../../assets/mondes/icone-ca-depend.webp'),
  lune: require('../../../assets/pages/cf-i-lune.webp'),
  lit: require('../../../assets/mondes/icone-dormir.webp'),
  coeurs: require('../../../assets/pages/cf-i-coeurs.webp'),
  cible: require('../../../assets/pages/cf-i-focus.webp'),
  calendrier: require('../../../assets/chambre/calendrier.webp'),
  idee: require('../../../assets/pages/cf-i-idee.webp'),
  escargot: require('../../../assets/pages/cf-i-escargot.webp'),
};

/** Une réponse : son dessin dans un rond, cerclé quand elle est choisie. */
export function Tuile({ label, coche, onPress, dessin, chiffre, deux }: { label: string; coche: boolean; onPress: () => void; dessin: keyof typeof DESSINS_CHOIX; chiffre?: string; /** Deux par rangée au lieu de trois. */ deux?: boolean }) {
  const e = useEncre();
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={label} accessibilityState={{ checked: coche }} aria-checked={coche} onPress={onPress} style={[styles.tuile, deux && styles.tuileDeux]}>
      <View style={[styles.rond, coche && { borderColor: e.titre, backgroundColor: e.calm ? '#E9DDF6' : '#FBDCE6' }]}>
        <Dessin source={DESSINS_CHOIX[dessin]} taille={48} />
        {!!chiffre && <Text style={[...e.t(13, berryFonts.titre, '#FFFFFF'), styles.chiffre]}>{chiffre}</Text>}
      </View>
      <Text style={[...e.t(14.5, coche ? berryFonts.titre : berryFonts.bouton, coche ? e.titre : undefined), styles.centre]}>{label}</Text>
    </Pressable>
  );
}
export const Rangee = ({ children, label }: { children: React.ReactNode; label?: string }) => <View style={styles.rangee} accessibilityRole="radiogroup" accessibilityLabel={label}>{children}</View>;

/** Les trois places sur le chemin du soleil, en parts de la largeur et de la hauteur du dessin. */
const CIEL = [
  { v: 'matin', nom: 'Matin', dessin: 'soleil', x: 0.18, y: 0.6 },
  { v: 'apresMidi', nom: 'Après-midi', dessin: 'nuage', x: 0.5, y: 0.3 },
  { v: 'soir', nom: 'Soir', dessin: 'lune', x: 0.82, y: 0.6 },
] as const;
const PAYSAGE = require('../../../assets/pages/ciel-moments.webp');

/** « Vers quel moment ? » : un ciel qui va du matin au soir. Retoucher le moment choisi : peu importe. */
export function ChoixMoment({ moment, heure, onChange }: { moment?: Moment; heure?: string; onChange: (moment?: Moment, heure?: string) => void }) {
  const e = useEncre();
  const minutes = heure ? Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3)) : 0;
  const ecrire = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const deMoment = (m: number): Moment => (m < 12 * 60 ? 'matin' : m < 18 * 60 ? 'apresMidi' : 'soir');
  return (
    <>
      <View accessibilityRole="radiogroup" accessibilityLabel="À quel moment ?" style={[styles.ciel, e.calm && styles.cielCalme]}>
        {!e.calm && <Image source={PAYSAGE} accessible={false} resizeMode="stretch" style={styles.paysage} />}
        {CIEL.map(x => {
          const on = moment === x.v;
          return (
            <Pressable key={x.v} accessibilityRole="radio" accessibilityLabel={x.nom} accessibilityState={{ checked: on }} aria-checked={on}
              onPress={() => onChange(on && !heure ? undefined : x.v)} style={[styles.place, { left: `${(x.x - 0.16) * 100}%`, top: `${x.y * 100 - 22}%` }]}>
              <View style={[styles.astre, on && { borderColor: e.titre, backgroundColor: c.papier }]}><Dessin source={DESSINS_CHOIX[x.dessin]} taille={on ? 54 : 48} /></View>
              <View style={[styles.etiquette, on && { backgroundColor: e.titre }]}><Text style={e.t(14, on ? berryFonts.titre : berryFonts.bouton, on ? '#FFFFFF' : c.texte)}>{x.nom}</Text></View>
            </Pressable>
          );
        })}
      </View>
      {!moment && <Text style={[...e.t(14, berryFonts.bouton, e.doux), styles.centre]}>Peu importe le moment.</Text>}
      {heure
        ? <>
            <MoinsPlus nom="Heure" valeur={minutes} min={0} max={23 * 60 + 30} affichage={nomHeure(heure)} onChange={v => { const m = Math.max(0, Math.min(1410, minutes + Math.sign(v - minutes) * 30)); onChange(deMoment(m), ecrire(m)); }} />
            <LienDiscret taille={15} label="Sans heure précise" onPress={() => onChange(moment)} />
          </>
        : <LienDiscret taille={15} label="À une heure précise" onPress={() => onChange(moment ?? 'matin', '09:00')} />}
    </>
  );
}

/** Une page posée par-dessus, sur toute la hauteur. */
export function PageModale({ titre, onFermer, children }: { titre: string; onFermer: () => void; children: React.ReactNode }) {
  const sansAnimation = useSansAnimation();
  const e = useEncre();
  return (
    <Modal visible transparent animationType={sansAnimation ? 'none' : 'fade'} onRequestClose={onFermer}>
      <View style={[styles.page, { backgroundColor: e.fond }]} accessibilityViewIsModal>
        <SafeAreaView edges={['top', 'bottom']} style={styles.page}>
          <ScrollView contentContainerStyle={styles.contenu} keyboardShouldPersistTaps="handled">
            <EnTete titre={titre} retour={onFermer} />
            {children}
          </ScrollView>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
export function EnTete({ titre, retour }: { titre: string; retour: () => void }) {
  const e = useEncre();
  return (
    <View style={styles.entete}>
      <Pressable accessibilityRole="button" accessibilityLabel="Retour" onPress={retour} style={styles.retour}>
        <Text style={e.t(34, berryFonts.titre, e.titre)}>‹</Text>
      </Pressable>
      <Text accessibilityRole="header" style={[...e.t(25, berryFonts.titre, e.titre), styles.titre]}>{titre}</Text>
      <View style={styles.retour} />
    </View>
  );
}

const styles = StyleSheet.create({
  cout: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  rangee: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: 10 },
  tuile: { width: '33.33%', alignItems: 'center', gap: 4, paddingHorizontal: 2 },
  tuileDeux: { width: '50%' },
  rond: { width: 74, height: 74, borderRadius: 37, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  chiffre: { position: 'absolute', right: 4, bottom: 4, minWidth: 20, textAlign: 'center', borderRadius: 10, overflow: 'hidden', backgroundColor: c.titre },
  centre: { textAlign: 'center' },
  ciel: { width: '100%', aspectRatio: 1074 / 600 },
  cielCalme: { backgroundColor: '#F3ECFB', borderRadius: 24 },
  paysage: { position: 'absolute', width: '100%', height: '100%' },
  place: { position: 'absolute', width: '32%', alignItems: 'center', gap: 2 },
  astre: { width: 68, height: 68, borderRadius: 34, borderWidth: 4, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  etiquette: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12, backgroundColor: c.papier },
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 460, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 30, gap: 12 },
  entete: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  retour: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  titre: { flex: 1, textAlign: 'center' },
});
