import React, { useRef, useEffect, useState } from 'react';
import { View, Animated, Text } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { createStyles } from '../styles/ComponentsStyles';
import { Feather } from '@expo/vector-icons';

interface WritingAnimationProps {
  message: string;
  visible: boolean;
}

export const WritingAnimation: React.FC<WritingAnimationProps> = ({ message, visible }) => {
  const { theme } = useTheme();
  const styles = createStyles(theme);
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const paperSlideAnim = useRef(new Animated.Value(-20)).current;
  const backgroundPulseAnim = useRef(new Animated.Value(0)).current;
  const [dotsText, setDotsText] = useState('.');

  useEffect(() => {
    if (visible) {
      // Start all animations
      Animated.parallel([
        // Fade in the container
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        // Slide paper in from left
        Animated.spring(paperSlideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();

      // Animated dots cycle: . -> .. -> ... -> . -> .. -> ...
      let dotCount = 1;
      const dotsInterval = setInterval(() => {
        const dots = '.'.repeat(dotCount);
        setDotsText(dots);
        dotCount = dotCount === 3 ? 1 : dotCount + 1;
      }, 300);

      // Background pulse animation
      const backgroundPulse = Animated.loop(
        Animated.sequence([
          Animated.timing(backgroundPulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(backgroundPulseAnim, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      backgroundPulse.start();

      return () => {
        clearInterval(dotsInterval);
        backgroundPulse.stop();
      };
    } else {
      // Fade out
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.writingAnimationContainer,
        {
          opacity: fadeAnim,
        },
      ]}
    >
      {/* Paper Icon with slide animation */}
      <Animated.View
        style={[
          styles.writingAnimationPaperIcon,
          {
            transform: [{ translateX: paperSlideAnim }],
          },
        ]}
      >
        <Feather name="file-text" size={24} color={theme.textSecondary} />
      </Animated.View>

      {/* Text with animated dots */}
      <View style={styles.writingAnimationTextContainer}>
        <Text style={styles.writingAnimationText}>
          {message}
          <Text style={styles.writingAnimationDots}>
            {dotsText}
          </Text>
        </Text>
      </View>

      {/* Subtle pulse background */}
      <Animated.View
        style={[
          styles.writingAnimationBackground,
          {
            opacity: backgroundPulseAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.05],
            }),
          },
        ]}
      />
    </Animated.View>
  );
};
