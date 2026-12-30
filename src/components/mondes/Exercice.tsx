import React, { useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Cadre, useRetour } from './Cadre';
import { CarteGagnee } from './CarteGagnee';
import { CHOSES, IdTri, Rangement, trouverMonde } from './exemples';
import { MesBocaux } from './MesBocaux';
import { MonBocal } from './MonBocal';
import { Ranger } from './Ranger';

/** Écrans 4 à 7, l'un après l'autre. La même suite pour toutes les leçons, en attendant les vraies. */
export function EcranExercice() {
  const { monde, essai } = (useRoute().params ?? {}) as { monde?: string; essai?: number };
  return <Exercice key={essai} idMonde={monde} />;
}

function Exercice({ idMonde }: { idMonde?: string }) {
  const nav = useNavigation() as any;
  const monde = trouverMonde(idMonde);
  const [etape, setEtape] = useState<'bocal' | 'ranger' | 'fini' | 'carte'>('bocal');
  const [niveau, setNiveau] = useState(3);
  const [rang, setRang] = useState(0);
  const [choix, setChoix] = useState<IdTri>();
  const [rangement, setRangement] = useState<Rangement>({});
  const [bocal, setBocal] = useState(0);

  const fermer = () => nav.navigate('Monde', { monde: monde.id });
  useRetour(fermer);

  const allerA = (n: number, r = rangement) => { setRang(n); setChoix(r[CHOSES[n].nom]); setEtape('ranger'); };
  const finir = () => { setBocal(0); setEtape('fini'); };
  const ranger = (id?: IdTri) => {
    const { [CHOSES[rang].nom]: _, ...suivant } = rangement;
    if (id) suivant[CHOSES[rang].nom] = id;
    setRangement(suivant);
    if (rang + 1 < CHOSES.length) allerA(rang + 1, suivant); else finir();
  };

  return (
    <Cadre>
      {etape === 'bocal' && <MonBocal niveau={niveau} setNiveau={setNiveau} suite={() => allerA(0)} fermer={fermer} />}
      {etape === 'ranger' && <Ranger rang={rang} rangement={rangement} choix={choix} choisir={setChoix} ranger={ranger} arreter={finir} fermer={fermer} />}
      {etape === 'fini' && <MesBocaux rangement={rangement} bocal={bocal} setBocal={setBocal} changer={() => allerA(0)} garder={() => setEtape('carte')} fermer={fermer} />}
      {etape === 'carte' && <CarteGagnee monde={monde} ranger={() => nav.navigate('Collection')} autreMonde={() => nav.navigate('Mondes')} />}
    </Cadre>
  );
}
