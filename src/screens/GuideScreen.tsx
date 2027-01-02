import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { Guide } from '../components/guide/Guide';

/** Le guide, relu depuis l'accueil ou les Paramètres. */
export function GuideScreen() {
  const nav = useNavigation() as any;
  const fermer = () => (nav.canGoBack() ? nav.goBack() : nav.navigate('Main'));
  return <Guide fini={fermer} quitter={fermer} />;
}
