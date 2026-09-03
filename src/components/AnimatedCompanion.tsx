import React, { useEffect, useRef } from 'react';
import { Animated, ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';

// Portrait statique animé en boucle douce (flottement vertical + léger tangage) —
// donne un effet "vivant" aux compagnonnes sans sprite sheet ni vidéo.
export function AnimatedCompanion({ source, style }: { source: ImageSourcePropType; style?: StyleProp<ImageStyle> }) {
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1600, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 1600, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  const translateY = float.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const rotate = float.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '2deg'] });

  return (
    <Animated.Image
      source={source}
      style={[style, { transform: [{ translateY }, { rotate }] }]}
      resizeMode="contain"
    />
  );
}
