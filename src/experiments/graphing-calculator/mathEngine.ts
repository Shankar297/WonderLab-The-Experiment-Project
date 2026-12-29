export type ExpressionType = 'explicit' | 'implicit' | 'inequality' | 'points' | 'slider' | 'vertical_line' | 'invalid';

export interface EvaluatedPoint {
  x: number;
  y: number;
  label?: string;
}

export interface ParsedExpression {
  raw: string;
  type: ExpressionType;
  // For explicit functions y = f(x)
  fn?: (x: number, vars?: Record<string, number>) => number;
  // For vertical lines x = c
  xVal?: number;
  // For implicit curves F(x, y) = 0
  implicitFn?: (x: number, y: number, vars?: Record<string, number>) => number;
  // For inequalities
  inequalityFn?: (x: number, y: number, vars?: Record<string, number>) => boolean;
  inequalityOp?: '<' | '<=' | '>' | '>=';
  // For point lists (x1, y1), (x2, y2)...
  points?: EvaluatedPoint[];
  // For variable assignments (e.g. a = 5)
  sliderVar?: string;
  sliderVal?: number;
  error?: string;
}

// Tokenizer & Parser
type TokenType = 'NUMBER' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN' | 'COMMA' | 'COMPARE' | 'EQUALS' | 'EOF';

interface Token {
  type: TokenType;
  value: string;
}

const CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  PI: Math.PI,
  π: Math.PI,
  e: Math.E,
  E: Math.E,
  tau: Math.PI * 2,
  TAU: Math.PI * 2,
};

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  log2: Math.log2,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
  sign: Math.sign,
};

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const str = input.trim();

  while (i < str.length) {
    const ch = str[i];

    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < str.length && /[0-9.]/.test(str[i])) {
        numStr += str[i];
        i++;
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    if (/[a-zA-Z_π]/.test(ch)) {
      let ident = '';
      while (i < str.length && /[a-zA-Z0-9_π]/.test(str[i])) {
        ident += str[i];
        i++;
      }
      tokens.push({ type: 'IDENT', value: ident });
      continue;
    }

    if (ch === '<' || ch === '>') {
      if (i + 1 < str.length && str[i + 1] === '=') {
        tokens.push({ type: 'COMPARE', value: ch + '=' });
        i += 2;
      } else {
        tokens.push({ type: 'COMPARE', value: ch });
        i++;
      }
      continue;
    }

    if (ch === '=') {
      if (i + 1 < str.length && str[i + 1] === '=') {
        tokens.push({ type: 'EQUALS', value: '==' });
        i += 2;
      } else {
        tokens.push({ type: 'EQUALS', value: '=' });
        i++;
      }
      continue;
    }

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

    if (ch === ',') {
      tokens.push({ type: 'COMMA', value: ',' });
      i++;
      continue;
    }

    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }

    i++;
  }

  // Insert implicit multiplication: e.g., 3x, 5y, 2(x), (x)(y), x y
  const processed: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    processed.push(cur);
    if (k + 1 < tokens.length) {
      const next = tokens[k + 1];
      const isCurFactor = cur.type === 'NUMBER' || cur.type === 'IDENT' || cur.type === 'RPAREN';
      const isNextFactor = next.type === 'NUMBER' || (next.type === 'IDENT' && !FUNCTIONS[next.value]) || next.type === 'LPAREN';
      const isFunctionCall = cur.type === 'IDENT' && FUNCTIONS[cur.value] && next.type === 'LPAREN';

      if (isCurFactor && isNextFactor && !isFunctionCall) {
        processed.push({ type: 'OP', value: '*' });
      }
    }
  }

  processed.push({ type: 'EOF', value: '' });
  return processed;
}

// AST Nodes
type ASTNode =
  | { type: 'num'; val: number }
  | { type: 'var'; name: string }
  | { type: 'unary'; op: string; expr: ASTNode }
  | { type: 'binary'; op: string; left: ASTNode; right: ASTNode }
  | { type: 'call'; name: string; args: ASTNode[] };

class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token {
    return this.tokens[this.pos] || { type: 'EOF', value: '' };
  }

  private consume(expected?: string): Token {
    const cur = this.peek();
    if (expected && cur.value !== expected && cur.type !== expected) {
      throw new Error(`Expected "${expected}" but got "${cur.value}"`);
    }
    this.pos++;
    return cur;
  }

  parse(): ASTNode {
    const node = this.parseExpression();
    if (this.peek().type !== 'EOF') {
      throw new Error(`Unexpected token "${this.peek().value}"`);
    }
    return node;
  }

  private parseExpression(): ASTNode {
    return this.parseAddSub();
  }

  private parseAddSub(): ASTNode {
    let left = this.parseMulDiv();
    while (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      left = { type: 'binary', op, left, right };
    }
    return left;
  }

  private parseMulDiv(): ASTNode {
    let left = this.parsePower();
    while (this.peek().type === 'OP' && (this.peek().value === '*' || this.peek().value === '/' || this.peek().value === '%')) {
      const op = this.consume().value;
      const right = this.parsePower();
      left = { type: 'binary', op, left, right };
    }
    return left;
  }

  private parsePower(): ASTNode {
    const left = this.parseUnary();
    if (this.peek().type === 'OP' && this.peek().value === '^') {
      this.consume();
      const right = this.parsePower(); // Right-associative
      return { type: 'binary', op: '^', left, right };
    }
    return left;
  }

  private parseUnary(): ASTNode {
    if (this.peek().type === 'OP' && (this.peek().value === '+' || this.peek().value === '-')) {
      const op = this.consume().value;
      const expr = this.parseUnary();
      return { type: 'unary', op, expr };
    }
    return this.parsePrimary();
  }

  private parsePrimary(): ASTNode {
    const token = this.peek();

    if (token.type === 'NUMBER') {
      this.consume();
      return { type: 'num', val: parseFloat(token.value) };
    }

    if (token.type === 'IDENT') {
      const name = this.consume().value;
      if (this.peek().type === 'LPAREN' && FUNCTIONS[name]) {
        this.consume('(');
        const args: ASTNode[] = [];
        if (this.peek().value !== ')') {
          args.push(this.parseExpression());
          while (this.peek().type === 'COMMA') {
            this.consume(',');
            args.push(this.parseExpression());
          }
        }
        this.consume(')');
        return { type: 'call', name, args };
      }
      return { type: 'var', name };
    }

    if (token.type === 'LPAREN') {
      this.consume('(');
      const expr = this.parseExpression();
      this.consume(')');
      return expr;
    }

    throw new Error(`Unexpected token "${token.value}"`);
  }
}

function evaluateAST(ast: ASTNode, scope: Record<string, number>): number {
  switch (ast.type) {
    case 'num':
      return ast.val;
    case 'var': {
      if (ast.name in scope) return scope[ast.name];
      if (ast.name in CONSTANTS) return CONSTANTS[ast.name];
      return NaN;
    }
    case 'unary': {
      const val = evaluateAST(ast.expr, scope);
      return ast.op === '-' ? -val : val;
    }
    case 'binary': {
      const l = evaluateAST(ast.left, scope);
      const r = evaluateAST(ast.right, scope);
      switch (ast.op) {
        case '+': return l + r;
        case '-': return l - r;
        case '*': return l * r;
        case '/': return r === 0 ? NaN : l / r;
        case '^': return Math.pow(l, r);
        case '%': return l % r;
        default: return NaN;
      }
    }
    case 'call': {
      const fn = FUNCTIONS[ast.name];
      if (!fn) return NaN;
      const evaluatedArgs = ast.args.map((a) => evaluateAST(a, scope));
      return fn(...evaluatedArgs);
    }
  }
}

// Parse point lists like "(2,4),(4,6)", "(0,6)", "(2,9)"
function tryParsePoints(input: string): EvaluatedPoint[] | null {
  const trimmed = input.trim();
  const pointRegex = /^\s*(\(\s*[-+]?[0-9]*\.?[0-9]+\s*,\s*[-+]?[0-9]*\.?[0-9]+\s*\)\s*,?\s*)+$/;
  if (!pointRegex.test(trimmed)) return null;

  const points: EvaluatedPoint[] = [];
  const singlePointRegex = /\(\s*([-+]?[0-9]*\.?[0-9]+)\s*,\s*([-+]?[0-9]*\.?[0-9]+)\s*\)/g;
  let match: RegExpExecArray | null;

  while ((match = singlePointRegex.exec(trimmed)) !== null) {
    const x = parseFloat(match[1]);
    const y = parseFloat(match[2]);
    points.push({ x, y, label: `(${x}, ${y})` });
  }

  return points.length > 0 ? points : null;
}

// Master Expression Parser
export function parseExpression(rawInput: string): ParsedExpression {
  const clean = rawInput.trim();
  if (!clean) {
    return { raw: rawInput, type: 'invalid', error: 'Empty expression' };
  }

  try {
    // 1. Check for Point list: e.g. (2,4),(4,6)
    const points = tryParsePoints(clean);
    if (points) {
      return { raw: rawInput, type: 'points', points };
    }

    // 2. Check for Variable Slider: e.g. a = 4, k = 2.5
    const sliderMatch = clean.match(/^([a-zA-Z])\s*=\s*([-+]?[0-9]*\.?[0-9]+)$/);
    if (sliderMatch) {
      return {
        raw: rawInput,
        type: 'slider',
        sliderVar: sliderMatch[1],
        sliderVal: parseFloat(sliderMatch[2]),
      };
    }

    // 3. Check for Inequality: e.g. 3x + 5y + 2 > 0, y <= x^2, y > sin(x)
    const inequalityMatch = clean.match(/^(.*?)(<=|>=|<|>)(.*)$/);
    if (inequalityMatch) {
      const leftStr = inequalityMatch[1].trim();
      const op = inequalityMatch[2] as '<' | '<=' | '>' | '>=';
      const rightStr = inequalityMatch[3].trim();

      const leftTokens = tokenize(leftStr);
      const rightTokens = tokenize(rightStr);
      const leftAST = new Parser(leftTokens).parse();
      const rightAST = new Parser(rightTokens).parse();

      const inequalityFn = (x: number, y: number, vars: Record<string, number> = {}) => {
        const scope = { ...vars, x, y };
        const lVal = evaluateAST(leftAST, scope);
        const rVal = evaluateAST(rightAST, scope);
        if (isNaN(lVal) || isNaN(rVal)) return false;

        switch (op) {
          case '<': return lVal < rVal;
          case '<=': return lVal <= rVal;
          case '>': return lVal > rVal;
          case '>=': return lVal >= rVal;
        }
      };

      return {
        raw: rawInput,
        type: 'inequality',
        inequalityFn,
        inequalityOp: op,
      };
    }

    // 4. Check for Equations: e.g. 6x + 2y + 1 = 0, y = sin(x), f(x) = x^2, x^2 + y^2 = 25
    if (clean.includes('=')) {
      const [leftSide, rightSide] = clean.split('=').map((s) => s.trim());

      // Explicit form: y = f(x) or f(x) = ...
      if (leftSide === 'y' || leftSide.startsWith('f(x)')) {
        const tokens = tokenize(rightSide);
        const ast = new Parser(tokens).parse();
        const fn = (x: number, vars: Record<string, number> = {}) => {
          return evaluateAST(ast, { ...vars, x });
        };
        return { raw: rawInput, type: 'explicit', fn };
      }

      // Explicit form: ... = y
      if (rightSide === 'y') {
        const tokens = tokenize(leftSide);
        const ast = new Parser(tokens).parse();
        const fn = (x: number, vars: Record<string, number> = {}) => {
          return evaluateAST(ast, { ...vars, x });
        };
        return { raw: rawInput, type: 'explicit', fn };
      }

      // Implicit equation: Left(x, y) = Right(x, y) -> F(x,y) = Left - Right = 0
      const leftTokens = tokenize(leftSide);
      const rightTokens = tokenize(rightSide);
      const leftAST = new Parser(leftTokens).parse();
      const rightAST = new Parser(rightTokens).parse();

      const implicitFn = (x: number, y: number, vars: Record<string, number> = {}) => {
        const scope = { ...vars, x, y };
        const lVal = evaluateAST(leftAST, scope);
        const rVal = evaluateAST(rightAST, scope);
        return lVal - rVal;
      };

      // Check if analytically solvable for y (e.g. 3x+2y+4=5, 6x+2y+1=0)
      const d1 = implicitFn(0, 1, {}) - implicitFn(0, 0, {});
      const d2 = implicitFn(0, 2, {}) - implicitFn(0, 1, {});
      const d3 = implicitFn(3, 1, {}) - implicitFn(3, 0, {});
      const isLinearInY = Math.abs(d1 - d2) < 1e-6 && Math.abs(d1 - d3) < 1e-6 && Math.abs(d1) > 1e-9;

      if (isLinearInY) {
        const fn = (x: number, vars: Record<string, number> = {}) => {
          const dy = implicitFn(x, 1, vars) - implicitFn(x, 0, vars);
          if (Math.abs(dy) < 1e-9) return NaN;
          return -implicitFn(x, 0, vars) / dy;
        };
        return { raw: rawInput, type: 'explicit', fn, implicitFn };
      }

      // Check if vertical line (e.g. 2x - 6 = 0 or x = 3)
      const dx1 = implicitFn(1, 0, {}) - implicitFn(0, 0, {});
      const dx2 = implicitFn(2, 0, {}) - implicitFn(1, 0, {});
      const dyAny = Math.abs(implicitFn(0, 1, {}) - implicitFn(0, 0, {}));
      if (Math.abs(dx1 - dx2) < 1e-6 && Math.abs(dx1) > 1e-9 && dyAny < 1e-9) {
        const xVal = -implicitFn(0, 0, {}) / dx1;
        return { raw: rawInput, type: 'vertical_line', xVal, implicitFn };
      }

      return { raw: rawInput, type: 'implicit', implicitFn };
    }

    // 5. Default: Expression as explicit function y = f(x) (e.g. sin(x), x^2 + 2x - 3)
    const tokens = tokenize(clean);
    const ast = new Parser(tokens).parse();
    const fn = (x: number, vars: Record<string, number> = {}) => {
      return evaluateAST(ast, { ...vars, x });
    };

    return { raw: rawInput, type: 'explicit', fn };
  } catch (err: any) {
    return {
      raw: rawInput,
      type: 'invalid',
      error: err.message || 'Syntax Error',
    };
  }
}
