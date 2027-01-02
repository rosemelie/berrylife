import React from 'react';
import { ImageSourcePropType, Modal, StyleSheet } from 'react-native';
import { Image, Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { Moment, useStore, CouleurQuete } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, MoinsPlus } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { Visuel } from '../boutons/visuels';
import { BoutonLavande, ReponseLavande } from '../quetes/BoutonsLavande';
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

/** Une réponse sur son tissu de couleur, avec son dessin. Choisie : cerclée et cochée. */
export function Choix({ label, coche, onPress, dessin, couleur = 'rose', chiffre }: { label: string; coche: boolean; onPress: () => void; dessin?: keyof typeof DESSINS_CHOIX; couleur?: CouleurQuete; chiffre?: string }) {
  const { calm, text } = useBerryStyle();
  if (calm) return <ReponseLavande compact label={label} selected={coche} onPress={onPress} style={{ width: '100%' }} />;
  return (
    <View style={[styles.cercle, coche && styles.cercleChoisi]}>
      <BoutonImage label={label} role="radio" selected={coche} onPress={onPress} visuels={COULEURS[couleur].ligne} style={styles.choix}>
        <View style={styles.dessin}>
          {!!dessin && <Dessin source={DESSINS_CHOIX[dessin]} taille={34} />}
          {!!chiffre && <Text style={[text(13, berryFonts.titre), styles.chiffre]}>{chiffre}</Text>}
        </View>
        <Text style={[text(16.5, berryFonts.bouton), styles.mot]}>{label}</Text>
        <Text style={[text(20, berryFonts.titre), styles.coche, !coche && styles.cachee]}>✓</Text>
      </BoutonImage>
    </View>
  );
}
export const Rangee = ({ children, label }: { children: React.ReactNode; label?: string }) => <View style={styles.rangee} accessibilityRole="radiogroup" accessibilityLabel={label}>{children}</View>;

/** « À quel moment ? » : un moment de la journée, ou une heure précise. */
export function ChoixMoment({ moment, heure, onChange }: { moment?: Moment; heure?: string; onChange: (moment?: Moment, heure?: string) => void }) {
  const minutes = heure ? Number(heure.slice(0, 2)) * 60 + Number(heure.slice(3)) : 0;
  const ecrire = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const deMoment = (m: number): Moment => (m < 12 * 60 ? 'matin' : m < 18 * 60 ? 'apresMidi' : 'soir');
  return (
    <>
      <Rangee label="À quel moment ?">
        <Choix dessin="soleil" couleur="jaune" label="Matin" coche={!heure && moment === 'matin'} onPress={() => onChange('matin')} />
        <Choix dessin="nuage" couleur="bleu" label="Après-midi" coche={!heure && moment === 'apresMidi'} onPress={() => onChange('apresMidi')} />
        <Choix dessin="lune" couleur="lilas" label="Soir" coche={!heure && moment === 'soir'} onPress={() => onChange('soir')} />
        <Choix dessin="coeurs" couleur="vert" label="Peu importe" coche={!heure && !moment} onPress={() => onChange()} />
        <Choix dessin="cible" couleur="peche" label="À une heure précise" coche={!!heure} onPress={() => onChange(moment ?? 'matin', heure ?? '09:00')} />
      </Rangee>
      {!!heure && <MoinsPlus nom="Heure" valeur={minutes} min={0} max={23 * 60 + 30} affichage={nomHeure(heure)} onChange={v => { const m = Math.max(0, Math.min(1410, minutes + Math.sign(v - minutes) * 30)); onChange(deMoment(m), ecrire(m)); }} />}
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
  rangee: { gap: 6 },
  cercle: { borderWidth: 3, borderColor: 'transparent', borderRadius: 22 },
  cercleChoisi: { borderColor: c.titre },
  choix: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 54, paddingHorizontal: 14, paddingVertical: 6 },
  dessin: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  chiffre: { position: 'absolute', right: -4, bottom: -2, minWidth: 18, textAlign: 'center', borderRadius: 9, overflow: 'hidden', backgroundColor: c.titre, color: '#FFFFFF' },
  mot: { flex: 1, color: c.texte },
  coche: { width: 28, height: 28, lineHeight: 28, textAlign: 'center', borderRadius: 14, overflow: 'hidden', backgroundColor: c.titre, color: '#FFFFFF' },
  cachee: { opacity: 0 },
  page: { flex: 1 },
  contenu: { width: '100%', maxWidth: 460, alignSelf: 'center', paddingHorizontal: 16, paddingBottom: 30, gap: 12 },
  entete: { flexDirection: 'row', alignItems: 'center', minHeight: 54 },
  retour: { width: 44, height: 48, alignItems: 'center', justifyContent: 'center' },
  titre: { flex: 1, textAlign: 'center' },
});
