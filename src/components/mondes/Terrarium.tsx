import { useTexteEnMots } from '../quetes/bonbons';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { Text as TexteNuit } from '../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { useStore } from '../../store/useStore';
import { BoutonPrincipal, BoutonRond, BoutonSecondaire } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { VISUELS } from '../boutons/visuels';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { Ciel, NUIT, PageViolette } from '../safe-place/PageViolette';
import { Cadre, useMesures } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { Constellation } from './Constellation';
import { LECONS, MONDES, useMonde } from './exemples';
import { IdMilieu, Planete, usePlanete } from './Planete';
import { Bulle } from './Tetes';

const TITRE = 'Mon écosystème';
/** La hauteur du bas de page, avec les boutons ou avec la carte. */
const BAS = 166;
const PORTRAITS: Record<IdMilieu, number> = {
  marais: require('../../../assets/planete/marais.webp'),
  prairie: require('../../../assets/planete/prairie.webp'),
  foret: require('../../../assets/planete/foret.webp'),
};

interface Milieu { id: IdMilieu; court: string; nom: string; regle: string; etats: string[]; action: string; page: string }
/** `etats` : du désert aux animaux. */
const MILIEUX: Milieu[] = [
  {
    id: 'marais', court: 'Marais', nom: 'Le marais', regle: 'Il pousse les jours où tu notes une émotion.',
    etats: ['Rien n’y pousse encore.', 'L’eau arrive.', 'Les premières pousses sont là.', 'Les roseaux et les nénuphars ont poussé.', 'Les canards se sont installés.'],
    action: 'Noter une émotion', page: 'JournalEntry',
  },
  {
    id: 'prairie', court: 'Prairie', nom: 'La prairie', regle: 'Elle pousse les jours où tu fais une pause.',
    etats: ['Rien n’y pousse encore.', 'La terre devient douce.', 'Les premières pousses sont là.', 'Les fleurs se sont ouvertes.', 'Les lapins se sont installés.'],
    action: 'Faire une pause', page: 'Quête',
  },
  {
    id: 'foret', court: 'Forêt', nom: 'La forêt', regle: 'Elle pousse quand ton bocal finit la journée ni vide, ni plein.',
    etats: ['Rien n’y pousse encore.', 'La terre devient douce.', 'Les premières pousses sont là.', 'Les grands arbres ont poussé.', 'Le faon s’est installé.'],
    action: 'Voir mon bocal', page: 'Accueil',
  },
];

interface Page { nom: string; phrase: string; choisi?: IdMilieu; toucher: (milieu: IdMilieu) => void; action: string; agir: () => void; lecons: () => void; collection: () => void }

/** La page du terrarium : les leçons en constellation, et dessous la planète qui pousse avec les journées. */
export function EcranTerrarium() {
  const nav = useNavigation() as any;
  const { calm } = useBerryStyle();
  const [choisi, setChoisi] = useState<IdMilieu>();
  const planete = usePlanete();
  const dire = useTexteEnMots();
  const milieu = MILIEUX.find(m => m.id === choisi);
  const lecons = () => nav.navigate('Mondes');
  const page: Page = {
    choisi, lecons,
    nom: milieu?.nom ?? 'Ma planète',
    phrase: milieu ? `${milieu.etats[Math.floor(planete[milieu.id])]} ${milieu.regle}`
      : planete.dort ? dire('Elle se repose, jusqu’à un soir où il te restera des bonbons.')
      : 'Elle pousse doucement, avec tes journées.',
    toucher: id => setChoisi(id === choisi ? undefined : id),
    action: milieu?.action ?? 'Toutes mes leçons',
    agir: milieu ? () => nav.navigate(milieu.page) : lecons,
    collection: () => nav.navigate('Collection'),
  };
  return (
    <Cadre
      options={fermer => (
        <>
          <BoutonSecondaire compact label="Ma collection" onPress={() => { fermer(); page.collection(); }} />
          <BoutonSecondaire compact label="L’ancien jardin" onPress={() => { fermer(); nav.navigate('AncienJardin'); }} />
        </>
      )}
    >
      {calm ? <Calme {...page} /> : <Normale {...page} />}
    </Cadre>
  );
}

function Normale({ nom, phrase, choisi, toucher, action, agir }: Page) {
  const nav = useNavigation() as any;
  const { text } = useBerryStyle();
  const { l } = useMesures();
  const [place, setPlace] = useState(0);
  const [haut, setHaut] = useState(0);
  // On arrive sur le premier thème qui a encore une leçon à faire.
  const finies = useStore(s => s.lecons.finies);
  const [rang, setRang] = useState(() => Math.max(0, MONDES.findIndex(m => LECONS[m.id]?.some(x => !finies.includes(x.id)))));
  const monde = useMonde(MONDES[rang]);
  // La planète prend la place qui reste. Le vide autour d'elle passe sous la constellation et les boutons.
  const taille = Math.round(Math.max(290, Math.min(l * 1.3, (place - haut - BAS) / 0.76)));
  return (
    <View style={styles.page}>
      <Ciel />
      <PageViolette titre={TITRE} entree onHauteur={setPlace}>
        <View onLayout={({ nativeEvent: { layout } }) => setHaut(layout.height)}>
          <Constellation monde={monde} largeur={l} ouvrir={() => nav.navigate('Monde', { monde: monde.id })} changer={sens => setRang(r => (r + sens + MONDES.length) % MONDES.length)} />
        </View>
        <View style={[styles.planete, { height: taille, marginTop: -taille * 0.1, marginBottom: -taille * 0.14 }]}>
          <Svg width={taille} height={taille} style={styles.lueur}>
            <Defs><RadialGradient id="lueur"><Stop offset="0.55" stopColor="#FFDDF0" stopOpacity={0.5} /><Stop offset="1" stopColor="#FFDDF0" stopOpacity={0} /></RadialGradient></Defs>
            <Circle cx={taille / 2} cy={taille * 0.525} r={taille * 0.46} fill="url(#lueur)" />
          </Svg>
          {/* Dans un View, pour rester devant la lueur. */}
          <View style={{ height: taille }}>{haut > 0 && <Planete taille={taille} choisi={choisi} onToucher={toucher} />}</View>
        </View>
        <View style={styles.bas}>
          {choisi ? (
            <Bulle papier nom={nom} style={styles.bulle}>
              <TexteNuit accessibilityLiveRegion="polite" style={[text(14.7, berryFonts.bouton), styles.texte]}>{phrase}</TexteNuit>
              <BoutonPrincipal compact label={action} onPress={agir} style={styles.action} />
              <BoutonRond petit icone="fermer" label="Fermer" onPress={() => toucher(choisi)} style={styles.fermer} />
            </Bulle>
          ) : (
            <>
              <Text style={[text(14.5, berryFonts.bouton), styles.aide]}>{phrase}</Text>
              <View style={styles.milieux}>{MILIEUX.map(m => <Medaillon key={m.id} milieu={m} onPress={() => toucher(m.id)} />)}</View>
            </>
          )}
        </View>
      </PageViolette>
    </View>
  );
}

/** Un milieu : son portrait, son nom, et une perle par étape passée. */
function Medaillon({ milieu: { id, court, etats }, onPress }: { milieu: Milieu; onPress: () => void }) {
  const { text } = useBerryStyle();
  const etape = Math.floor(usePlanete()[id]);
  return (
    <View style={styles.medaillon}>
      <BoutonImage label={`${court}. ${etats[etape]}`} onPress={onPress} visuels={VISUELS.rond} style={styles.rond}>
        <Image source={PORTRAITS[id]} accessible={false} style={styles.portrait} />
      </BoutonImage>
      <Text aria-hidden style={[text(14, berryFonts.bouton), styles.aide]}>{court}</Text>
      <View aria-hidden style={styles.perles}>{[1, 2, 3, 4].map(n => <View key={n} style={[styles.perle, n <= etape && styles.pleine]} />)}</View>
    </View>
  );
}

function Calme({ nom, phrase, choisi, toucher, action, agir, lecons, collection }: Page) {
  const suivant = MILIEUX[(MILIEUX.findIndex(m => m.id === choisi) + 1) % MILIEUX.length];
  return (
    <GabaritCalme
      entete={TITRE} dessin={<Planete taille={300} onToucher={toucher} />} bas={10} titre={nom} phrase={phrase}
      liens={[
        { label: suivant.nom, onPress: () => toucher(suivant.id) },
        choisi ? { label: 'Mes leçons', onPress: lecons } : { label: 'Ma collection', onPress: collection },
      ]}
    >
      <BoutonLavande label={action} onPress={agir} style={boutonCalme} />
    </GabaritCalme>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  planete: { alignItems: 'center', overflow: 'visible' },
  lueur: { position: 'absolute', alignSelf: 'center', pointerEvents: 'none' },
  // La même hauteur avec les boutons ou avec la carte : la planète ne bouge pas.
  bas: { width: '100%', maxWidth: 374, minHeight: BAS, alignSelf: 'center', justifyContent: 'flex-end', paddingHorizontal: 8 },
  bulle: { paddingTop: 24, paddingBottom: 11, paddingHorizontal: 16, gap: 8 },
  texte: { textAlign: 'center', color: c.texte },
  action: { alignSelf: 'stretch', minHeight: 50, paddingTop: 6, paddingBottom: 11 },
  fermer: { position: 'absolute', right: 2, top: -20 },
  aide: { textAlign: 'center', color: NUIT.titre },
  milieux: { flexDirection: 'row', justifyContent: 'space-evenly', marginTop: 6 },
  medaillon: { alignItems: 'center' },
  rond: { width: 82, height: 85, paddingBottom: 8 },
  portrait: { width: 62, height: 62 },
  perles: { flexDirection: 'row', gap: 4, marginTop: 3 },
  perle: { width: 9, height: 9, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.28)' },
  pleine: { backgroundColor: '#FFD65C' },
});
