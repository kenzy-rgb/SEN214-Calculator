import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { theme } from '../theme';

interface InputModalProps {
  visible: boolean;
  type: 'nPr' | 'nCr' | 'STAT' | null;
  onClose: () => void;
  onConfirm: (result: string) => void;
}

export const InputModal: React.FC<InputModalProps> = ({
  visible,
  type,
  onClose,
  onConfirm,
}) => {
  const [nVal, setNVal] = useState('');
  const [rVal, setRVal] = useState('');
  const [statVal, setStatVal] = useState('');
  const [calculatedResult, setCalculatedResult] = useState<string | null>(null);

  // Clear inputs when modal type changes
  useEffect(() => {
    setNVal('');
    setRVal('');
    setStatVal('');
    setCalculatedResult(null);
  }, [type, visible]);

  if (!type) return null;

  // Factorial utility
  const fact = (num: number): number => {
    if (num < 0 || !Number.isInteger(num)) return NaN;
    if (num > 170) return Infinity;
    if (num === 0 || num === 1) return 1;
    let res = 1;
    for (let i = 2; i <= num; i++) res *= i;
    return res;
  };

  const runNPr = (n: number, r: number): number => {
    if (n < 0 || r < 0 || r > n || isNaN(n) || isNaN(r)) return NaN;
    return fact(n) / fact(n - r);
  };

  const runNCr = (n: number, r: number): number => {
    if (n < 0 || r < 0 || r > n || isNaN(n) || isNaN(r)) return NaN;
    return fact(n) / (fact(r) * fact(n - r));
  };

  const handleCalculate = () => {
    if (type === 'nPr' || type === 'nCr') {
      const n = parseInt(nVal);
      const r = parseInt(rVal);

      if (isNaN(n) || isNaN(r) || n < 0 || r < 0) {
        setCalculatedResult('Error: positive integers only');
        return;
      }
      if (r > n) {
        setCalculatedResult('Error: r cannot be greater than n');
        return;
      }

      const res = type === 'nPr' ? runNPr(n, r) : runNCr(n, r);
      if (isNaN(res) || res === Infinity) {
        setCalculatedResult('Error: computation overflow/error');
      } else {
        setCalculatedResult(Number(res.toPrecision(10)).toString());
      }
    } else if (type === 'STAT') {
      const nums = statVal
        .split(',')
        .map(x => parseFloat(x.trim()))
        .filter(x => !isNaN(x));

      if (nums.length === 0) {
        setCalculatedResult('Error: enter at least one number');
        return;
      }

      const mean = nums.reduce((sum, x) => sum + x, 0) / nums.length;
      const sumSqDiff = nums.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0);
      const variance = sumSqDiff / nums.length;
      const stdDev = Math.sqrt(variance);

      const roundVal = (v: number) => Number(v.toPrecision(8)).toString();

      setCalculatedResult(`Mean: ${roundVal(mean)}\nVariance: ${roundVal(variance)}\nStd Dev: ${roundVal(stdDev)}`);
    }
  };

  const handleInsert = (valueToInsert: string) => {
    onConfirm(valueToInsert);
    onClose();
  };

  const getInsertValue = (): string => {
    if (!calculatedResult || calculatedResult.startsWith('Error')) return '';
    if (type === 'STAT') {
      // For STAT, we show a comma-separated list of the statistics or let the user choose.
      // Alternatively, we can let them insert the mean by default.
      // Let's parse the first value (Mean) and insert it, or insert the mean.
      const lines = calculatedResult.split('\n');
      const meanVal = lines[0].split(': ')[1];
      return meanVal || '';
    }
    return calculatedResult;
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardContainer}
        >
          <Pressable style={styles.modalContent} onPress={e => e.stopPropagation()}>
            <Text style={styles.title}>{type} Calculator</Text>

            <ScrollView contentContainerStyle={styles.scrollContainer}>
              {/* Form Input fields */}
              {(type === 'nPr' || type === 'nCr') && (
                <View style={styles.inputContainer}>
                  <View style={styles.field}>
                    <Text style={styles.label}>n (total items)</Text>
                    <TextInput
                      style={styles.input}
                      value={nVal}
                      onChangeText={setNVal}
                      keyboardType="number-pad"
                      placeholder="e.g. 10"
                      placeholderTextColor={theme.colors.textMuted}
                    />
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.label}>r (chosen items)</Text>
                    <TextInput
                      style={styles.input}
                      value={rVal}
                      onChangeText={setRVal}
                      keyboardType="number-pad"
                      placeholder="e.g. 3"
                      placeholderTextColor={theme.colors.textMuted}
                    />
                  </View>
                </View>
              )}

              {type === 'STAT' && (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Numbers (comma-separated)</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={statVal}
                    onChangeText={setStatVal}
                    keyboardType="numbers-and-punctuation"
                    placeholder="e.g. 10, 15, 20, 25, 30"
                    placeholderTextColor={theme.colors.textMuted}
                    multiline
                    numberOfLines={3}
                  />
                </View>
              )}

              {/* Action and Calculations panel */}
              <Pressable style={styles.calculateButton} onPress={handleCalculate}>
                <Text style={styles.calculateButtonText}>Calculate</Text>
              </Pressable>

              {calculatedResult !== null && (
                <View style={styles.resultsPanel}>
                  <Text style={styles.resultsText}>{calculatedResult}</Text>
                </View>
              )}
            </ScrollView>

            {/* Modal Buttons */}
            <View style={styles.buttonRow}>
              <Pressable style={[styles.btn, styles.cancelBtn]} onPress={onClose}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>

              {calculatedResult && !calculatedResult.startsWith('Error') && (
                <Pressable
                  style={[styles.btn, styles.confirmBtn]}
                  onPress={() => handleInsert(getInsertValue())}
                >
                  <Text style={styles.confirmBtnText}>
                    {type === 'STAT' ? 'Insert Mean' : 'Insert Result'}
                  </Text>
                </Pressable>
              )}
            </View>
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardContainer: {
    width: '90%',
    maxWidth: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  scrollContainer: {
    paddingVertical: 10,
  },
  title: {
    fontFamily: theme.fonts.bold,
    fontSize: 22,
    color: theme.colors.accent,
    marginBottom: 16,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontFamily: theme.fonts.medium,
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 6,
  },
  input: {
    fontFamily: theme.fonts.regular,
    fontSize: 16,
    color: theme.colors.text,
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  textArea: {
    minHeight: 60,
    textAlignVertical: 'top',
  },
  calculateButton: {
    backgroundColor: theme.colors.border,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  calculateButtonText: {
    fontFamily: theme.fonts.bold,
    fontSize: 16,
    color: theme.colors.text,
  },
  resultsPanel: {
    backgroundColor: theme.colors.background,
    borderColor: theme.colors.border,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  resultsText: {
    fontFamily: theme.fonts.regular,
    fontSize: 15,
    color: theme.colors.text,
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: 16,
    gap: 12,
  },
  btn: {
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignItems: 'center',
    minWidth: 90,
  },
  cancelBtn: {
    backgroundColor: 'transparent',
    borderColor: theme.colors.border,
    borderWidth: 1,
  },
  cancelBtnText: {
    fontFamily: theme.fonts.medium,
    color: theme.colors.textMuted,
  },
  confirmBtn: {
    backgroundColor: theme.colors.accent,
  },
  confirmBtnText: {
    fontFamily: theme.fonts.bold,
    color: theme.colors.background,
  },
});
