import { useFocusEffect, useIsFocused, useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Cadre, useRetour } from '../components/mondes/Cadre';
import { Passage } from '../components/Passage';
import { Aide } from '../components/safe-place/Aide';
import { Dechirer } from '../components/safe-place/Dechirer';
import { Dico } from '../components/safe-place/Dico';
import { Emotions } from '../components/safe-place/Emotions';
import { Entree } from '../components/safe-place/Entree';
import { MonPlan } from '../components/safe-place/MonPlan';
import type { NomPage } from '../components/safe-place/pages';
import { Ciel } from '../components/safe-place/PageViolette';
import { Partie } from '../components/safe-place/Partie';
import { Respirer } from '../components/safe-place/Respirer';
import { usePlanDeCrise } from '../components/safe-place/usePlanDeCrise';
import { useRoue } from '../components/safe-place/useRoue';

type Tab = 'emotions' | 'respiration' | 'crise';

const PAGE_DE: Record<Tab, NomPage> = { crise: 'plan', respiration: 'respirer', emotions: 'emotions' };
const ENTREE: NomPage[] = ['entree'];
const pileDe = (tab?: Tab): NomPage[] => (tab && PAGE_DE[tab] ? ['entree', PAGE_DE[tab]] : ENTREE);

/** La Safe Place : une seule route, qui choisit sa page. */
export function SafePlaceScreen({ route }: { route?: { params?: { initialTab?: Tab } } }) {
  const nav = useNavigation() as any;
  const ici = useIsFocused();
  const plan = usePlanDeCrise();
  const roue = useRoue();
  const demande = route?.params?.initialTab;
  // Les pages ouvertes, l'une sur l'autre : la flèche et la croix enlèvent la dernière.
  const [pile, setPile] = useState(() => pileDe(demande));
  const page = pile[pile.length - 1];

  // Une redirection depuis un autre écran (« idée noire » au point du matin, « Mon plan de crise »)
  // arrive sans étape. Elle ne sert qu'une fois.
  useLayoutEffect(() => {
    if (!demande) return;
    setPile(pileDe(demande));
    nav.setParams({ initialTab: undefined });
  }, [demande, nav]);

  // La feuille à déchirer : en mémoire vive seulement.
  const [texte, setTexte] = useState('');
  const [dechire, setDechire] = useState(false);
  const effacer = () => { setTexte(''); setDechire(false); };
  const oublier = useRef(() => {});
  oublier.current = () => { if (dechire) effacer(); };

  const entree = useCallback(() => { oublier.current(); setPile(ENTREE); }, []);
  useFocusEffect(useCallback(() => entree, [entree]));
  useEffect(() => nav.addListener('tabPress', entree), [nav, entree]);

  const aller = (suivante: NomPage) => setPile(p => [...p, suivante]);
  const retour = () => { oublier.current(); setPile(p => (p.length > 1 ? p.slice(0, -1) : p)); };
  const versPlan = () => setPile(p => (p.includes('plan') ? p.slice(0, p.indexOf('plan') + 1) : ['entree', 'plan']));
  const respirer = () => aller('respirer');
  useRetour(() => { if (pile.length > 1) retour(); else nav.navigate('Accueil'); });

  // L'aide prend tout l'écran.
  useLayoutEffect(() => { nav.setOptions({ tabBarStyle: page === 'aide' ? { display: 'none' } : undefined }); }, [nav, page]);

  const contenu = () => {
    switch (page) {
      case 'entree': return <Entree aller={aller} />;
      case 'aide': return <Aide plan={plan} fermer={retour} versPlan={versPlan} respirer={respirer} />;
      case 'plan': return <MonPlan plan={plan} aller={aller} retour={retour} />;
      case 'respirer': return <Respirer retour={retour} />;
      case 'emotions': return <Emotions roue={roue} aller={aller} retour={retour} />;
      case 'dico': return <Dico retour={retour} />;
      case 'dechirer': return <Dechirer texte={texte} onTexte={setTexte} dechire={dechire} dechirer={() => setDechire(true)} effacer={effacer} retour={retour} />;
      default: return <Partie partie={page} plan={plan} retour={retour} respirer={respirer} />;
    }
  };
  return (
    <Cadre>
      {ici && <StatusBar style="light" />}
      <View style={styles.page}>
        <Ciel />
        <Passage transparent cle={page}>{contenu()}</Passage>
      </View>
    </Cadre>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#5A4A94', overflow: 'hidden' },
});
