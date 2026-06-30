export interface Token {
  type: 'NUMBER' | 'OPERATOR' | 'FUNCTION' | 'LPAREN' | 'RPAREN' | 'CONSTANT' | 'UNARY_OP';
  value: string;
}

export const tokenize = (expr: string): Token[] => {
  // Normalize symbols
  const normalized = expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'π')
    .trim();

  const tokens: Token[] = [];
  let i = 0;

  const isDigit = (ch: string) => /[0-9]/.test(ch);

  while (i < normalized.length) {
    const ch = normalized[i];

    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      i++;
      continue;
    }

    // Number parsing: matches digits with optional decimal point
    if (isDigit(ch) || (ch === '.' && i + 1 < normalized.length && isDigit(normalized[i + 1]))) {
      let numStr = '';
      let hasDot = false;
      while (i < normalized.length) {
        const currCh = normalized[i];
        if (isDigit(currCh)) {
          numStr += currCh;
        } else if (currCh === '.') {
          if (hasDot) break; // multiple decimals in one number is invalid, stop parsing here
          hasDot = true;
          numStr += currCh;
        } else {
          break;
        }
        i++;
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    // Functions: Check longest matches first to prevent prefix issues (e.g. sinh matches before sin)
    const funcs = ['asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'sqrt', 'ln', 'log'];
    let foundFunc = false;
    for (const f of funcs) {
      if (normalized.startsWith(f, i)) {
        tokens.push({ type: 'FUNCTION', value: f });
        i += f.length;
        foundFunc = true;
        break;
      }
    }
    if (foundFunc) continue;

    // Constants
    if (ch === 'π') {
      tokens.push({ type: 'CONSTANT', value: 'π' });
      i++;
      continue;
    }
    if (ch === 'e') {
      tokens.push({ type: 'CONSTANT', value: 'e' });
      i++;
      continue;
    }

    // Parentheses
    if (ch === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    // Operators
    if (['+', '-', '*', '/', '^', '!'].includes(ch)) {
      tokens.push({ type: 'OPERATOR', value: ch });
      i++;
      continue;
    }

    // Advance on unknown character to prevent infinite loops
    i++;
  }

  // Insert Implicit Multiplications:
  // e.g. 2π -> 2 * π, (2)(3) -> (2) * (3), 5sin(30) -> 5 * sin(30), 5!sin(30) -> 5! * sin(30)
  const processedTokens: Token[] = [];
  for (let idx = 0; idx < tokens.length; idx++) {
    const curr = tokens[idx];
    if (idx > 0) {
      const prev = processedTokens[processedTokens.length - 1];

      const isPrevOperand = 
        prev.type === 'NUMBER' || 
        prev.type === 'CONSTANT' || 
        prev.type === 'RPAREN' || 
        (prev.type === 'OPERATOR' && prev.value === '!');
      
      const isCurrOperand = 
        curr.type === 'CONSTANT' || 
        curr.type === 'FUNCTION' || 
        curr.type === 'LPAREN';

      const isRparenThenNumber = prev.type === 'RPAREN' && curr.type === 'NUMBER';

      if ((isPrevOperand && isCurrOperand) || isRparenThenNumber) {
        processedTokens.push({ type: 'OPERATOR', value: '*' });
      }
    }
    processedTokens.push(curr);
  }

  // Identify Unary Operators (specifically unary minus)
  const finalTokens: Token[] = [];
  for (let idx = 0; idx < processedTokens.length; idx++) {
    const curr = processedTokens[idx];
    if (curr.type === 'OPERATOR' && curr.value === '-') {
      const prev = idx > 0 ? finalTokens[finalTokens.length - 1] : null;
      const isUnary = !prev || prev.type === 'OPERATOR' || prev.type === 'LPAREN' || prev.type === 'FUNCTION';
      if (isUnary) {
        finalTokens.push({ type: 'UNARY_OP', value: '-' });
        continue;
      }
    }
    finalTokens.push(curr);
  }

  return finalTokens;
};

export const shuntingYard = (tokens: Token[]): Token[] => {
  const outputQueue: Token[] = [];
  const operatorStack: Token[] = [];

  const precedence: Record<string, number> = {
    '+': 1,
    '-': 1,
    '*': 2,
    '/': 2,
    '^': 3,
    'u-': 4, // internal representation of unary minus
    '!': 5,  // postfix factorial
  };

  const associativity: Record<string, 'LEFT' | 'RIGHT'> = {
    '+': 'LEFT',
    '-': 'LEFT',
    '*': 'LEFT',
    '/': 'LEFT',
    '^': 'RIGHT',
    'u-': 'RIGHT',
    '!': 'LEFT',
  };

  for (const token of tokens) {
    if (token.type === 'NUMBER' || token.type === 'CONSTANT') {
      outputQueue.push(token);
    } else if (token.type === 'FUNCTION') {
      operatorStack.push(token);
    } else if (token.type === 'OPERATOR' || token.type === 'UNARY_OP') {
      const val = token.type === 'UNARY_OP' ? 'u-' : token.value;

      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'LPAREN') break;

        const topVal = top.type === 'UNARY_OP' ? 'u-' : top.type === 'FUNCTION' ? 'fn' : top.value;
        const topPrec = topVal === 'fn' ? 6 : precedence[topVal] || 0;
        const currPrec = precedence[val] || 0;

        if (
          topPrec > currPrec ||
          (topPrec === currPrec && associativity[val] === 'LEFT')
        ) {
          outputQueue.push(operatorStack.pop()!);
        } else {
          break;
        }
      }
      operatorStack.push(token);
    } else if (token.type === 'LPAREN') {
      operatorStack.push(token);
    } else if (token.type === 'RPAREN') {
      let foundLparen = false;
      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'LPAREN') {
          operatorStack.pop();
          foundLparen = true;
          break;
        } else {
          outputQueue.push(operatorStack.pop()!);
        }
      }
      if (!foundLparen) {
        throw new Error('Mismatched brackets');
      }
      // If the top of the stack is a function, pop it to output queue
      if (
        operatorStack.length > 0 &&
        operatorStack[operatorStack.length - 1].type === 'FUNCTION'
      ) {
        outputQueue.push(operatorStack.pop()!);
      }
    }
  }

  while (operatorStack.length > 0) {
    const top = operatorStack[operatorStack.length - 1];
    if (top.type === 'LPAREN' || top.type === 'RPAREN') {
      throw new Error('Mismatched brackets');
    }
    outputQueue.push(operatorStack.pop()!);
  }

  return outputQueue;
};

export const evaluateRPN = (rpn: Token[]): number => {
  const stack: number[] = [];

  const factorial = (n: number): number => {
    if (n < 0 || !Number.isInteger(n)) {
      throw new Error('Factorial of negative or non-integer');
    }
    if (n > 170) {
      throw new Error('Overflow'); // double precision limit is 170!
    }
    if (n === 0 || n === 1) return 1;
    let res = 1;
    for (let j = 2; j <= n; j++) {
      res *= j;
    }
    return res;
  };

  for (const token of rpn) {
    if (token.type === 'NUMBER') {
      const val = parseFloat(token.value);
      if (isNaN(val)) throw new Error('Invalid number');
      stack.push(val);
    } else if (token.type === 'CONSTANT') {
      if (token.value === 'π') stack.push(Math.PI);
      else if (token.value === 'e') stack.push(Math.E);
      else throw new Error('Unknown constant');
    } else if (token.type === 'UNARY_OP') {
      if (stack.length < 1) throw new Error('Malformed expression');
      const val = stack.pop()!;
      if (token.value === '-') {
        stack.push(-val);
      } else {
        throw new Error('Unknown unary operator');
      }
    } else if (token.type === 'FUNCTION') {
      if (stack.length < 1) throw new Error('Malformed expression');
      const val = stack.pop()!;
      let result = 0;
      switch (token.value) {
        case 'sin':
          result = Math.sin(val * Math.PI / 180);
          if (Math.abs(result) < 1e-14) result = 0;
          break;
        case 'cos':
          result = Math.cos(val * Math.PI / 180);
          if (Math.abs(result) < 1e-14) result = 0;
          break;
        case 'tan': {
          const modVal = val % 180;
          if (Math.abs(Math.abs(modVal) - 90) < 1e-9) {
            throw new Error('Undefined tan(90)');
          }
          result = Math.tan(val * Math.PI / 180);
          if (Math.abs(result) < 1e-14) result = 0;
          break;
        }
        case 'asin':
          if (val < -1 || val > 1) throw new Error('asin out of range');
          result = (Math.asin(val) * 180) / Math.PI;
          break;
        case 'acos':
          if (val < -1 || val > 1) throw new Error('acos out of range');
          result = (Math.acos(val) * 180) / Math.PI;
          break;
        case 'atan':
          result = (Math.atan(val) * 180) / Math.PI;
          break;
        case 'sinh':
          result = Math.sinh(val);
          break;
        case 'cosh':
          result = Math.cosh(val);
          break;
        case 'tanh':
          result = Math.tanh(val);
          break;
        case 'sqrt':
          if (val < 0) throw new Error('sqrt of negative');
          result = Math.sqrt(val);
          break;
        case 'ln':
          if (val <= 0) throw new Error('ln of negative or zero');
          result = Math.log(val);
          break;
        case 'log':
          if (val <= 0) throw new Error('log of negative or zero');
          result = Math.log10(val);
          break;
        default:
          throw new Error('Unknown function');
      }
      stack.push(result);
    } else if (token.type === 'OPERATOR') {
      if (token.value === '!') {
        if (stack.length < 1) throw new Error('Malformed expression');
        const val = stack.pop()!;
        stack.push(factorial(val));
        continue;
      }

      if (stack.length < 2) throw new Error('Malformed expression');
      const b = stack.pop()!;
      const a = stack.pop()!;
      let result = 0;

      switch (token.value) {
        case '+':
          result = a + b;
          break;
        case '-':
          result = a - b;
          break;
        case '*':
          result = a * b;
          break;
        case '/':
          if (b === 0) throw new Error('Division by zero');
          result = a / b;
          break;
        case '^':
          result = Math.pow(a, b);
          break;
        default:
          throw new Error('Unknown operator');
      }
      stack.push(result);
    }
  }

  if (stack.length !== 1) {
    throw new Error('Malformed expression');
  }

  const finalVal = stack[0];
  if (isNaN(finalVal) || !isFinite(finalVal)) {
    throw new Error('Arithmetic error');
  }

  // Float cleanup: 10 significant figures to prevent binary float noise
  return Number(finalVal.toPrecision(10));
};

export const evaluate = (expr: string): string => {
  const trimmed = expr.trim();
  if (!trimmed || trimmed === '0') return '0';
  try {
    const tokens = tokenize(trimmed);
    const rpn = shuntingYard(tokens);
    const result = evaluateRPN(rpn);
    return result.toString();
  } catch {
    return 'Error';
  }
};

export const evaluateLive = (expr: string): string => {
  let cleanExpr = expr.trim();
  if (!cleanExpr || cleanExpr === '0') return '';

  // If it's just a number, do not show live preview
  if (/^[0-9.]*$/.test(cleanExpr)) return '';

  // Try evaluating as-is
  try {
    const res = evaluate(cleanExpr);
    if (res !== 'Error') return res;
  } catch {}

  // If it fails, try to repair it for live preview:
  // 1. Remove trailing operators (except !)
  while (cleanExpr.length > 0 && ['+', '-', '*', '/', '^'].includes(cleanExpr[cleanExpr.length - 1])) {
    cleanExpr = cleanExpr.slice(0, -1).trim();
  }

  // If now it's just a number or empty, don't show preview
  if (!cleanExpr || /^[0-9.]*$/.test(cleanExpr)) return '';

  // 2. Count unclosed parentheses and append them
  let openParens = 0;
  for (let idx = 0; idx < cleanExpr.length; idx++) {
    const char = cleanExpr[idx];
    if (char === '(') openParens++;
    if (char === ')') openParens--;
  }
  if (openParens > 0) {
    cleanExpr += ')'.repeat(openParens);
  }

  try {
    const res = evaluate(cleanExpr);
    if (res !== 'Error') return res;
  } catch {}

  return '';
};

export const deleteLastToken = (expr: string): string => {
  const functions = [
    'asin(', 'acos(', 'atan(',
    'sinh(', 'cosh(', 'tanh(',
    'sin(', 'cos(', 'tan(',
    'sqrt(', 'ln(', 'log(',
  ];
  for (const fn of functions) {
    if (expr.endsWith(fn)) {
      return expr.slice(0, -fn.length);
    }
  }
  // Delete one character otherwise
  return expr.slice(0, -1);
};
