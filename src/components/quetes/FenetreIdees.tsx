import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { useNuit } from '../../nuit/useNuit';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts, couleursBoutons as c } from '../../theme/berry';
import { BoutonPrincipal, LienDiscret } from '../boutons';
import { Fenetre } from '../entree/Fenetre';
import { LigneQuete } from './LigneQuete';
import { Quete } from './types';

interface Props {
  /** Trois idées au plus, sans celles déjà vues. */
  chercher: (vues: number[]) => Quete[];
  variation: (q: Quete) => number;
  onAjouter: (choix: Quete[]) => void;
  onFermer: () => void;
}

/** Trois idées à la fois. Rien n'entre dans la liste sans avoir été choisi. */
export function FenetreIdees({ chercher, variation, onAjouter, onFermer }: Props) {
  const { text } = useBerryStyle();
  const nuit = useNuit();
  const [idees, setIdees] = useState(() => chercher([]));
  const [vues, setVues] = useState(() => idees.map(q => q.id));
  const [choix, setChoix] = useState<Quete[]>([]);
  const autres = () => {
    const suite = chercher([...vues, ...choix.map(q => q.id)]);
    setIdees([...choix, ...suite]);
    setVues(v => [...v, ...suite.map(q => q.id)]);
  };
  const fini = idees.length === choix.length;
  const basculer = (q: Quete) => setChoix(l => (l.some(x => x.id === q.id) ? l.filter(x => x.id !== q.id) : [...l, q]));
  return (
    <Fenetre enBas titre="Me faire du bien" visible onFermer={onFermer} pied={
      <BoutonPrincipal label={choix.length > 1 ? `Ajouter les ${choix.length}` : 'Ajouter à ma liste'} disabled={!choix.length} onPress={() => onAjouter(choix)} />
    }>
      <Text style={[text(15.5, berryFonts.bouton), styles.aide]}>{idees.length ? 'Des petites choses douces. Touche celles qui te vont.' : 'Pas d’autre idée pour aujourd’hui. Ta liste suffit.'}</Text>
      {idees.map(q => {
        const pris = choix.some(x => x.id === q.id);
        return (
          <View key={q.id} style={[styles.idee, pris && styles.prise, pris && nuit && { borderColor: '#F0609A' }]}>
            <LigneQuete nom={q.label} echeance={pris ? 'Choisie' : undefined} type={q.type} variation={variation(q)} onPress={() => basculer(q)} />
          </View>
        );
      })}
      {fini
        ? !!idees.length && <Text style={[text(15, berryFonts.bouton), styles.aide]}>C’est tout pour aujourd’hui.</Text>
        : <LienDiscret taille={16} label="D’autres idées" onPress={autres} />}
    </Fenetre>
  );
}

const styles = StyleSheet.create({
  aide: { color: c.secondaire, textAlign: 'center' },
  idee: { borderRadius: 24, borderWidth: 3, borderColor: 'transparent' },
  prise: { borderColor: c.titre },
});
