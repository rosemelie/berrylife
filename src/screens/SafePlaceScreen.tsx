import React, { useState, useRef, useEffect } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text, TextInput,
  Animated, KeyboardAvoidingView, Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useStore } from '../store/useStore';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing, fonts } from '../theme';
import { CrisisPlan } from '../components/CrisisPlan';

type Tab = 'emotions' | 'respiration' | 'crise';

// ── Données émotions ───────────────────────────────────────────────────────────
const EMO_DATA: Record<string, {
  label: string; emoji: string;
  nuances: { e: string; n: string; bg: string; d: string; t: string }[];
}> = {
  joie: { label: 'Joie', emoji: '😊', nuances: [
    { e: '🥰', n: 'Amour',       bg: '#FDE1F9', d: "Une chaleur profonde envers quelqu'un.",             t: 'Note ce moment dans ton journal.' },
    { e: '✨', n: 'Enchantement',bg: '#FEF7E7', d: "Une joie inattendue, presque magique.",              t: "Qu'est-ce qui a provoqué ça ? C'est précieux." },
    { e: '😌', n: 'Sérénité',    bg: '#F1F9EC', d: "Un calme doux, tu te sens bien.",                   t: 'Savoure ce moment sans te précipiter.' },
    { e: '🌟', n: 'Fierté',      bg: '#FCE8BA', d: "Tu es contente de toi, et c'est mérité.",           t: 'Rappelle-toi de ça les jours difficiles.' },
  ]},
  tristesse: { label: 'Tristesse', emoji: '😢', nuances: [
    { e: '😔', n: 'Mélancolie',  bg: '#F1F9EC', d: "Une nostalgie douce-amère, un manque diffus.",      t: "La tristesse a le droit d'être là." },
    { e: '💔', n: 'Chagrin',     bg: '#FDE1F9', d: "Une douleur du cœur, souvent liée à une perte.",   t: "Tu n'es pas seul·e dans ça." },
    { e: '😶', n: 'Vide',        bg: '#FEEEFC', d: "Une absence de ressenti, parfois plus lourde.",     t: 'Le vide dit qu\'on a besoin de pause.' },
    { e: '🌧️', n: 'Désespoir',  bg: '#F1F9EC', d: "Quand la tristesse se mêle à l'inquiétude.",        t: "C'est temporaire. Parles-en à quelqu'un." },
  ]},
  peur: { label: 'Peur', emoji: '😰', nuances: [
    { e: '😰', n: 'Anxiété',     bg: '#F1F9EC', d: "Une inquiétude diffuse, parfois sans cause claire.", t: 'Essaie la respiration 4-7-8.' },
    { e: '😱', n: 'Panique',     bg: '#FEF7E7', d: "Un état d'alerte intense qui déborde.",             t: 'Pose tes pieds au sol. Tu es en sécurité.' },
    { e: '🙈', n: 'Honte',       bg: '#FEEEFC', d: "La peur du regard des autres.",                    t: 'Tu mérites d\'être vue.' },
    { e: '🌀', n: 'Vertige',     bg: '#F1F9EC', d: "Perte de repères, sentiment de flotter.",           t: 'Nomme 5 choses que tu vois autour de toi.' },
  ]},
  colere: { label: 'Colère', emoji: '😤', nuances: [
    { e: '😤', n: 'Frustration', bg: '#FEF7E7', d: "Quand les choses ne vont pas comme prévu.",         t: 'Note ce qui ne va pas.' },
    { e: '🔥', n: 'Rage',        bg: '#FEF7E7', d: "Une tension intense qui cherche à sortir.",          t: 'Bouge ton corps — marche, secoue les mains.' },
    { e: '😒', n: 'Irritabilité',bg: '#FEF7E7', d: "Tout agace, même les petites choses.",              t: 'Souvent signe de fatigue. Prends soin de toi.' },
    { e: '💚', n: 'Jalousie',    bg: '#F1F9EC', d: "Un désir de ce que l'autre a.",                    t: 'La jalousie parle de tes propres envies.' },
  ]},
  fatigue: { label: 'Fatigue', emoji: '😴', nuances: [
    { e: '😴', n: 'Épuisement',  bg: '#F1F9EC', d: "Le corps et l'esprit sont à bout.",                t: 'Repose-toi sans culpabiliser.' },
    { e: '🧠', n: 'Surcharge',   bg: '#FDE1F9', d: "Trop de pensées, de tâches, de décisions.",         t: "Écris tout ce qui encombre ton esprit." },
    { e: '💤', n: 'Somnolence',  bg: '#F1F9EC', d: "Un besoin physique intense de sommeil.",            t: '20 minutes de repos font des miracles.' },
    { e: '🥱', n: 'Ennui',       bg: '#F1F9EC', d: "Un manque de stimulation ou de sens.",              t: "C'est souvent un signal que quelque chose manque." },
  ]},
  vide: { label: 'Vide', emoji: '😶', nuances: [
    { e: '😐', n: 'Détachement', bg: '#F1F9EC', d: "On observe sa vie de loin, sans s'y sentir.",       t: 'Le détachement peut être une protection.' },
    { e: '🌫️', n: 'Brume',      bg: '#F1F9EC', d: "Difficile de penser clairement.",                   t: 'Bois de l\'eau. Bouge un peu.' },
    { e: '🫥', n: 'Invisibilité',bg: '#FDE1F9', d: "Sentiment de ne pas exister pour les autres.",      t: 'Tu mérites d\'être vue et entendue.' },
    { e: '🔇', n: 'Silence',     bg: '#F1F9EC', d: "Plus rien ne parle en soi.",                        t: 'Parfois le silence est une forme de repos.' },
  ]},
  ok: { label: 'Ok', emoji: '🙂', nuances: [
    { e: '🙂', n: 'Neutre',      bg: '#F1F9EC', d: "Pas en haut, pas en bas. Stable.",                  t: 'Les jours stables sont des jours de recharge.' },
    { e: '😌', n: 'Apaisé·e',    bg: '#F1F9EC', d: "Une forme de paix tranquille.",                     t: 'Fais quelque chose que tu aimes.' },
    { e: '🌤️', n: 'Légèreté',   bg: '#FEF7E7', d: "Un peu mieux qu'hier, ça suffit.",                  t: 'Félicitations. Vraiment.' },
    { e: '💪', n: 'Motivé·e',    bg: '#F1F9EC', d: "L'énergie est là pour commencer quelque chose.",   t: 'Lance-toi sur une petite tâche.' },
  ]},
};

// ── Modes de respiration ───────────────────────────────────────────────────────
const BMODES = {
  carre:    { label: 'Carré · 4-4-4-4', steps: [{t:'Inspire',d:4,cls:'in'},{t:'Retiens',d:4,cls:'hold'},{t:'Expire',d:4,cls:'out'},{t:'Pause',d:4,cls:''}], desc: 'La respiration carrée stabilise le système nerveux. 4 temps égaux. Idéale pour le stress léger.' },
  q478:     { label: '4-7-8 · Anti-stress', steps: [{t:'Inspire',d:4,cls:'in'},{t:'Retiens',d:7,cls:'hold'},{t:'Expire',d:8,cls:'out'}], desc: 'Active le système parasympathique. Puissante pour calmer une montée d\'anxiété ou s\'endormir.' },
  coherence:{ label: 'Cohérence cardiaque · 5-5', steps: [{t:'Inspire',d:5,cls:'in'},{t:'Expire',d:5,cls:'out'}], desc: 'Synchronise cœur et cerveau. 5 secondes par temps. 5 minutes = bienfaits mesurables.' },
};

type BmodeKey = keyof typeof BMODES;

// ── Roue des émotions ────────────────────────────────────────────────────────
const WHEEL_EMOS = [
  { id: 'joie',      color: '#F8CB62', label: 'Joie' },
  { id: 'tristesse', color: '#6240BF', label: 'Tristesse' },
  { id: 'degout',    color: '#77C23D', label: 'Dégoût' },
  { id: 'peur',      color: '#DE7CCB', label: 'Peur' },
  { id: 'colere',    color: '#FF2E35', label: 'Colère' },
  { id: 'anxiete',   color: '#F5AE0A', label: 'Anxiété' },
  { id: 'envie',     color: '#A8D883', label: 'Envie' },
  { id: 'ennui',     color: '#6240BF', label: 'Ennui' },
  { id: 'embarras',  color: '#DE7CCB', label: 'Embarras' },
  { id: 'confiance', color: '#A8D883', label: 'Confiance' },
  { id: 'surprise',  color: '#F7BD36', label: 'Surprise' },
  { id: 'calme',     color: '#CCE8B7', label: 'Calme' },
];

const WHEEL_MX: Record<string, Record<string, string>> = {
  joie:      { joie:'Extase',        tristesse:'Mélancolie',   degout:'Obsession',  peur:'Surprise',   colere:'Férocité',   anxiete:'Exaltation', envie:'Frustration',  ennui:'Banalité',    embarras:'Amusement',    confiance:'Optimisme',      surprise:'Émerveillement', calme:'Contentement'   },
  tristesse: { joie:'Mélancolie',    tristesse:'Désespoir',    degout:'Dépression', peur:'Anxiété',    colere:'Trahison',   anxiete:'Panique',    envie:'Déception',    ennui:'Désillusion', embarras:'Mortification', confiance:'Résignation',    surprise:'Consternation',  calme:'Acceptation'    },
  degout:    { joie:'Obsession',     tristesse:'Dépression',   degout:'Aversion',   peur:'Honte',      colere:'Mépris',     anxiete:'Répulsion',  envie:'Jalousie',     ennui:'Cynisme',     embarras:'Malaise',       confiance:'Scepticisme',    surprise:'Choc',           calme:'Indifférence'   },
  peur:      { joie:'Surprise',      tristesse:'Anxiété',      degout:'Honte',      peur:'Terreur',    colere:'Rancœur',    anxiete:'Hystérie',   envie:'Paranoïa',     ennui:'Inquiétude',  embarras:'Timidité',      confiance:'Prudence',       surprise:'Effroi',         calme:'Vigilance'      },
  colere:    { joie:'Férocité',      tristesse:'Trahison',     degout:'Mépris',     peur:'Rancœur',    colere:'Rage',       anxiete:'Agitation',  envie:'Rivalité',     ennui:'Frustration', embarras:'Honte',         confiance:'Détermination',  surprise:'Indignation',    calme:'Fermeté'        },
  anxiete:   { joie:'Exaltation',    tristesse:'Panique',      degout:'Répulsion',  peur:'Hystérie',   colere:'Agitation',  anxiete:'Détresse',   envie:'Convoitise',   ennui:'Cafard',      embarras:'Gaucherie',     confiance:'Espoir',         surprise:'Appréhension',   calme:'Apaisement'     },
  envie:     { joie:'Frustration',   tristesse:'Déception',    degout:'Jalousie',   peur:'Paranoïa',   colere:'Rivalité',   anxiete:'Convoitise', envie:'Ambition',     ennui:'Nostalgie',   embarras:'Gêne',          confiance:'Aspiration',     surprise:'Émulation',      calme:'Contemplation'  },
  ennui:     { joie:'Banalité',      tristesse:'Désillusion',  degout:'Cynisme',    peur:'Inquiétude', colere:'Frustration',anxiete:'Cafard',     envie:'Nostalgie',    ennui:'Apathie',     embarras:'Monotonie',     confiance:'Routine',        surprise:'Curiosité',      calme:'Farniente'      },
  embarras:  { joie:'Amusement',     tristesse:'Mortification',degout:'Malaise',    peur:'Timidité',   colere:'Honte',      anxiete:'Gaucherie',  envie:'Gêne',         ennui:'Monotonie',   embarras:'Confus',        confiance:'Vulnérabilité',  surprise:'Confusion',      calme:'Pudeur'         },
  confiance: { joie:'Optimisme',     tristesse:'Résignation',  degout:'Scepticisme',peur:'Prudence',   colere:'Détermination',anxiete:'Espoir',   envie:'Aspiration',   ennui:'Routine',     embarras:'Vulnérabilité', confiance:'Assurance',      surprise:'Ravissement',    calme:'Sécurité'       },
  surprise:  { joie:'Émerveillement',tristesse:'Consternation',degout:'Choc',       peur:'Effroi',     colere:'Indignation',anxiete:'Appréhension',envie:'Émulation',   ennui:'Curiosité',   embarras:'Confusion',     confiance:'Ravissement',    surprise:'Stupeur',        calme:'Fascination'    },
  calme:     { joie:'Contentement',  tristesse:'Acceptation',  degout:'Indifférence',peur:'Vigilance', colere:'Fermeté',    anxiete:'Apaisement', envie:'Contemplation',ennui:'Farniente',   embarras:'Pudeur',        confiance:'Sécurité',       surprise:'Fascination',    calme:'Quiétude'       },
};

const WHEEL_DESCS: Record<string, [string, string, string]> = {
  Extase:         ['Un bonheur intense mais léger.','Une joie débordante qui envahit tout.','Un état de félicité totale, presque irréel.'],
  Mélancolie:     ['Un flou doux entre rire et larme.','Un sentiment nostalgique doux-amer.','Une tristesse profonde mêlée de beauté.'],
  Obsession:      ['Une idée qui revient souvent.','Une pensée impossible à lâcher.','Un état envahissant qui occupe tout l\'esprit.'],
  Surprise:       ['Un moment inattendu, plutôt sympa.','Un choc agréable qui bouscule.','Un bouleversement total de tes attentes.'],
  Férocité:       ['Une énergie vive et décidée.','Une force brûlante qui veut agir.','Une puissance explosive, difficile à canaliser.'],
  Exaltation:     ['Un enthousiasme bouillonnant.','Une excitation mêlée d\'appréhension.','Un état d\'hyperactivité émotionnelle intense.'],
  Frustration:    ['Un léger agacement face à un blocage.','Un sentiment de stagnation pesant.','Une rage froide de ne pas pouvoir avancer.'],
  Banalité:       ['Un ennui tranquille, sans douleur.','Une joie fade, sans saveur réelle.','Un vide affectif face à ce qui devrait rendre heureux.'],
  Amusement:      ['Un sourire malgré toi.','Un rire teinté de gêne légère.','Une hilarité qui efface toute gêne.'],
  Désespoir:      ['Un découragement passager.','Une douleur sourde et persistante.','Un sentiment d\'impasse totale.'],
  Dépression:     ['Une lourdeur passagère.','Un épuisement émotionnel réel.','Un effondrement intérieur profond.'],
  Anxiété:        ['Un léger souci.','Une inquiétude qui prend de la place.','Une détresse qui paralyse.'],
  Trahison:       ['Une déception inattendue.','Une blessure de confiance profonde.','Un sentiment dévastateur d\'abandon.'],
  Panique:        ['Une agitation brève.','Une montée de stress intense.','Une crise submergeant corps et esprit.'],
  Déception:      ['Un espoir légèrement douché.','Une attente non comblée qui fait mal.','Un effondrement de tes espoirs.'],
  Désillusion:    ['Un doute naissant.','Une perte de foi progressive.','Un désenchantement total.'],
  Mortification:  ['Un moment difficile à digérer.','Une honte profonde qui dure.','Un écrasement total de l\'image de soi.'],
  Aversion:       ['Un léger rejet.','Un dégoût clairement ressenti.','Une répulsion physique et mentale.'],
  Honte:          ['Un inconfort discret.','Une gêne qui brûle de l\'intérieur.','Une honte dévorante.'],
  Mépris:         ['Un regard condescendant fugace.','Un dédain assumé et permanent.','Une hostilité totale teintée de dégoût.'],
  Répulsion:      ['Un malaise léger.','Un écœurement net.','Une nausée émotionnelle intense.'],
  Jalousie:       ['Un pincement doux.','Un désir amer de ce que l\'autre a.','Une envie corrosive et obsessionnelle.'],
  Cynisme:        ['Un humour piquant.','Un doute généralisé envers tout.','Un rejet total de toute sincérité.'],
  Malaise:        ['Un inconfort subtil.','Une tension peu facile à nommer.','Un sentiment d\'étrangeté profond.'],
  Terreur:        ['Une frayeur passagère.','Une peur intense qui immobilise.','Un effroi total qui prend le corps en otage.'],
  'Rancœur':      ['Un souvenir douloureux.','Une rancune persistante et amère.','Une haine froide et tenace.'],
  Hystérie:       ['Un stress exprimé fort.','Une réaction débordante hors de contrôle.','Un état d\'agitation extrême et incontrôlable.'],
  Paranoïa:       ['Un soupçon passager.','Une méfiance omniprésente.','Une conviction d\'être ciblé·e ou trahi·e.'],
  Inquiétude:     ['Un léger souci.','Un état de préoccupation permanent.','Une angoisse diffuse et épuisante.'],
  Timidité:       ['Une retenue passagère.','Un repli sur soi fréquent.','Un blocage profond en présence des autres.'],
  Rage:           ['Une colère vive mais courte.','Une fureur difficile à contenir.','Un état d\'explosion émotionnelle totale.'],
  Agitation:      ['Un état nerveux temporaire.','Une tension intérieure palpable.','Une hyperactivité émotionnelle épuisante.'],
  Rivalité:       ['Une compétition saine.','Un besoin fort de surpasser l\'autre.','Une hostilité ouverte et tenace.'],
  Détresse:       ['Un inconfort passager.','Une souffrance émotionnelle réelle.','Un état d\'urgence intérieure intense.'],
  Convoitise:     ['Un désir fugace.','Une envie appuyée de ce qu\'on n\'a pas.','Un besoin obsessionnel de posséder.'],
  Cafard:         ['Un brin de morosité.','Un vague à l\'âme persistant.','Un effondrement de moral profond.'],
  Gaucherie:      ['Un moment maladroit.','Une awkwardness fréquente et gênante.','Un sentiment permanent d\'inadéquation.'],
  Ambition:       ['Un désir de faire mieux.','Une motivation forte et orientée.','Un drive intense vers la réussite.'],
  Nostalgie:      ['Un doux souvenir qui revient.','Un attachement mélancolique au passé.','Un désir déchirant de ce qui n\'est plus.'],
  'Gêne':         ['Un léger embarras.','Un inconfort social marqué.','Une honte sociale paralysante.'],
  Apathie:        ['Un détachement temporaire.','Un manque d\'élan profond.','Une absence totale de motivation ou d\'émotion.'],
  Monotonie:      ['Une routine un peu plate.','Un sentiment que rien ne change jamais.','Un écrasement existentiel par la répétition.'],
  Confus:         ['Un moment de flou passager.','Un mélange d\'émotions peu lisible.','Un état de désorientation totale.'],
  Optimisme:      ['Une pointe d\'espoir léger.','Une confiance tournée vers l\'avenir.','Une conviction inébranlable que tout ira bien.'],
  'Émerveillement':['Un petit sourire de surprise.','Une fascination joyeuse et inattendue.','Un éblouissement total face à la beauté du moment.'],
  Contentement:   ['Un bien-être discret.','Une satisfaction tranquille et posée.','Une plénitude calme qui remplit tout l\'être.'],
  'Résignation':  ['Un léger lâcher-prise.','Une acceptation teintée de tristesse.','Un abandon complet face à ce qu\'on ne peut changer.'],
  Consternation:  ['Un moment figé, surpris et triste.','Un choc qui laisse sans voix.','Un abattement profond face à l\'inattendu.'],
  Acceptation:    ['Un calme qui vient doucement.','Une paix avec ce qui fait mal.','Une sérénité totale face à la perte.'],
  Scepticisme:    ['Un doute discret.','Une méfiance qui prend racine.','Un rejet total de ce qu\'on te propose.'],
  Choc:           ['Une surprise désagréable.','Un dégoût qui te prend de court.','Une sidération totale, presque nauséeuse.'],
  'Indifférence': ['Un léger détachement.','Un désintérêt calme et posé.','Une froideur totale, plus rien ne touche.'],
  Prudence:       ['Une petite vigilance.','Un besoin de prendre son temps.','Une extrême prudence, chaque pas est pesé.'],
  Effroi:         ['Une peur soudaine.','Une frayeur intense et immédiate.','Un effroi total qui glace le sang.'],
  Vigilance:      ['Une attention discrète.','Un calme attentif, prêt à réagir.','Une vigilance totale, rien n\'échappe à ton regard.'],
  'Détermination':['Une envie légère d\'agir.','Une volonté ferme de faire face.','Une détermination inébranlable, rien ne t\'arrête.'],
  Indignation:    ['Un agacement surpris.','Une colère qui monte face à l\'injustice.','Une indignation totale, tu ne peux plus te taire.'],
  'Fermeté':      ['Une petite affirmation de toi.','Un calme qui pose des limites claires.','Une fermeté totale, ta décision est prise.'],
  Espoir:         ['Une petite lueur malgré l\'inquiétude.','Un espoir teinté de doute.','Une foi profonde que les choses vont s\'arranger.'],
  'Appréhension': ['Un léger sur-qui-vive.','Une inquiétude face à l\'inconnu.','Une appréhension totale, tout semble menaçant.'],
  Apaisement:     ['Un souffle qui se relâche.','Un calme qui dissout l\'inquiétude.','Une paix profonde, l\'angoisse s\'efface enfin.'],
  Aspiration:     ['Un petit désir tourné vers demain.','Une envie confiante de progresser.','Une aspiration profonde à devenir plus.'],
  'Émulation':    ['Une envie stimulée par la surprise.','Un élan compétitif inattendu.','Une émulation intense, tu veux dépasser tes limites.'],
  Contemplation:  ['Une envie qui se pose doucement.','Un désir calme, sans urgence.','Une contemplation totale, tu savoures sans rien vouloir de plus.'],
  Routine:        ['Une confiance tranquille dans l\'habitude.','Un ennui rassurant, familier.','Un train-train total, prévisible et sans surprise.'],
  'Curiosité':    ['Un petit intérêt qui pointe.','Une envie de découvrir malgré l\'ennui.','Une curiosité dévorante, tu veux tout savoir.'],
  Farniente:      ['Un ennui doux, sans pression.','Un calme paresseux, agréable.','Un farniente total, plus rien ne presse.'],
  'Vulnérabilité':['Un petit inconfort de confiance.','Un sentiment d\'exposition, fragile.','Une vulnérabilité totale, tout semble à nu.'],
  Confusion:      ['Une gêne surprise.','Un mélange confus d\'émotions.','Une confusion totale, plus rien ne semble clair.'],
  Pudeur:         ['Une gêne calme, discrète.','Une retenue tranquille de soi.','Une pudeur profonde, un besoin de se protéger du regard.'],
  Assurance:      ['Une petite confiance en toi.','Une certitude tranquille et posée.','Une assurance totale, rien ne peut t\'ébranler.'],
  Stupeur:        ['Un petit sursaut.','Une surprise qui laisse figé·e.','Une stupeur totale, incapable de réagir.'],
  'Quiétude':     ['Un calme léger.','Une tranquillité posée et douce.','Une quiétude profonde, un silence intérieur total.'],
  Ravissement:    ['Une confiance surprise et agréable.','Un plaisir inattendu et léger.','Un ravissement total, comme un rêve éveillé.'],
  'Sécurité':     ['Un calme confiant.','Un sentiment de protection tranquille.','Une sécurité totale, rien ne peut t\'atteindre ici.'],
  Fascination:    ['Un calme curieux.','Un intérêt paisible et attentif.','Une fascination totale, le temps semble suspendu.'],
  // Émotions de base seules (quand une intensité domine nettement l'autre)
  Joie:           ['Un petit sourire qui pointe.','Une joie sincère et chaleureuse.','Un bonheur débordant, difficile à contenir.'],
  'Tristesse':    ['Une petite pointe de mélancolie.','Une tristesse qui pèse, mais qui passe.','Un chagrin profond qui submerge.'],
  'Dégoût':       ['Un léger rejet.','Un dégoût net et assumé.','Une aversion totale, viscérale.'],
  Peur:           ['Une petite appréhension.','Une peur qui serre le ventre.','Une terreur qui paralyse tout entier.'],
  'Colère':       ['Un agacement léger.','Une colère qui monte, difficile à ignorer.','Une rage brûlante, presque incontrôlable.'],
  Envie:          ['Un petit désir passager.','Une envie qui titille, insistante.','Une convoitise dévorante.'],
  Ennui:          ['Un ennui léger, sans gravité.','Un ennui qui s\'installe, pesant.','Un vide total, écrasant.'],
  Embarras:       ['Une petite gêne.','Un embarras qui pique les joues.','Une honte immense, difficile à porter.'],
  Confiance:      ['Une petite assurance qui pointe.','Une confiance solide et posée.','Une certitude totale, inébranlable.'],
  Calme:          ['Une légère détente.','Un calme profond et stable.','Une paix totale, un silence intérieur complet.'],
};

const WHEEL_BG: Record<string, string> = {
  Extase:'#FCE8BA',Mélancolie:'#F1F9EC',Obsession:'#FEF7E7',Surprise:'#F1F9EC',Férocité:'#FCE8BA',
  Exaltation:'#FCE8BA',Frustration:'#FCE8BA',Banalité:'#F1F9EC',Amusement:'#FDE1F9',Désespoir:'#F1F9EC',
  Dépression:'#FCDAF8','Anxiété':'#F1F9EC',Trahison:'#FEF7E7',Panique:'#FCDAF8',Déception:'#FDE1F9',
  Désillusion:'#F1F9EC',Mortification:'#FEF7E7',Aversion:'#D9EEC9',Honte:'#FDE1F9',Mépris:'#F1F9EC',
  Répulsion:'#F1F9EC',Jalousie:'#D9EEC9',Cynisme:'#F1F9EC',Malaise:'#F1F9EC',Terreur:'#FCDAF8',
  'Rancœur':'#FCDAF8',Hystérie:'#FEF7E7',Paranoïa:'#FCDAF8',Inquiétude:'#F1F9EC',Timidité:'#FDE1F9',
  Rage:'#FCDAF8',Agitation:'#FEF7E7',Rivalité:'#FDE1F9',Détresse:'#FCDAF8',Convoitise:'#F1F9EC',
  Cafard:'#F1F9EC',Gaucherie:'#F1F9EC',Ambition:'#F1F9EC',Nostalgie:'#FEF7E7','Gêne':'#FDE1F9',
  Apathie:'#F1F9EC',Monotonie:'#F1F9EC',Confus:'#FEEEFC',
  Optimisme:'#FCE8BA','Émerveillement':'#FEF7E7',Contentement:'#F1F9EC',
  'Résignation':'#F1F9EC',Consternation:'#FCDAF8',Acceptation:'#F1F9EC',
  Scepticisme:'#D9EEC9',Choc:'#FCE8BA','Indifférence':'#F1F9EC',
  Prudence:'#F1F9EC',Effroi:'#FCDAF8',Vigilance:'#D9EEC9',
  'Détermination':'#FCE8BA',Indignation:'#FCE8BA','Fermeté':'#D9EEC9',
  Espoir:'#FEF7E7','Appréhension':'#FCDAF8',Apaisement:'#F1F9EC',
  Aspiration:'#F1F9EC','Émulation':'#F1F9EC',Contemplation:'#F1F9EC',
  Routine:'#F1F9EC','Curiosité':'#FEF7E7',Farniente:'#F1F9EC',
  'Vulnérabilité':'#FDE1F9',Confusion:'#FDE1F9',Pudeur:'#FDE1F9',
  Assurance:'#F1F9EC',Stupeur:'#F1F9EC','Quiétude':'#F1F9EC',
  Ravissement:'#FEEEFC','Sécurité':'#F1F9EC',Fascination:'#F1F9EC',
  Joie:'#FEF7E7',Tristesse:'#F1F9EC','Dégoût':'#D9EEC9',Peur:'#FDE1F9',
  'Colère':'#FCE8BA',Envie:'#F1F9EC',Ennui:'#FDE1F9',Embarras:'#FDE1F9',
  Confiance:'#F1F9EC',Calme:'#F1F9EC',
};

// Ce que dit le corps + un petit geste concret, par émotion de base (jamais d'emoji ici)
const WHEEL_MEANING: Record<string, string> = {
  joie:      "C'est ton corps qui te dit : « ça me fait du bien, savoure ce moment ».",
  tristesse: "C'est une façon pour ton corps de ralentir et de te dire qu'il a besoin de réconfort.",
  degout:    "C'est une réaction très saine de ton corps pour te dire : « je n'aime pas ça, éloignons-nous ».",
  peur:      "C'est ton système d'alarme qui s'active pour te protéger d'un danger, réel ou anticipé.",
  colere:    "C'est un signal qu'une de tes limites a été franchie et qu'elle mérite d'être défendue.",
  anxiete:   "C'est ton esprit qui essaie d'anticiper un problème pour mieux t'y préparer.",
  envie:     "C'est un signal qui pointe vers quelque chose qui compte vraiment pour toi.",
  ennui:     "C'est un signe que quelque chose manque — de la stimulation, du sens, ou simplement du repos.",
  embarras:  "C'est ton besoin d'appartenance qui s'exprime — tu tiens à l'image que les autres ont de toi.",
  confiance: "C'est ton corps qui te dit que tu peux t'appuyer sur cette personne ou cette situation.",
  surprise:  "C'est ton cerveau qui réajuste rapidement ses attentes face à un imprévu.",
  calme:     "C'est le signe que ton système nerveux est apaisé et que tu peux te ressourcer.",
};

const WHEEL_TIP: Record<string, string> = {
  joie:      "Note ce qui a déclenché cette joie dans ton Journal pour pouvoir y repenser plus tard.",
  tristesse: "Autorise-toi un câlin, une boisson chaude ou un moment de repos sans culpabiliser.",
  degout:    "Éloigne-toi de ce qui te dérange si tu le peux, et fais quelque chose qui sent bon ou qui te fait du bien.",
  peur:      "Pose tes pieds au sol, respire lentement et rappelle-toi que tu es en sécurité ici et maintenant.",
  colere:    "Bouge ton corps — marche, secoue les mains — avant de décider quoi faire de cette énergie.",
  anxiete:   "Essaie la respiration 4-7-8 ou nomme 5 choses que tu vois autour de toi pour revenir au présent.",
  envie:     "Demande-toi ce que cette envie révèle de tes propres désirs, plutôt que de la comparaison.",
  ennui:     "Essaie une activité nouvelle et courte, ou accorde-toi le droit de ne rien faire.",
  embarras:  "Rappelle-toi que tout le monde vit des moments gênants — ça ne définit pas qui tu es.",
  confiance: "Savoure ce sentiment de sécurité, il nourrit ta capacité à te reposer et à avancer.",
  surprise:  "Prends un instant pour intégrer ce qui vient de se passer avant de réagir.",
  calme:     "Profite de ce moment de calme pour respirer profondément ou savourer ce qui t'entoure.",
};

const WHEEL_RADIUS = 115;
const WHEEL_CX = 150, WHEEL_CY = 150;
const WHEEL_SIZE = 300;
const WHEEL_SEG_SIZE = 48;

function getWheelSegPos(i: number, total: number) {
  const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
  return {
    left: WHEEL_CX + WHEEL_RADIUS * Math.cos(angle) - WHEEL_SEG_SIZE / 2,
    top:  WHEEL_CY + WHEEL_RADIUS * Math.sin(angle) - WHEEL_SEG_SIZE / 2,
  };
}

// ── Dico Doux ────────────────────────────────────────────────────────────────
const DICO = [
  {
    key: 'tdah',
    icon: '🌀',
    iconBg: '#FBDE9C',
    title: 'TDA / TDAH',
    explain: "Ton cerveau va à 1000 à l'heure ! Tu as des milliards d'idées, mais tu manques de la \"colle\" (la dopamine) qui permet de rester concentré·e sur une tâche ennuyeuse. Ce n'est pas de la flemme, c'est ton cerveau qui cherche du fun pour fonctionner !",
    tip: "Nous transformons les tâches ennuyeuses en quêtes épiques pour donner à ton cerveau la petite étincelle de jeu dont il a besoin pour démarrer.",
  },
  {
    key: 'anx',
    icon: '☁️',
    iconBg: '#D9EEC9',
    title: 'Anxiété',
    explain: "Ton système d'alarme intérieur est un peu trop protecteur. Il perçoit du danger ou anticipe des catastrophes même quand tu es en sécurité. C'est épuisant pour le corps et l'esprit d'être toujours sur le qui-vive.",
    tip: "La Safe Place est là pour toi. Aucun chrono stressant, juste une respiration douce et la possibilité de tout mettre en pause sans jamais culpabiliser.",
  },
  {
    key: 'fat',
    icon: '🪫',
    iconBg: '#FCDAF8',
    title: 'Fatigue Chronique / Spoonie',
    explain: "Imagine que ta batterie de téléphone soit cassée. Même après une nuit de charge (sommeil), elle ne dépasse jamais les 30%, et se vide très vite. Tu dois mesurer chaque effort (la théorie des cuillères).",
    tip: "C'est à ça que sert ta Bonbonnière d'énergie ! Elle t'apprend à ne pas te surmener et à activer le Mode Zéro Énergie les jours difficiles.",
  },
  {
    key: 'dep',
    icon: '🌧️',
    iconBg: '#D9EEC9',
    title: 'Dépression',
    explain: "Un nuage lourd qui masque le soleil et les émotions. Sortir du lit ou te laver peut te paraître insurmontable, comme s'il fallait soulever une montagne. Tu n'es pas faible, tu portes juste un poids invisible très lourd.",
    tip: "Célébrer les micro-victoires. Si tu as juste réussi à boire un verre d'eau aujourd'hui, nous te donnerons autant d'étoiles que si tu avais gravi l'Everest. ⭐",
  },
  {
    key: 'aut',
    icon: '🧩',
    iconBg: '#CCE8B7',
    title: 'Autisme / TSA',
    explain: "Tu captes le monde sans aucun filtre. Les lumières, les bruits, ou la foule peuvent saturer ton cerveau. Les interactions sociales demandent parfois de \"masquer\" (faire semblant), ce qui vide tes batteries à vitesse grand V.",
    tip: "Le mode Overstimulated (Surstimulation) permet de couper toutes les couleurs et animations pour t'offrir un refuge visuel calme et prévisible.",
  },
];

export function SafePlaceScreen({ route }: { route?: { params?: { initialTab?: Tab } } }) {
  const th = useTheme();
  const nav = useNavigation() as any;
  // Permet une redirection directe depuis un autre écran (ex. chip spécial "idée noire" du
  // Panier du jour → action_prioritaire redirect_crise) vers l'onglet Crise sans étape intermédiaire.
  const [tab, setTab] = useState<Tab>(route?.params?.initialTab ?? 'emotions');
  // La page reste ouverte en fond : une nouvelle demande, comme « Mon plan de crise », change aussi d'onglet.
  useEffect(() => { if (route?.params?.initialTab) setTab(route.params.initialTab); }, [route?.params]);

  // Déchirer le papier
  const [ventText, setVentText] = useState('');
  const [tearing, setTearing] = useState(false);
  const tearAnim = useRef(new Animated.Value(1)).current;

  const tearPaper = () => {
    if (!ventText.trim() || tearing) return;
    setTearing(true);
    Animated.timing(tearAnim, { toValue: 0, duration: 600, useNativeDriver: true }).start(() => {
      setVentText('');
      setTearing(false);
      tearAnim.setValue(1);
    });
  };

  // Émotions
  const [selEmo, setSelEmo] = useState<string | null>(null);
  const [selNuance, setSelNuance] = useState<number | null>(null);

  // Roue des émotions
  const [wSel1, setWSel1] = useState<string | null>(null);
  const [wSel2, setWSel2] = useState<string | null>(null);
  const [wInt1, setWInt1] = useState(2);
  const [wInt2, setWInt2] = useState(2);

  // Règle : l'émotion à l'intensité la plus haute (1-5) donne le mot principal ;
  // la plus faible devient une simple nuance textuelle, jamais un mot à part entière.
  // Si les intensités sont égales → résultat "moyenne + moyenne" de la matrice.
  const wIsEclipse = wSel1 !== null && wSel1 === wSel2;
  const wIsTie = !!(wSel1 && wSel2 && !wIsEclipse && wInt1 === wInt2);
  const wDominantId = wSel1 && wSel2 && !wIsEclipse && !wIsTie ? (wInt1 > wInt2 ? wSel1 : wSel2) : null;
  const wWeakId = wDominantId ? (wDominantId === wSel1 ? wSel2 : wSel1) : null;
  const wDominantVal = wDominantId ? (wDominantId === wSel1 ? wInt1 : wInt2) : null;

  const wResult = wSel1 && wSel2
    ? ((wIsEclipse || wIsTie) ? WHEEL_MX[wSel1]?.[wSel2] ?? null : WHEEL_EMOS.find(e => e.id === wDominantId)?.label ?? null)
    : null;

  // Échelle d'intensité 1-5 uniquement (jamais sur 10)
  const wIntensityValue = wIsEclipse ? Math.min(5, Math.max(wInt1, wInt2) + 1) : wIsTie ? wInt1 : (wDominantVal ?? 1);
  const wDescIdx = wIntensityValue <= 2 ? 0 : wIntensityValue === 3 ? 1 : 2;
  const wIntensity = wIntensityValue <= 2 ? 'légère' : wIntensityValue === 3 ? 'modérée' : wIntensityValue === 4 ? 'intense' : 'très intense';
  const wDesc = wResult && WHEEL_DESCS[wResult] ? WHEEL_DESCS[wResult][wDescIdx] : null;
  const wBgColor = wResult ? (WHEEL_BG[wResult] || '#FEEEFC') : '#FEEEFC';

  // Émotion de référence pour le sens/tip/genre : la dominante, ou celle de l'éclipse/égalité
  const wMeaningId = wIsEclipse || !wDominantId ? wSel1 : wDominantId;

  // Accord de genre — nécessaire depuis que le résultat peut être une émotion de base masculine
  // (dégoût, ennui, embarras, calme) et pas seulement un mot composé féminin de la matrice.
  const WHEEL_MASC = new Set(['degout', 'ennui', 'embarras', 'calme']);
  const wIsMasc = wMeaningId ? WHEEL_MASC.has(wMeaningId) : false;
  const wIntensityAdj = (word: string | null) => {
    if (!word) return word;
    if (wIsEclipse) return `Éclipse de ${word.toLowerCase()}`;
    if (wIntensity === 'légère') return `${wIsMasc ? 'Léger' : 'Légère'} ${word.toLowerCase()}`;
    if (wIntensity === 'modérée') return word;
    if (wIntensity === 'intense') return `${word} ${wIsMasc ? 'profond' : 'profonde'}`;
    return `${word} ${wIsMasc ? 'total' : 'totale'}`;
  };

  const wWeakLabel = wWeakId ? WHEEL_EMOS.find(e => e.id === wWeakId)?.label : null;
  const wDisplayResult = wIntensityAdj(wResult);
  const wNoteText = wWeakLabel && wResult ? `avec une note de ${wWeakLabel.toLowerCase()}` : null;

  // Définition accessible + Berry Tip — construites à partir des émotions de base, jamais du mot
  // composé seul, pour rester compréhensible même sans connaître la roue de Plutchik.
  // Ordre : définition du terme → contexte de la combinaison → signal corporel → nuance d'intensité.
  const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const wDefinition: string[] = [];
  if (wResult && wSel1 && wSel2) {
    // Définition du terme obtenu, indépendante de l'intensité choisie
    if (WHEEL_DESCS[wResult]) wDefinition.push(`${wResult} désigne ${lowerFirst(WHEEL_DESCS[wResult][1])}`);

    const dominantLabel = wIsEclipse ? WHEEL_EMOS.find(e => e.id === wSel1)?.label : wIsTie ? null : WHEEL_EMOS.find(e => e.id === wDominantId)?.label;
    if (dominantLabel) {
      wDefinition.push(`Ton émotion principale est ${dominantLabel.toLowerCase()}${wWeakLabel ? `, colorée par un léger voile de ${wWeakLabel.toLowerCase()}` : ''}.`);
    } else if (wIsEclipse) {
      wDefinition.push(`${WHEEL_EMOS.find(e => e.id === wSel1)?.label} est si présente qu'elle occupe tout l'espace, sans aucune autre émotion pour la nuancer.`);
    } else {
      const l1 = WHEEL_EMOS.find(e => e.id === wSel1)?.label?.toLowerCase();
      const l2 = WHEEL_EMOS.find(e => e.id === wSel2)?.label?.toLowerCase();
      wDefinition.push(upperFirst(`${l1} et ${l2} cohabitent ici à égalité, sans que l'un ne prenne le dessus sur l'autre.`));
    }
    if (wMeaningId && WHEEL_MEANING[wMeaningId]) wDefinition.push(WHEEL_MEANING[wMeaningId]);
    if (wDesc && wDescIdx !== 1) wDefinition.push(wDesc);
  }
  const wBerryTip = wMeaningId ? WHEEL_TIP[wMeaningId] : null;

  const wTap = (id: string) => {
    if (!wSel1) { setWSel1(id); return; }
    if (!wSel2) { setWSel2(id); return; }
    setWSel1(id); setWSel2(null);
  };

  const wReset = () => { setWSel1(null); setWSel2(null); setWInt1(2); setWInt2(2); };

  // Dico Doux
  const [dicoOpen, setDicoOpen] = useState<string | null>(null);

  // Respiration
  const [breathMode, setBreathMode] = useState<BmodeKey>('carre');
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [phaseLabel, setPhaseLabel] = useState('prêt·e ?');
  const breathScale = useRef(new Animated.Value(1)).current;
  const timerRef = useRef<any>(null);
  const countRef = useRef<any>(null);

  useEffect(() => () => { clearTimeout(timerRef.current); clearInterval(countRef.current); }, []);

  const startBreath = () => {
    setRunning(true);
    runPhase(0);
  };

  const stopBreath = () => {
    setRunning(false);
    clearTimeout(timerRef.current);
    clearInterval(countRef.current);
    setPhaseLabel('prêt·e ?');
    setCountdown(0);
    Animated.timing(breathScale, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  };

  const runPhase = (idx: number) => {
    const steps = BMODES[breathMode].steps;
    const p = steps[idx % steps.length];
    setPhaseLabel(p.t);
    setCountdown(p.d);
    clearInterval(countRef.current);
    let s = p.d;
    countRef.current = setInterval(() => {
      s--;
      setCountdown(Math.max(0, s));
    }, 1000);

    const target = p.cls === 'in' ? 1.35 : p.cls === 'out' ? 0.85 : undefined;
    if (target !== undefined) {
      Animated.timing(breathScale, { toValue: target, duration: p.d * 1000 * 0.9, useNativeDriver: true }).start();
    }

    timerRef.current = setTimeout(() => {
      clearInterval(countRef.current);
      runPhase(idx + 1);
    }, p.d * 1000);
  };

  const selectEmo = (key: string) => {
    setSelEmo(key);
    setSelNuance(null);
  };

  const nuances = selEmo ? EMO_DATA[selEmo].nuances : [];
  const nuanceResult = selEmo && selNuance !== null ? nuances[selNuance] : null;

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <View style={[s.topbar, { backgroundColor: th.headerBg }]}>
        <Text style={[s.title, { color: th.textMain, fontFamily: th.heading }]}>🕊️ Safe Place</Text>
        <Text style={[s.sub, { color: th.textSub, fontFamily: th.subtitle }]}>un espace rien que pour toi, sans jugement</Text>
      </View>

      {/* TABS */}
      <View style={[s.tabs, { backgroundColor: th.cardBg, borderBottomColor: th.cardBorder }]}>
        {([['emotions','Émotions'],['respiration','Respiration'],['crise','🆘 Crise']] as [Tab,string][]).map(([key,label]) => (
          <TouchableOpacity key={key} accessibilityRole="tab" accessibilityState={{ selected: tab === key }} aria-selected={tab === key} style={[s.tab, tab===key && s.tabActive]} onPress={() => setTab(key)}>
            <Text style={[s.tabTxt, { color: tab===key ? '#DE7CCB' : th.textSub, fontFamily: th.bodyBold, fontSize: th.fs(11) }, tab===key && s.tabTxtActive]}>{label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
        <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}>

          {/* ── ÉMOTIONS ── */}
          {tab === 'emotions' && (
            <>
              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4, gap: 6 }}>
                  <Ionicons name="color-palette-outline" size={18} color={th.textMain} />
                  <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading, marginBottom: 0, flex: 1 }]}>Roue des émotions</Text>
                  <TouchableOpacity onPress={wReset} accessibilityRole="button" accessibilityLabel="Effacer la roue" style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', margin: -8 }}>
                    <Ionicons name="refresh-outline" size={18} color={th.textMain} />
                  </TouchableOpacity>
                </View>
                <Text style={[s.cardSub, { color: th.textSub, fontFamily: th.body, marginBottom: 4 }]}>
                  {!wSel1 ? 'Appuie sur une émotion…' :
                   !wSel2 ? `${WHEEL_EMOS.find(e=>e.id===wSel1)?.label} + une autre émotion` :
                   'Voilà ta combinaison !'}
                </Text>

                <View style={{ alignItems: 'center', marginVertical: 8 }}>
                  <View style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
                    <View style={s.wheelCenter}>
                      {wSel1 || wSel2 ? (
                        <Text style={s.wheelCenterTxt}>
                          {wSel1 && wSel2
                            ? `${WHEEL_EMOS.find(e=>e.id===wSel1)?.label}\n+\n${WHEEL_EMOS.find(e=>e.id===wSel2)?.label}`
                            : WHEEL_EMOS.find(e=>e.id===wSel1)?.label}
                        </Text>
                      ) : (
                        <Ionicons name="aperture-outline" size={28} color="#DE7CCB" />
                      )}
                    </View>
                    {WHEEL_EMOS.map((emo, i) => {
                      const { left, top } = getWheelSegPos(i, WHEEL_EMOS.length);
                      const isSel1 = wSel1 === emo.id;
                      const isSel2 = wSel2 === emo.id;
                      return (
                        <TouchableOpacity
                          key={emo.id}
                          onPress={() => wTap(emo.id)}
                          style={[s.wheelSeg, {
                            left, top,
                            backgroundColor: emo.color,
                            borderWidth: isSel1 || isSel2 ? 3 : 1.5,
                            borderColor: isSel1 ? '#F5AE0A' : isSel2 ? '#6240BF' : '#FEEEFC',
                            transform: [{ scale: isSel1 || isSel2 ? 1.12 : 1 }],
                            zIndex: isSel1 || isSel2 ? 10 : 1,
                          }]}
                          activeOpacity={0.8}
                        >
                          <Text style={s.wheelSegTxt}>{emo.label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {wSel1 && (
                  <View style={s.wheelIntCompact}>
                    <Text style={[s.wheelIntLabelCompact, { fontFamily: th.bodyBold, color: th.textSub }]}>
                      Intensité · <Text style={{ color: '#F5AE0A' }}>{WHEEL_EMOS.find(e=>e.id===wSel1)?.label}</Text>
                    </Text>
                    <View style={s.wheelIntBarRow}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <TouchableOpacity key={i} accessibilityRole="button" accessibilityLabel={`Intensité ${i} sur 5`} accessibilityState={{ selected: wInt1 === i }} aria-pressed={wInt1 === i} style={s.wheelIntTouche} onPress={() => setWInt1(i)}><View style={[s.wheelIntBar, { borderColor: '#F5AE0A' }, wInt1 >= i && { backgroundColor: '#F5AE0A' }]} /></TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}
                {wSel2 && (
                  <View style={s.wheelIntCompact}>
                    <Text style={[s.wheelIntLabelCompact, { fontFamily: th.bodyBold, color: th.textSub }]}>
                      Intensité · <Text style={{ color: '#6240BF' }}>{WHEEL_EMOS.find(e=>e.id===wSel2)?.label}</Text>
                    </Text>
                    <View style={s.wheelIntBarRow}>
                      {[1, 2, 3, 4, 5].map(i => (
                        <TouchableOpacity key={i} accessibilityRole="button" accessibilityLabel={`Intensité ${i} sur 5`} accessibilityState={{ selected: wInt2 === i }} aria-pressed={wInt2 === i} style={s.wheelIntTouche} onPress={() => setWInt2(i)}><View style={[s.wheelIntBar, { borderColor: '#6240BF' }, wInt2 >= i && { backgroundColor: '#6240BF' }]} /></TouchableOpacity>
                      ))}
                    </View>
                  </View>
                )}

                {wResult && wDefinition.length > 0 && (
                  <View style={[s.wheelResultCard, { backgroundColor: wBgColor }]}>
                    {wIsEclipse && (
                      <View style={s.wheelEclipseBadge}>
                        <Ionicons name="contrast-outline" size={12} color="#FCDAF8" />
                        <Text style={s.wheelEclipseTxt}>Éclipse émotionnelle</Text>
                      </View>
                    )}
                    <Text style={[s.wheelResultName, { color: th.textMain, fontFamily: th.heading }]}>{wDisplayResult}</Text>
                    {wNoteText && <Text style={s.wheelNoteText}>{wNoteText}</Text>}
                    <View style={s.wheelDefBox}>
                      {wDefinition.map((sentence, i) => (
                        <Text key={i} style={[s.wheelResultDesc, { color: th.textSub }]}>{sentence}</Text>
                      ))}
                    </View>
                    {wBerryTip && (
                      <View style={s.wheelTipBox}>
                        <Ionicons name="leaf-outline" size={14} color="#77C23D" style={{ marginTop: 1 }} />
                        <Text style={s.wheelTipTxt}><Text style={{ fontWeight: '700' }}>Berry Tip · </Text>{wBerryTip}</Text>
                      </View>
                    )}
                    <TouchableOpacity style={s.wheelResetBtn} onPress={wReset}>
                      <Ionicons name="refresh-outline" size={13} color="#A72A8E" />
                      <Text style={s.wheelResetBtnTxt}>Recommencer</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Comment tu te sens là ?</Text>
                <Text style={[s.cardSub, { color: th.textSub, fontFamily: th.body }]}>Choisis une émotion principale</Text>
                <View style={s.emoGrid}>
                  {Object.entries(EMO_DATA).map(([key, d]) => (
                    <TouchableOpacity
                      key={key}
                      style={[s.emoBtn, selEmo===key && s.emoBtnActive]}
                      onPress={() => selectEmo(key)}
                      activeOpacity={0.8}
                    >
                      <Text style={s.emoEmoji}>{d.emoji}</Text>
                      <Text style={[s.emoName, { color: th.textMain, fontFamily: th.bodyBold }]}>{d.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {selEmo && (
                <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                  <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Nuances de : {EMO_DATA[selEmo].label}</Text>
                  <Text style={[s.cardSub, { color: th.textSub, fontFamily: th.body }]}>Touche ce qui te correspond le mieux</Text>
                  <View style={s.nuancesGrid}>
                    {nuances.map((n, i) => (
                      <TouchableOpacity
                        key={i}
                        style={[s.nuanceBtn, { backgroundColor: n.bg }, selNuance===i && s.nuanceBtnActive]}
                        onPress={() => setSelNuance(i)}
                        activeOpacity={0.85}
                      >
                        <Text style={s.nuanceEmoji}>{n.e}</Text>
                        <Text style={[s.nuanceName, { color: th.textMain, fontFamily: th.bodyBold }]}>{n.n}</Text>
                        <Text style={[s.nuanceShort, { fontFamily: th.body }]}>{n.d.slice(0, 42)}…</Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {nuanceResult && (
                    <View style={[s.resultBox, { backgroundColor: nuanceResult.bg }]}>
                      <Text style={s.resultEmoji}>{nuanceResult.e}</Text>
                      <Text style={[s.resultTitle, { fontFamily: th.heading, fontSize: th.fs(18), color: th.textMain }]}>{nuanceResult.n}</Text>
                      <Text style={[s.resultDesc, { fontFamily: th.body, fontSize: th.fs(12) }]}>{nuanceResult.d}</Text>
                      <View style={s.resultTip}>
                        <Text style={s.resultTipTxt}>💜 {nuanceResult.t}</Text>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {/* Déchirer le papier */}
              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>📝 Déchire ce qui te pèse</Text>
                <Text style={[s.cardSub, { color: th.textSub, fontFamily: th.body }]}>Écris ce que tu ressens, sans filtre. Rien n'est sauvegardé.</Text>
                <Animated.View style={{ opacity: tearAnim, transform: [{ scale: tearAnim }, { rotate: tearAnim.interpolate({ inputRange: [0, 1], outputRange: ['8deg', '0deg'] }) }] }}>
                  <TextInput
                    style={[s.ventInput, { backgroundColor: th.inputBg, borderColor: th.cardBorder, color: th.textMain, fontFamily: th.body, fontSize: th.fs(13) }]}
                    multiline
                    placeholder="Ce que tu n'oses dire à personne…"
                    placeholderTextColor={th.textSub}
                    value={ventText}
                    onChangeText={setVentText}
                    editable={!tearing}
                  />
                </Animated.View>
                <TouchableOpacity
                  style={[s.tearBtn, !ventText.trim() && { opacity: 0.4 }]}
                  onPress={tearPaper}
                  disabled={!ventText.trim() || tearing}
                >
                  <Text style={s.tearBtnTxt}>{tearing ? 'Déchiré ✓' : '💥 Déchirer le papier'}</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* ── RESPIRATION ── */}
          {tab === 'respiration' && (
            <>
              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>Mode de respiration</Text>
                <View style={{ gap: 8, marginBottom: spacing.md }}>
                  {(Object.entries(BMODES) as [BmodeKey, typeof BMODES[BmodeKey]][]).map(([key, v]) => (
                    <TouchableOpacity
                      key={key}
                      style={[s.bmodeBtn, breathMode===key && s.bmodeBtnActive]}
                      onPress={() => { setBreathMode(key); if (running) stopBreath(); }}
                    >
                      <Text style={[s.bmodeLbl, { fontFamily: th.bodyBold }, breathMode===key && s.bmodeLblActive]}>{v.label}</Text>
                      {breathMode===key && <Text style={{ fontSize: 11, color: '#A72A8E' }}>✓</Text>}
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={{ alignItems: 'center', gap: spacing.md }}>
                  <Animated.View style={[s.breathCircle, { transform: [{ scale: breathScale }] }]}>
                    <Text style={[s.breathText, { fontFamily: th.bodyBold, color: th.textMain }]}>{phaseLabel}{running ? '…' : ''}</Text>
                    {running && <Text style={[s.breathCount, { fontFamily: th.body }]}>{countdown}s</Text>}
                  </Animated.View>
                  <Text style={[s.breathInst, { fontFamily: th.body, color: th.textSub }]}>
                    {!running ? 'Appuie pour commencer' :
                      phaseLabel === 'Inspire' ? "laisse l'air entrer doucement" :
                      phaseLabel === 'Expire' ? "souffle lentement" : "reste immobile…"}
                  </Text>
                  <TouchableOpacity
                    style={[s.breathBtn, running && s.breathBtnStop]}
                    onPress={running ? stopBreath : startBreath}
                  >
                    <Text style={[s.breathBtnTxt, { fontFamily: th.heading, fontSize: th.fs(15) }, running && { color: '#A72A8E' }]}>
                      {running ? 'Arrêter' : 'Commencer'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <Text style={{ fontSize: 12, color: th.textSub, lineHeight: 20 }}>{BMODES[breathMode].desc}</Text>
              </View>

              <View style={[s.card, { backgroundColor: th.cardBg, borderColor: th.cardBorder }]}>
                <Text style={[s.cardTitle, { color: th.textMain, fontFamily: th.heading }]}>💭 Dico Doux</Text>
                <Text style={[s.cardSub, { color: th.textSub, fontFamily: th.body }]}>Ton cerveau n'est pas cassé, il fonctionne juste à sa façon. Appuie pour mieux comprendre.</Text>
                <View style={{ gap: 10 }}>
                  {DICO.map(item => {
                    const isOpen = dicoOpen === item.key;
                    return (
                      <View key={item.key} style={[s.dicoCard, { borderColor: th.cardBorder, backgroundColor: th.inputBg }]}>
                        <TouchableOpacity
                          style={s.dicoCardHeader}
                          onPress={() => setDicoOpen(isOpen ? null : item.key)}
                          activeOpacity={0.85}
                        >
                          <View style={[s.dicoIconWrap, { backgroundColor: item.iconBg }]}>
                            <Text style={{ fontSize: 18 }}>{item.icon}</Text>
                          </View>
                          <Text style={[s.dicoCardTitle, { color: th.textMain, fontFamily: th.bodyBold }]}>{item.title}</Text>
                          <Text style={[s.dicoChevron, isOpen && s.dicoChevronOpen]}>▼</Text>
                        </TouchableOpacity>

                        {isOpen && (
                          <View style={s.dicoCardBody}>
                            <Text style={[s.dicoExplainText, { color: th.textSub, fontFamily: th.body }]}>
                              <Text style={{ fontWeight: '700', color: th.textMain }}>Ce qu'il se passe : </Text>
                              {item.explain}
                            </Text>
                            <View style={s.dicoTip}>
                              <Text style={{ fontSize: 14, marginTop: -2 }}>🍓</Text>
                              <Text style={[s.dicoTipText, { color: th.textMain, fontFamily: th.body }]}>
                                <Text style={{ fontWeight: '700' }}>L'aide de Berry Life : </Text>
                                {item.tip}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </View>
              </View>
            </>
          )}

          {/* ── CRISE ── */}
          {tab === 'crise' && (
            <CrisisPlan onGoToRespiration={() => setTab('respiration')} />
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  topbar: { backgroundColor: '#FCDAF8', padding: spacing.lg, paddingBottom: spacing.sm, alignItems: 'center' },
  title: { fontFamily: fonts.heading, fontSize: 22, color: colors.chocolateKisses },
  sub: { fontSize: 11, color: '#83216F', marginTop: 1 },

  tabs: { flexDirection: 'row', backgroundColor: '#FEEEFC', borderBottomWidth: 1.5, borderBottomColor: '#FCDAF8' },
  tab: { flex: 1, minHeight: 44, justifyContent: 'center', paddingVertical: 9, alignItems: 'center', borderBottomWidth: 2.5, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#DE7CCB' },
  tabTxt: { fontFamily: fonts.bodyBold, fontSize: 11, color: '#DE7CCB' },
  tabTxtActive: { color: '#DE7CCB' },

  card: { backgroundColor: '#FEEEFC', borderRadius: 16, padding: 14, marginBottom: 12, borderWidth: 1.5, borderColor: '#FCDAF8' },
  cardTitle: { fontFamily: fonts.heading, fontSize: 15, color: colors.chocolateKisses, marginBottom: 6 },
  cardSub: { fontSize: 12, color: '#A72A8E', textAlign: 'center', marginBottom: 12 },

  emoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emoBtn: { width: '22%', backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 14, padding: 10, alignItems: 'center' },
  emoBtnActive: { backgroundColor: '#FCDAF8', borderColor: '#DE7CCB', transform: [{ scale: 1.06 }] },
  emoEmoji: { fontSize: 22, marginBottom: 3 },
  emoName: { fontSize: 10, fontWeight: '600', color: colors.chocolateKisses },

  nuancesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  nuanceBtn: { width: '48%', borderRadius: 14, padding: 10, borderWidth: 2, borderColor: 'transparent' },
  nuanceBtnActive: { borderColor: colors.chocolateKisses, transform: [{ scale: 1.04 }] },
  nuanceEmoji: { fontSize: 20, marginBottom: 4 },
  nuanceName: { fontSize: 12, fontWeight: '700', color: colors.chocolateKisses },
  nuanceShort: { fontSize: 9, color: '#A72A8E', marginTop: 2, lineHeight: 14 },

  resultBox: { borderRadius: 14, padding: 14, alignItems: 'center' },
  resultEmoji: { fontSize: 36, marginBottom: 6 },
  resultTitle: { fontFamily: fonts.heading, fontSize: 18, color: colors.chocolateKisses, marginBottom: 4 },
  resultDesc: { fontSize: 12, color: '#5E1750', marginBottom: 10, lineHeight: 20, textAlign: 'center' },
  resultTip: { backgroundColor: '#FEEEFC', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: '#FCDAF8', width: '100%' },
  resultTipTxt: { fontSize: 12, color: '#A72A8E', lineHeight: 18, textAlign: 'center' },

  ventInput: { borderWidth: 1.5, borderRadius: 14, padding: 12, minHeight: 90, textAlignVertical: 'top', marginBottom: 10 },
  tearBtn: { backgroundColor: '#DE7CCB', borderRadius: 12, padding: 12, alignItems: 'center' },
  tearBtnTxt: { color: '#FEEEFC', fontWeight: '700', fontSize: 13 },

  bmodeBtn: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center' },
  bmodeBtnActive: { backgroundColor: '#FCDAF8', borderColor: '#DE7CCB' },
  bmodeLbl: { flex: 1, fontSize: 12, fontWeight: '600', color: '#A72A8E' },
  bmodeLblActive: { color: '#A72A8E' },

  breathCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#FCDAF8', borderWidth: 3, borderColor: '#FCDAF8',
    alignItems: 'center', justifyContent: 'center',
  },
  breathText: { fontSize: 13, fontWeight: '600', color: colors.chocolateKisses },
  breathCount: { fontSize: 12, color: '#A72A8E', marginTop: 2 },
  breathInst: { fontSize: 12, color: '#A72A8E', textAlign: 'center' },
  breathBtn: { backgroundColor: '#DE7CCB', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 28 },
  breathBtnStop: { backgroundColor: '#FDE1F9', borderWidth: 1.5, borderColor: '#DE7CCB' },
  breathBtnTxt: { fontFamily: fonts.heading, fontSize: 15, color: '#FEEEFC' },

  wheelCenter: {
    position: 'absolute', left: WHEEL_CX - 42, top: WHEEL_CY - 42,
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: '#FEEEFC', borderWidth: 2, borderColor: '#FCDAF8',
    alignItems: 'center', justifyContent: 'center', zIndex: 0,
  },
  wheelCenterTxt: { fontSize: 9, color: colors.chocolateKisses, textAlign: 'center', fontFamily: fonts.bodyBold },
  wheelSeg: {
    position: 'absolute', width: WHEEL_SEG_SIZE, height: WHEEL_SEG_SIZE, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0A0613', shadowOpacity: 0.12, shadowRadius: 4, elevation: 3,
  },
  wheelSegTxt: { fontSize: 8, fontWeight: '700', color: '#FEEEFC', textAlign: 'center', textShadowColor:'rgba(0,0,0,0.35)', textShadowOffset:{width:0,height:1}, textShadowRadius:2 },
  // Échelles d'intensité compactes — juste un libellé + une barre de 5 segments, sans emoji
  wheelIntCompact: { marginBottom: 8 },
  wheelIntLabelCompact: { fontSize: 11, marginBottom: 4 },
  wheelIntBarRow: { flexDirection: 'row', gap: 4 },
  wheelIntTouche: { flex: 1, height: 44, justifyContent: 'center' },
  wheelIntBar: { height: 10, borderRadius: 5, borderWidth: 1.5, backgroundColor: 'transparent' },
  wheelResultCard: { borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#FCDAF8' },
  wheelEclipseBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#1B1236', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 12, marginBottom: 8 },
  wheelEclipseTxt: { fontSize: 10, color: '#FCDAF8', fontWeight: '700' },
  wheelResultName: { fontSize: 18, marginBottom: 3, textAlign: 'center' },
  wheelNoteText: { fontSize: 11, color: '#A72A8E', fontStyle: 'italic', marginBottom: 8, textAlign: 'center' },
  wheelDefBox: { gap: 5, marginBottom: 10, width: '100%' },
  wheelResultDesc: { fontSize: 12, lineHeight: 18, textAlign: 'justify' },
  wheelTipBox: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', backgroundColor: 'rgba(90,154,74,0.1)', borderRadius: 10, padding: 9, marginBottom: 10, width: '100%' },
  wheelTipTxt: { flex: 1, fontSize: 11, lineHeight: 16, color: '#2D1D58' },
  wheelResetBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(155,64,160,0.12)', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 20 },
  wheelResetBtnTxt: { fontSize: 13, color: '#A72A8E', fontFamily: fonts.bodyBold },

  dicoCard: { borderRadius: 16, borderWidth: 1.5, overflow: 'hidden' },
  dicoCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  dicoIconWrap: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  dicoCardTitle: { fontSize: 14, flex: 1 },
  dicoChevron: { fontSize: 14, color: '#DE7CCB' },
  dicoChevronOpen: { transform: [{ rotate: '180deg' }] },
  dicoCardBody: { paddingHorizontal: 12, paddingBottom: 12, borderTopWidth: 1, borderTopColor: '#FCDAF8', borderStyle: 'dashed', paddingTop: 10 },
  dicoExplainText: { fontSize: 12, lineHeight: 20, marginBottom: 10 },
  dicoTip: { backgroundColor: 'rgba(192,96,192,0.08)', borderRadius: 12, padding: 10, borderLeftWidth: 4, borderLeftColor: '#DE7CCB', flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  dicoTipText: { fontSize: 11, flex: 1, lineHeight: 18 },

  compHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  compAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#FCDAF8' },
  compName: { fontFamily: fonts.heading, fontSize: 16, color: colors.chocolateKisses },
  compSub: { fontSize: 10, color: '#A72A8E' },

  quickBtns: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  qbtn: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 10 },
  qbtnTxt: { fontSize: 10, color: '#A72A8E' },

  msgRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  msgRowUser: { flexDirection: 'row-reverse' },
  msgAva: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#FCDAF8', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble: { maxWidth: '75%', padding: 9, borderRadius: 16 },
  bubbleBot: { backgroundColor: '#FEEEFC', borderWidth: 1.5, borderColor: '#FCDAF8', borderBottomLeftRadius: 4 },
  bubbleUser: { backgroundColor: '#DE7CCB', borderBottomRightRadius: 4 },
  bubbleTxt: { fontSize: 12, lineHeight: 18, color: colors.chocolateKisses, fontFamily: fonts.body },

  inputRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  textInput: { flex: 1, borderWidth: 1.5, borderColor: '#FCDAF8', borderRadius: 14, padding: 9, fontSize: 12, fontFamily: fonts.body, color: colors.text, maxHeight: 80, backgroundColor: '#FEEEFC' },
  sendBtn: { backgroundColor: '#DE7CCB', borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  disclaimer: { fontSize: 9, color: '#DE7CCB', textAlign: 'center' },
});
