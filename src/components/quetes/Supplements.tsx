import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Text, View } from '../../nuit/rn';
import { DefiQuest } from '../../data/defi';
import { JeuneQuest } from '../../data/jeune';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { berryFonts } from '../../theme/berry';
import { BoutonPrincipal, BoutonSecondaire } from '../boutons';
import { BoutonLavande } from './BoutonsLavande';
import { LigneQuete } from './LigneQuete';

export interface ProprietesSupplements {
  jeune?: { titre: string; quetes: JeuneQuest[]; faites: number[]; basculer: (id: number) => void };
  defis: { liste: DefiQuest[]; faits: number[]; basculer: (d: DefiQuest) => void; retirer: (id: number) => void; proposer: () => void };
  /** Couleurs du texte posé directement sur la page. */
  titre: string;
  doux: string;
}

/** Jeûne et défis : sous la liste, seulement quand ils sont actifs. */
export function Supplements({ jeune, defis, titre, doux }: ProprietesSupplements) {
  const { calm, text } = useBerryStyle();
  const [ouvert, setOuvert] = useState<number | null>(null);
  const Fait = calm ? BoutonLavande : BoutonPrincipal;
  const entete = (nom: string, aide: string) => (
    <>
      <Text accessibilityRole="header" style={[text(19, berryFonts.titre), { color: titre }]}>{nom}</Text>
      <Text style={[text(14.5, berryFonts.bouton), { color: doux }]}>{aide}</Text>
    </>
  );
  return (
    <>
      {jeune && (
        <View style={styles.bloc}>
          {entete('Jeûne', jeune.titre)}
          {jeune.quetes.map(q => {
            const faite = jeune.faites.includes(q.id);
            const basculer = () => jeune.basculer(q.id);
            return <LigneQuete key={q.id} nom={q.label} type="routine" variation={q.value} finie={faite} onPress={faite ? undefined : basculer} onEtoile={faite ? basculer : undefined} />;
          })}
        </View>
      )}
      {!!defis.liste.length && (
        <View style={styles.bloc}>
          {entete('Des défis, si tu as envie', 'Rien n’est compté si tu ne finis pas ou si tu changes d’avis.')}
          {defis.liste.map(d => {
            const fait = defis.faits.includes(d.id);
            const basculer = () => { defis.basculer(d); setOuvert(null); };
            return (
              <LigneQuete
                key={d.id} nom={d.label} type="attaque" variation={d.category === 'contemplatif' ? 1 : d.coutNet} finie={fait} ouverte={ouvert === d.id}
                onPress={fait ? undefined : () => setOuvert(ouvert === d.id ? null : d.id)} onEtoile={fait ? basculer : undefined}
              >
                {!fait && ouvert === d.id && (
                  <View style={styles.boutons}>
                    <Fait label="C’est fait !" onPress={basculer} style={styles.grand} />
                    <BoutonSecondaire compact label="Retirer" onPress={() => { defis.retirer(d.id); setOuvert(null); }} style={styles.petit} />
                  </View>
                )}
              </LigneQuete>
            );
          })}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  bloc: { gap: 5, marginTop: 6 },
  boutons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingBottom: 6 },
  grand: { flexGrow: 3, flexBasis: 150 },
  petit: { flexGrow: 2, flexBasis: 100 },
});
