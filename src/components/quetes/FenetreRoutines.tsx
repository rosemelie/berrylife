import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { adapterQuete, ALL_QUESTS, PETIT_REPAS } from '../../data/quetes';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { useStore } from '../../store/useStore';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, Echelle } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { Ligne } from '../entree/FenetreReglages';
import { BoutonLavande } from './BoutonsLavande';

/** « Un petit quelque chose » remplace tout seul le vrai repas quand il reste peu d'énergie. */
const ROUTINES = ALL_QUESTS.filter(q => q.type === 'routine' && q.id !== PETIT_REPAS);

/** Rien n'est coché d'avance : seules les routines choisies sont proposées. */
export function FenetreRoutines({ onFermer }: { onFermer: () => void }) {
  const { calm, text } = useBerryStyle();
  const Bouton = calm ? BoutonLavande : BoutonPrincipal;
  const { mesRoutines, setMesRoutines, coutsRoutines, setCoutRoutine, tcaModeDepuis } = useStore();
  const [choix, setChoix] = useState<number[]>(mesRoutines ?? []);
  const basculer = (id: number) => setChoix(avant => (avant.includes(id) ? avant.filter(x => x !== id) : [...avant, id]));
  return (
    <Fenetre titre="Mes routines" visible onFermer={onFermer} pied={<Bouton label="Garder ces routines" onPress={() => { setMesRoutines(choix); onFermer(); }} />}>
      <Text style={[text(15, berryFonts.bouton), { color: c.secondaire, textAlign: 'center' }]}>
        Coche celles que tu veux voir chaque jour. Glisse le curseur pour dire ce qu’elle te prend.
      </Text>
      <>{ROUTINES.map(q => {
        const adaptee = adapterQuete(q, !!tcaModeDepuis);
        const fixe = adaptee.cost !== q.cost;
        const cout = fixe ? adaptee.cost : coutsRoutines[q.id] ?? q.cost;
        return (
          <View key={q.id} style={styles.routine}>
            <Ligne label={q.label} actif={choix.includes(q.id)} onChange={() => basculer(q.id)} sansCouture />
            {choix.includes(q.id) && !fixe && (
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
