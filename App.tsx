import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Text, View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useFonts } from 'expo-font';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';

import { HomeScreen } from './src/screens/HomeScreen';
import { ParcoursScreen } from './src/screens/ParcoursScreen';
import { SafePlaceScreen } from './src/screens/SafePlaceScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { QuetesScreen } from './src/screens/QuetesScreen';
import { JournalScreen } from './src/screens/JournalScreen';
import { JournalEntryScreen } from './src/screens/JournalEntryScreen';
import { CycleTrackingScreen } from './src/screens/CycleTrackingScreen';
import { GenderJourneyScreen } from './src/screens/GenderJourneyScreen';
import { ModeJeuneScreen } from './src/screens/ModeJeuneScreen';
import { ModeAccalmieScreen } from './src/screens/ModeAccalmieScreen';
import { RoueEmotionsScreen } from './src/screens/RoueEmotionsScreen';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { InformationDebutScreen } from './src/screens/InformationDebutScreen';
import { AdaptationSuggestionsScreen } from './src/screens/AdaptationSuggestionsScreen';
import { PrivacyScreen } from './src/screens/PrivacyScreen';
import { CompagnonsScreen } from './src/screens/CompagnonsScreen';
import { CompagnonChatScreen } from './src/screens/CompagnonChatScreen';
import { ZeroEnergieScreen } from './src/screens/ZeroEnergieScreen';
import { DicoDoucScreen } from './src/screens/DicoDoucScreen';
import { ShopScreen } from './src/screens/ShopScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { DevMenuScreen } from './src/screens/DevMenuScreen';
import { StyleScreen } from './src/screens/StyleScreen';
import { BoutonsScreen } from './src/screens/BoutonsScreen';
import { useStore } from './src/store/useStore';
import { useTheme } from './src/hooks/useTheme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const navRef = createNavigationContainerRef<Record<string, object | undefined>>();

const couleursMenu = (dark: boolean) => ({
  tabBarStyle: {
    backgroundColor: dark ? '#1a1520' : '#fff',
    borderTopColor: dark ? '#3a3050' : '#dbb8e8',
    borderTopWidth: 1.5,
    height: 68,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabBarActiveTintColor: dark ? '#c080e0' : '#c060c0',
  tabBarInactiveTintColor: dark ? '#7060a0' : '#b090b8',
});

function MainTabs() {
  const { overstimulatedMode, darkMode, dyslexiaFont, todayBasket } = useStore();
  const dark = darkMode || overstimulatedMode;
  const tabFont = (dyslexiaFont || overstimulatedMode) ? 'Lexend_400Regular' : 'Quicksand_700Bold';
  return (
    <Tab.Navigator
      initialRouteName="Accueil"
      screenOptions={{
        headerShown: false,
        ...couleursMenu(dark),
        tabBarItemStyle: {
          alignItems: 'center',
          justifyContent: 'center',
        },
        tabBarLabelStyle: {
          fontFamily: tabFont,
          fontSize: 9,
        },
      }}
    >
      <Tab.Screen
        name="Safe Place"
        component={SafePlaceScreen}
        options={{ tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'shield-checkmark' : 'shield-checkmark-outline'} size={22} color={color} /> }}
      />
      {/* Route encore nommée "Compagnon" en interne (cible de plusieurs nav.navigate),
          seul le libellé visible de l'onglet devient "IA". La page prend tout l'écran : son
          bouton retour ramène à l'Accueil. */}
      <Tab.Screen
        name="Compagnon"
        component={CompagnonChatScreen}
        options={{ tabBarStyle: { display: 'none' }, tabBarLabel: 'IA', tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'heart' : 'heart-outline'} size={22} color={color} /> }}
      />
      <Tab.Screen
        name="Accueil"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} /> }}
      />
      <Tab.Screen
        name="Quête"
        component={QuetesScreen}
        options={({ route }) => ({
          // Le point du matin prend tout l'écran : l'Accueil et la Safe Place sont dans ses réglages.
          ...((route.params as { carnet?: boolean } | undefined)?.carnet ?? todayBasket.length > 0 ? {} : { tabBarStyle: { display: 'none' } }),
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'basket' : 'basket-outline'} size={22} color={color} />,
          // La page claire en Overstimulated garde le menu clair habituel.
          ...(overstimulatedMode && (route.params as { carnet?: boolean } | undefined)?.carnet ? couleursMenu(false) : {}),
        })}
      />
      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{ tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'book' : 'book-outline'} size={22} color={color} /> }}
      />
      <Tab.Screen
        name="Parcours"
        component={ParcoursScreen}
        options={{
          tabBarIcon: ({ color, focused }) => (
            <View style={[tabStyles.parcoursIcon, focused && tabStyles.parcoursIconActive]}>
              <Ionicons name={focused ? 'person-circle' : 'person-circle-outline'} size={22} color={focused ? '#fff' : color} />
            </View>
          ),
        }}
      />
      {/* Écran accessible via nav.navigate mais masqué de la barre — garde la tab bar visible.
          tabBarItemStyle width:0 empêche l'onglet caché de réserver un slot flex,
          ce qui décentrait les 5 icônes visibles. */}
      <Tab.Screen
        name="ZeroEnergie"
        component={ZeroEnergieScreen}
        options={{ tabBarButton: () => null, tabBarItemStyle: { display: 'none', width: 0, flex: 0 } }}
      />
    </Tab.Navigator>
  );
}

// Les nouvelles pages ont leurs propres boutons en haut.
const boutonsDansLaPage = () => ['Compagnon', 'Quête'].includes(navRef.getCurrentRoute()?.name ?? '');

function AppNavigator({ onRoute }: { onRoute: (boutonsDansLaPage: boolean) => void }) {
  const { hasCompletedAuth, hasProfileSetup, hasOnboarded, hasSeenAdaptationSuggestions } = useStore();
  const navKey = !hasCompletedAuth ? 'auth' : !hasProfileSetup ? 'setup' : !hasOnboarded ? 'onboarding' : !hasSeenAdaptationSuggestions ? 'suggestions' : 'main';
  const th = useTheme();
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
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.bg } }}>
        {!hasCompletedAuth ? (
          <Stack.Screen name="InscriptionConnexion" component={AuthScreen} />
        ) : !hasProfileSetup ? (
          <Stack.Screen name="CreationCompte" component={InformationDebutScreen} />
        ) : !hasOnboarded ? (
          <Stack.Screen name="QuestionnaireConnaissance" component={OnboardingScreen} />
        ) : !hasSeenAdaptationSuggestions ? (
          <Stack.Screen name="SuggestionAdaptation" component={AdaptationSuggestionsScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Paramètres" component={SettingsScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Confidentialite" component={PrivacyScreen} />
            <Stack.Screen name="Shop" component={ShopScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="RoueEmotions" component={RoueEmotionsScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Compagnons" component={CompagnonsScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="DicoDoux" component={DicoDoucScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="JournalEntry" component={JournalEntryScreen} />
            <Stack.Screen name="CycleTracking" component={CycleTrackingScreen} />
            <Stack.Screen name="GenderJourney" component={GenderJourneyScreen} />
            <Stack.Screen name="ModeJeune" component={ModeJeuneScreen} />
            <Stack.Screen name="ModeAccalmie" component={ModeAccalmieScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Navigateur QA — enregistre TOUTES les pages ensemble (contrairement à AppNavigator,
// qui n'expose que le sous-ensemble pertinent à l'étape actuelle du parcours) pour
// pouvoir sauter directement sur n'importe quel écran depuis DevMenuScreen. Accessible
// uniquement via ?qa=1 dans l'URL (web) — n'affecte en rien le flux normal.
function QaNavigator() {
  const th = useTheme();
  return (
    <NavigationContainer ref={navRef}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.bg } }}>
        <Stack.Screen name="DevMenu" component={DevMenuScreen} />
        <Stack.Screen name="Style" component={StyleScreen} />
        <Stack.Screen name="Boutons" component={BoutonsScreen} />
        <Stack.Screen name="InscriptionConnexion" component={AuthScreen} />
        <Stack.Screen name="CreationCompte" component={InformationDebutScreen} />
        <Stack.Screen name="QuestionnaireConnaissance" component={OnboardingScreen} />
        <Stack.Screen name="SuggestionAdaptation" component={AdaptationSuggestionsScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="Paramètres" component={SettingsScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Confidentialite" component={PrivacyScreen} />
        <Stack.Screen name="Shop" component={ShopScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="RoueEmotions" component={RoueEmotionsScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="Compagnons" component={CompagnonsScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="DicoDoux" component={DicoDoucScreen} options={{ presentation: 'modal' }} />
        <Stack.Screen name="JournalEntry" component={JournalEntryScreen} />
        <Stack.Screen name="CycleTracking" component={CycleTrackingScreen} />
        <Stack.Screen name="GenderJourney" component={GenderJourneyScreen} />
        <Stack.Screen name="ModeJeune" component={ModeJeuneScreen} />
        <Stack.Screen name="ModeAccalmie" component={ModeAccalmieScreen} />
        <Stack.Screen name="ZeroEnergie" component={ZeroEnergieScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// Boutons globaux top-gauche (mode épuré) / top-droite (paramètres) — style icône simple,
// cohérent avec le bouton ⚙️ déjà présent sur Accueil, plutôt qu'un FAB flottant en pilule.
function GlobalTopIcons() {
  const { hasProfileSetup, hasOnboarded, overstimulatedMode, toggleOverstimulated } = useStore();
  const th = useTheme();
  const insets = useSafeAreaInsets();
  if (!hasProfileSetup || !hasOnboarded) return null;
  return (
    <>
      <TouchableOpacity
        style={[fab.iconBtn, { top: insets.top + 8, right: 96 }]}
        onPress={toggleOverstimulated}
        activeOpacity={0.7}
      >
        <Ionicons name={overstimulatedMode ? 'pulse' : 'pulse-outline'} size={20} color={overstimulatedMode ? '#c060c0' : th.textMain} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[fab.iconBtn, { top: insets.top + 8, right: 56 }]}
        onPress={() => { if (navRef.isReady()) navRef.navigate('Shop' as never); }}
        activeOpacity={0.7}
      >
        <Ionicons name="storefront-outline" size={20} color={th.textMain} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[fab.iconBtn, { top: insets.top + 8, right: 16 }]}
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
    padding: 6,
    zIndex: 10,
  },
});

const tabStyles = StyleSheet.create({
  parcoursIcon: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(167,42,142,0.14)',
  },
  parcoursIconActive: { backgroundColor: '#A72A8E' },
});

// Rappel persistant visible sur tous les onglets tant que le Mode Zéro Énergie est actif —
// le mode ne s'éteint jamais en changeant d'onglet, seul le bouton dédié de l'écran l'arrête.
function ZeroEnergieBanner() {
  const { hasProfileSetup, hasOnboarded, zeroEnergieMode } = useStore();
  const insets = useSafeAreaInsets();
  if (!hasProfileSetup || !hasOnboarded || !zeroEnergieMode) return null;
  return (
    <TouchableOpacity
      style={[banner.wrap, { top: insets.top + 8 }]}
      onPress={() => { if (navRef.isReady()) navRef.navigate('ZeroEnergie' as never); }}
      activeOpacity={0.8}
    >
      <Ionicons name="battery-dead-outline" size={14} color="#fff" />
      <Text style={banner.txt}>Mode Zéro Énergie actif</Text>
    </TouchableOpacity>
  );
}

const banner = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#4a3f5c',
    borderRadius: 14,
    paddingVertical: 6,
    paddingHorizontal: 12,
    zIndex: 10,
  },
  txt: { color: '#fff', fontSize: 11, fontWeight: '700' },
});

// Écran de chargement (carnet : "loading page") affiché uniquement pour les comptes
// déjà connectés et configurés — un tap continue vers le panier du jour. Les nouveaux
// utilisateurs n'ont pas cette étape intermédiaire : AuthScreen est leur toute
// première page (maquette dédiée), affichée directement par AppNavigator ci-dessous.
function AppContent() {
  const { hasHydrated, hasCompletedAuth, authEmail, hasProfileSetup, hasOnboarded } = useStore();
  const isReturningAccount = hasCompletedAuth && !!authEmail && hasProfileSetup && hasOnboarded;
  const [showSplash, setShowSplash] = useState(true);
  const [sansIcones, setSansIcones] = useState(false);
  const isQaMode = Platform.OS === 'web'
    && typeof window !== 'undefined'
    && new URLSearchParams(window.location.search).get('qa') === '1';

  // Tant que l'état persisté (AsyncStorage) n'a pas fini de charger, ne rien afficher —
  // sinon on flashe brièvement l'état par défaut (écran de connexion) avant de basculer
  // sur le vrai état (ex: compte déjà connecté), ce qui donnait l'impression de deux
  // écrans d'ouverture différents à la suite.
  if (!hasHydrated) return null;

  if (isQaMode) return <QaNavigator />;

  if (isReturningAccount && showSplash) {
    return <SplashScreen onContinue={() => setShowSplash(false)} />;
  }

  return (
    <View style={{ flex: 1 }}>
      <AppNavigator onRoute={setSansIcones} />
      {!sansIcones && <GlobalTopIcons />}
      {!sansIcones && <ZeroEnergieBanner />}
    </View>
  );
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Fredoka_400Regular: require('./assets/fonts/Fredoka_400Regular.ttf'),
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
      <StatusBar style="dark" />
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
