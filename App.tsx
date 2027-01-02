import { GuideScreen } from './src/screens/GuideScreen';
import { monMonde } from './src/components/menu/MonMonde';
import { PlanningScreen } from './src/screens/PlanningScreen';
import { useNuit } from './src/nuit/useNuit';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Platform } from 'react-native';
import { View, TouchableOpacity } from './src/nuit/rn';
import { useFonts } from 'expo-font';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { JourScreen } from './src/screens/JourScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { JardinScreen } from './src/screens/JardinScreen';
import { EcranJauges } from './src/components/jauges/EcranJauges';
import { SafePlaceScreen } from './src/screens/SafePlaceScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { PremiumScreen } from './src/screens/PremiumScreen';
import { QuetesScreen } from './src/screens/QuetesScreen';
import { JournalScreen } from './src/screens/JournalScreen';
import { JournalEntryScreen } from './src/screens/JournalEntryScreen';
import { CycleTrackingScreen } from './src/screens/CycleTrackingScreen';
import { GenderJourneyScreen } from './src/screens/GenderJourneyScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { InformationDebutScreen } from './src/screens/InformationDebutScreen';
import { AdaptationSuggestionsScreen } from './src/screens/AdaptationSuggestionsScreen';
import { CompagnonChatScreen } from './src/screens/CompagnonChatScreen';
import { changerMode, VoileMode } from './src/components/VoileMode';
import { SplashScreen } from './src/screens/SplashScreen';
import { enDouceur } from './src/components/Passage';
import { useMouvementReduit } from './src/hooks/useSansAnimation';
import { MenuBas } from './src/components/menu/MenuBas';
import { EcranCollection, EcranExercice, EcranMonde, EcranMondes, EcranTerrarium } from './src/components/mondes';
import { useStore } from './src/store/useStore';
import { BandeauMaj } from './src/components/BandeauMaj';
import { useTheme } from './src/hooks/useTheme';

const Tab = createBottomTabNavigator();
const Ecosysteme = monMonde('Jardin', EcranTerrarium);
const Journal = monMonde('Journal', JournalScreen);
const Stack = createNativeStackNavigator();
const navRef = createNavigationContainerRef<Record<string, object | undefined>>();

function MainTabs() {
  const { todayBasket } = useStore();
  const immobile = useMouvementReduit();
  return (
    <Tab.Navigator initialRouteName="Accueil" backBehavior="history" screenOptions={{ headerShown: false, animation: immobile ? 'none' : 'fade' }} tabBar={props => <MenuBas {...props} />}>
      <Tab.Screen name="Safe Place" component={SafePlaceScreen} />
      {/* On parle au compagnon depuis la chambre. La page prend tout l'écran : son bouton retour ramène à l'Accueil. */}
      <Tab.Screen name="Compagnon" component={CompagnonChatScreen} options={{ tabBarStyle: { display: 'none' } }} />
      <Tab.Screen name="Accueil" component={HomeScreen} />
      <Tab.Screen
        name="Quête"
        component={QuetesScreen}
        // Le point du matin prend tout l'écran : l'Accueil et la Safe Place sont dans ses réglages.
        options={({ route }) => ({
          tabBarStyle: (route.params as { carnet?: boolean } | undefined)?.carnet ?? todayBasket.length > 0 ? undefined : { display: 'none' },
        })}
      />
      <Tab.Screen name="Jardin" component={Ecosysteme} options={{ title: "Mon monde" }} />
      <Tab.Screen name="AncienJardin" component={JardinScreen} />
      <Tab.Screen name="Jauges" component={EcranJauges} />
      <Tab.Screen name="Mondes" component={EcranMondes} />
      <Tab.Screen name="Monde" component={EcranMonde} />
      <Tab.Screen name="Collection" component={EcranCollection} />
      <Tab.Screen name="Exercice" component={EcranExercice} options={{ tabBarStyle: { display: 'none' } }} />
      <Tab.Screen name="Journal" component={Journal} />
      <Tab.Screen name="Planning" component={PlanningScreen} />
      <Tab.Screen name="CycleTracking" component={CycleTrackingScreen} />
      <Tab.Screen name="GenderJourney" component={GenderJourneyScreen} />
    </Tab.Navigator>
  );
}

const DOUX = {
  AuthScreen: enDouceur(AuthScreen), InformationDebutScreen: enDouceur(InformationDebutScreen), OnboardingScreen: enDouceur(OnboardingScreen),
  AdaptationSuggestionsScreen: enDouceur(AdaptationSuggestionsScreen), MainTabs: enDouceur(MainTabs), JourScreen: enDouceur(JourScreen), GuideScreen: enDouceur(GuideScreen), SettingsScreen: enDouceur(SettingsScreen), PremiumScreen: enDouceur(PremiumScreen),
  JournalEntryScreen: enDouceur(JournalEntryScreen),
};

// Les nouvelles pages ont leurs propres boutons en haut.
const boutonsDansLaPage = () => ['Safe Place', 'Accueil', 'Compagnon', 'Quête', 'Journal', 'JournalEntry', 'CycleTracking', 'GenderJourney', 'Paramètres', 'Premium', 'SuggestionAdaptation', 'Jour', 'Jauges', 'Jardin', 'Mondes', 'Monde', 'Collection', 'Exercice', 'Planning', 'Guide'].includes(navRef.getCurrentRoute()?.name ?? '');

function AppNavigator({ onRoute }: { onRoute: (boutonsDansLaPage: boolean) => void }) {
  const { hasCompletedAuth, hasProfileSetup, hasOnboarded, hasSeenAdaptationSuggestions } = useStore();
  const navKey = !hasCompletedAuth ? 'auth' : !hasProfileSetup ? 'setup' : !hasOnboarded ? 'onboarding' : !hasSeenAdaptationSuggestions ? 'suggestions' : 'main';
  const th = useTheme();
  const immobile = useMouvementReduit();
  // La page de tous les jours, une fois par ouverture. Gardé en mémoire vive : jamais juste après
  // l'inscription, ni quand on revient d'une autre application.
  const [avecJour, setAvecJour] = useState(navKey === 'main');
  useEffect(() => { if (navKey !== 'main') setAvecJour(false); }, [navKey]);
  return (
    <NavigationContainer
      key={navKey}
      ref={navRef}
      onReady={() => onRoute(boutonsDansLaPage())}
      onStateChange={() => onRoute(boutonsDansLaPage())}
    >
      {/* contentStyle : le conteneur natif de chaque écran (native-stack) est blanc par
          défaut — sans ça, ce blanc apparaît brièvement dans les marges (encoche, barre
          du bas) avant/autour de l'écran, quel que soit le fond que celui-ci pose lui-même. */}
      <Stack.Navigator
        initialRouteName={navKey === 'main' ? (avecJour ? 'Jour' : 'Main') : undefined}
        screenOptions={{ headerShown: false, animation: immobile ? 'none' : 'fade', contentStyle: { backgroundColor: th.bg } }}
      >
        {!hasCompletedAuth ? (
          <Stack.Screen name="InscriptionConnexion" component={DOUX.AuthScreen} />
        ) : !hasProfileSetup ? (
          <Stack.Screen name="CreationCompte" component={DOUX.InformationDebutScreen} />
        ) : !hasOnboarded ? (
          <Stack.Screen name="QuestionnaireConnaissance" component={DOUX.OnboardingScreen} />
        ) : !hasSeenAdaptationSuggestions ? (
          <Stack.Screen name="SuggestionAdaptation" component={DOUX.AdaptationSuggestionsScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={DOUX.MainTabs} />
            <Stack.Screen name="Jour" component={DOUX.JourScreen} />
            <Stack.Screen name="Paramètres" component={DOUX.SettingsScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Premium" component={DOUX.PremiumScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Guide" component={DOUX.GuideScreen} />
            <Stack.Screen name="JournalEntry" component={DOUX.JournalEntryScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Boutons globaux top-gauche (mode épuré) / top-droite (paramètres) — style icône simple,
// cohérent avec le bouton ⚙️ déjà présent sur Accueil, plutôt qu'un FAB flottant en pilule.
function GlobalTopIcons() {
  const { hasProfileSetup, hasOnboarded, overstimulatedMode } = useStore();
  const th = useTheme();
  const insets = useSafeAreaInsets();
  if (!hasProfileSetup || !hasOnboarded) return null;
  return (
    <>
      <TouchableOpacity
        style={[fab.iconBtn, { top: insets.top + 2, right: 52 }]}
        accessibilityRole="button" accessibilityLabel="Mode Overstimulated" accessibilityState={{ selected: overstimulatedMode }}
        onPress={changerMode}
        activeOpacity={0.7}
      >
        <Ionicons name={overstimulatedMode ? 'pulse' : 'pulse-outline'} size={20} color={overstimulatedMode ? '#c060c0' : th.textMain} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[fab.iconBtn, { top: insets.top + 2, right: 6 }]}
        accessibilityRole="button" accessibilityLabel="Paramètres"
        onPress={() => { if (navRef.isReady()) navRef.navigate('Paramètres' as never); }}
        activeOpacity={0.7}
      >
        <Ionicons name="settings-outline" size={20} color={th.textMain} />
      </TouchableOpacity>
    </>
  );
}

const fab = StyleSheet.create({
  iconBtn: {
    position: 'absolute',
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
});

// La page de transition s'affiche une fois par ouverture, juste avant l'accueil. Une personne qui
// arrive la voit donc à la fin du questionnaire.
function AppContent() {
  const { hasHydrated, hasCompletedAuth, hasProfileSetup, hasOnboarded, hasSeenAdaptationSuggestions, darkMode } = useStore();
  const th = useTheme();
  const pretPourAccueil = hasCompletedAuth && hasProfileSetup && hasOnboarded && hasSeenAdaptationSuggestions;
  const [showSplash, setShowSplash] = useState(true);
  const [sansIcones, setSansIcones] = useState(false);

  // Tant que l'état persisté (AsyncStorage) n'a pas fini de charger, ne rien afficher —
  // sinon on flashe brièvement l'état par défaut (écran de connexion) avant de basculer
  // sur le vrai état (ex: compte déjà connecté), ce qui donnait l'impression de deux
  // écrans d'ouverture différents à la suite.
  if (!hasHydrated) return null;

  return (
    <View style={{ flex: 1 }}>
      <BandeauMaj />
      <AppNavigator onRoute={setSansIcones} />
      {!sansIcones && <GlobalTopIcons />}
      <VoileMode couleur={darkMode ? th.bg : '#FFF6F1'} />
      {pretPourAccueil && showSplash && <SplashScreen onContinue={() => setShowSplash(false)} />}
    </View>
  );
}

export default function App() {
  const nuit = useNuit();
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_400Regular: require('./assets/fonts/Fredoka_400Regular.ttf'),
    Fredoka_600SemiBold: require('./assets/fonts/Fredoka_600SemiBold.ttf'),
    Quicksand_400Regular: require('./assets/fonts/Quicksand_400Regular.ttf'),
    Quicksand_500Medium: require('./assets/fonts/Quicksand_500Medium.ttf'),
    Quicksand_700Bold: require('./assets/fonts/Quicksand_700Bold.ttf'),
    Mali_600SemiBold: require('./assets/fonts/Mali_600SemiBold.ttf'),
    HachiMaruPop_400Regular: require('./assets/fonts/HachiMaruPop_400Regular.ttf'),
    Lexend_400Regular: require('./assets/fonts/Lexend_400Regular.ttf'),
    OpenDyslexic: require('./assets/fonts/OpenDyslexic-Regular.otf'),
    // Chargement explicite requis pour le web (mobile inclus) — sans ça, les glyphes
    // Ionicons s'affichent en petits carrés tant que la police n'a pas fini de charger.
    ionicons: require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf'),
  });

  if (!fontsLoaded && !fontError) return null;

  const app = (
    <SafeAreaProvider>
      <StatusBar style={nuit ? 'light' : 'dark'} />
      <AppContent />
    </SafeAreaProvider>
  );

  // Web : plein écran via flex/100% (CSS pur), pas des pixels calculés en JS
  // (useWindowDimensions) — celui-ci se désynchronise sur mobile quand la barre
  // d'adresse du navigateur apparaît/disparaît (window.innerHeight change après coup),
  // laissant une marge visible le temps que le re-render rattrape la vraie taille.
  if (Platform.OS === 'web') {
    return <View style={webRoot.rect}>{app}</View>;
  }

  return app;
}

const webRoot = StyleSheet.create({
  rect: { flex: 1, backgroundColor: '#2A1030' },
});
