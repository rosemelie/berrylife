import React, { useState } from 'react';
import { StyleSheet } from 'react-native';
import { Image, Text, View } from '../nuit/rn';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { BoutonSecondaire, LienDiscret } from './boutons';
import { useBerryStyle } from '../hooks/useBerryStyle';
import { useStore } from '../store/useStore';
import { berryFonts, couleursBoutons as c } from '../theme/berry';

/** La photo de profil : recadrée en carré, réduite, et gardée sur l'appareil seulement. */
export function PhotoProfil() {
  const { text } = useBerryStyle();
  const { profilePhoto, setProfilePhoto, userName } = useStore();
  const [rate, setRate] = useState(false);

  const choisir = async () => {
    setRate(false);
    try {
      const choix = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
      if (choix.canceled) return;
      const { uri, width, height } = choix.assets[0];
      // Sur le web il n'y a pas de recadrage à l'écran : on garde le carré du milieu.
      const cote = Math.min(width, height);
      const image = await ImageManipulator.manipulate(uri)
        .crop({ originX: Math.floor((width - cote) / 2), originY: Math.floor((height - cote) / 2), width: cote, height: cote })
        .resize({ width: 320, height: 320 })
        .renderAsync();
      const { base64 } = await image.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
      if (base64) setProfilePhoto(`data:image/jpeg;base64,${base64}`);
    } catch { setRate(true); }
  };

  return (
    <View style={styles.bloc}>
      <View style={styles.rond}>
        {profilePhoto
          ? <Image source={{ uri: profilePhoto }} accessibilityLabel="Ta photo de profil" style={styles.photo} />
          : <Text style={[text(40, berryFonts.titre), styles.lettre]}>{userName.trim().charAt(0).toUpperCase() || '?'}</Text>}
      </View>
      <BoutonSecondaire compact label={profilePhoto ? 'Changer la photo' : 'Choisir une photo'} onPress={choisir} />
      {!!profilePhoto && <LienDiscret label="Retirer la photo" onPress={() => setProfilePhoto('')} />}
      {rate && <Text style={[text(14, berryFonts.bouton), styles.lettre]}>Cette image n’a pas marché. Essaie une autre.</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  bloc: { alignItems: 'center', gap: 8 },
  rond: { width: 112, height: 112, borderRadius: 56, overflow: 'hidden', borderWidth: 4, borderColor: '#F3C9DA', backgroundColor: c.blanc, alignItems: 'center', justifyContent: 'center' },
  photo: { width: '100%', height: '100%' },
  lettre: { color: c.titre, textAlign: 'center' },
});
