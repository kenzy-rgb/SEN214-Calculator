import React, { useState } from 'react';
import { StyleSheet, View, SafeAreaView, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';

import { theme } from './src/theme';
import { Display } from './src/components/Display';
import { Keypad } from './src/components/Keypad';
import { InputModal } from './src/components/InputModal';
import { evaluate, evaluateLive, deleteLastToken } from './src/mathEngine';

export default function App() {
  // Load custom DM Sans fonts
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  // State Management
  const [expression, setExpression] = useState('0');
  const [result, setResult] = useState('0');
  const [isLive, setIsLive] = useState(false);
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [isScientificMode, setIsScientificMode] = useState(false);
  const [activeModal, setActiveModal] = useState<'nPr' | 'nCr' | 'STAT' | null>(null);

  if (!fontsLoaded) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.accent} />
      </View>
    );
  }

  const handleKeyPress = (val: string) => {
    // Error state recovery
    if (result === 'Error') {
      setExpression('0');
      setResult('0');
      setIsLive(false);
      setHasEvaluated(false);
      if (val === 'AC') return;
    }

    if (val === 'AC') {
      setExpression('0');
      setResult('0');
      setIsLive(false);
      setHasEvaluated(false);
      return;
    }

    if (val === 'DEL') {
      if (hasEvaluated) {
        // Pressing DEL right after an evaluation clears the screen
        setExpression('0');
        setResult('0');
        setIsLive(false);
        setHasEvaluated(false);
        return;
      }

      const nextExpr = deleteLastToken(expression);
      const cleanExpr = nextExpr === '' ? '0' : nextExpr;
      setExpression(cleanExpr);

      // Update live preview
      const live = evaluateLive(cleanExpr);
      if (live) {
        setResult(live);
        setIsLive(true);
      } else {
        // If no operator evaluation possible, show the clean expression or 0
        setResult(cleanExpr);
        setIsLive(false);
      }
      return;
    }

    if (val === '=') {
      const finalResult = evaluate(expression);
      setResult(finalResult);
      setIsLive(false);
      setHasEvaluated(true);
      return;
    }

    // Modal Triggers
    if (val === 'nPr' || val === 'nCr' || val === 'STAT') {
      setActiveModal(val);
      return;
    }

    // Normal character typing flow
    let nextExpression = expression;

    if (hasEvaluated) {
      // If we just computed a result, pressing an operator continues, pressing a number starts fresh
      const isOperator = ['+', '-', '*', '/', '^', '!', '÷', '×'].includes(val);
      if (isOperator) {
        nextExpression = result + val;
      } else {
        nextExpression = val === '.' ? '0.' : val;
      }
      setHasEvaluated(false);
    } else {
      if (expression === '0') {
        const isOperatorOrParen = ['+', '-', '*', '/', '^', '!', '÷', '×', ')'].includes(val);
        if (isOperatorOrParen) {
          nextExpression = '0' + val;
        } else if (val === '.') {
          nextExpression = '0.';
        } else {
          nextExpression = val;
        }
      } else {
        nextExpression = expression + val;
      }
    }

    setExpression(nextExpression);

    // Update live preview
    const live = evaluateLive(nextExpression);
    if (live) {
      setResult(live);
      setIsLive(true);
    } else {
      // If no calculation is active, show the typed expression in the result line
      setResult(nextExpression);
      setIsLive(false);
    }
  };

  const handleModalConfirm = (modalResult: string) => {
    if (!modalResult) return;
    
    let nextExpression = expression;
    if (hasEvaluated || expression === '0') {
      nextExpression = modalResult;
      setHasEvaluated(false);
    } else {
      // If we are currently typing, check if we need implicit multiplication
      const lastChar = expression[expression.length - 1];
      const needsMult = /[0-9)πe!]/.test(lastChar);
      nextExpression = expression + (needsMult ? '×' : '') + modalResult;
    }

    setExpression(nextExpression);

    const live = evaluateLive(nextExpression);
    if (live) {
      setResult(live);
      setIsLive(true);
    } else {
      setResult(nextExpression);
      setIsLive(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" backgroundColor={theme.colors.background} />
      
      <View style={styles.appContainer}>
        {/* Expression & Result Display */}
        <Display expression={expression} result={result} isLive={isLive} />

        {/* Keyboard Keypad Panel */}
        <Keypad
          isScientificMode={isScientificMode}
          onToggleMode={setIsScientificMode}
          onKeyPress={handleKeyPress}
        />
      </View>

      {/* Inputs modal overlays */}
      <InputModal
        visible={activeModal !== null}
        type={activeModal}
        onClose={() => setActiveModal(null)}
        onConfirm={handleModalConfirm}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  appContainer: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'stretch',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
