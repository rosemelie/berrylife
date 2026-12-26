import { ImageSourcePropType, PixelRatio, Platform } from 'react-native';

/**
 * Sur le web, Metro donne toujours l'image @1x : elle est floue sur téléphone.
 * On vise la version @2x ou @3x, exportée à côté. À n'utiliser que pour une image qui a ces versions.
 */
export function imageNette(source: ImageSourcePropType): ImageSourcePropType {
  const densite = Math.min(3, Math.ceil(PixelRatio.get()));
  const uri = (source as { uri?: string } | null)?.uri;
  if (Platform.OS !== 'web' || densite < 2 || !uri) return source;
  // Seulement les images de l'app construite, reconnues à leur empreinte.
  return { uri: uri.replace(/(\.[0-9a-f]{32})(\.\w+)$/, `$1@${densite}x$2`) };
}
