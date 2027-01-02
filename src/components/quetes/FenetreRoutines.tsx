import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { ALL_QUESTS, PETIT_REPAS } from '../../data/quetes';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, Echelle } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Ligne } from '../entree/FenetreReglages';
import { BoutonLavande } from './BoutonsLavande';

/** « Un petit quelque chose » remplace tout seul le vrai repas quand il reste peu d'énergie. */
/** Rangées comme une journée : le matin, puis la journée, puis le soir. */
const ORDRE = [12, 14, 39, 10, 37, 11, 47, 48, 26, 27, 38, 49, 13, 28, 50, 15, 51, 35, 52, 53, 54, 55];
const ROUTINES = ALL_QUESTS.filter(q => q.type === 'routine' && q.id !== PETIT_REPAS)
  .sort((a, b) => ORDRE.indexOf(a.id) - ORDRE.indexOf(b.id));

/** Rien n'est coché d'avance : seules les routines choisies sont proposées. */
export function FenetreRoutines({ onFermer }: { onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const Bouton = calm ? BoutonLavande : BoutonPrincipal;
  const { mesRoutines, setMesRoutines, coutsRoutines, setCoutRoutine } = useStore();
  const [choix, setChoix] = useState<number[]>(mesRoutines ?? []);
  const basculer = (id: number) => setChoix(avant => (avant.includes(id) ? avant.filter(x => x !== id) : [...avant, id]));
  return (
    <Fenetre titre="Mes routines" visible onFermer={onFermer} pied={<Bouton label="Garder ces routines" onPress={() => { setMesRoutines(choix); onFermer(); }} />}>
      <Text style={[text(15, berryFonts.bouton), { color: c.secondaire, textAlign: 'center' }]}>
        Coche celles que tu veux voir chaque jour. Glisse le curseur pour dire ce qu’elle te prend.
      </Text>
      <>{ROUTINES.map(q => {
        const cout = coutsRoutines[q.id] ?? q.cost;
        return (
          <View key={q.id} style={styles.routine}>
            <Ligne label={q.label} actif={choix.includes(q.id)} onChange={() => basculer(q.id)} sansCouture />
            {choix.includes(q.id) && (
              <View style={styles.cout}>
                <Echelle valeur={cout} onChange={n => setCoutRoutine(q.id, n)} question={`Énergie demandée : ${q.label}`} gauche="Rien" droite="Beaucoup" />
              </View>
            )}
          </View>
        );
      })}</>
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  routine: { borderBottomWidth: 2, borderStyle: 'dashed', borderColor: '#F3C9DA' },
  cout: { paddingBottom: 14 },
});
