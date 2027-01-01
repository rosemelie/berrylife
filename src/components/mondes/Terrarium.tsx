import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useNavigation } from '@react-navigation/native';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { useStore } from '../../store/useStore';
import { BoutonPrincipal, BoutonSecondaire, ReponseSecondaire } from '../boutons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { Ciel, PageViolette } from '../safe-place/PageViolette';
import { Cadre, useMesures } from './Cadre';
import { boutonCalme, GabaritCalme } from './Calme';
import { Constellation } from './Constellation';
import { LECONS, MONDES, useMonde } from './exemples';
import { IdMilieu, Planete, usePlanete } from './Planete';
import { Bulle } from './Tetes';

const TITRE = 'Mon terrarium';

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
  const milieu = MILIEUX.find(m => m.id === choisi);
  const lecons = () => nav.navigate('Mondes');
  const page: Page = {
    choisi, lecons,
    nom: milieu?.nom ?? 'Ma planète',
    phrase: milieu ? `${milieu.etats[Math.floor(planete[milieu.id])]} ${milieu.regle}`
      : planete.dort ? 'Chut, elle se repose. Elle se réveillera un soir où il te restera des bonbons.'
      : 'Elle pousse doucement, avec tes journées. Touche un endroit pour voir ce qui l’aide.',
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
  const [pris, setPris] = useState({ haut: 0, bas: 0 });
  // On arrive sur le premier thème qui a encore une leçon à faire.
  const finies = useStore(s => s.lecons.finies);
  const [rang, setRang] = useState(() => Math.max(0, MONDES.findIndex(m => LECONS[m.id]?.some(x => !finies.includes(x.id)))));
  const monde = useMonde(MONDES[rang]);
  // La planète prend la place qui reste. Le vide autour d'elle passe sous la constellation et la carte.
  const taille = Math.round(Math.max(270, Math.min(l * 1.02, (place - pris.haut - pris.bas) / 0.77)));
  return (
    <View style={styles.page}>
      <Ciel />
      <PageViolette titre={TITRE} entree onHauteur={setPlace}>
        <View onLayout={({ nativeEvent: { layout } }) => setPris(p => ({ ...p, haut: layout.height }))}>
          <Constellation monde={monde} largeur={l} ouvrir={() => nav.navigate('Monde', { monde: monde.id })} changer={sens => setRang(r => (r + sens + MONDES.length) % MONDES.length)} />
        </View>
        <View style={[styles.planete, { height: taille, marginTop: -taille * 0.1, marginBottom: -taille * 0.13 }]}>{pris.bas > 0 && <Planete taille={taille} onToucher={toucher} />}</View>
        <View onLayout={({ nativeEvent: { layout } }) => setPris(p => (p.bas ? p : { ...p, bas: layout.height }))} style={styles.bas}>
          <Bulle papier nom={nom} style={styles.bulle}>
            <View style={styles.explication}><Text accessibilityLiveRegion="polite" style={[text(14.7, berryFonts.bouton), styles.texte]}>{phrase}</Text></View>
            <View style={styles.milieux}>
              {MILIEUX.map(m => (
                <ReponseSecondaire key={m.id} compact label={m.court} selected={choisi === m.id} onPress={() => toucher(m.id)} style={styles.milieu} />
              ))}
            </View>
            <BoutonPrincipal compact label={action} onPress={agir} style={styles.action} />
          </Bulle>
        </View>
      </PageViolette>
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
  planete: { alignItems: 'center' },
  bas: { width: '100%', maxWidth: 374, alignSelf: 'center', paddingHorizontal: 8, paddingTop: 12 },
  bulle: { paddingTop: 21, paddingBottom: 9, paddingHorizontal: 12, gap: 5 },
  explication: { minHeight: 42, paddingHorizontal: 8, justifyContent: 'center' },
  texte: { textAlign: 'center', color: c.texte },
  milieux: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  milieu: { flexGrow: 1, flexBasis: 92, minHeight: 46, paddingHorizontal: 6 },
  action: { alignSelf: 'stretch', minHeight: 50, paddingTop: 6, paddingBottom: 11 },
});
