# Audit technique Berry Life — code vs. cahier des charges 0.1.4

Repo audité : `C:\Users\Rose\Documents\claude\berry-life` (Expo/React Native/TypeScript, zustand). Confirmé identique au build déployé sur `berry-life.vercel.app` (même hash de bundle, build du 17/07/2026). Croisé avec `BerryLife_Historique_Complet.docx`. Audit en lecture seule — aucun fichier modifié.

Légende : ✅ CODÉ · 🟡 PARTIEL · ❌ ABSENT · ⚠️ INCOHÉRENT

---

## 1. Bonbonnière

| Feature | Statut | Détail |
|---|---|---|
| 5 stades (remplie/normale/gourmande/affamée/malade) + multiplicateur ×0.7→×2 | ✅ CODÉ | [bonbonStades.ts](src/data/bonbonStades.ts) — `STADE_COST_MULTIPLIER` = 0.7/1/1.2/1.5/2, exactement la plage documentée. Note : le carnet v0.1 parlait de 6 stades ("trop plein → malade"), le code n'en a que 5 — écart mineur non redocumenté. |
| Formule `taille_bocal = référence + Σ(effets)`, plafond 30-180% | ❌ ABSENT | `bonbonsMax` ([useStore.ts:52](src/store/useStore.ts:52)) est une valeur brute stockée, jamais calculée. Aucune trace de "référence", de somme d'effets, ni de plafond 30-180% dans tout le repo. Modifiable uniquement à la main dans Réglages (presets 10/20/25 + stepper libre, [SettingsScreen.tsx:21-25](src/screens/SettingsScreen.tsx:21)). |
| Récupération nocturne `min(bonbons_hier_soir × mult_sommeil, taille_bocal)` | ❌ ABSENT | `newDayRefill()` ([useStore.ts:420-426](src/store/useStore.ts:420)) fait un reset plein : `bonbonsCurrent: s.bonbonsMax`. Pas de report de la veille, pas de multiplicateur sommeil. |
| Question qualité de sommeil (5 points, ×1.2→×2.6) | ❌ ABSENT | Aucune question de sommeil nulle part. Le mécanisme réellement présent (`applyScoreToBonbons`, [QuetesScreen.tsx:221](src/screens/QuetesScreen.tsx:221)) dérive le total du jour d'un score d'humeur (0-15, calculé depuis les chips sélectionnées), pas du sommeil. |
| Méthodologie coût % / spoon theory (budget 12 unités) | 🟡 PARTIEL | `DIFFICULTY_LEVELS` ([QuetesScreen.tsx:108-117](src/screens/QuetesScreen.tsx:108)) est bien un barème en % (0 à 100%) appliqué à `bonbonsMax` — mais `bonbonsMax` par défaut vaut 10, pas 12, et reste une valeur libre configurable plutôt qu'un budget fixe. |

**Conclusion système** : la mécanique de stades/multiplicateur est solide, mais **le cœur documenté de la 0.1.4 — la formule de calcul de la taille du bocal et la récupération nocturne — n'existe pas dans le code**. Ce que le code fait à la place (score d'humeur → % du bocal) est une mécanique différente, plus simple, qui fonctionne mais ne correspond pas à la spec écrite.

---

## 2. Panier du jour

| Feature | Statut | Détail |
|---|---|---|
| Ancien questionnaire quotidien retiré | ✅ CODÉ | Remplacé par la sélection de chips ([QuetesScreen.tsx](src/screens/QuetesScreen.tsx)). |
| Chips en 4 catégories (Corps, Mental/cognitif, Émotionnel, Contexte) | ⚠️ INCOHÉRENT | `TAG_DEFS` ([QuetesScreen.tsx:122-146](src/screens/QuetesScreen.tsx:122)) n'a que **2 pools** : `suggestions` et `autres` — aucune trace des 4 catégories documentées. |
| Nomenclature adjectif pour état personnel | ⚠️ INCOHÉRENT | Plusieurs chips sont des noms, pas des adjectifs : `colère`, `motivation`, `crise de panique`, `procrastination`, `brouillard mentale`, `cœur brisé`, `dépersonnalisation`, `stress`. |
| Chips ajoutés sur demande (fier, revigoré·e, léger·ère, inspiré·e, plein·e d'énergie) | ❌ ABSENT | Aucun des 5 n'existe dans `TAG_DEFS`. |
| Chips prioritaires spéciaux → force_maximum + activate_mode_defi (menstruation, souffrant·e, dépersonnalisé·e, paniqué·e, exténué·e, idée noire, hyperfocalisé·e, shutdown, rayonnant·e) | ❌ ABSENT (sauf menstruation) | Seul `menstruation` déclenche un vrai mode (`reglesModeActive`). `idee_noire` et `crise_panique` existent comme simples modificateurs de score (`scoreDelta`), sans logique "force_maximum"/"activate_mode_defi". `souffrant·e`, `exténué·e`, `hyperfocalisé·e`, `shutdown`, `rayonnant·e` sont absents. |
| Coût réel (spoon theory, 10%≈-1 bonbon) | 🟡 PARTIEL | Cf. section 1 — mécanique % présente mais budget de référence différent (10 vs 12). |

**Conclusion système** : le panier du jour fonctionne comme feature autonome (sélection de chips → score → panier de quêtes générées), mais **sa structure interne (4 catégories, chips prioritaires spéciaux, nomenclature adjectif) ne correspond pas à la spec** — c'est une implémentation antérieure ou parallèle, pas la version 0.1.4 décrite dans le document.

---

## 3. Combat de monstre

| Feature | Statut | Détail |
|---|---|---|
| Découplé du niveau d'énergie — toute quête complétée (y compris repos) contribue | ✅ CODÉ | `doneCount/activeBasket.length` ([QuetesScreen.tsx:478](src/screens/QuetesScreen.tsx:478)) compte toutes les quêtes cochées, indépendamment du type ou du coût réel. Bannière "monstre vaincu" quand `doneCount === activeBasket.length`. |
| Nom du monstre (pâtisserie + humeur), stable sur la journée | ✅ CODÉ | `getTodayMonsterName()` ([QuetesScreen.tsx:50-55](src/screens/QuetesScreen.tsx:50)), dérivé du jour de l'année — cohérent tant que la date ne change pas. |

**Conclusion système** : conforme à la spec, un des systèmes les mieux implémentés.

---

## 4. Adaptations

| Adaptation | Statut | Détail |
|---|---|---|
| **Menstruation** | ✅ CODÉ | Coût ×1.5 ([QuetesScreen.tsx:216](src/screens/QuetesScreen.tsx:216)), chip dédié, quêtes douces (`REGLES_QUESTS`), calendrier de cycle avec 3 phases ([CycleTrackingScreen.tsx](src/screens/CycleTrackingScreen.tsx)). Terminologie SMOP absente (voir plus bas). |
| **Jeûne** | ❌ ABSENT | Aucune trace (`jeûne`, `jeune_mode` : 0 résultat). Le seul vestige possible, `customDateEnabled`/`customDate` (toggle "Sur mesure", étape 3 création de compte), est posé dans le store mais **n'est lu nulle part ailleurs dans le code** — flag totalement inerte, sans logique de plage de dates ni de calendrier. |
| **Accalmie** | ❌ ABSENT | 0 résultat pour "accalmie" dans tout `src/`. Pas de journal de tendance, pas de filtrage de quêtes UP/DOWN, pas de désactivation à 60 jours. |
| **Défis** | ❌ ABSENT | 0 résultat pour un système "défis" (36 quêtes). Aucun chip "rayonnant·e", aucun bouton "Plus de suggestions" trouvé. |
| **Zéro énergie** | 🟡 PARTIEL / ⚠️ INCOHÉRENT | Auto-déclenché à 0 bonbon (`bonbonsCurrent - cost <= 0`, [QuetesScreen.tsx:289](src/screens/QuetesScreen.tsx:289)) — proche du "0-1 bonbon" documenté. Sortie : `restoreBonbons(bonbonsMax * 0.15)` ([ZeroEnergieScreen.tsx:38](src/screens/ZeroEnergieScreen.tsx:38)) = **15%**, pas les 20% documentés. Seulement **5 quêtes de survie** (`SURVIVAL_QUESTS`) contre les 25 micro-quêtes annoncées. |

**Conclusion système** : sur les 5 adaptations spécifiées individuellement pour la 0.1.4, **seule Menstruation est réellement codée** ; Zéro énergie existe mais très en-deçà du contenu prévu ; Jeûne, Accalmie et Défis sont à l'état de nom de variable inerte ou totalement absents.

---

## 5. Sécurité / crise

| Feature | Statut | Détail |
|---|---|---|
| Safe Place = point d'accès urgence unique, icône fixe en bas à gauche | ✅ CODÉ | Premier onglet de la tab bar ([App.tsx:67-71](App.tsx:67)) parmi Safe Place / Quête / Accueil / Journal / Compagnon — position gauche conforme. |
| Plan de crise à deux modes (quiz posé / action unique urgence) | ✅ CODÉ | [CrisisPlan.tsx](src/components/CrisisPlan.tsx) — Vue A (`view: 'a'`, catégories à cocher, contacts) et Vue B (`view: 'b'`, action unique : appel 3114 direct + suggestion rotative). Très bien implémenté, fidèle à la spec. |
| Mode surstimulé | ✅ CODÉ | `overstimulatedMode` — toggle global ([SettingsScreen.tsx](src/screens/SettingsScreen.tsx), icône top bar dans [App.tsx:146-152](App.tsx:146)). |
| Chat compagnon en Safe Place | 🟡 PARTIEL | Le chat existe mais comme écran séparé (`Compagnon`), pas dans Safe Place — et c'est du texte statique tiré au hasard, pas une vraie IA (voir section 9). |
| Exercice de grounding / "vide-tête" avec animation | ✅ CODÉ (nommage différent) | "Déchire ce qui te pèse" ([SafePlaceScreen.tsx:651-673](src/screens/SafePlaceScreen.tsx:651)) — animation de déchirement de papier plutôt que "larme" ; fonctionnellement équivalent (rien n'est sauvegardé). Respiration à 3 modes (carré, 4-7-8, cohérence cardiaque) également présente. |
| Ressources de crise 3114 / 31 14 / 3114.fr | 🟡 PARTIEL | `tel:3114` et `sms:114` présents ; pas de lien vers 3114.fr. Numéros additionnels 15 (SAMU) et 112 (urgence EU) bien présents. |
| Deux actions de suppression distinctes (compte vs réinitialisation) | ⚠️ INCOHÉRENT | Un seul bouton "Réinitialiser toutes les données" ([SettingsScreen.tsx:416-428](src/screens/SettingsScreen.tsx:416)) + un "Se déconnecter" qui ne fait qu'un toast sans rien supprimer. Pas deux actions distinctes avec conséquences différentes comme documenté. |
| Chiffrement du Plan de crise | ❌ ABSENT (mais signalé) | Le code lui-même le documente : `// TODO: chiffrer avant écriture` ([CrisisPlan.tsx:10-13](src/components/CrisisPlan.tsx:10)). Stocké en clair dans AsyncStorage, dans des clés séparées du store principal. |

**Conclusion système** : le plan de crise est un des modules **les mieux construits du repo**, fidèle à l'intention produit. Les points faibles sont documentés dans le code lui-même (chiffrement) ou secondaires (numéro 3114.fr, suppression de compte).

---

## 6. Palier d'âge

| Feature | Statut | Détail |
|---|---|---|
| -13 ans refusé | ✅ CODÉ | [InformationDebutScreen.tsx:149-153](src/screens/InformationDebutScreen.tsx:149) — `calcAge(dob) < 13` bloque avec écran de refus dédié. |
| 13-14 ans mode restreint | ✅ CODÉ | `store.setRestrictedMode(age >= 13 && age <= 14)` ([InformationDebutScreen.tsx:154](src/screens/InformationDebutScreen.tsx:154)) — répercuté dans `CompagnonChatScreen.tsx:119-121` (chat libre désactivé, phrases pré-écrites uniquement). |
| Suivi de cycle simplifié pour 13-14 ans | ❌ ABSENT | `CycleTrackingScreen.tsx` ne lit jamais `restrictedMode` — même calendrier complet pour tous les âges, pas de bascule "jour par jour sans historique". |
| Autres restrictions 13-14 (fonctionnalités sociales, création de compte) | ❌ ABSENT | Cohérent avec Fourmis absent (section 8) ; pas de restriction de création de compte trouvée. |

**Conclusion système** : le verrou d'âge à l'entrée (refus -13, mode restreint 13-14) est solide et se propage correctement au chat compagnon — mais **s'arrête là** ; les autres restrictions listées au carnet pour 13-14 ans ne sont pas câblées.

---

## 7. Réglages

| Feature | Statut | Détail |
|---|---|---|
| Vocabulaire Bonbons/Étoiles, bascule silencieuse | ✅ CODÉ | [SettingsScreen.tsx:216-234](src/screens/SettingsScreen.tsx:216) — toggle simple, `BONBON_WORDS` centralisé, cohérent partout où il est utilisé. |
| 3 vues (pétillante / calme clair / calme sombre) | ⚠️ INCOHÉRENT | Seuls `darkMode` et `overstimulatedMode` existent comme toggles binaires. Pas de mode "pétillante" identifiable comme état sélectionnable distinct — au mieux c'est l'état par défaut, jamais nommé ni présenté comme un des 3 choix. |
| Section "Sujets sensibles" (overrides TCA/Accalmie/surstimulation) | ❌ ABSENT | Aucune section de ce nom dans `SettingsScreen.tsx`. Cohérent avec le carnet, qui la liste lui-même en chantier ouvert. |
| Sélecteur de compagnon | ⚠️ INCOHÉRENT | `COMP_ORDER` dans Réglages ([SettingsScreen.tsx:20](src/screens/SettingsScreen.tsx:20)) ne liste que 5 compagnons (`cherry, memelou, berry, mure, malika`) — **Olive existe dans les données mais n'est pas sélectionnable depuis Réglages**, alors qu'elle l'est depuis `CompagnonsScreen.tsx` (6 compagnons). Incohérence interne entre les deux écrans. |
| Changement de compagnon limité 1×/jour | ✅ CODÉ | `canChangeCompanion()` ([useStore.ts:343-346](src/store/useStore.ts:343)). |
| Mots à éviter (IA compagnon) | ✅ CODÉ | Liste libre, max 30 mots ([useStore.ts:276-281](src/store/useStore.ts:276)) — mais sans effet réel puisque le chat compagnon n'est pas une vraie IA (section 9). |

**Conclusion système** : Réglages est riche et globalement fonctionnel, mais deux incohérences concrètes (vues à 3 états non réalisées, Olive manquante dans le sélecteur) et une absence documentée (Sujets sensibles).

---

## 8. Social (Fourmis)

| Feature | Statut |
|---|---|
| Amis in-app, encouragements anonymes, communautés, quêtes sociales | ❌ ABSENT |

Recherche exhaustive (`grep -ri "fourmi"` sur tout `src/`) : **0 résultat**. Conforme à ce que le carnet indique déjà lui-même ("spécifié mais NON implémenté") — confirmation, pas une découverte.

---

## 9. Compagnons

| Feature | Statut | Détail |
|---|---|---|
| Roster à 7 (5 fondateurs + Olive + Aline) | 🟡 PARTIEL | [companions.ts](src/data/companions.ts) et `CompanionKey` ([useStore.ts:14](src/store/useStore.ts:14)) n'ont que **6 clés** : `cherry, memelou, berry, mure, malika, olive`. **Aline est totalement absente** — 0 résultat dans tout `src/`. |
| Personnalités IA distinctes par compagnon (registre de langage) | 🟡 PARTIEL | Les messages statiques (`msgs.morning/alert75/questDone/safeplace/regles`) sont bien écrits avec un registre propre à chacune — mais ce ne sont **pas des personnalités IA**, juste des templates de texte fixes tirés au hasard/contextuellement, pas de génération. |
| Chat compagnon | ⚠️ INCOHÉRENT | `CompagnonChatScreen.tsx` : réponses choisies au hasard dans `COMP_RESPONSES`, aucun `fetch`/appel réseau. Ce n'est pas du tout un chat IA au sens du cahier des charges (qui mentionne Claude API Haiku/Sonnet en architecture cible) — c'est un mock. |
| Nom "Cherry" → "Chérie" | ✅ CODÉ | [companions.ts:26](src/data/companions.ts:26) — `name: 'Chérie'`. |
| Onboarding → compagnon obtenu | 🟡 PARTIEL | `OnboardingScreen.tsx` calcule bien un score par compagnon à partir des réponses (`computeScores`, lignes 167-198) et en déduit une compagnonne suggérée — mais seulement pour 6 compagnons (`berry, memelou, mure, cherry, olive, malika`), pas 7. |
| Questionnaire 11+5 questions | ⚠️ INCOHÉRENT | **10 questions à échelle codées, pas 11** (`SCALE_QS`, 10 entrées) ; 5 QCM ✅ conformes (`QCM_QS`). |
| Seuils d'auto-activation ≥4/5 (surstimulation, Accalmie, TCA) | ❌ ABSENT | Aucune lecture de `overstimulatedMode`/TCA/Accalmie dans `OnboardingScreen.tsx` — le questionnaire ne déclenche aucun mode automatiquement, seulement un score de compagnon. |

**Conclusion système** : le roster manque un compagnon sur 7, et **le "chat compagnon" n'est pas une IA** — c'est le plus gros écart entre l'architecture cible (Claude API) mentionnée par l'utilisateur et le code réel, qui n'a aucune dépendance IA/réseau pour ça.

---

## 10. Jardin, Gacha, Journal contraception

| Feature | Statut | Détail |
|---|---|---|
| Jardin déplacé sur Accueil, retiré de Safe Place | ✅ CODÉ | Confirmé par le commentaire du code lui-même ([Garden.tsx:13-14](src/components/Garden.tsx:13)) et l'absence de toute référence jardin dans `SafePlaceScreen.tsx`. |
| 5 stades par plante (Graine→Verger), progression individuelle | ✅ CODÉ | [gardenPlants.ts](src/data/gardenPlants.ts) — chaque `JardinPlantInstance` a sa propre énergie, alimentée par une réserve commune (`growthPool`) via arrosage, jamais par un total global partagé. Bien conforme à l'intention "découple d'un total global". |
| Gacha avec mécanique garantie | ❌ ABSENT | `ShopScreen.tsx` n'a ni tirage aléatoire ni objets à collectionner — juste une liste de thèmes/items à "Bientôt disponible". |
| Journal de contraception, streak désolidarisé du streak global | ✅ CODÉ | [CycleTrackingScreen.tsx](src/screens/CycleTrackingScreen.tsx) — `computeStreak()` propre au calendrier de contraception, accessible depuis l'onglet Journal, aucune dépendance à un streak global (qui de toute façon a été retiré, voir plus bas). |
| Streak principal de gamification retiré (jugé anxiogène) | ✅ CODÉ (confirmé par l'absence) | Aucun streak global trouvé dans `useStore.ts` en dehors de la contraception — cohérent avec le retrait documenté en 0.1.3. |

**Conclusion système** : Jardin et Journal contraception sont deux des systèmes **les plus fidèles à la spec**. Le Gacha, en revanche, n'existe pas du tout malgré sa présence dans "état actuel — ce qui est en place" du document produit — c'est la plus grosse surprise de cet audit : le carnet le classe comme acquis, le code dit le contraire.

---

## 11. Monétisation

| Feature | Statut | Détail |
|---|---|---|
| Abonnement Premium (4,99€ puis 5,99€/mois) | ❌ ABSENT | Bouton présent mais `Alert.alert('Bientôt disponible…')` ([ShopScreen.tsx:49](src/screens/ShopScreen.tsx:49)) — aucun prix affiché, aucune intégration paiement (pas de RevenueCat/Stripe/IAP dans `package.json`). |
| 8 thèmes | ⚠️ INCOHÉRENT | Seulement 2 thèmes listés (`theme-ocean`, `theme-sunset`), tous deux non-fonctionnels ("Bientôt disponible"). |
| Gacha | ❌ ABSENT | Cf. section 10. |
| Publicités récompensées (+20 étoiles/30s) | ❌ ABSENT | Aucune mention, aucune dépendance AdMob/équivalent. |
| Modèle de revenus 3 scénarios | N/A (hors code) | Document business, pas une feature applicative — non auditable dans le code. |

**Conclusion système** : c'est le **système le moins avancé du repo** — tout est UI de façade ("Bientôt disponible"), zéro infrastructure de paiement ou de publicité, alors que le carnet le présente comme un modèle de revenus déjà chiffré à 3 scénarios profitables.

---

## Constats transversaux (hors périmètre demandé, mais utiles)

- **Duplication de code** : le contenu du "Dico Doux" (5 entrées) est copié-collé identique entre `SafePlaceScreen.tsx` (inline) et `DicoDoucScreen.tsx` (écran dédié). Idem pour la logique de roue des émotions/règle de l'éclipse, dupliquée entre `SafePlaceScreen.tsx` et `RoueEmotionsScreen.tsx`. Deux sources de vérité à maintenir en parallèle → risque de divergence silencieuse.
- **Aucune dépendance Supabase, Claude API, ou tout backend** dans `package.json` ou le code — confirmé par recherche exhaustive. L'architecture "local vs. Supabase" n'existe qu'au niveau texte de la politique de confidentialité ([PrivacyScreen.tsx](src/screens/PrivacyScreen.tsx)), pas en implémentation. Le chat compagnon, en particulier, n'a aucun appel réseau : c'est un générateur de texte statique.
- **SMOP/SOPK** : 0 occurrence dans tout le code — le changement de nomenclature (mai 2026) documenté au carnet n'a pas été répercuté dans l'app (il n'y avait peut-être simplement pas encore d'écran mentionnant cette pathologie).
- Auth Google/Apple : confirmé 100% factice, un email `compte-{provider}@berrylife.app` est généré localement sans SDK ni requête réseau — cohérent avec les limites déjà documentées par le carnet.

---

## Liste priorisée pour la 0.1.5

### Le plus proche d'être fini (finitions, pas de refonte)
1. **Bonbonnière / Panier du jour** — la mécanique fonctionne de bout en bout (stades, coûts, combat de monstre) ; il manque "seulement" la formule de calcul du bocal et la récupération nocturne pour être conforme à la spec écrite. Gros travail de réconciliation spec↔code à faire ici en premier, car c'est le cœur de l'app.
2. **Zéro énergie** — logique d'entrée/sortie déjà en place, il suffit d'étoffer le contenu (5→25 quêtes) et corriger le seuil de sortie (15%→20%).
3. **Palier d'âge** — refus -13 et mode restreint 13-14 fonctionnent et se propagent déjà au chat ; reste à câbler le suivi de cycle simplifié et les autres restrictions listées.
4. **Sélecteur de compagnon dans Réglages** — bug simple à corriger : ajouter Olive à `COMP_ORDER` ([SettingsScreen.tsx:20](src/screens/SettingsScreen.tsx:20)).

### Écart spec/code à trancher avant tout développement supplémentaire
5. **Panier du jour — structure des chips** — le code a 2 pools (suggestions/autres), la spec en veut 4 (Corps/Mental/Émotionnel/Contexte). Décision produit nécessaire : refonte du panier ou mise à jour du document pour refléter l'existant ?
6. **Chat compagnon** — actuellement un mock sans IA. Si l'intégration Claude API Haiku/Sonnet fait partie du périmètre 0.1.5, c'est un chantier d'infrastructure complet (clé API, backend proxy, streaming) à isoler du reste.
7. **7e compagnon (Aline)** — absent des données, du store, du roster Réglages/Compagnons/Onboarding. Ajout structurant (impacte `CompanionKey`, tous les écrans qui itèrent sur les compagnons).

### N'a pas commencé
8. **Adaptations Jeûne, Accalmie, Défis** — 0 ligne de code au-delà d'un flag inerte (`customDateEnabled`). À spécifier techniquement avant d'attaquer, vu l'écart avec les fiches individuelles déjà rédigées.
9. **Monétisation (Premium, gacha, pubs récompensées, 8 thèmes)** — aucune infrastructure de paiement/pub. Gros chantier technique (choix de fournisseur IAP/ads) avant même la logique produit.
10. **Social (Fourmis)** — confirmé non commencé, cohérent avec le carnet.
11. **Section "Sujets sensibles" en Réglages** — pas commencé, cohérent avec le carnet.

### Dette silencieuse à signaler (pas dans le carnet mais découverte pendant l'audit)
- Chiffrement du Plan de crise : TODO explicite dans le code, actuellement en clair.
- Duplication Dico Doux / Roue des émotions entre écrans — à consolider avant d'ajouter du contenu, sinon la maintenance double.
- "Deux actions de suppression distinctes" (compte vs. réinitialisation) : un seul bouton existe aujourd'hui, contrairement à ce que le carnet annonce comme déjà acté en 0.1.3.
