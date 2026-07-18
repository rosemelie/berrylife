import { AppLanguage } from '../store/useStore';

// Traductions de CreationCompte (InformationDebutScreen) — même principe que
// authScreen.ts, branché sur le sélecteur de langue de LangAccessIcons.
export const CREATION_TEXT: Record<AppLanguage, {
  // Page 1
  page1Title: string;
  page1Sub: string;
  cardTitle1: string;
  nameLabel: string;
  namePlaceholder: string;
  errName: string;
  emailLabel: string;
  emailPlaceholder: string;
  errEmail: string;
  passwordLabel: string;
  passwordConfirmLabel: string;
  errPasswordShort: string;
  errPasswordMismatch: string;
  dobLabel: string;
  dobPlaceholder: string;
  errDob: string;
  cguText: string;
  errCgu: string;
  next: string;
  back: string;
  // Refus d'âge
  refusedTitle: string;
  refusedSub: string;
  // Page 2
  page2Title: string;
  page2Sub: string;
  identityCard: string;
  genderLabel: string;
  genderOptions: Record<string, string>;
  pronounsLabel: string;
  pronounOptions: Record<string, string>;
  particularitiesCard: string;
  particularitiesSub: string;
  neurodivs: Record<string, string>;
  noAnswer: string;
  accessibilityCard: string;
  dyslexiaLabel: string;
  overstimLabel: string;
  // Page 3
  page3Title: string;
  page3Sub: string;
  periodsCard: string;
  periodsTitle: string;
  periodsDesc: string;
  customCard: string;
  customTitle: string;
  customDesc: string;
  vocabCard: string;
  vocabQuestion: string;
  vocabBonbons: string;
  vocabEtoiles: string;
  vocabNote: string;
  privacyNote: string;
  createCocoon: string;
  // Page 4
  welcomeTitle: string;
  welcomeSub: string;
  welcomeGreeting: string;
  welcomeDesc: string;
  summaryOverstim: string;
  summaryPeriods: string;
  summaryRestricted: string;
  summaryNeurodivs: (n: number) => string;
  meetCompanion: string;
}> = {
  fr: {
    page1Title: 'Créons ton espace',
    page1Sub: 'Ces informations restent privées sur ton appareil.',
    cardTitle1: '🌱 À toi !',
    nameLabel: "Comment doit-on t'appeler ? *",
    namePlaceholder: 'Ton prénom ou pseudo...',
    errName: "Dis-nous comment t'appeler 😊",
    emailLabel: 'Adresse e-mail *',
    emailPlaceholder: 'toi@exemple.com',
    errEmail: 'Entre une adresse e-mail valide',
    passwordLabel: 'Mot de passe *',
    passwordConfirmLabel: 'Confirme ton mot de passe *',
    errPasswordShort: '6 caractères minimum',
    errPasswordMismatch: 'Les mots de passe ne correspondent pas',
    dobLabel: 'Ta date de naissance *',
    dobPlaceholder: 'JJ/MM/AAAA',
    errDob: 'Entre ta date de naissance (JJ/MM/AAAA)',
    cguText: "J'accepte les Conditions Générales d'Utilisation",
    errCgu: "Merci d'accepter les CGU pour continuer",
    next: 'Suivant',
    back: 'Retour',
    refusedTitle: "Berry Life n'est pas encore pour toi",
    refusedSub: 'Cette application est réservée aux personnes de 13 ans et plus. Reviens nous voir bientôt 💜',
    page2Title: 'Mieux te comprendre',
    page2Sub: 'Pour adapter nos encouragements sans aucun jugement.',
    identityCard: '🏳️‍⚧️ Identité',
    genderLabel: 'Ton genre',
    genderOptions: { femme: 'Femme', homme: 'Homme', nb: 'Non-binaire', fluide: 'Fluide ✨', autre: 'Ne pas dire' },
    pronounsLabel: 'Tes pronoms',
    pronounOptions: { iel: 'Iel / Iels', elle: 'Elle / Elles', il: 'Il / Ils', mixte: 'Mélange-moi ! ✨', autre: 'Demandez-moi' },
    particularitiesCard: '🧠 Particularités & Fonctionnement',
    particularitiesSub: 'Sélectionne ce qui te parle (facultatif) :',
    neurodivs: { tdah: 'TDA/H 🌀', anxiete: 'Anxiété ☁️', autisme: 'Autisme / TSA 🧩', fatigue: 'Fatigue Chronique ⏳', dyslexie: 'Dyslexie 📖', trans: 'Parcours Trans / NB 🏳️‍⚧️', burnout: 'Post Burn-out 🩹' },
    noAnswer: 'Je préfère ne pas renseigner',
    accessibilityCard: '♿ Accessibilité',
    dyslexiaLabel: 'Police adaptée à la dyslexie',
    overstimLabel: 'Mode "Overstimulated" (interface épurée)',
    page3Title: 'Options de confort',
    page3Sub: "Berry Life s'adapte à tes fluctuations d'énergie.",
    periodsCard: '🩸 Énergie menstruelle',
    periodsTitle: 'Mode "Personne ayant ses règles"',
    periodsDesc: 'Active-le pour adapter la difficulté des quêtes selon ton cycle et accéder aux conseils doux pendant tes règles.',
    customCard: '🎯 Sur mesure',
    customTitle: 'Une date à retenir',
    customDesc: 'Active-le pour lier une date importante à ton suivi (optionnel).',
    vocabCard: '🍬 Vocabulaire',
    vocabQuestion: "Comment veux-tu qu'on appelle ton énergie du jour ?",
    vocabBonbons: '🍬 Bonbons',
    vocabEtoiles: '⭐ Étoiles',
    vocabNote: 'Modifiable plus tard dans les Paramètres.',
    privacyNote: '🔒 Rappel : tes données sensibles (cycle, plan de crise) restent toujours stockées localement sur ton appareil, chiffrées, jamais partagées.',
    createCocoon: 'Créer mon cocon ✨',
    welcomeTitle: 'Bienvenue chez toi ! 🎉',
    welcomeSub: 'Ton profil est prêt. Plus qu\'une étape : rencontre ta compagnonne !',
    welcomeGreeting: 'Bienvenue, {name} !',
    welcomeDesc: "Ton espace Berry Life est configuré. Maintenant, rencontre la compagnonne qui t'accompagnera au quotidien — un petit quiz pour vous présenter 🌸",
    summaryOverstim: '🧠 Mode épuré activé',
    summaryPeriods: '🩸 Mode règles activé',
    summaryRestricted: '🔒 Mode restreint (13-14 ans) activé',
    summaryNeurodivs: (n) => `🌀 ${n} particularité${n > 1 ? 's' : ''} notée${n > 1 ? 's' : ''}`,
    meetCompanion: 'Rencontrer ma compagnonne 🍓',
  },
  en: {
    page1Title: "Let's set up your space",
    page1Sub: 'This information stays private on your device.',
    cardTitle1: '🌱 About you!',
    nameLabel: 'What should we call you? *',
    namePlaceholder: 'Your first name or nickname...',
    errName: 'Tell us what to call you 😊',
    emailLabel: 'Email address *',
    emailPlaceholder: 'you@example.com',
    errEmail: 'Enter a valid email address',
    passwordLabel: 'Password *',
    passwordConfirmLabel: 'Confirm your password *',
    errPasswordShort: 'At least 6 characters',
    errPasswordMismatch: 'Passwords do not match',
    dobLabel: 'Your date of birth *',
    dobPlaceholder: 'DD/MM/YYYY',
    errDob: 'Enter your date of birth (DD/MM/YYYY)',
    cguText: 'I accept the Terms of Use',
    errCgu: 'Please accept the Terms to continue',
    next: 'Next',
    back: 'Back',
    refusedTitle: "Berry Life isn't for you just yet",
    refusedSub: 'This app is reserved for people aged 13 and up. Come back and see us soon 💜',
    page2Title: 'Getting to know you',
    page2Sub: 'To tailor our encouragement without any judgment.',
    identityCard: '🏳️‍⚧️ Identity',
    genderLabel: 'Your gender',
    genderOptions: { femme: 'Woman', homme: 'Man', nb: 'Non-binary', fluide: 'Fluid ✨', autre: "Don't say" },
    pronounsLabel: 'Your pronouns',
    pronounOptions: { iel: 'They / Them', elle: 'She / Her', il: 'He / Him', mixte: 'Mix it up! ✨', autre: 'Ask me' },
    particularitiesCard: '🧠 Traits & Neurodivergences',
    particularitiesSub: "Select what resonates with you (optional):",
    neurodivs: { tdah: 'ADHD 🌀', anxiete: 'Anxiety ☁️', autisme: 'Autism / ASD 🧩', fatigue: 'Chronic Fatigue ⏳', dyslexie: 'Dyslexia 📖', trans: 'Trans/NB Journey 🏳️‍⚧️', burnout: 'Post Burnout 🩹' },
    noAnswer: "I'd rather not say",
    accessibilityCard: '♿ Accessibility',
    dyslexiaLabel: 'Dyslexia-friendly font',
    overstimLabel: '"Overstimulated" mode (decluttered interface)',
    page3Title: 'Comfort options',
    page3Sub: 'Berry Life adapts to your energy fluctuations.',
    periodsCard: '🩸 Menstrual energy',
    periodsTitle: '"Person with periods" mode',
    periodsDesc: 'Turn it on to adapt quest difficulty to your cycle and get gentle advice during your period.',
    customCard: '🎯 Custom',
    customTitle: 'A date to remember',
    customDesc: 'Turn it on to link an important date to your tracking (optional).',
    vocabCard: '🍬 Vocabulary',
    vocabQuestion: "What should we call your daily energy?",
    vocabBonbons: '🍬 Candy',
    vocabEtoiles: '⭐ Stars',
    vocabNote: 'Changeable later in Settings.',
    privacyNote: '🔒 Reminder: your sensitive data (cycle, crisis plan) always stays stored locally on your device, encrypted, never shared.',
    createCocoon: 'Create my cocoon ✨',
    welcomeTitle: 'Welcome home! 🎉',
    welcomeSub: 'Your profile is ready. Just one more step: meet your companion!',
    welcomeGreeting: 'Welcome, {name}!',
    welcomeDesc: 'Your Berry Life space is set up. Now, meet the companion who will be with you every day — a short quiz to introduce you both 🌸',
    summaryOverstim: '🧠 Decluttered mode on',
    summaryPeriods: '🩸 Periods mode on',
    summaryRestricted: '🔒 Restricted mode (13-14) on',
    summaryNeurodivs: (n) => `🌀 ${n} trait${n > 1 ? 's' : ''} noted`,
    meetCompanion: 'Meet my companion 🍓',
  },
  es: {
    page1Title: 'Creemos tu espacio',
    page1Sub: 'Esta información permanece privada en tu dispositivo.',
    cardTitle1: '🌱 ¡Sobre ti!',
    nameLabel: '¿Cómo quieres que te llamemos? *',
    namePlaceholder: 'Tu nombre o apodo...',
    errName: 'Dinos cómo llamarte 😊',
    emailLabel: 'Correo electrónico *',
    emailPlaceholder: 'tu@ejemplo.com',
    errEmail: 'Introduce un correo electrónico válido',
    passwordLabel: 'Contraseña *',
    passwordConfirmLabel: 'Confirma tu contraseña *',
    errPasswordShort: 'Mínimo 6 caracteres',
    errPasswordMismatch: 'Las contraseñas no coinciden',
    dobLabel: 'Tu fecha de nacimiento *',
    dobPlaceholder: 'DD/MM/AAAA',
    errDob: 'Introduce tu fecha de nacimiento (DD/MM/AAAA)',
    cguText: 'Acepto los Términos de Uso',
    errCgu: 'Acepta los términos para continuar',
    next: 'Siguiente',
    back: 'Atrás',
    refusedTitle: 'Berry Life todavía no es para ti',
    refusedSub: 'Esta aplicación está reservada para personas de 13 años en adelante. Vuelve pronto 💜',
    page2Title: 'Conocerte mejor',
    page2Sub: 'Para adaptar nuestro apoyo sin ningún juicio.',
    identityCard: '🏳️‍⚧️ Identidad',
    genderLabel: 'Tu género',
    genderOptions: { femme: 'Mujer', homme: 'Hombre', nb: 'No binario', fluide: 'Fluido ✨', autre: 'Prefiero no decir' },
    pronounsLabel: 'Tus pronombres',
    pronounOptions: { iel: 'Elle', elle: 'Ella', il: 'Él', mixte: '¡Mézclalos! ✨', autre: 'Pregúntame' },
    particularitiesCard: '🧠 Particularidades y funcionamiento',
    particularitiesSub: 'Selecciona lo que te identifica (opcional):',
    neurodivs: { tdah: 'TDAH 🌀', anxiete: 'Ansiedad ☁️', autisme: 'Autismo / TEA 🧩', fatigue: 'Fatiga crónica ⏳', dyslexie: 'Dislexia 📖', trans: 'Trayecto Trans/NB 🏳️‍⚧️', burnout: 'Post burnout 🩹' },
    noAnswer: 'Prefiero no responder',
    accessibilityCard: '♿ Accesibilidad',
    dyslexiaLabel: 'Fuente adaptada a la dislexia',
    overstimLabel: 'Modo "Sobreestimulada" (interfaz despejada)',
    page3Title: 'Opciones de confort',
    page3Sub: 'Berry Life se adapta a tus fluctuaciones de energía.',
    periodsCard: '🩸 Energía menstrual',
    periodsTitle: 'Modo "Persona con menstruación"',
    periodsDesc: 'Actívalo para adaptar la dificultad de las misiones según tu ciclo y acceder a consejos suaves durante tu periodo.',
    customCard: '🎯 Personalizado',
    customTitle: 'Una fecha para recordar',
    customDesc: 'Actívalo para vincular una fecha importante a tu seguimiento (opcional).',
    vocabCard: '🍬 Vocabulario',
    vocabQuestion: '¿Cómo quieres que llamemos a tu energía del día?',
    vocabBonbons: '🍬 Caramelos',
    vocabEtoiles: '⭐ Estrellas',
    vocabNote: 'Modificable más tarde en Ajustes.',
    privacyNote: '🔒 Recordatorio: tus datos sensibles (ciclo, plan de crisis) siempre se almacenan localmente en tu dispositivo, cifrados, nunca compartidos.',
    createCocoon: 'Crear mi capullo ✨',
    welcomeTitle: '¡Bienvenida a tu espacio! 🎉',
    welcomeSub: 'Tu perfil está listo. Solo falta un paso: ¡conoce a tu compañera!',
    welcomeGreeting: '¡Bienvenida, {name}!',
    welcomeDesc: 'Tu espacio Berry Life está configurado. Ahora, conoce a la compañera que te acompañará cada día — un pequeño cuestionario para presentaros 🌸',
    summaryOverstim: '🧠 Modo despejado activado',
    summaryPeriods: '🩸 Modo reglas activado',
    summaryRestricted: '🔒 Modo restringido (13-14 años) activado',
    summaryNeurodivs: (n) => `🌀 ${n} particularidad${n > 1 ? 'es' : ''} anotada${n > 1 ? 's' : ''}`,
    meetCompanion: 'Conocer a mi compañera 🍓',
  },
};
