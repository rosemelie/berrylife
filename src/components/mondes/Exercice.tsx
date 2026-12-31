import React, { useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore } from '../../store/useStore';
import { Cadre, useRetour } from './Cadre';
import { CarteGagnee } from './CarteGagnee';
import { CHOSES, IdTri, Rangement, trouverMonde } from './exemples';
import { MesBocaux } from './MesBocaux';
import { estEcrite, Lecon } from './lecons/Lecon';
import { Debut } from './lecons/Debut';
import { MonBocal } from './MonBocal';
import { Ranger } from './Ranger';

/** Les leçons 2 à 5 de « Mon énergie » ont leurs écrans. Les autres gardent la suite d'exemple (écrans 4 à 7). */
export function EcranExercice() {
  const { monde, essai, lecon } = (useRoute().params ?? {}) as { monde?: string; essai?: number; lecon?: string };
  if (estEcrite(lecon)) return <Cadre key={essai}><Lecon id={lecon} /></Cadre>;
  return <Exercice key={essai} idMonde={monde} />;
}

function Exercice({ idMonde }: { idMonde?: string }) {
  const nav = useNavigation() as any;
  const monde = trouverMonde(idMonde);
  const [etape, setEtape] = useState<'debut' | 'bocal' | 'ranger' | 'fini' | 'carte'>(idMonde === 'energie' ? 'debut' : 'bocal');
  const [niveau, setNiveau] = useState(3);
  const [rang, setRang] = useState(0);
  const [choix, setChoix] = useState<IdTri>();
  const [rangement, setRangement] = useState<Rangement>({});
  const [bocal, setBocal] = useState(0);

  const fermer = () => nav.navigate('Monde', { monde: monde.id });
  useRetour(fermer);

  const allerA = (n: number, r = rangement) => { setRang(n); setChoix(r[CHOSES[n].nom]); setEtape('ranger'); };
  const finirLecon = useStore(s => s.finirLecon);
  const finir = () => { setBocal(0); setEtape('fini'); if (monde.id === 'energie') finirLecon('mon-bocal'); };
  const ranger = (id?: IdTri) => {
    const { [CHOSES[rang].nom]: _, ...suivant } = rangement;
    if (id) suivant[CHOSES[rang].nom] = id;
    setRangement(suivant);
    if (rang + 1 < CHOSES.length) allerA(rang + 1, suivant); else finir();
  };

  return (
    <Cadre>
      {etape === 'debut' && <Debut lecon="mon-bocal" suite={() => setEtape('bocal')} fermer={fermer} />}
      {etape === 'bocal' && <MonBocal niveau={niveau} setNiveau={setNiveau} suite={() => allerA(0)} fermer={fermer} />}
      {etape === 'ranger' && <Ranger rang={rang} rangement={rangement} choix={choix} choisir={setChoix} ranger={ranger} arreter={finir} fermer={fermer} />}
      {etape === 'fini' && <MesBocaux rangement={rangement} bocal={bocal} setBocal={setBocal} changer={() => allerA(0)} garder={() => setEtape('carte')} fermer={fermer} />}
      {etape === 'carte' && <CarteGagnee monde={monde} ranger={() => nav.navigate('Collection')} autreMonde={() => nav.navigate('Mondes')} />}
    </Cadre>
  );
}
