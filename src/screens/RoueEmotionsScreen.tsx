import React, { useState } from 'react';
import {
  View, ScrollView, StyleSheet, TouchableOpacity, Text,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useTheme } from '../hooks/useTheme';
import { colors, spacing, fonts } from '../theme';
import { EMOS } from '../data/emotions';

const MX: Record<string, Record<string, string>> = {
  joie:      { joie:'Extase',        tristesse:'Mélancolie',   degout:'Obsession',  peur:'Surprise',   colere:'Férocité',   anxiete:'Exaltation', envie:'Frustration',  ennui:'Banalité',    embarras:'Amusement'    },
  tristesse: { joie:'Mélancolie',    tristesse:'Désespoir',    degout:'Dépression', peur:'Anxiété',    colere:'Trahison',   anxiete:'Panique',    envie:'Déception',    ennui:'Désillusion', embarras:'Mortification' },
  degout:    { joie:'Obsession',     tristesse:'Dépression',   degout:'Aversion',   peur:'Honte',      colere:'Mépris',     anxiete:'Répulsion',  envie:'Jalousie',     ennui:'Cynisme',     embarras:'Malaise'      },
  peur:      { joie:'Surprise',      tristesse:'Anxiété',      degout:'Honte',      peur:'Terreur',    colere:'Rancœur',    anxiete:'Hystérie',   envie:'Paranoïa',     ennui:'Inquiétude',  embarras:'Timidité'     },
  colere:    { joie:'Férocité',      tristesse:'Trahison',     degout:'Mépris',     peur:'Rancœur',    colere:'Rage',       anxiete:'Agitation',  envie:'Rivalité',     ennui:'Frustration', embarras:'Honte'        },
  anxiete:   { joie:'Exaltation',    tristesse:'Panique',      degout:'Répulsion',  peur:'Hystérie',   colere:'Agitation',  anxiete:'Détresse',   envie:'Convoitise',   ennui:'Cafard',      embarras:'Gaucherie'    },
  envie:     { joie:'Frustration',   tristesse:'Déception',    degout:'Jalousie',   peur:'Paranoïa',   colere:'Rivalité',   anxiete:'Convoitise', envie:'Ambition',     ennui:'Nostalgie',   embarras:'Gêne'         },
  ennui:     { joie:'Banalité',      tristesse:'Désillusion',  degout:'Cynisme',    peur:'Inquiétude', colere:'Frustration',anxiete:'Cafard',     envie:'Nostalgie',    ennui:'Apathie',     embarras:'Monotonie'    },
  embarras:  { joie:'Amusement',     tristesse:'Mortification',degout:'Malaise',    peur:'Timidité',   colere:'Honte',      anxiete:'Gaucherie',  envie:'Gêne',         ennui:'Monotonie',   embarras:'Confus'       },
};

const DESCS: Record<string, [string, string, string]> = {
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
  // Émotions de base seules (quand une intensité domine nettement l'autre)
  Joie:           ['Un petit sourire qui pointe.','Une joie sincère et chaleureuse.','Un bonheur débordant, difficile à contenir.'],
  'Tristesse':    ['Une petite pointe de mélancolie.','Une tristesse qui pèse, mais qui passe.','Un chagrin profond qui submerge.'],
  'Dégoût':       ['Un léger rejet.','Un dégoût net et assumé.','Une aversion totale, viscérale.'],
  Peur:           ['Une petite appréhension.','Une peur qui serre le ventre.','Une terreur qui paralyse tout entier.'],
  'Colère':       ['Un agacement léger.','Une colère qui monte, difficile à ignorer.','Une rage brûlante, presque incontrôlable.'],
  Envie:          ['Un petit désir passager.','Une envie qui titille, insistante.','Une convoitise dévorante.'],
  Ennui:          ['Un ennui léger, sans gravité.','Un ennui qui s\'installe, pesant.','Un vide total, écrasant.'],
  Embarras:       ['Une petite gêne.','Un embarras qui pique les joues.','Une honte immense, difficile à porter.'],
};

const BG: Record<string, string> = {
  Extase:'#FCE8BA',Mélancolie:'#F1F9EC',Obsession:'#FEF7E7',Surprise:'#F1F9EC',Férocité:'#FCE8BA',
  Exaltation:'#FCE8BA',Frustration:'#FCE8BA',Banalité:'#F1F9EC',Amusement:'#FDE1F9',Désespoir:'#F1F9EC',
  Dépression:'#FCDAF8','Anxiété':'#F1F9EC',Trahison:'#FEF7E7',Panique:'#FCDAF8',Déception:'#FDE1F9',
  Désillusion:'#F1F9EC',Mortification:'#FEF7E7',Aversion:'#D9EEC9',Honte:'#FDE1F9',Mépris:'#F1F9EC',
  Répulsion:'#F1F9EC',Jalousie:'#D9EEC9',Cynisme:'#F1F9EC',Malaise:'#F1F9EC',Terreur:'#FCDAF8',
  'Rancœur':'#FCDAF8',Hystérie:'#FEF7E7',Paranoïa:'#FCDAF8',Inquiétude:'#F1F9EC',Timidité:'#FDE1F9',
  Rage:'#FCDAF8',Agitation:'#FEF7E7',Rivalité:'#FDE1F9',Détresse:'#FCDAF8',Convoitise:'#F1F9EC',
  Cafard:'#F1F9EC',Gaucherie:'#F1F9EC',Ambition:'#F1F9EC',Nostalgie:'#FEF7E7','Gêne':'#FDE1F9',
  Apathie:'#F1F9EC',Monotonie:'#F1F9EC',Confus:'#FEEEFC',
  Joie:'#FEF7E7',Tristesse:'#F1F9EC','Dégoût':'#D9EEC9',Peur:'#FDE1F9',
  'Colère':'#FCE8BA',Envie:'#F1F9EC',Ennui:'#FDE1F9',Embarras:'#FDE1F9',
};

// Ce que dit le corps + un petit geste concret, par émotion de base (jamais d'emoji ici)
const MEANING: Record<string, string> = {
  joie:      "C'est ton corps qui te dit : « ça me fait du bien, savoure ce moment ».",
  tristesse: "C'est une façon pour ton corps de ralentir et de te dire qu'il a besoin de réconfort.",
  degout:    "C'est une réaction très saine de ton corps pour te dire : « je n'aime pas ça, éloignons-nous ».",
  peur:      "C'est ton système d'alarme qui s'active pour te protéger d'un danger, réel ou anticipé.",
  colere:    "C'est un signal qu'une de tes limites a été franchie et qu'elle mérite d'être défendue.",
  anxiete:   "C'est ton esprit qui essaie d'anticiper un problème pour mieux t'y préparer.",
  envie:     "C'est un signal qui pointe vers quelque chose qui compte vraiment pour toi.",
  ennui:     "C'est un signe que quelque chose manque — de la stimulation, du sens, ou simplement du repos.",
  embarras:  "C'est ton besoin d'appartenance qui s'exprime — tu tiens à l'image que les autres ont de toi.",
};

const TIP: Record<string, string> = {
  joie:      "Note ce qui a déclenché cette joie dans ton Journal pour pouvoir y repenser plus tard.",
  tristesse: "Autorise-toi un câlin, une boisson chaude ou un moment de repos sans culpabiliser.",
  degout:    "Éloigne-toi de ce qui te dérange si tu le peux, et fais quelque chose qui sent bon ou qui te fait du bien.",
  peur:      "Pose tes pieds au sol, respire lentement et rappelle-toi que tu es en sécurité ici et maintenant.",
  colere:    "Bouge ton corps — marche, secoue les mains — avant de décider quoi faire de cette énergie.",
  anxiete:   "Essaie la respiration 4-7-8 ou nomme 5 choses que tu vois autour de toi pour revenir au présent.",
  envie:     "Demande-toi ce que cette envie révèle de tes propres désirs, plutôt que de la comparaison.",
  ennui:     "Essaie une activité nouvelle et courte, ou accorde-toi le droit de ne rien faire.",
  embarras:  "Rappelle-toi que tout le monde vit des moments gênants — ça ne définit pas qui tu es.",
};

const MASC = new Set(['degout', 'ennui', 'embarras']);

const RADIUS = 95;
const CX = 130, CY = 130;
const WHEEL_SIZE = 260;
const SEG_SIZE = 52;

function getSegPos(i: number, total: number) {
  const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
  return {
    left: CX + RADIUS * Math.cos(angle) - SEG_SIZE / 2,
    top:  CY + RADIUS * Math.sin(angle) - SEG_SIZE / 2,
  };
}

export function RoueEmotionsScreen() {
  const navigation = useNavigation();
  const th = useTheme();
  const [sel1, setSel1] = useState<string | null>(null);
  const [sel2, setSel2] = useState<string | null>(null);
  const [int1, setInt1] = useState(2);
  const [int2, setInt2] = useState(2);

  // Règle : l'émotion à l'intensité la plus haute (1-5) donne le mot principal ;
  // la plus faible devient une simple nuance textuelle, jamais un mot à part entière.
  // Si les intensités sont égales → résultat "moyenne + moyenne" de la matrice.
  const isEclipse = sel1 !== null && sel1 === sel2;
  const isTie = !!(sel1 && sel2 && !isEclipse && int1 === int2);
  const dominantId = sel1 && sel2 && !isEclipse && !isTie ? (int1 > int2 ? sel1 : sel2) : null;
  const weakId = dominantId ? (dominantId === sel1 ? sel2 : sel1) : null;
  const dominantVal = dominantId ? (dominantId === sel1 ? int1 : int2) : null;

  const result = sel1 && sel2
    ? ((isEclipse || isTie) ? MX[sel1]?.[sel2] ?? null : EMOS.find(e => e.id === dominantId)?.label ?? null)
    : null;

  // Échelle d'intensité 1-5 uniquement (jamais sur 10)
  const intensityValue = isEclipse ? Math.min(5, Math.max(int1, int2) + 1) : isTie ? int1 : (dominantVal ?? 1);
  const descIdx = intensityValue <= 2 ? 0 : intensityValue === 3 ? 1 : 2;
  const intensity = intensityValue <= 2 ? 'légère' : intensityValue === 3 ? 'modérée' : intensityValue === 4 ? 'intense' : 'très intense';
  const desc = result && DESCS[result] ? DESCS[result][descIdx] : null;
  const bgColor = result ? (BG[result] || '#FEEEFC') : '#FEEEFC';

  // Émotion de référence pour le sens/tip/genre : la dominante, ou celle de l'éclipse/égalité
  const meaningId = isEclipse || !dominantId ? sel1 : dominantId;
  const isMasc = meaningId ? MASC.has(meaningId) : false;

  // Adjectif selon intensité (accordé en genre) + note de l'émotion faible
  const intensityAdj = (word: string | null) => {
    if (!word) return word;
    if (isEclipse) return `Éclipse de ${word.toLowerCase()}`;
    if (intensity === 'légère') return `${isMasc ? 'Léger' : 'Légère'} ${word.toLowerCase()}`;
    if (intensity === 'modérée') return word;
    if (intensity === 'intense') return `${word} ${isMasc ? 'profond' : 'profonde'}`;
    return `${word} ${isMasc ? 'total' : 'totale'}`;
  };

  const weakLabel = weakId ? EMOS.find(e => e.id === weakId)?.label : null;
  const displayResult = intensityAdj(result);
  const noteText = weakLabel && result
    ? `avec une note de ${weakLabel.toLowerCase()}`
    : null;

  // Définition accessible + Berry Tip — construites à partir des émotions de base, jamais du mot
  // composé seul, pour rester compréhensible même sans connaître la roue de Plutchik.
  // Ordre : définition du terme → contexte de la combinaison → signal corporel → nuance d'intensité.
  const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const definition: string[] = [];
  if (result && sel1 && sel2) {
    // Définition du terme obtenu, indépendante de l'intensité choisie
    if (DESCS[result]) definition.push(`${result} désigne ${lowerFirst(DESCS[result][1])}`);

    const dominantLabel = isEclipse ? EMOS.find(e => e.id === sel1)?.label : isTie ? null : EMOS.find(e => e.id === dominantId)?.label;
    if (dominantLabel) {
      definition.push(`Ton émotion principale est ${dominantLabel.toLowerCase()}${weakLabel ? `, colorée par un léger voile de ${weakLabel.toLowerCase()}` : ''}.`);
    } else if (isEclipse) {
      definition.push(`${EMOS.find(e => e.id === sel1)?.label} est si présente qu'elle occupe tout l'espace, sans aucune autre émotion pour la nuancer.`);
    } else {
      const l1 = EMOS.find(e => e.id === sel1)?.label?.toLowerCase();
      const l2 = EMOS.find(e => e.id === sel2)?.label?.toLowerCase();
      definition.push(upperFirst(`${l1} et ${l2} cohabitent ici à égalité, sans que l'un ne prenne le dessus sur l'autre.`));
    }
    if (meaningId && MEANING[meaningId]) definition.push(MEANING[meaningId]);
    if (desc && descIdx !== 1) definition.push(desc);
  }
  const berryTip = meaningId ? TIP[meaningId] : null;

  // Tap : deux sélections indépendantes, même émotion autorisée
  // Premier tap = sel1, deuxième tap = sel2. Re-tap sur sel1 ou sel2 = désélectionne.
  const tap = (id: string) => {
    if (!sel1) { setSel1(id); return; }
    if (!sel2) {
      // Permettre la même émotion (éclipse)
      setSel2(id);
      return;
    }
    // Les deux sont sélectionnées : repart à zéro
    setSel1(id); setSel2(null);
  };

  const reset = () => { setSel1(null); setSel2(null); setInt1(2); setInt2(2); };

  return (
    <SafeAreaView style={[s.root, { backgroundColor: th.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 60 }}>
        <View style={[s.header, { backgroundColor: th.headerBg }]}>
          <TouchableOpacity onPress={() => (navigation as any).goBack()} style={{ padding: 6 }}>
            <Ionicons name="arrow-back" size={20} color={th.textMain} />
          </TouchableOpacity>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
            <Ionicons name="color-palette-outline" size={18} color={th.textMain} />
            <Text style={[s.title, { color: th.textMain, fontFamily: th.heading, flex: 0 }]}>Roue des émotions</Text>
          </View>
          <TouchableOpacity onPress={reset} style={{ padding: 6 }}>
            <Ionicons name="refresh-outline" size={20} color={th.textMain} />
          </TouchableOpacity>
        </View>

        <Text style={[s.hint, { color: th.textSub }]}>
          {!sel1 ? 'Appuie sur une émotion…' :
           !sel2 ? `${EMOS.find(e=>e.id===sel1)?.label} + une autre émotion` :
           'Voilà ta combinaison !'}
        </Text>

        {/* Roue circulaire */}
        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <View style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}>
            {/* Centre */}
            <View style={s.center}>
              {sel1 || sel2 ? (
                <Text style={s.centerTxt}>
                  {sel1 && sel2
                    ? `${EMOS.find(e=>e.id===sel1)?.label}\n+\n${EMOS.find(e=>e.id===sel2)?.label}`
                    : EMOS.find(e=>e.id===sel1)?.label}
                </Text>
              ) : (
                <Ionicons name="aperture-outline" size={26} color="#DE7CCB" />
              )}
            </View>
            {EMOS.map((emo, i) => {
              const { left, top } = getSegPos(i, EMOS.length);
              const isSel1 = sel1 === emo.id;
              const isSel2 = sel2 === emo.id;
              return (
                <TouchableOpacity
                  key={emo.id}
                  onPress={() => tap(emo.id)}
                  style={[s.seg, {
                    left, top,
                    backgroundColor: emo.color,
                    borderWidth: isSel1 || isSel2 ? 3 : 1.5,
                    borderColor: isSel1 ? '#F5AE0A' : isSel2 ? '#6240BF' : '#FEEEFC',
                    transform: [{ scale: isSel1 || isSel2 ? 1.12 : 1 }],
                    zIndex: isSel1 || isSel2 ? 10 : 1,
                  }]}
                  activeOpacity={0.8}
                >
                  <Text style={s.segTxt}>{emo.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Intensités — barre compacte de 5 segments, sans emoji */}
        {sel1 && (
          <View style={s.intCompact}>
            <Text style={[s.intLabelCompact, { color: th.textSub, fontFamily: th.bodyBold }]}>
              Intensité · <Text style={{ color: '#F5AE0A' }}>{EMOS.find(e=>e.id===sel1)?.label}</Text>
            </Text>
            <View style={s.intBarRow}>
              {[1, 2, 3, 4, 5].map(i => (
                <TouchableOpacity key={i} style={[s.intBar, { borderColor: '#F5AE0A' }, int1 >= i && { backgroundColor: '#F5AE0A' }]} onPress={() => setInt1(i)} />
              ))}
            </View>
          </View>
        )}
        {sel2 && (
          <View style={s.intCompact}>
            <Text style={[s.intLabelCompact, { color: th.textSub, fontFamily: th.bodyBold }]}>
              Intensité · <Text style={{ color: '#6240BF' }}>{EMOS.find(e=>e.id===sel2)?.label}</Text>
            </Text>
            <View style={s.intBarRow}>
              {[1, 2, 3, 4, 5].map(i => (
                <TouchableOpacity key={i} style={[s.intBar, { borderColor: '#6240BF' }, int2 >= i && { backgroundColor: '#6240BF' }]} onPress={() => setInt2(i)} />
              ))}
            </View>
          </View>
        )}

        {/* Résultat */}
        {result && definition.length > 0 && (
          <View style={[s.resultCard, { backgroundColor: bgColor }]}>
            {isEclipse && (
              <View style={s.eclipseBadge}>
                <Ionicons name="contrast-outline" size={12} color="#FCDAF8" />
                <Text style={s.eclipseTxt}>Éclipse émotionnelle</Text>
              </View>
            )}
            <Text style={[s.resultName, { color: th.textMain, fontFamily: th.heading }]}>{displayResult}</Text>
            {noteText && <Text style={s.noteText}>{noteText}</Text>}
            <View style={s.defBox}>
              {definition.map((sentence, i) => (
                <Text key={i} style={[s.resultDesc, { color: th.textSub }]}>{sentence}</Text>
              ))}
            </View>
            {berryTip && (
              <View style={s.tipBox}>
                <Ionicons name="leaf-outline" size={14} color="#77C23D" style={{ marginTop: 1 }} />
                <Text style={s.tipTxt}><Text style={{ fontWeight: '700' }}>Berry Tip · </Text>{berryTip}</Text>
              </View>
            )}
            <TouchableOpacity style={s.resetBtn2} onPress={reset}>
              <Ionicons name="refresh-outline" size={13} color="#A72A8E" />
              <Text style={s.resetBtn2Txt}>Recommencer</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FEEEFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: spacing.md, backgroundColor: '#FCDAF8', gap: 8 },
  title: { flex: 1, fontFamily: fonts.heading, fontSize: 18, color: colors.chocolateKisses, textAlign: 'center' },
  hint: { textAlign: 'center', fontSize: 12, color: '#A72A8E', margin: spacing.md, fontFamily: fonts.bodyBold },
  center: {
    position: 'absolute', left: CX - 42, top: CY - 42,
    width: 84, height: 84, borderRadius: 42,
    backgroundColor: '#FEEEFC', borderWidth: 2, borderColor: '#FCDAF8',
    alignItems: 'center', justifyContent: 'center', zIndex: 0,
  },
  centerTxt: { fontSize: 9, color: colors.chocolateKisses, textAlign: 'center', fontFamily: fonts.bodyBold },
  seg: {
    position: 'absolute', width: SEG_SIZE, height: SEG_SIZE, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: '#0A0613', shadowOpacity: 0.12, shadowRadius: 4, elevation: 3,
  },
  segTxt: { fontSize: 8, fontWeight: '700', color: '#FEEEFC', textAlign: 'center', textShadowColor:'rgba(0,0,0,0.35)', textShadowOffset:{width:0,height:1}, textShadowRadius:2 },
  intCompact: { marginHorizontal: spacing.md, marginBottom: 8 },
  intLabelCompact: { fontSize: 11, marginBottom: 4 },
  intBarRow: { flexDirection: 'row', gap: 4 },
  intBar: { flex: 1, height: 10, borderRadius: 5, borderWidth: 1.5, backgroundColor: 'transparent' },
  resultCard: { margin: spacing.md, borderRadius: 16, padding: 14, alignItems: 'center', borderWidth: 1.5, borderColor: '#FCDAF8' },
  eclipseBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#1B1236', borderRadius: 20, paddingVertical: 3, paddingHorizontal: 12, marginBottom: 8 },
  eclipseTxt: { fontSize: 10, color: '#FCDAF8', fontWeight: '700' },
  resultName: { fontFamily: fonts.heading, fontSize: 18, color: colors.chocolateKisses, marginBottom: 3, textAlign: 'center' },
  noteText: { fontSize: 11, color: '#A72A8E', fontStyle: 'italic', marginBottom: 8, textAlign: 'center' },
  defBox: { gap: 5, marginBottom: 10, width: '100%' },
  resultDesc: { fontSize: 12, color: '#5E1750', lineHeight: 18, textAlign: 'justify' },
  tipBox: { flexDirection: 'row', gap: 7, alignItems: 'flex-start', backgroundColor: 'rgba(90,154,74,0.1)', borderRadius: 10, padding: 9, marginBottom: 10, width: '100%' },
  tipTxt: { flex: 1, fontSize: 11, lineHeight: 16, color: '#2D1D58' },
  resetBtn2: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(155,64,160,0.12)', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 20 },
  resetBtn2Txt: { fontSize: 13, color: '#A72A8E', fontFamily: fonts.bodyBold },
});
