import React, { useState } from 'react';
import { Modal, StyleSheet } from 'react-native';
import { Pressable, ScrollView, Text, View } from '../../nuit/rn';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useSansAnimation } from '../../hooks/useSansAnimation';
import { useTexteCommode } from '../../i18n/commode';
import { Moment } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { BoutonImage } from '../boutons/BoutonImage';
import { FondImage, Taille } from '../boutons/FondImage';
import { imageNette } from '../boutons/imageNette';
import { ImageFixe } from '../ImageFixe';
import { lavande } from '../quetes/bonbons';
import { BoutonLavande } from '../quetes/BoutonsLavande';
import { CALME as LAVANDE } from '../quetes/dessins';
import { FenetreQuete } from '../quetes/FenetreQuete';
import { Quete, SaisieQuete } from '../quetes/types';
import { CALME, NORMAL } from './dessins';

interface Props {
  moment: Moment;
  quetes: Quete[];
  choisie: (id: number) => boolean;
  basculer: (q: Quete) => void;
  variation: (q: Quete) => number;
  coutDuJour: (cout: number) => number;
  gainDuJour: (gain: number) => number;
  creer: (saisie: SaisieQuete) => void;
  fermer: () => void;
}

/** Les quêtes d'un moment de demain. S'ouvre par-dessus la page ; toucher à côté referme et garde les choix. */
export function ChoisirQuetes({ moment, quetes, choisie, basculer, variation, coutDuJour, gainDuJour, creer, fermer }: Props) {
  const { text, calm } = useBerryStyle();
  const { t } = useTexteCommode();
  const { bottom } = useSafeAreaInsets();
  const sansAnimation = useSansAnimation();
  const [taille, setTaille] = useState<Taille>();
  const [nouvelle, setNouvelle] = useState(false);
  // L'ordre reste celui de l'ouverture : une ligne ne bouge pas quand on la coche.
  const [devant] = useState(() => quetes.filter(q => choisie(q.id)).map(q => q.id));
  const rang = (q: Quete) => (devant.includes(q.id) ? 0 : 1);
  const d = calm ? CALME : NORMAL;
  const mot = [text(17, berryFonts.bouton), { color: c.texte }];

  return (
    <Modal visible transparent animationType={sansAnimation ? 'none' : 'fade'} onRequestClose={() => (nouvelle ? setNouvelle(false) : fermer())}>
      <View style={styles.page}>
        <Pressable style={[StyleSheet.absoluteFill, styles.voile]} onPress={fermer} accessible={false} tabIndex={-1} />
        <View accessibilityViewIsModal style={[styles.feuille, { paddingBottom: bottom + 12, backgroundColor: calm ? lavande.fond : '#FFECF2' }]}>
          <Text accessibilityRole="header" style={[text(23, berryFonts.titre), styles.titre, { color: calm ? lavande.bouton : c.titre }]}>{t.moments[moment]}</Text>
          <View style={styles.carte} onLayout={({ nativeEvent: { layout } }) => setTaille({ l: layout.width, h: layout.height })}>
            <FondImage visuels={d.carteListe} taille={taille} />
            <ScrollView style={styles.liste} contentContainerStyle={styles.lignes}>
              {[...quetes].sort((a, b) => rang(a) - rang(b)).map(q => {
                const oui = choisie(q.id);
                const v = variation(q);
                const nombre = v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0';
                return (
                  <BoutonImage
                    key={q.id} role="checkbox" label={`${q.label}, ${nombre}`} selected={oui} onPress={() => basculer(q)}
                    visuels={d.ligne} visuelsChoisis={d.ligneChoisie} style={styles.ligne}
                  >
                    <ImageFixe sources={d.cases.map(imageNette)} montre={oui ? 1 : 0} style={styles.case} />
                    <Text style={[mot, styles.nom]}>{q.label}</Text>
                    <Text style={[mot, v > 0 && styles.gain]}>{nombre}</Text>
                  </BoutonImage>
                );
              })}
            </ScrollView>
          </View>
          {calm ? <BoutonLavande label={t.bon} onPress={fermer} style={styles.bouton} /> : <BoutonPrincipal label={t.bon} onPress={fermer} style={styles.bouton} />}
          <LienDiscret label={t.uneQuete} onPress={() => setNouvelle(true)} {...(calm && { vague: LAVANDE.vague, couleur: lavande.lien })} />
        </View>
        {nouvelle && <FenetreQuete coutDuJour={coutDuJour} gainDuJour={gainDuJour} onFermer={() => setNouvelle(false)} onValider={s => { creer(s); setNouvelle(false); }} />}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  voile: { backgroundColor: 'rgba(70,21,28,0.38)' },
  feuille: { width: '100%', maxWidth: 480, maxHeight: '88%', borderTopLeftRadius: 36, borderTopRightRadius: 36, paddingTop: 20, paddingHorizontal: 32, gap: 12 },
  titre: { textAlign: 'center' },
  carte: { flexShrink: 1, minHeight: 130, paddingHorizontal: 11, paddingTop: 11, paddingBottom: 17 },
  liste: { maxHeight: 270, flexShrink: 1 },
  lignes: { gap: 11 },
  ligne: { minHeight: 56, flexDirection: 'row', gap: 12, paddingLeft: 13, paddingRight: 14, paddingVertical: 8 },
  case: { width: 28, height: 28 },
  nom: { flex: 1 },
  gain: { color: '#2F6E1C' },
  bouton: { marginHorizontal: 14 },
});
