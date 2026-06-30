export interface KeyConfig {
  label: string;
  value: string;
  type: 'digit' | 'operator' | 'function' | 'action' | 'constant';
  accent?: boolean;
}

// Basic Mode Keypad Layout: 5 columns x 4 rows
// Left column (Col 1): brackets + controls
// Center 3 columns (Col 2-4): digits, dot, equals
// Right column (Col 5): basic operators
export const basicLayout: KeyConfig[][] = [
  [
    { label: 'AC', value: 'AC', type: 'action' },
    { label: '7', value: '7', type: 'digit' },
    { label: '8', value: '8', type: 'digit' },
    { label: '9', value: '9', type: 'digit' },
    { label: '÷', value: '÷', type: 'operator', accent: true },
  ],
  [
    { label: 'DEL', value: 'DEL', type: 'action' },
    { label: '4', value: '4', type: 'digit' },
    { label: '5', value: '5', type: 'digit' },
    { label: '6', value: '6', type: 'digit' },
    { label: '×', value: '×', type: 'operator', accent: true },
  ],
  [
    { label: '(', value: '(', type: 'action' },
    { label: '1', value: '1', type: 'digit' },
    { label: '2', value: '2', type: 'digit' },
    { label: '3', value: '3', type: 'digit' },
    { label: '-', value: '-', type: 'operator', accent: true },
  ],
  [
    { label: ')', value: ')', type: 'action' },
    { label: '0', value: '0', type: 'digit' },
    { label: '.', value: '.', type: 'digit' },
    { label: '=', value: '=', type: 'action', accent: true },
    { label: '+', value: '+', type: 'operator', accent: true },
  ],
];

// Scientific Mode Keypad Layout: 6 columns x 7 rows
// Left 2 columns (Col 1-2): scientific functions
// Center 3 columns (Col 3-5): digits, constants, brackets, modals
// Right column (Col 6): operators + equals
export const scientificLayout: KeyConfig[][] = [
  [
    { label: 'sin', value: 'sin(', type: 'function' },
    { label: 'sin⁻¹', value: 'asin(', type: 'function' },
    { label: 'AC', value: 'AC', type: 'action' },
    { label: 'DEL', value: 'DEL', type: 'action' },
    { label: 'STAT', value: 'STAT', type: 'action' },
    { label: '^', value: '^', type: 'operator', accent: true },
  ],
  [
    { label: 'cos', value: 'cos(', type: 'function' },
    { label: 'cos⁻¹', value: 'acos(', type: 'function' },
    { label: '7', value: '7', type: 'digit' },
    { label: '8', value: '8', type: 'digit' },
    { label: '9', value: '9', type: 'digit' },
    { label: '!', value: '!', type: 'operator', accent: true },
  ],
  [
    { label: 'tan', value: 'tan(', type: 'function' },
    { label: 'tan⁻¹', value: 'atan(', type: 'function' },
    { label: '4', value: '4', type: 'digit' },
    { label: '5', value: '5', type: 'digit' },
    { label: '6', value: '6', type: 'digit' },
    { label: '÷', value: '÷', type: 'operator', accent: true },
  ],
  [
    { label: 'sinh', value: 'sinh(', type: 'function' },
    { label: 'cosh', value: 'cosh(', type: 'function' },
    { label: '1', value: '1', type: 'digit' },
    { label: '2', value: '2', type: 'digit' },
    { label: '3', value: '3', type: 'digit' },
    { label: '×', value: '×', type: 'operator', accent: true },
  ],
  [
    { label: 'tanh', value: 'tanh(', type: 'function' },
    { label: 'x²', value: '^2', type: 'function' }, // Appends exponent of 2
    { label: '0', value: '0', type: 'digit' },
    { label: '.', value: '.', type: 'digit' },
    { label: 'π', value: 'π', type: 'constant' },
    { label: '-', value: '-', type: 'operator', accent: true },
  ],
  [
    { label: 'sqrt', value: 'sqrt(', type: 'function' },
    { label: 'ln', value: 'ln(', type: 'function' },
    { label: 'e', value: 'e', type: 'constant' },
    { label: '(', value: '(', type: 'action' },
    { label: ')', value: ')', type: 'action' },
    { label: '+', value: '+', type: 'operator', accent: true },
  ],
  [
    { label: 'log', value: 'log(', type: 'function' },
    { label: 'x⁻¹', value: '^-1', type: 'function' }, // Bonus reciprocal helper
    { label: 'nPr', value: 'nPr', type: 'action' },
    { label: 'nCr', value: 'nCr', type: 'action' },
    { label: 'eˣ', value: 'e^', type: 'function' },   // Bonus exponential helper
    { label: '=', value: '=', type: 'action', accent: true },
  ],
];
