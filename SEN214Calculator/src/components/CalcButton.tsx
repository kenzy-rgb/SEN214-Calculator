import React, { useRef } from 'react';
import { Pressable, Text, StyleSheet, Animated } from 'react-native';
import { theme } from '../theme';

interface CalcButtonProps {
  label: string;
  value: string;
  type: 'digit' | 'operator' | 'function' | 'action' | 'constant';
  accent?: boolean;
  onPress: (value: string) => void;
  size: number;
}

export const CalcButton: React.FC<CalcButtonProps> = ({
  label,
  value,
  type,
  accent,
  onPress,
  size,
}) => {
  const scaleValue = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  // Determine button background and text styles
  const isControl = label === 'AC' || label === 'DEL';
  const isModalTrigger = label === 'STAT' || label === 'nPr' || label === 'nCr';

  const getButtonStyles = (pressed: boolean) => {
    if (accent) {
      return {
        backgroundColor: pressed ? theme.colors.accentPressed : theme.colors.accent,
        borderColor: theme.colors.accentPressed,
      };
    }
    return {
      backgroundColor: pressed ? theme.colors.keyBackgroundPressed : theme.colors.surface,
      borderColor: theme.colors.border,
    };
  };

  const getTextColor = () => {
    if (accent) {
      return theme.colors.background; // Dark text on amber background for accessibility
    }
    if (isControl) {
      return theme.colors.error; // Reddish text for clear/delete keys
    }
    if (isModalTrigger) {
      return theme.colors.accent; // Amber text for modal triggers
    }
    return theme.colors.text; // Default high contrast text
  };

  const getFontSize = () => {
    if (label.length > 3) return 14;
    if (label.length === 3) return 16;
    return 20;
  };

  return (
    <Animated.View style={[{ transform: [{ scale: scaleValue }] }]}>
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={() => onPress(value)}
        style={({ pressed }) => [
          styles.button,
          getButtonStyles(pressed),
          { width: size, height: size },
        ]}
      >
        <Text
          style={[
            styles.text,
            {
              color: getTextColor(),
              fontSize: getFontSize(),
            },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: theme.keyShape.borderRadius,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.keyShape.shadow,
  },
  text: {
    fontFamily: theme.fonts.bold,
    textAlign: 'center',
  },
});
