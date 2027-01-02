import { useTexteEnMots } from '../../quetes/bonbons';
import React from 'react';
import { StyleSheet } from 'react-native';
import { Image, View } from '../../../nuit/rn';
import { couleursBoutons as c } from '../../../theme/berry';
import { BONBONS } from '../../quetes/dessins';
import { BocalBonbons, couleursDuNiveau } from '../Bocal';
import { useMesures } from '../Cadre';
import { PetitMessage } from '../../boutons';
import { Etape, IMAGES, Option } from './contenu';
import { Papier, s, Sur, T } from './pieces';

type Choix = Extract<Etape, { genre: 'choix' }>;
interface Props { etape: Choix; choisies: string[]; toucher: (id: string) => void }

const VALISE = require('../../../../assets/pages/val-ouverte.webp');
const PLATEAU = require('../../../../assets/matin/plat.webp');
const CARNET = require('../../../../assets/pages/carnet.webp');
export { CARNET };
/** Où se colle le pansement de chaque signe, en part de la largeur et de la hauteur de Chérie. */
const PANSEMENTS: Record<string, [number, number, number]> = { tete: [0.56, 0.16, -18], choisir: [0.28, 0.24, 14], agace: [0.45, 0.62, -8], epaules: [0.3, 0.7, 22] };
/** Les places dans la valise et sur le plateau. */
const DANS_VALISE = [[0.16, 0.12], [0.16, 0.62], [0.58, 0.6]];
const SUR_PLATEAU = [[0.2, 0.32], [0.55, 0.3], [0.2, 0.62], [0.55, 0.62]];

export function Jeu({ etape, choisies, toucher }: Props) {
  const { l, k } = useMesures();
  const est = (o: Option) => choisies.includes(o.id);
  const papier = (o: Option, children: React.ReactNode, style?: object) => (
    <Papier key={o.id} label={o.nom} plusieurs={etape.plusieurs} choisi={est(o)} onPress={() => toucher(o.id)} style={style}>{children}</Papier>
  );
  const nom = (o: Option, t = 13.5) => <T v={o.nom} t={t} couleur={est(o) ? c.titre : c.texte} />;
  const image = (o: Option, cote: number) => <Image source={o.image!} accessible={false} resizeMode="contain" style={{ width: cote, height: cote }} />;
  const cartes = (cote: number, largeur: `${number}%`) => (
    <View style={st.grille}>
      {etape.options.map((o, i) => papier(o, <>{image(o, cote)}{nom(o)}</>, { width: largeur, transform: [{ rotate: `${i % 2 ? 2.5 : -2.5}deg` }] }))}
    </View>
  );
  const mot = !!etape.mot && choisies.length > 0 && <PetitMessage type="info">{etape.mot}</PetitMessage>;

  switch (etape.decor) {
    case 'pansements': {
      const h = 250 * k; const w = h * 0.7;
      const colonne = (liste: Option[]) => <View style={st.colonne}>{liste.map(o => papier(o, nom(o)))}</View>;
      return (
        <>
          <View style={st.autour}>
            {colonne(etape.options.slice(0, 2))}
            <View style={{ width: w, height: h }}>
              <Image source={IMAGES.cherie} accessible={false} resizeMode="contain" style={{ width: w, height: h }} />
              {choisies.map(id => PANSEMENTS[id] && (
                <Image key={id} source={IMAGES.pansement} accessible={false} resizeMode="contain" style={{ position: 'absolute', width: w * 0.3, height: w * 0.17, left: w * PANSEMENTS[id][0], top: h * PANSEMENTS[id][1], transform: [{ rotate: `${PANSEMENTS[id][2]}deg` }] }} />
              ))}
            </View>
            {colonne(etape.options.slice(2))}
          </View>
          <T v="Chaque signe touché pose un pansement." t={13} style={st.bande} />
        </>
      );
    }
    case 'grille': return cartes(64, '46%');
    case 'verres':
      return (
        <>
          <View style={st.verres}>
            {etape.options.map(o => papier(o, (
              <>
                <View style={{ height: 70 }}>{est(o) && <Image source={IMAGES.cherie} accessible={false} resizeMode="contain" style={{ width: 52, height: 72 }} />}</View>
                <Image source={o.image!} accessible={false} resizeMode="contain" style={{ width: '100%', height: 130 }} />
                {nom(o, 12.5)}
              </>
            ), st.verre))}
          </View>
          {mot}
        </>
      );
    case 'invitations':
      return (
        <>
          {etape.options.map((o, i) => (
            <View key={o.id} style={{ alignSelf: i === 1 ? 'flex-end' : 'flex-start', marginHorizontal: 14, transform: [{ rotate: `${[-4, 3, -2][i]}deg` }] }}>
              {papier(o, (
                <Sur source={o.image!} style={st.lettre}>
                  <T v={o.nom} t={14} couleur={est(o) ? c.titre : c.texte} />
                </Sur>
              ), st.nu)}
            </View>
          ))}
          {mot}
        </>
      );
    case 'bocaux':
      return (
        <>
          {etape.sujet && (
            <View style={[s.papier, st.sujet]}>
              <Image source={etape.sujet.image!} accessible={false} resizeMode="contain" style={{ width: 90, height: 90 }} />
              <T v={etape.sujet.nom} t={14.5} />
            </View>
          )}
          <View style={st.rangee}>
            {etape.options.map(o => papier(o, <><BocalBonbons largeur={(l - 110) / 3} couleurs={couleursDuNiveau(o.bonbons!)} />{nom(o)}</>, st.pile))}
          </View>
          {mot}
        </>
      );
    case 'valise':
    case 'plateau': {
      const valise = etape.decor === 'valise';
      const w = Math.min(l - 40, 350) * (valise ? 1 : 0.9); const h = valise ? w * 1.077 : w;
      const places = valise ? DANS_VALISE : SUR_PLATEAU;
      return (
        <>
          <View style={{ alignSelf: 'center', width: w, height: h }}>
            <Image source={valise ? VALISE : PLATEAU} accessible={false} resizeMode="contain" style={{ width: w, height: h }} />
            {etape.options.filter(est).slice(0, places.length).map((o, i) => (
              <Image key={o.id} source={o.image!} accessible={false} resizeMode="contain" style={{ position: 'absolute', width: w * 0.25, height: w * 0.25, left: w * places[i][0], top: h * places[i][1] }} />
            ))}
          </View>
          <View style={st.grille}>
            {etape.options.map(o => papier(o, <>{image(o, 46)}{nom(o, 12)}</>, { width: '22.5%', padding: 5 }))}
          </View>
        </>
      );
    }
    case 'notes':
    case 'nuit':
      return (
        <>
          {etape.decor === 'notes' && (
            <View style={st.rangee}>
              {[{ n: 'Vide', q: 0 }, { n: 'Il en reste 2', q: 2 }].map((b, i) => (
                <View key={b.n} style={[s.papier, { transform: [{ rotate: i ? '4deg' : '-4deg' }] }]}><BocalBonbons largeur={104 * k} couleurs={couleursDuNiveau(b.q)} /><T v={b.n} t={14} /></View>
              ))}
            </View>
          )}
          {etape.decor === 'nuit' && <Image source={IMAGES.lune} accessible={false} style={st.lune} />}
          {etape.options.map((o, i) => papier(o, nom(o, 15.5), { alignSelf: i % 2 ? 'flex-end' : 'flex-start', maxWidth: '88%', paddingHorizontal: 16, transform: [{ rotate: `${i % 2 ? 2.5 : -2.5}deg` }] }))}
        </>
      );
    case 'lettre':
      return (
        <>
          {etape.options.map(o => (
            <View key={o.id} style={{ alignSelf: 'center', transform: [{ rotate: '-3deg' }] }}>
              {papier(o, (
                <Sur source={o.image!} style={st.grandeLettre}><T v={o.nom} t={18} /></Sur>
              ), st.nu)}
            </View>
          ))}
          <Image source={IMAGES.cherie} accessible={false} resizeMode="contain" style={{ alignSelf: 'center', width: 110, height: 156 }} />
        </>
      );
  }
}

/** Deux bonbons à mettre de côté, un toucher chacun. */
export function Reserve({ mis, mettre }: { mis: number; mettre: (n: number) => void }) {
  const { k } = useMesures();
  const dire = useTexteEnMots();
  return (
    <>
      <View style={[st.rangee, { alignItems: 'flex-end', gap: 14 }]}>
        <Papier label={dire(`Mon bocal. Mettre un bonbon de côté, ${mis} sur 2`)} onPress={() => mettre(Math.min(2, mis + 1))} style={st.pile}>
          <BocalBonbons largeur={170 * k} couleurs={couleursDuNiveau(8 - mis)} /><T v="Mon bocal" />
        </Papier>
        <Papier label={dire('Ma réserve. Reprendre un bonbon')} choisi={mis === 2} onPress={() => mettre(Math.max(0, mis - 1))} style={st.pile}>
          <BocalBonbons gros largeur={112 * k} couleurs={couleursDuNiveau(mis)} /><T v="Ma réserve" />
        </Papier>
      </View>
      <PetitMessage type="info">{dire(mis === 2 ? 'C’est prêt, c’est pour toi.' : mis === 1 ? 'Encore un et c’est prêt.' : 'Touche ton bocal pour prendre un bonbon.')}</PetitMessage>
    </>
  );
}

export const QUETES = [
  { id: 'douche', nom: 'Douche', cout: 2, image: require('../../../../assets/quetes/radis-enrage.webp') },
  { id: 'courses', nom: 'Courses', cout: 4, image: require('../../../../assets/quetes/poivron-enrage.webp') },
  { id: 'messages', nom: 'Messages', cout: 2, image: require('../../../../assets/quetes/brocoli-doux.webp') },
  { id: 'menage', nom: 'Ménage', cout: 3, image: require('../../../../assets/quetes/aubergine-enrage.webp') },
];
export const IDEES = ['Demain', 'Plus petit', 'Avec aide', 'L’enlever'];

/** Une journée trop pleine : on choisit un légume, puis quoi en faire. */
export function Legumes({ quete, idee, choisir }: { quete: string; idee: string; choisir: (quete: string, idee: string) => void }) {
  const dire = useTexteEnMots();
  return (
    <>
      <View style={st.grille}>
        {QUETES.map(q => (
          <Papier key={q.id} label={dire(`${q.nom}, ${q.cout} bonbons`)} choisi={quete === q.id} onPress={() => choisir(q.id, idee)} style={{ width: '46%' }}>
            <Image source={q.image} accessible={false} style={{ width: 92, height: 92, opacity: quete === q.id && idee ? 0.45 : 1 }} />
            <View style={st.prix}><T v={`${q.nom}  -${q.cout}`} t={14} /><Image source={BONBONS.rose} accessible={false} style={{ width: 18, height: 18 }} /></View>
          </Papier>
        ))}
      </View>
      {!!quete && (
        <>
          <View style={st.grille}>
            {IDEES.map(i => <Papier key={i} label={i} choisi={idee === i} onPress={() => choisir(quete, i)} style={{ width: '46%' }}><T v={i} /></Papier>)}
          </View>
          {!!idee && <PetitMessage type="info">Changer le programme, c’est choisir.</PetitMessage>}
        </>
      )}
    </>
  );
}

const st = StyleSheet.create({
  grille: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
  rangee: { flexDirection: 'row', justifyContent: 'center', gap: 10 },
  autour: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  colonne: { flex: 1, gap: 40 },
  bande: { alignSelf: 'center', backgroundColor: c.papier, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5 },
  verres: { flexDirection: 'row', gap: 7 },
  verre: { flex: 1, padding: 4 },
  lettre: { width: 210, minHeight: 146, paddingTop: 34, paddingHorizontal: 22, justifyContent: 'center' },
  grandeLettre: { width: 320, maxWidth: '100%', minHeight: 234, paddingTop: 50, paddingHorizontal: 34, justifyContent: 'center' },
  nu: { padding: 4, backgroundColor: 'transparent', borderColor: 'transparent', boxShadow: 'none' },
  sujet: { alignSelf: 'center', maxWidth: 220, transform: [{ rotate: '-3deg' }] },
  pile: { padding: 6 },
  lune: { alignSelf: 'flex-end', width: 70, height: 70, marginRight: 20 },
  prix: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
