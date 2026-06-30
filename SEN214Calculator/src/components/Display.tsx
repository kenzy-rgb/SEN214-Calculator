import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../theme';

interface DisplayProps {
  expression: string;
  result: string;
  isLive: boolean; // True if showing a live preview (muted color)
}

const prettifyExpression = (expr: string): string => {
  if (!expr || expr === '0') return '0';
  return expr
    .replace(/\*/g, '×')
    .replace(/\//g, '÷')
    .replace(/asin\(/g, 'sin⁻¹(')
    .replace(/acos\(/g, 'cos⁻¹(')
    .replace(/atan\(/g, 'tan⁻¹(')
    .replace(/sqrt\(/g, '√(')
    .replace(/\^2/g, '²')
    .replace(/\^-1/g, '⁻¹')
    .replace(/\^/g, '^')
    .replace(/π/g, 'π');
};

export const Display: React.FC<DisplayProps> = ({ expression, result, isLive }) => {
  const exprScrollRef = useRef<ScrollView>(null);
  const resultScrollRef = useRef<ScrollView>(null);

  // Auto-scroll to end when content changes so user sees what they type
  useEffect(() => {
    exprScrollRef.current?.scrollToEnd({ animated: true });
  }, [expression]);

  useEffect(() => {
    resultScrollRef.current?.scrollToEnd({ animated: true });
  }, [result]);

  return (
    <LinearGradient
      colors={theme.display.gradientColors}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={styles.container}
    >
      {/* Expression line */}
      <View style={styles.expressionContainer}>
        <ScrollView
          ref={exprScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.expressionText}>
            {prettifyExpression(expression)}
          </Text>
        </ScrollView>
      </View>

      {/* Result/Preview line */}
      <View style={styles.resultContainer}>
        <ScrollView
          ref={resultScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text
            style={[
              styles.resultText,
              isLive ? styles.liveResult : styles.finalResult,
            ]}
          >
            {result}
          </Text>
        </ScrollView>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 20,
    justifyContent: 'flex-end',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    minHeight: 180,
  },
  expressionContainer: {
    height: 40,
    justifyContent: 'center',
    marginBottom: 8,
  },
  resultContainer: {
    height: 60,
    justifyContent: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  expressionText: {
    fontFamily: theme.fonts.regular,
    fontSize: 22,
    color: theme.colors.textMuted,
    textAlign: 'right',
  },
  resultText: {
    fontFamily: theme.fonts.bold,
    fontSize: 42,
    textAlign: 'right',
  },
  liveResult: {
    color: theme.colors.textMuted,
    opacity: 0.7,
  },
  finalResult: {
    color: theme.colors.accent, // High contrast Amber Gold result
  },
});
