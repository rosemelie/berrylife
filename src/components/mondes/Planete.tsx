import React, { useEffect, useRef } from 'react';
import { Image, Platform } from 'react-native';
import { useMouvementReduit } from '../../hooks/useSansAnimation';
import { useBerryStyle } from '../../hooks/useBerryStyle';
import { gestes, niveau, seRepose } from '../../data/planete';
import { useStore } from '../../store/useStore';

export type IdMilieu = 'marais' | 'prairie' | 'foret';
const LETTRES: Record<string, IdMilieu> = { m: 'marais', p: 'prairie', f: 'foret' };

/** Les trois milieux, avec la journée en cours. Le bocal, lui, se compte à la fin du jour. */
export function usePlanete() {
  const planete = useStore(s => s.planete);
  const emotions = useStore(s => gestes(s).emotions);
  const pauses = useStore(s => gestes(s).pauses);
  return {
    dort: seRepose(planete),
    marais: niveau(planete.emotions + emotions),
    prairie: niveau(planete.pauses + pauses),
    foret: niveau(planete.equilibre),
  };
}

/** Hors du web, une photo de la planète à la place de la 3D. */
const PHOTOS = [
  require('../../../assets/planete/planete-0.webp'),
  require('../../../assets/planete/planete-1.webp'),
  require('../../../assets/planete/planete-2.webp'),
  require('../../../assets/planete/planete-3.webp'),
  require('../../../assets/planete/planete-4.webp'),
];

/** La planète en 3D : une page autonome, public/planete-3d.html. Un glissé la tourne, un toucher choisit un milieu. */
export function Planete({ taille, choisi, onToucher }: { taille: number; /** Elle tourne pour le montrer. */ choisi?: IdMilieu; onToucher: (milieu: IdMilieu) => void }) {
  const { calm } = useBerryStyle();
  const immobile = useMouvementReduit() || calm;
  const { dort, marais, prairie, foret } = usePlanete();
  const toucher = useRef(onToucher);
  toucher.current = onToucher;
  const page = useRef<HTMLIFrameElement>(null);
  const deja = useRef(false);
  useEffect(() => {
    if (choisi || deja.current) page.current?.contentWindow?.postMessage({ montrer: choisi ? choisi[0] : 'tout' }, window.location.origin);
    deja.current = true;
  }, [choisi]);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const ecouter = (e: MessageEvent) => {
      const milieu = e.origin === window.location.origin && LETTRES[e.data?.planete];
      if (milieu) toucher.current(milieu);
    };
    window.addEventListener('message', ecouter);
    return () => window.removeEventListener('message', ecouter);
  }, []);
  if (Platform.OS !== 'web') {
    return <Image source={PHOTOS[Math.round((marais + prairie + foret) / 3)]} accessible accessibilityLabel="Ma planète" style={{ width: taille, height: taille }} />;
  }
  const adresse = `/planete-3d.html#m=${marais}&p=${prairie}&f=${foret}${dort ? '&dort=1' : ''}${immobile ? '&calme=1' : ''}`;
  // `key` : une nouvelle page plutôt qu'une nouvelle adresse, sinon le bouton retour du téléphone repasse par elle.
  return React.createElement('iframe', { key: adresse, ref: page, src: adresse, title: 'Ma planète en 3D', tabIndex: -1, style: { width: taille, height: taille, border: 0, display: 'block' } });
}
