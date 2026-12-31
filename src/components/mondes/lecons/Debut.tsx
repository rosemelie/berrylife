import React, { useState } from 'react';
import { DESSINS_COMPAGNONS } from '../../../data/dessinsCompagnons';
import { useBerryStyle } from '../../../hooks/useBerryStyle';
import { Image, View } from '../../../nuit/rn';
import { couleursBoutons as c } from '../../../theme/berry';
import { BoutonLavande } from '../../quetes/BoutonsLavande';
import { boutonCalme, GabaritCalme } from '../Calme';
import { HISTOIRES } from './histoires';
import { Page, s, T } from './pieces';

interface Props { lecon: string; suite: () => void; fermer: () => void }

/** Avant les questions : une petite histoire, puis ce qu'elle apprend. On peut toujours passer. */
export function Debut({ lecon, suite, fermer }: Props) {
  const { calm } = useBerryStyle();
  const { qui, recit, apprend, source } = HISTOIRES[lecon];
  const [rang, setRang] = useState(0);
  const { nom, corps } = DESSINS_COMPAGNONS[qui];
  const image = (l: number, h: number) => <Image source={corps!} accessible={false} resizeMode="contain" style={{ alignSelf: 'center', width: l, height: h }} />;
  const passer = { label: 'Aller aux questions', onPress: suite };

  if (calm) {
    // Une phrase à la fois, puis ce qu'on apprend.
    const fin = rang >= recit.length;
    return (
      <GabaritCalme fermer={fermer} bas={48} titre={fin ? 'Ce qu’on apprend' : `Une histoire avec ${nom}`} phrase={fin ? `${apprend}\n(${source})` : recit[rang]} dessin={image(170, 210)} liens={fin ? [] : [passer]}>
        <BoutonLavande label="Suite" onPress={() => (fin ? suite() : setRang(rang + 1))} style={boutonCalme} />
      </GabaritCalme>
    );
  }
  const fin = rang > 0;
  return (
    <Page
      key={rang} fond="creme" avance={fin ? 0.08 : 0.03} question={fin ? 'Ce qu’on apprend' : `Une petite histoire\navec ${nom}.`} fermer={fermer}
      bouton={fin ? 'À moi' : 'Suite'} suite={() => (fin ? suite() : setRang(1))} second={fin ? { label: 'Relire l’histoire', onPress: () => setRang(0) } : passer}
    >
      {image(fin ? 110 : 140, fin ? 130 : 170)}
      <View style={[s.papier, { padding: 16, gap: 10, alignItems: 'stretch' }]}>
        {fin ? <T v={apprend} t={16} style={{ textAlign: 'left' }} /> : recit.map(p => <T key={p} v={p} t={16} style={{ textAlign: 'left' }} />)}
        {fin && <T v={`D’après : ${source}`} t={12} couleur={c.aide} style={{ textAlign: 'left' }} />}
      </View>
    </Page>
  );
}
