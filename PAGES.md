# Berry Life — Nomenclature des pages

Source de vérité : le Google Sheet du carnet (colonnes statut/page/catégorie/contenu/note). Les routes ci-dessous sont les noms utilisés dans `App.tsx` (navigation).

Note : `SplashScreen.tsx` (écran "Bonjour [prénom], raconte-moi ta journée !" avec tap pour continuer) ne s'affiche que pour les comptes déjà connectés et configurés. Pour un nouvel utilisateur, `AuthScreen.tsx` est la toute première page — pas d'étape de chargement intermédiaire.

**Ce qui suit chacun des 3 choix de `AuthScreen` :**
- **Connexion** (mail / Google / Apple) → compte existant supposé : saute directement au panier du jour (`hasProfileSetup`, `hasOnboarded`, `hasSeenAdaptationSuggestions` tous mis à `true`). Sans backend réel, c'est un raccourci assumé plutôt qu'une vraie restauration de compte.
- **Inscription** → `CreationCompte` avec les champs complets (email, mot de passe, confirmation, CGU).
- **Je ne veux pas de compte** → `CreationCompte` simplifié (prénom + date de naissance seulement, pas d'identifiants).

## 1. Onboarding — dans l'ordre du carnet

| Ordre carnet | Contenu carnet | Statut carnet | Route actuelle | Fichier | Conforme ? |
|---|---|---|---|---|---|
| 1 | Première ouverture — logo + phrase + connexion mail/Google/Apple + inscription + "je ne veux pas de compte" | à faire | `InscriptionConnexion` | `AuthScreen.tsx` | ✅ conforme à la maquette fournie cette session — c'est la toute première page pour un nouvel utilisateur, aucun tap intermédiaire |
| 2 | Création de compte page 1 — prénom, email, mot de passe + confirmation, date de naissance, CGU | visuel seulement | `CreationCompte` *(étape 1)* | `InformationDebutScreen.tsx` | ✅ champs email/mdp/confirmation/CGU affichés seulement si "Créer un compte" choisi ; invité = prénom+date seulement |
| 3 | Création de compte page 2 — identité, sensibilités (avec "ne pas renseigner"), accessibilité dyslexie | visuel seulement | `CreationCompte` *(étape 2)* | `InformationDebutScreen.tsx` | ✅ "ne pas renseigner" + toggle dyslexie + overstimulé ajoutés |
| 4 | Création de compte page 3 — toggle règles, toggle "sur mesure" + date, rappel stockage local | visuel seulement | `CreationCompte` *(étape 3)* | `InformationDebutScreen.tsx` | ✅ toggle "sur mesure"+date et texte de rappel ajoutés |
| — | Envoi d'un mail de création de profil | à écrire | *(backend, pas un écran)* | — | — |
| 5 | Questionnaire de connaissance page 1 — 11 questions à échelle jamais→toujours | visuel seulement | `QuestionnaireConnaissance` | `OnboardingScreen.tsx` | ⚠️ proche — 10 questions codées, pas 11 |
| 6 | Questionnaire de connaissance page 2 — 5 questions à choix multiples | à faire | `QuestionnaireConnaissance` *(même écran)* | `OnboardingScreen.tsx` | ✅ |
| 7 | Écran de connexion au compte — Google / Apple / email | à faire | `InscriptionConnexion` | `AuthScreen.tsx` | ✅ boutons Google/Apple/email, actions principales de l'écran (UI seule, sans OAuth réel) |
| 8 | Suggestion d'adaptation suite au questionnaire | visuel seulement | `SuggestionAdaptation` | `AdaptationSuggestionsScreen.tsx` | ✅ dérivée des particularités cochées en page 2, plus le compagnon obtenu |
| 9 | Langue de l'app — icône en haut à droite, groupée avec accessibilité | à faire | `SplashScreen` / `AuthScreen` *(composant `LangAccessIcons`)* | `LangAccessIcons.tsx` | ✅ conforme à la maquette (langue + accessibilité groupées en haut à droite) |
| 10 | Refus d'âge -13 ans | visuel seulement | `CreationCompte` *(étape 1, blocage)* | `InformationDebutScreen.tsx` | ✅ ajouté cette session |
| 11 | Sélection tranche 13-14 ans — mode restreint | à faire | `CreationCompte` + `CompagnonChatScreen` | `InformationDebutScreen.tsx`, `CompagnonChatScreen.tsx` | ✅ `restrictedMode` calculé automatiquement, désactive le chat libre (phrases pré-écrites uniquement) |
| — | Connexion, mot de passe oublié | à écrire | lien présent, non fonctionnel | `AuthScreen.tsx` | ⚠️ UI seule |

## 2. Page retirée (hors carnet)

`QuestionnaireBesoins` (`AdaptationQuestionnaireScreen.tsx`) a été supprimée — elle faisait doublon avec le Questionnaire de connaissance (#5-6). `SuggestionAdaptation` (#8) a été reconnectée aux particularités cochées en page 3 de la création de compte plutôt qu'à ce questionnaire supprimé, et déplacée juste après le Questionnaire de connaissance dans le flow (ordre carnet respecté).

## 3. Accueil — carnet (à construire, pas encore fait)

| Statut carnet | Contenu | Écran actuel le plus proche |
|---|---|---|
| codé/modifié | Bonbonnière unifiée | `HomeScreen.tsx` (StarJar) |
| à écrire | Suggestion de personnalisation du profil après 1ère ouverture | — manquant |
| à faire | Phrase d'encouragement du compagnon | — manquant (texte statique actuellement) |
| à faire | Raccourcis personnalisables | — manquant |
| à écrire | Leçon de santé mentale | — manquant |
| codé/modifié | Mieux connaître son corps — menstruation | `CycleTrackingScreen.tsx` |

## 4. Navigation principale (5 onglets)

| Route (tab) | Fichier |
|---|---|
| `Accueil` | `HomeScreen.tsx` |
| `Quête` | `QuetesScreen.tsx` |
| `Safe Place` | `SafePlaceScreen.tsx` |
| `Journal` | `JournalScreen.tsx` |
| `Compagnon` | `CompagnonChatScreen.tsx` |

## 5. Écrans secondaires

| Route | Fichier |
|---|---|
| `Paramètres` *(modal)* | `SettingsScreen.tsx` |
| `Confidentialite` | `PrivacyScreen.tsx` |
| `Shop` *(modal)* | `ShopScreen.tsx` |
| `RoueEmotions` *(modal)* | `RoueEmotionsScreen.tsx` |
| `Compagnons` *(modal)* | `CompagnonsScreen.tsx` |
| `DicoDoux` *(modal)* | `DicoDoucScreen.tsx` |
| `JournalEntry` | `JournalEntryScreen.tsx` |
| `CycleTracking` | `CycleTrackingScreen.tsx` |
| `GenderJourney` | `GenderJourneyScreen.tsx` |
| `ZeroEnergie` *(tab caché)* | `ZeroEnergieScreen.tsx` |

## 6. Limites connues (UI seule, sans backend)

- Boutons Google/Apple : visuels uniquement, aucune vraie authentification OAuth.
- "Mot de passe oublié" : lien présent, non fonctionnel.
- Questionnaire de connaissance : 10 questions à échelle codées (carnet en demande 11) + 5 QCM.
- Mode restreint 13-14 ans : désactive le chat libre compagnon. Les autres restrictions listées au carnet (fonctionnalités sociales, impossibilité de créer un compte, suivi de cycle simplifié) ne sont pas encore câblées.

---
*Mis à jour : session du 16 juillet 2026 — synchronisé avec le Google Sheet carnet. Auth restructuré en 3 pages + connexion séparée + refus d'âge + mode restreint.*
