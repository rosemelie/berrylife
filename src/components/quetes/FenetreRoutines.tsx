import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { ALL_QUESTS, PETIT_REPAS } from '../../data/quetes';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, MoinsPlus } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Ligne } from '../entree/FenetreReglages';
import { useMotBonbon } from './bonbons';
import { BoutonLavande } from './BoutonsLavande';

/** « Un petit quelque chose » remplace tout seul le vrai repas quand il reste peu d'énergie. */
const ROUTINES = ALL_QUESTS.filter(q => q.type === 'routine' && q.id !== PETIT_REPAS);

/** Rien n'est coché d'avance : seules les routines choisies sont proposées. */
export function FenetreRoutines({ onFermer }: { onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const mot = useMotBonbon();
  const Bouton = calm ? BoutonLavande : BoutonPrincipal;
  const { mesRoutines, setMesRoutines, coutsRoutines, setCoutRoutine } = useStore();
  const [choix, setChoix] = useState<number[]>(mesRoutines ?? []);
  const basculer = (id: number) => setChoix(avant => (avant.includes(id) ? avant.filter(x => x !== id) : [...avant, id]));
  return (
    <Fenetre titre="Mes routines" visible onFermer={onFermer}>
      <Text style={[text(15, berryFonts.bouton), { color: c.secondaire, textAlign: 'center' }]}>
        Coche celles que tu veux voir chaque jour. Sous une routine cochée, tu peux changer ce qu’elle coûte.
      </Text>
      <>{ROUTINES.map(q => {
        const cout = coutsRoutines[q.id] ?? q.cost;
        return (
          <View key={q.id}>
            <Ligne label={q.label} actif={choix.includes(q.id)} onChange={() => basculer(q.id)} />
            {choix.includes(q.id) && (
              <View style={styles.cout}>
                <MoinsPlus nom={`Coût : ${q.label}`} valeur={cout} min={0} max={10} affichage={mot(cout)} onChange={n => setCoutRoutine(q.id, n)} />
              </View>
            )}
          </View>
        );
      })}</>
      <Bouton label="Garder ces routines" onPress={() => { setMesRoutines(choix); onFermer(); }} />
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  cout: { paddingBottom: 8 },
});
