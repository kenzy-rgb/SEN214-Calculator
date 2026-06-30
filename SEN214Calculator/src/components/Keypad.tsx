import React from 'react';
import { View, StyleSheet, useWindowDimensions, Pressable, Text } from 'react-native';
import { theme } from '../theme';
import { basicLayout, scientificLayout } from '../keyLayouts';
import { CalcButton } from './CalcButton';

interface KeypadProps {
  isScientificMode: boolean;
  onToggleMode: (val: boolean) => void;
  onKeyPress: (value: string) => void;
}

export const Keypad: React.FC<KeypadProps> = ({
  isScientificMode,
  onToggleMode,
  onKeyPress,
}) => {
  const { width: screenWidth } = useWindowDimensions();

  // Dynamic calculations for perfect squares based on columns
  const cols = isScientificMode ? 6 : 5;
  const padding = theme.layout.padding;
  const gap = theme.keyShape.gap;
  const keySize = (screenWidth - padding * 2 - gap * (cols - 1)) / cols;

  const currentLayout = isScientificMode ? scientificLayout : basicLayout;

  return (
    <View style={styles.container}>
      {/* Premium Segmented Control Mode Toggle */}
      <View style={styles.toggleContainer}>
        <Pressable
          style={[styles.toggleBtn, !isScientificMode && styles.toggleBtnActive]}
          onPress={() => onToggleMode(false)}
        >
          <Text
            style={[
              styles.toggleText,
              !isScientificMode ? styles.toggleTextActive : styles.toggleTextInactive,
            ]}
          >
            Basic
          </Text>
        </Pressable>
        <Pressable
          style={[styles.toggleBtn, isScientificMode && styles.toggleBtnActive]}
          onPress={() => onToggleMode(true)}
        >
          <Text
            style={[
              styles.toggleText,
              isScientificMode ? styles.toggleTextActive : styles.toggleTextInactive,
            ]}
          >
            Scientific
          </Text>
        </Pressable>
      </View>

      {/* Keys Grid */}
      <View style={styles.grid}>
        {currentLayout.map((row, rowIndex) => (
          <View key={`row-${rowIndex}`} style={[styles.row, { gap }]}>
            {row.map((keyCfg, colIndex) => (
              <CalcButton
                key={`btn-${rowIndex}-${colIndex}`}
                label={keyCfg.label}
                value={keyCfg.value}
                type={keyCfg.type}
                accent={keyCfg.accent}
                onPress={onKeyPress}
                size={keySize}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    padding: theme.layout.padding,
    backgroundColor: theme.colors.background,
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 25,
    padding: 4,
    marginBottom: 16,
    ...theme.keyShape.shadow,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 20,
  },
  toggleBtnActive: {
    backgroundColor: theme.colors.accent, // High contrast Amber active background
  },
  toggleText: {
    fontFamily: theme.fonts.bold,
    fontSize: 15,
  },
  toggleTextActive: {
    color: theme.colors.background,
  },
  toggleTextInactive: {
    color: theme.colors.textMuted,
  },
  grid: {
    flexDirection: 'column',
    gap: theme.keyShape.gap,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
});
