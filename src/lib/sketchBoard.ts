import rough from 'roughjs';
import type { Options } from 'roughjs/bin/core';

export const BOARD_WIDTH = 1000;
export const BOARD_HEIGHT = 520;

export type SketchFillStyle = 'hachure' | 'solid' | 'zigzag' | 'cross-hatch' | 'dots';
export type SketchFontStyle = 'sketch' | 'sans' | 'serif' | 'mono';
export type SketchTextAlign = 'left' | 'center' | 'right';
export type SketchPointLabelPos =
  | 'above'
  | 'below'
  | 'left'
  | 'right'
  | 'above-left'
  | 'above-right'
  | 'below-left'
  | 'below-right';

export interface SketchRectElement {
  type: 'rect';
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  fill?: string;
  fillStyle?: SketchFillStyle;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface SketchEllipseElement {
  type: 'ellipse';
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  fill?: string;
  fillStyle?: SketchFillStyle;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface SketchDiamondElement {
  type: 'diamond';
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  color?: string;
  fill?: string;
  fillStyle?: SketchFillStyle;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface SketchLineElement {
  type: 'line';
  points: [number, number][];
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface SketchArrowElement {
  type: 'arrow';
  from: [number, number];
  to: [number, number];
  label?: string;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  doubleHead?: boolean;
}

export interface SketchCurveElement {
  type: 'curve';
  points: [number, number][];
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
}

export interface SketchAxesElement {
  type: 'axes';
  x: number;
  y: number;
  w: number;
  h: number;
  xLabel?: string;
  yLabel?: string;
  grid: boolean;
  color?: string;
}

export interface SketchTextElement {
  type: 'text';
  x: number;
  y: number;
  text: string;
  size: number;
  color?: string;
  align: SketchTextAlign;
  font: SketchFontStyle;
  maxWidth?: number;
  lineHeight: number;
}

export interface SketchPlotPoint {
  x: number;
  label?: string;
  color?: string;
  r?: number;
  labelPos?: SketchPointLabelPos;
  labelOffset?: [number, number];
  font?: SketchFontStyle;
  size?: number;
}

export interface SketchPlotSecant {
  x1: number;
  x2: number;
  color?: string;
  dashed?: boolean;
  extend?: number;
  strokeWidth?: number;
  label?: string;
}

export interface SketchPlotTangent {
  x: number;
  span?: number;
  color?: string;
  dashed?: boolean;
  strokeWidth?: number;
  label?: string;
  labelOffset?: [number, number];
}

export interface SketchPlotSlopeTriangle {
  x: number;
  dx: number;
  color?: string;
  xLabel?: string;
  yLabel?: string;
}

export interface SketchPlotArrow {
  fromX: number;
  toX: number;
  dy?: number;
  label?: string;
  color?: string;
}

export interface SketchPlotElement {
  type: 'plot';
  x: number;
  y: number;
  w: number;
  h: number;
  expr: string;
  domain: [number, number];
  range?: [number, number];
  axes: boolean;
  grid: boolean;
  xLabel?: string;
  yLabel?: string;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  points: SketchPlotPoint[];
  secants: SketchPlotSecant[];
  tangents: SketchPlotTangent[];
  slopeTriangle?: SketchPlotSlopeTriangle;
  arrows: SketchPlotArrow[];
}

export interface SketchCardElement {
  type: 'card';
  x: number;
  y: number;
  w: number;
  h: number;
  badge?: string;
  title?: string;
  body?: string;
  formula?: string;
  color?: string;
  fill?: string;
  fillStyle?: SketchFillStyle;
  font: SketchFontStyle;
  size: number;
}

export interface SketchFormulaElement {
  type: 'formula';
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  formula: string;
  caption?: string;
  color?: string;
  fill?: string;
}

export interface SketchListElement {
  type: 'list';
  x: number;
  y: number;
  w: number;
  title?: string;
  items: string[];
  ordered: boolean;
  size: number;
  color?: string;
  font: SketchFontStyle;
}

export type NormalizedSketchElement =
  | SketchRectElement
  | SketchEllipseElement
  | SketchDiamondElement
  | SketchLineElement
  | SketchArrowElement
  | SketchCurveElement
  | SketchAxesElement
  | SketchTextElement
  | SketchPlotElement
  | SketchCardElement
  | SketchFormulaElement
  | SketchListElement;

export interface NormalizedSketchSlide {
  title: string;
  subtitle: string;
  discipline: string;
  background: string;
  roughness: number;
  elements: NormalizedSketchElement[];
}

export interface RenderedSketchPath {
  key: string;
  d: string;
  stroke: string;
  strokeWidth: number;
  fill: string;
  dashed?: boolean;
  opacity?: number;
}

export interface RenderedSketchLabel {
  key: string;
  x: number;
  y: number;
  text: string;
  size: number;
  color: string;
  align: SketchTextAlign;
  font: SketchFontStyle;
  backdrop?: boolean;
  bold?: boolean;
}

export interface CompiledSketchSlide {
  paths: RenderedSketchPath[];
  labels: RenderedSketchLabel[];
}

const COLOR_ALIASES: Record<string, string> = {
  ink: '#111827',
  noir: '#111827',
  black: '#111827',
  blue: '#1D4ED8',
  bleu: '#1D4ED8',
  red: '#DC2626',
  rouge: '#DC2626',
  green: '#059669',
  vert: '#059669',
  emerald: '#059669',
  amber: '#D97706',
  ambre: '#D97706',
  orange: '#D97706',
  gray: '#71717A',
  gris: '#71717A',
  slate: '#64748B',
  white: '#FFFFFF',
  blanc: '#FFFFFF',
  'soft-blue': '#DBEAFE',
  'soft-amber': '#FEF3C7',
  'soft-green': '#D1FAE5',
  'soft-red': '#FEE2E2',
  'soft-gray': '#F4F4F5',
};

export function resolveSketchColor(value: unknown, fallback = '#111827'): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  return COLOR_ALIASES[trimmed.toLowerCase()] ?? trimmed;
}

function isFiniteNum(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function parsePointTuple(value: unknown): [number, number] | null {
  if (!Array.isArray(value) || value.length < 2) return null;
  if (!isFiniteNum(value[0]) || !isFiniteNum(value[1])) return null;
  return [value[0], value[1]];
}

function parsePointsArray(value: unknown): [number, number][] | null {
  if (!Array.isArray(value) || value.length < 2) return null;
  const parsed: [number, number][] = [];
  for (const item of value) {
    const pt = parsePointTuple(item);
    if (!pt) return null;
    parsed.push(pt);
  }
  return parsed;
}

function parseFillStyle(value: unknown): SketchFillStyle {
  if (
    value === 'hachure' ||
    value === 'solid' ||
    value === 'zigzag' ||
    value === 'cross-hatch' ||
    value === 'dots'
  ) {
    return value;
  }
  return 'hachure';
}

function parseFontStyle(value: unknown, fallback: SketchFontStyle = 'sketch'): SketchFontStyle {
  if (value === 'sketch' || value === 'sans' || value === 'serif' || value === 'mono') {
    return value;
  }
  return fallback;
}

// ---------------------------------------------------------------------------
// Safe Mathematical Expression Evaluator (Recursive Descent, no eval)
// ---------------------------------------------------------------------------

type MathToken =
  | { kind: 'num'; value: number }
  | { kind: 'ident'; value: string }
  | { kind: 'op'; value: '+' | '-' | '*' | '/' | '^' }
  | { kind: 'lparen' }
  | { kind: 'rparen' };

const MATH_FUNCTIONS: Record<string, (v: number) => number> = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  exp: Math.exp,
  ln: Math.log,
  log: Math.log10,
  floor: Math.floor,
  ceil: Math.ceil,
  round: Math.round,
};

function tokenizeMathExpr(raw: string): MathToken[] {
  const s = raw.replace(/−/g, '-').replace(/×/g, '*').trim();
  const tokens: MathToken[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dotCount += 1;
        if (dotCount > 1) throw new Error(`Nombre invalide près de "${s.slice(i - 2, i + 4)}"`);
        numStr += s[i];
        i += 1;
      }
      const val = Number(numStr);
      if (!Number.isFinite(val)) throw new Error(`Nombre invalide "${numStr}"`);
      tokens.push({ kind: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        id += s[i];
        i += 1;
      }
      tokens.push({ kind: 'ident', value: id.toLowerCase() });
      continue;
    }
    if (ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '^') {
      tokens.push({ kind: 'op', value: ch });
      i += 1;
      continue;
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen' });
      i += 1;
      continue;
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen' });
      i += 1;
      continue;
    }
    throw new Error(`Caractère non supporté "${ch}" dans l’expression.`);
  }

  // Insert implicit multiplication tokens (e.g., 2x, 0.5(x-1), (x+1)(x-1), 2sin(x))
  const out: MathToken[] = [];
  for (let k = 0; k < tokens.length; k += 1) {
    const curr = tokens[k];
    const prev = out[out.length - 1];
    if (prev) {
      const prevEndsAtom =
        prev.kind === 'num' ||
        prev.kind === 'rparen' ||
        (prev.kind === 'ident' && !(prev.value in MATH_FUNCTIONS));
      const currStartsAtom =
        curr.kind === 'num' || curr.kind === 'ident' || curr.kind === 'lparen';
      if (prevEndsAtom && currStartsAtom) {
        out.push({ kind: 'op', value: '*' });
      }
    }
    out.push(curr);
  }
  return out;
}

export function evaluateMathExpr(expr: string, x: number): number {
  const tokens = tokenizeMathExpr(expr);
  if (tokens.length === 0) {
    throw new Error('Expression mathématique vide.');
  }
  let pos = 0;

  const peek = (): MathToken | undefined => tokens[pos];
  const consume = (): MathToken => {
    const t = tokens[pos];
    pos += 1;
    return t;
  };

  function parseExpression(): number {
    let val = parseTerm();
    while (true) {
      const t = peek();
      if (t && t.kind === 'op' && (t.value === '+' || t.value === '-')) {
        consume();
        const rhs = parseTerm();
        val = t.value === '+' ? val + rhs : val - rhs;
      } else {
        break;
      }
    }
    return val;
  }

  function parseTerm(): number {
    let val = parseUnary();
    while (true) {
      const t = peek();
      if (t && t.kind === 'op' && (t.value === '*' || t.value === '/')) {
        consume();
        const rhs = parseUnary();
        val = t.value === '*' ? val * rhs : val / rhs;
      } else {
        break;
      }
    }
    return val;
  }

  function parseUnary(): number {
    const t = peek();
    if (t && t.kind === 'op' && (t.value === '+' || t.value === '-')) {
      consume();
      const val = parseUnary();
      return t.value === '-' ? -val : val;
    }
    return parsePower();
  }

  function parsePower(): number {
    const base = parsePrimary();
    const t = peek();
    if (t && t.kind === 'op' && t.value === '^') {
      consume();
      const exp = parseUnary();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parsePrimary(): number {
    const t = peek();
    if (!t) {
      throw new Error('Fin inattendue de l’expression.');
    }
    if (t.kind === 'num') {
      consume();
      return t.value;
    }
    if (t.kind === 'lparen') {
      consume();
      const inner = parseExpression();
      const closing = peek();
      if (!closing || closing.kind !== 'rparen') {
        throw new Error('Parenthèse fermante ")" manquante.');
      }
      consume();
      return inner;
    }
    if (t.kind === 'ident') {
      consume();
      if (t.value === 'x') return x;
      if (t.value === 'pi') return Math.PI;
      if (t.value === 'e') return Math.E;
      const fn = MATH_FUNCTIONS[t.value];
      if (fn) {
        const next = peek();
        if (!next || next.kind !== 'lparen') {
          throw new Error(`La fonction "${t.value}" attend des parenthèses.`);
        }
        consume();
        const arg = parseExpression();
        const closing = peek();
        if (!closing || closing.kind !== 'rparen') {
          throw new Error(`Parenthèse fermante ")" manquante après ${t.value}(...).`);
        }
        consume();
        return fn(arg);
      }
      throw new Error(`Identifiant mathématique "${t.value}" inconnu.`);
    }
    throw new Error('Jeton mathématique inattendu.');
  }

  const result = parseExpression();
  if (pos < tokens.length) {
    throw new Error('Syntaxe invalide en fin d’expression.');
  }
  return result;
}

export function validateMathExpr(expr: string, sampleX = 1): string | null {
  try {
    const v = evaluateMathExpr(expr, sampleX);
    if (Number.isNaN(v)) {
      return `Expression non évaluable en x = ${sampleX}.`;
    }
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : 'Expression mathématique invalide.';
  }
}

// ---------------------------------------------------------------------------
// Text Wrapping Helper
// ---------------------------------------------------------------------------

export function wrapTextLines(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: SketchFontStyle = 'sans'
): string[] {
  const charFactor = font === 'sketch' ? 0.56 : font === 'mono' ? 0.6 : 0.51;
  const maxChars = Math.max(8, Math.floor(maxWidth / (fontSize * charFactor)));
  const rawLines = text.split(/\r?\n/);
  const wrapped: string[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      wrapped.push('');
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current = `${current} ${word}`;
      } else {
        wrapped.push(current);
        current = word;
      }
    }
    if (current) {
      wrapped.push(current);
    }
  }

  return wrapped;
}

// ---------------------------------------------------------------------------
// JSON Parser & Validator
// ---------------------------------------------------------------------------

export function parseSketchBoardJson(
  rawJson: string
): { ok: true; spec: NormalizedSketchSlide } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(rawJson);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Syntaxe JSON invalide.';
    return { ok: false, error: `JSON invalide : ${msg}` };
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ok: false,
      error: 'La racine du JSON doit être un objet contenant un tableau "elements".',
    };
  }

  const root = raw as Record<string, unknown>;
  if (!Array.isArray(root.elements)) {
    return {
      ok: false,
      error: 'Propriété manquante : "elements" doit être un tableau d’éléments.',
    };
  }

  const title =
    typeof root.title === 'string' && root.title.trim()
      ? root.title.trim()
      : 'Planche sans titre';
  const subtitle = typeof root.subtitle === 'string' ? root.subtitle.trim() : '';
  const discipline =
    typeof root.discipline === 'string' && root.discipline.trim()
      ? root.discipline.trim()
      : 'Planche';
  const background = resolveSketchColor(root.background, '#FFFFFF');
  const roughness = isFiniteNum(root.roughness)
    ? Math.min(3, Math.max(0, root.roughness))
    : 1.3;

  const elements: NormalizedSketchElement[] = [];

  for (let i = 0; i < root.elements.length; i += 1) {
    const item = root.elements[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      return {
        ok: false,
        error: `Élément #${i + 1} invalide : chaque élément doit être un objet.`,
      };
    }

    const el = item as Record<string, unknown>;
    const rawType = typeof el.type === 'string' ? el.type.trim().toLowerCase() : '';
    const color = el.color !== undefined ? resolveSketchColor(el.color) : undefined;
    const fill = el.fill !== undefined ? resolveSketchColor(el.fill) : undefined;
    const fillStyle = parseFillStyle(el.fillStyle);
    const strokeWidth = isFiniteNum(el.strokeWidth)
      ? Math.min(10, Math.max(0.5, el.strokeWidth))
      : undefined;
    const dashed = Boolean(el.dashed);
    const label = typeof el.label === 'string' ? el.label : undefined;

    if (rawType === 'rect' || rawType === 'rectangle') {
      if (!isFiniteNum(el.x) || !isFiniteNum(el.y) || !isFiniteNum(el.w) || !isFiniteNum(el.h)) {
        return {
          ok: false,
          error: `Élément #${i + 1} (rect) : "x", "y", "w" et "h" numériques requis.`,
        };
      }
      elements.push({
        type: 'rect',
        x: el.x,
        y: el.y,
        w: el.w,
        h: el.h,
        label,
        color,
        fill,
        fillStyle,
        strokeWidth,
        dashed,
      });
      continue;
    }

    if (rawType === 'ellipse' || rawType === 'circle') {
      let x: number | undefined;
      let y: number | undefined;
      let w: number | undefined;
      let h: number | undefined;

      if (isFiniteNum(el.cx) && isFiniteNum(el.cy)) {
        const rx = isFiniteNum(el.rx) ? el.rx : isFiniteNum(el.r) ? el.r : undefined;
        const ry = isFiniteNum(el.ry) ? el.ry : isFiniteNum(el.r) ? el.r : undefined;
        if (rx !== undefined && ry !== undefined) {
          x = el.cx - rx;
          y = el.cy - ry;
          w = rx * 2;
          h = ry * 2;
        }
      } else if (
        isFiniteNum(el.x) &&
        isFiniteNum(el.y) &&
        isFiniteNum(el.w) &&
        isFiniteNum(el.h)
      ) {
        x = el.x;
        y = el.y;
        w = el.w;
        h = el.h;
      }

      if (x === undefined || y === undefined || w === undefined || h === undefined) {
        return {
          ok: false,
          error: `Élément #${i + 1} (ellipse) : fournissez "x, y, w, h" ou "cx, cy, r".`,
        };
      }

      elements.push({
        type: 'ellipse',
        x,
        y,
        w,
        h,
        label,
        color,
        fill,
        fillStyle,
        strokeWidth,
        dashed,
      });
      continue;
    }

    if (rawType === 'diamond') {
      if (!isFiniteNum(el.x) || !isFiniteNum(el.y) || !isFiniteNum(el.w) || !isFiniteNum(el.h)) {
        return {
          ok: false,
          error: `Élément #${i + 1} (diamond) : "x", "y", "w" et "h" numériques requis.`,
        };
      }
      elements.push({
        type: 'diamond',
        x: el.x,
        y: el.y,
        w: el.w,
        h: el.h,
        label,
        color,
        fill,
        fillStyle,
        strokeWidth,
        dashed,
      });
      continue;
    }

    if (rawType === 'line') {
      let points = parsePointsArray(el.points);
      if (
        !points &&
        isFiniteNum(el.x1) &&
        isFiniteNum(el.y1) &&
        isFiniteNum(el.x2) &&
        isFiniteNum(el.y2)
      ) {
        points = [
          [el.x1, el.y1],
          [el.x2, el.y2],
        ];
      }
      if (!points) {
        return {
          ok: false,
          error: `Élément #${i + 1} (line) : fournissez "points: [[x1,y1],[x2,y2]]" ou "x1, y1, x2, y2".`,
        };
      }
      elements.push({
        type: 'line',
        points,
        color,
        strokeWidth,
        dashed,
      });
      continue;
    }

    if (rawType === 'arrow') {
      let from = parsePointTuple(el.from);
      let to = parsePointTuple(el.to);

      if ((!from || !to) && Array.isArray(el.points) && el.points.length >= 2) {
        from = parsePointTuple(el.points[0]);
        to = parsePointTuple(el.points[el.points.length - 1]);
      }
      if (
        (!from || !to) &&
        isFiniteNum(el.x1) &&
        isFiniteNum(el.y1) &&
        isFiniteNum(el.x2) &&
        isFiniteNum(el.y2)
      ) {
        from = [el.x1, el.y1];
        to = [el.x2, el.y2];
      }

      if (!from || !to) {
        return {
          ok: false,
          error: `Élément #${i + 1} (arrow) : fournissez "from: [x,y]" et "to: [x,y]".`,
        };
      }

      elements.push({
        type: 'arrow',
        from,
        to,
        label,
        color,
        strokeWidth,
        dashed,
        doubleHead: Boolean(el.doubleHead),
      });
      continue;
    }

    if (rawType === 'curve') {
      const points = parsePointsArray(el.points);
      if (!points) {
        return {
          ok: false,
          error: `Élément #${i + 1} (curve) : "points" doit contenir au moins 2 coordonnées [x, y].`,
        };
      }
      elements.push({
        type: 'curve',
        points,
        color,
        strokeWidth,
        dashed,
      });
      continue;
    }

    if (rawType === 'axes') {
      elements.push({
        type: 'axes',
        x: isFiniteNum(el.x) ? el.x : 100,
        y: isFiniteNum(el.y) ? el.y : 65,
        w: isFiniteNum(el.w) ? el.w : 800,
        h: isFiniteNum(el.h) ? el.h : 390,
        xLabel: typeof el.xLabel === 'string' ? el.xLabel : 'x',
        yLabel: typeof el.yLabel === 'string' ? el.yLabel : 'y',
        grid: el.grid === undefined ? true : Boolean(el.grid),
        color,
      });
      continue;
    }

    if (rawType === 'text') {
      if (!isFiniteNum(el.x) || !isFiniteNum(el.y) || typeof el.text !== 'string') {
        return {
          ok: false,
          error: `Élément #${i + 1} (text) : "x", "y" et "text" requis.`,
        };
      }
      const align: SketchTextAlign =
        el.align === 'center' || el.align === 'right' ? el.align : 'left';
      const font = parseFontStyle(el.font, 'sketch');
      elements.push({
        type: 'text',
        x: el.x,
        y: el.y,
        text: el.text,
        size: isFiniteNum(el.size) ? Math.min(48, Math.max(11, el.size)) : 20,
        color,
        align,
        font,
        maxWidth: isFiniteNum(el.maxWidth) && el.maxWidth >= 60 ? el.maxWidth : undefined,
        lineHeight: isFiniteNum(el.lineHeight)
          ? Math.min(2.2, Math.max(1, el.lineHeight))
          : 1.38,
      });
      continue;
    }

    if (rawType === 'plot' || rawType === 'graph') {
      if (typeof el.expr !== 'string' || !el.expr.trim()) {
        return {
          ok: false,
          error: `Élément #${i + 1} (plot) : propriété "expr" (ex: "0.15 * x^2 + 0.5") requise.`,
        };
      }
      const domainTuple = parsePointTuple(el.domain) ?? [0, 6];
      if (domainTuple[1] <= domainTuple[0]) {
        return {
          ok: false,
          error: `Élément #${i + 1} (plot) : "domain" doit avoir xMin < xMax.`,
        };
      }
      const exprErr = validateMathExpr(el.expr, (domainTuple[0] + domainTuple[1]) / 2);
      if (exprErr) {
        return {
          ok: false,
          error: `Élément #${i + 1} (plot) : ${exprErr}`,
        };
      }

      const rangeTuple = parsePointTuple(el.range);
      if (rangeTuple && rangeTuple[1] <= rangeTuple[0]) {
        return {
          ok: false,
          error: `Élément #${i + 1} (plot) : "range" doit avoir yMin < yMax.`,
        };
      }

      const points: SketchPlotPoint[] = [];
      if (Array.isArray(el.points)) {
        for (const pRaw of el.points) {
          if (!pRaw || typeof pRaw !== 'object') continue;
          const p = pRaw as Record<string, unknown>;
          if (!isFiniteNum(p.x)) {
            return {
              ok: false,
              error: `Élément #${i + 1} (plot.points) : chaque point doit avoir un "x" numérique.`,
            };
          }
          const validPos =
            p.labelPos === 'above' ||
            p.labelPos === 'below' ||
            p.labelPos === 'left' ||
            p.labelPos === 'right' ||
            p.labelPos === 'above-left' ||
            p.labelPos === 'above-right' ||
            p.labelPos === 'below-left' ||
            p.labelPos === 'below-right'
              ? p.labelPos
              : undefined;
          points.push({
            x: p.x,
            label: typeof p.label === 'string' ? p.label : undefined,
            color: p.color !== undefined ? resolveSketchColor(p.color) : undefined,
            r: isFiniteNum(p.r) ? Math.min(18, Math.max(3, p.r)) : 6.5,
            labelPos: validPos,
            labelOffset: parsePointTuple(p.labelOffset) ?? undefined,
            font: p.font !== undefined ? parseFontStyle(p.font, 'serif') : 'serif',
            size: isFiniteNum(p.size) ? p.size : 18,
          });
        }
      }

      const secants: SketchPlotSecant[] = [];
      if (Array.isArray(el.secants)) {
        for (const sRaw of el.secants) {
          if (!sRaw || typeof sRaw !== 'object') continue;
          const s = sRaw as Record<string, unknown>;
          if (!isFiniteNum(s.x1) || !isFiniteNum(s.x2) || s.x1 === s.x2) {
            return {
              ok: false,
              error: `Élément #${i + 1} (plot.secants) : "x1" et "x2" distincts requis.`,
            };
          }
          secants.push({
            x1: s.x1,
            x2: s.x2,
            color: s.color !== undefined ? resolveSketchColor(s.color) : undefined,
            dashed: s.dashed === undefined ? true : Boolean(s.dashed),
            extend: isFiniteNum(s.extend) ? Math.max(0, s.extend) : 0.45,
            strokeWidth: isFiniteNum(s.strokeWidth) ? s.strokeWidth : 2,
            label: typeof s.label === 'string' ? s.label : undefined,
          });
        }
      }

      const tangents: SketchPlotTangent[] = [];
      if (Array.isArray(el.tangents)) {
        for (const tRaw of el.tangents) {
          if (!tRaw || typeof tRaw !== 'object') continue;
          const t = tRaw as Record<string, unknown>;
          if (!isFiniteNum(t.x)) {
            return {
              ok: false,
              error: `Élément #${i + 1} (plot.tangents) : "x" numérique requis.`,
            };
          }
          tangents.push({
            x: t.x,
            span: isFiniteNum(t.span) ? Math.max(0.2, t.span) : 1.5,
            color: t.color !== undefined ? resolveSketchColor(t.color) : undefined,
            dashed: Boolean(t.dashed),
            strokeWidth: isFiniteNum(t.strokeWidth) ? t.strokeWidth : 2.25,
            label: typeof t.label === 'string' ? t.label : undefined,
            labelOffset: parsePointTuple(t.labelOffset) ?? undefined,
          });
        }
      }

      let slopeTriangle: SketchPlotSlopeTriangle | undefined;
      if (el.slopeTriangle && typeof el.slopeTriangle === 'object') {
        const st = el.slopeTriangle as Record<string, unknown>;
        if (isFiniteNum(st.x) && isFiniteNum(st.dx) && st.dx !== 0) {
          slopeTriangle = {
            x: st.x,
            dx: st.dx,
            color: st.color !== undefined ? resolveSketchColor(st.color) : undefined,
            xLabel: typeof st.xLabel === 'string' ? st.xLabel : undefined,
            yLabel: typeof st.yLabel === 'string' ? st.yLabel : undefined,
          };
        }
      }

      const arrows: SketchPlotArrow[] = [];
      if (Array.isArray(el.arrows)) {
        for (const aRaw of el.arrows) {
          if (!aRaw || typeof aRaw !== 'object') continue;
          const a = aRaw as Record<string, unknown>;
          if (isFiniteNum(a.fromX) && isFiniteNum(a.toX)) {
            arrows.push({
              fromX: a.fromX,
              toX: a.toX,
              dy: isFiniteNum(a.dy) ? a.dy : 26,
              label: typeof a.label === 'string' ? a.label : undefined,
              color: a.color !== undefined ? resolveSketchColor(a.color) : undefined,
            });
          }
        }
      }

      elements.push({
        type: 'plot',
        x: isFiniteNum(el.x) ? el.x : 110,
        y: isFiniteNum(el.y) ? el.y : 65,
        w: isFiniteNum(el.w) ? el.w : 780,
        h: isFiniteNum(el.h) ? el.h : 385,
        expr: el.expr.trim(),
        domain: domainTuple,
        range: rangeTuple ?? undefined,
        axes: el.axes === undefined ? true : Boolean(el.axes),
        grid: el.grid === undefined ? true : Boolean(el.grid),
        xLabel: typeof el.xLabel === 'string' ? el.xLabel : 'x',
        yLabel: typeof el.yLabel === 'string' ? el.yLabel : 'f(x)',
        color,
        strokeWidth,
        dashed,
        points,
        secants,
        tangents,
        slopeTriangle,
        arrows,
      });
      continue;
    }

    if (
      rawType === 'card' ||
      rawType === 'definition' ||
      rawType === 'note' ||
      rawType === 'theorem'
    ) {
      const badgeDefault =
        rawType === 'definition'
          ? 'Définition'
          : rawType === 'theorem'
          ? 'Théorème'
          : rawType === 'note'
          ? 'À retenir'
          : undefined;
      elements.push({
        type: 'card',
        x: isFiniteNum(el.x) ? el.x : 110,
        y: isFiniteNum(el.y) ? el.y : 90,
        w: isFiniteNum(el.w) ? el.w : 780,
        h: isFiniteNum(el.h) ? el.h : 320,
        badge: typeof el.badge === 'string' ? el.badge : badgeDefault,
        title: typeof el.title === 'string' ? el.title : undefined,
        body:
          typeof el.body === 'string'
            ? el.body
            : typeof el.text === 'string'
            ? el.text
            : undefined,
        formula: typeof el.formula === 'string' ? el.formula : undefined,
        color,
        fill,
        fillStyle,
        font: parseFontStyle(el.font, 'sans'),
        size: isFiniteNum(el.size) ? Math.min(28, Math.max(13, el.size)) : 18,
      });
      continue;
    }

    if (rawType === 'formula') {
      if (typeof el.formula !== 'string' && typeof el.text !== 'string') {
        return {
          ok: false,
          error: `Élément #${i + 1} (formula) : propriété "formula" requise.`,
        };
      }
      elements.push({
        type: 'formula',
        x: isFiniteNum(el.x) ? el.x : 150,
        y: isFiniteNum(el.y) ? el.y : 140,
        w: isFiniteNum(el.w) ? el.w : 700,
        h: isFiniteNum(el.h) ? el.h : 190,
        label: typeof el.label === 'string' ? el.label : undefined,
        formula:
          typeof el.formula === 'string' ? el.formula : String(el.text ?? ''),
        caption: typeof el.caption === 'string' ? el.caption : undefined,
        color,
        fill,
      });
      continue;
    }

    if (rawType === 'list') {
      if (!Array.isArray(el.items) || el.items.length === 0) {
        return {
          ok: false,
          error: `Élément #${i + 1} (list) : "items" doit contenir au moins un élément texte.`,
        };
      }
      const items = el.items
        .map((it) => (typeof it === 'string' ? it.trim() : ''))
        .filter(Boolean);
      if (items.length === 0) {
        return {
          ok: false,
          error: `Élément #${i + 1} (list) : "items" ne peut pas être vide.`,
        };
      }
      elements.push({
        type: 'list',
        x: isFiniteNum(el.x) ? el.x : 110,
        y: isFiniteNum(el.y) ? el.y : 85,
        w: isFiniteNum(el.w) ? el.w : 780,
        title: typeof el.title === 'string' ? el.title : undefined,
        items,
        ordered: Boolean(el.ordered),
        size: isFiniteNum(el.size) ? Math.min(28, Math.max(13, el.size)) : 18,
        color,
        font: parseFontStyle(el.font, 'sans'),
      });
      continue;
    }

    return {
      ok: false,
      error: `Élément #${i + 1} : type "${String(el.type ?? '')}" inconnu. Types acceptés : rect, ellipse, diamond, line, arrow, curve, axes, plot, text, card, formula, list.`,
    };
  }

  return {
    ok: true,
    spec: {
      title,
      subtitle,
      discipline,
      background,
      roughness,
      elements,
    },
  };
}

// ---------------------------------------------------------------------------
// RoughJS Compiler
// ---------------------------------------------------------------------------

function buildArrowHeadPoints(
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  headLength = 14
): [[number, number], [number, number], [number, number]] {
  const angle = Math.atan2(toY - fromY, toX - fromX);
  const spread = Math.PI / 6.5;
  return [
    [toX - headLength * Math.cos(angle - spread), toY - headLength * Math.sin(angle - spread)],
    [toX, toY],
    [toX - headLength * Math.cos(angle + spread), toY - headLength * Math.sin(angle + spread)],
  ];
}

function resolvePointLabelOffset(
  pos: SketchPointLabelPos | undefined,
  customOffset?: [number, number]
): { dx: number; dy: number; align: SketchTextAlign } {
  if (customOffset) {
    return {
      dx: customOffset[0],
      dy: customOffset[1],
      align: customOffset[0] < -4 ? 'right' : customOffset[0] > 4 ? 'left' : 'center',
    };
  }
  switch (pos) {
    case 'above':
      return { dx: 0, dy: -22, align: 'center' };
    case 'left':
      return { dx: -16, dy: 0, align: 'right' };
    case 'right':
      return { dx: 16, dy: 0, align: 'left' };
    case 'above-left':
      return { dx: -14, dy: -20, align: 'right' };
    case 'above-right':
      return { dx: 14, dy: -20, align: 'left' };
    case 'below-left':
      return { dx: -14, dy: 22, align: 'right' };
    case 'below-right':
      return { dx: 14, dy: 22, align: 'left' };
    case 'below':
    default:
      return { dx: 0, dy: 24, align: 'center' };
  }
}

function drawAxesBlock(
  gen: ReturnType<typeof rough.generator>,
  paths: RenderedSketchPath[],
  labels: RenderedSketchLabel[],
  opts: {
    keyPrefix: string;
    x: number;
    y: number;
    w: number;
    h: number;
    grid: boolean;
    xLabel?: string;
    yLabel?: string;
    color: string;
    roughness: number;
    seed: number;
  }
) {
  if (opts.grid) {
    const stepX = opts.w / 8;
    const stepY = opts.h / 4;
    for (let gx = 1; gx < 8; gx += 1) {
      const px = opts.x + gx * stepX;
      paths.push({
        key: `${opts.keyPrefix}-gx-${gx}`,
        d: `M ${px} ${opts.y} L ${px} ${opts.y + opts.h}`,
        stroke: '#E4E4E7',
        strokeWidth: 1,
        fill: 'none',
        opacity: 0.7,
      });
    }
    for (let gy = 0; gy < 4; gy += 1) {
      const py = opts.y + gy * stepY;
      paths.push({
        key: `${opts.keyPrefix}-gy-${gy}`,
        d: `M ${opts.x} ${py} L ${opts.x + opts.w} ${py}`,
        stroke: '#E4E4E7',
        strokeWidth: 1,
        fill: 'none',
        opacity: 0.7,
      });
    }
  }

  const rOpts: Options = {
    seed: opts.seed,
    roughness: Math.min(1.0, opts.roughness),
    stroke: opts.color,
    strokeWidth: 1.75,
  };
  const yAxis = gen.line(opts.x, opts.y + opts.h, opts.x, opts.y, rOpts);
  const yHead = gen.linearPath(
    buildArrowHeadPoints(opts.x, opts.y + opts.h, opts.x, opts.y, 10),
    { ...rOpts, seed: opts.seed + 1 }
  );
  const xAxis = gen.line(opts.x, opts.y + opts.h, opts.x + opts.w, opts.y + opts.h, {
    ...rOpts,
    seed: opts.seed + 2,
  });
  const xHead = gen.linearPath(
    buildArrowHeadPoints(opts.x, opts.y + opts.h, opts.x + opts.w, opts.y + opts.h, 10),
    { ...rOpts, seed: opts.seed + 3 }
  );

  [yAxis, yHead, xAxis, xHead].forEach((drawable, dIdx) => {
    gen.toPaths(drawable).forEach((p, pIdx) => {
      paths.push({
        key: `${opts.keyPrefix}-ax-${dIdx}-${pIdx}`,
        d: p.d,
        stroke: p.stroke ?? opts.color,
        strokeWidth: p.strokeWidth ?? 1.75,
        fill: 'none',
      });
    });
  });

  if (opts.xLabel) {
    labels.push({
      key: `${opts.keyPrefix}-xlbl`,
      x: opts.x + opts.w + 18,
      y: opts.y + opts.h + 4,
      text: opts.xLabel,
      size: 16,
      color: opts.color,
      align: 'left',
      font: 'serif',
    });
  }
  if (opts.yLabel) {
    labels.push({
      key: `${opts.keyPrefix}-ylbl`,
      x: opts.x,
      y: opts.y - 18,
      text: opts.yLabel,
      size: 16,
      color: opts.color,
      align: 'center',
      font: 'serif',
    });
  }
}

export function compileSketchSlide(spec: NormalizedSketchSlide): CompiledSketchSlide {
  const gen = rough.generator();
  const paths: RenderedSketchPath[] = [];
  const labels: RenderedSketchLabel[] = [];

  spec.elements.forEach((el, index) => {
    const seed = (index + 1) * 1337;

    if (el.type === 'rect') {
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke: el.color ?? '#111827',
        strokeWidth: el.strokeWidth ?? 2,
        fill: el.fill,
        fillStyle: el.fillStyle ?? 'hachure',
        fillWeight: 1.2,
        hachureGap: 6,
      };
      const drawable = gen.rectangle(el.x, el.y, el.w, el.h, opts);
      gen.toPaths(drawable).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-p-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? '#111827',
          strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2),
          fill: p.fill ?? 'none',
          dashed: el.dashed,
        });
      });
      if (el.label) {
        labels.push({
          key: `el-${index}-lbl`,
          x: el.x + el.w / 2,
          y: el.y + el.h / 2,
          text: el.label,
          size: 18,
          color: el.color ?? '#111827',
          align: 'center',
          font: 'sketch',
          backdrop: Boolean(el.fill),
        });
      }
      return;
    }

    if (el.type === 'ellipse') {
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke: el.color ?? '#111827',
        strokeWidth: el.strokeWidth ?? 2,
        fill: el.fill,
        fillStyle: el.fillStyle ?? 'hachure',
        fillWeight: 1.2,
        hachureGap: 6,
      };
      const drawable = gen.ellipse(el.x + el.w / 2, el.y + el.h / 2, el.w, el.h, opts);
      gen.toPaths(drawable).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-p-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? '#111827',
          strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2),
          fill: p.fill ?? 'none',
          dashed: el.dashed,
        });
      });
      if (el.label) {
        labels.push({
          key: `el-${index}-lbl`,
          x: el.x + el.w / 2,
          y: el.y + el.h / 2,
          text: el.label,
          size: 18,
          color: el.color ?? '#111827',
          align: 'center',
          font: 'sketch',
          backdrop: Boolean(el.fill),
        });
      }
      return;
    }

    if (el.type === 'diamond') {
      const cx = el.x + el.w / 2;
      const cy = el.y + el.h / 2;
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke: el.color ?? '#111827',
        strokeWidth: el.strokeWidth ?? 2,
        fill: el.fill,
        fillStyle: el.fillStyle ?? 'hachure',
        fillWeight: 1.2,
        hachureGap: 6,
      };
      const drawable = gen.polygon(
        [
          [cx, el.y],
          [el.x + el.w, cy],
          [cx, el.y + el.h],
          [el.x, cy],
        ],
        opts
      );
      gen.toPaths(drawable).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-p-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? '#111827',
          strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2),
          fill: p.fill ?? 'none',
          dashed: el.dashed,
        });
      });
      if (el.label) {
        labels.push({
          key: `el-${index}-lbl`,
          x: cx,
          y: cy,
          text: el.label,
          size: 17,
          color: el.color ?? '#111827',
          align: 'center',
          font: 'sketch',
          backdrop: Boolean(el.fill),
        });
      }
      return;
    }

    if (el.type === 'line') {
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke: el.color ?? '#111827',
        strokeWidth: el.strokeWidth ?? 2,
      };
      const drawable = gen.linearPath(el.points, opts);
      gen.toPaths(drawable).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-p-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? '#111827',
          strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2),
          fill: 'none',
          dashed: el.dashed,
        });
      });
      return;
    }

    if (el.type === 'arrow') {
      const stroke = el.color ?? '#111827';
      const strokeWidth = el.strokeWidth ?? 2;
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke,
        strokeWidth,
      };
      const shaft = gen.line(el.from[0], el.from[1], el.to[0], el.to[1], opts);
      gen.toPaths(shaft).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-shaft-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? stroke,
          strokeWidth: p.strokeWidth ?? strokeWidth,
          fill: 'none',
          dashed: el.dashed,
        });
      });

      const headPts = buildArrowHeadPoints(el.from[0], el.from[1], el.to[0], el.to[1]);
      const head = gen.linearPath(headPts, { ...opts, seed: seed + 1 });
      gen.toPaths(head).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-head-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? stroke,
          strokeWidth: p.strokeWidth ?? strokeWidth,
          fill: 'none',
        });
      });

      if (el.doubleHead) {
        const tailPts = buildArrowHeadPoints(el.to[0], el.to[1], el.from[0], el.from[1]);
        const tail = gen.linearPath(tailPts, { ...opts, seed: seed + 2 });
        gen.toPaths(tail).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-tail-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? stroke,
            strokeWidth: p.strokeWidth ?? strokeWidth,
            fill: 'none',
          });
        });
      }

      if (el.label) {
        labels.push({
          key: `el-${index}-lbl`,
          x: (el.from[0] + el.to[0]) / 2,
          y: (el.from[1] + el.to[1]) / 2 - 14,
          text: el.label,
          size: 16,
          color: stroke,
          align: 'center',
          font: 'sketch',
          backdrop: true,
        });
      }
      return;
    }

    if (el.type === 'curve') {
      const opts: Options = {
        seed,
        roughness: spec.roughness,
        stroke: el.color ?? '#111827',
        strokeWidth: el.strokeWidth ?? 2.5,
      };
      const drawable = gen.curve(el.points, opts);
      gen.toPaths(drawable).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-p-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? '#111827',
          strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2.5),
          fill: 'none',
          dashed: el.dashed,
        });
      });
      return;
    }

    if (el.type === 'axes') {
      drawAxesBlock(gen, paths, labels, {
        keyPrefix: `el-${index}`,
        x: el.x,
        y: el.y,
        w: el.w,
        h: el.h,
        grid: el.grid,
        xLabel: el.xLabel,
        yLabel: el.yLabel,
        color: el.color ?? '#71717A',
        roughness: spec.roughness,
        seed,
      });
      return;
    }

    if (el.type === 'plot') {
      const [xMin, xMax] = el.domain;
      const sampleCount = 72;
      const rawSamples: { mx: number; my: number }[] = [];
      let minVal = Infinity;
      let maxVal = -Infinity;

      for (let s = 0; s <= sampleCount; s += 1) {
        const mx = xMin + ((xMax - xMin) * s) / sampleCount;
        const my = evaluateMathExpr(el.expr, mx);
        if (Number.isFinite(my)) {
          rawSamples.push({ mx, my });
          if (my < minVal) minVal = my;
          if (my > maxVal) maxVal = my;
        }
      }

      let yMin: number;
      let yMax: number;
      if (el.range) {
        [yMin, yMax] = el.range;
      } else {
        const span = Math.max(1e-3, maxVal - minVal);
        yMin = minVal - span * 0.14;
        yMax = maxVal + span * 0.14;
      }

      const toSvgX = (mx: number) => el.x + ((mx - xMin) / (xMax - xMin)) * el.w;
      const toSvgY = (my: number) => el.y + el.h - ((my - yMin) / (yMax - yMin)) * el.h;

      if (el.axes) {
        drawAxesBlock(gen, paths, labels, {
          keyPrefix: `el-${index}-axes`,
          x: el.x,
          y: el.y,
          w: el.w,
          h: el.h,
          grid: el.grid,
          xLabel: el.xLabel,
          yLabel: el.yLabel,
          color: '#71717A',
          roughness: spec.roughness,
          seed,
        });
      }

      // Secant lines (drawn underneath the curve & points)
      el.secants.forEach((sec, sIdx) => {
        const y1 = evaluateMathExpr(el.expr, sec.x1);
        const y2 = evaluateMathExpr(el.expr, sec.x2);
        const slope = (y2 - y1) / (sec.x2 - sec.x1);
        const ext = sec.extend ?? 0.45;
        const xa = Math.max(xMin, Math.min(sec.x1, sec.x2) - ext);
        const xb = Math.min(xMax, Math.max(sec.x1, sec.x2) + ext);
        const ya = y1 + slope * (xa - sec.x1);
        const yb = y1 + slope * (xb - sec.x1);

        const secColor = sec.color ?? '#94A3B8';
        const lineDraw = gen.line(toSvgX(xa), toSvgY(ya), toSvgX(xb), toSvgY(yb), {
          seed: seed + 100 + sIdx,
          roughness: Math.min(0.45, spec.roughness * 0.35),
          stroke: secColor,
          strokeWidth: sec.strokeWidth ?? 2,
        });
        gen.toPaths(lineDraw).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-sec-${sIdx}-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? secColor,
            strokeWidth: p.strokeWidth ?? (sec.strokeWidth ?? 2),
            fill: 'none',
            dashed: sec.dashed,
          });
        });
        if (sec.label) {
          const midX = (sec.x1 + sec.x2) / 2;
          const midY = (y1 + y2) / 2;
          labels.push({
            key: `el-${index}-sec-lbl-${sIdx}`,
            x: toSvgX(midX),
            y: toSvgY(midY) - 18,
            text: sec.label,
            size: 16,
            color: secColor,
            align: 'center',
            font: 'sketch',
            backdrop: true,
          });
        }
      });

      // Exact curve path (low roughness so points sit strictly on the curve)
      const curvePts: [number, number][] = rawSamples.map((pt) => [
        Number(toSvgX(pt.mx).toFixed(2)),
        Number(toSvgY(pt.my).toFixed(2)),
      ]);
      if (curvePts.length >= 2) {
        const curveStroke = el.color ?? '#111827';
        const curveDraw = gen.linearPath(curvePts, {
          seed: seed + 20,
          roughness: Math.min(0.35, spec.roughness * 0.25),
          bowing: 0.2,
          stroke: curveStroke,
          strokeWidth: el.strokeWidth ?? 2.6,
        });
        gen.toPaths(curveDraw).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-curve-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? curveStroke,
            strokeWidth: p.strokeWidth ?? (el.strokeWidth ?? 2.6),
            fill: 'none',
            dashed: el.dashed,
          });
        });
      }

      // Tangent lines (exact derivative)
      el.tangents.forEach((tan, tIdx) => {
        const h = 1e-4;
        const y0 = evaluateMathExpr(el.expr, tan.x);
        const slope =
          (evaluateMathExpr(el.expr, tan.x + h) - evaluateMathExpr(el.expr, tan.x - h)) /
          (2 * h);
        const span = tan.span ?? 1.5;
        const xa = Math.max(xMin, tan.x - span);
        const xb = Math.min(xMax, tan.x + span);
        const ya = y0 + slope * (xa - tan.x);
        const yb = y0 + slope * (xb - tan.x);
        const tanColor = tan.color ?? '#1D4ED8';
        const tanDraw = gen.line(toSvgX(xa), toSvgY(ya), toSvgX(xb), toSvgY(yb), {
          seed: seed + 200 + tIdx,
          roughness: Math.min(0.4, spec.roughness * 0.3),
          stroke: tanColor,
          strokeWidth: tan.strokeWidth ?? 2.3,
        });
        gen.toPaths(tanDraw).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-tan-${tIdx}-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? tanColor,
            strokeWidth: p.strokeWidth ?? (tan.strokeWidth ?? 2.3),
            fill: 'none',
            dashed: tan.dashed,
          });
        });
        if (tan.label) {
          const lx = toSvgX(tan.x) + (tan.labelOffset?.[0] ?? 18);
          const ly = toSvgY(y0) + (tan.labelOffset?.[1] ?? 26);
          labels.push({
            key: `el-${index}-tan-lbl-${tIdx}`,
            x: lx,
            y: ly,
            text: tan.label,
            size: 16,
            color: tanColor,
            align: 'left',
            font: 'serif',
            backdrop: true,
          });
        }
      });

      // Slope triangle along tangent
      if (el.slopeTriangle) {
        const st = el.slopeTriangle;
        const h = 1e-4;
        const y0 = evaluateMathExpr(el.expr, st.x);
        const slope =
          (evaluateMathExpr(el.expr, st.x + h) - evaluateMathExpr(el.expr, st.x - h)) /
          (2 * h);
        const x1 = st.x;
        const x2 = st.x + st.dx;
        const y2 = y0 + slope * st.dx;
        const sx1 = toSvgX(x1);
        const sy1 = toSvgY(y0);
        const sx2 = toSvgX(x2);
        const sy2 = toSvgY(y2);
        const triColor = st.color ?? '#64748B';
        const triDraw = gen.linearPath(
          [
            [sx1, sy1],
            [sx2, sy1],
            [sx2, sy2],
          ],
          {
            seed: seed + 300,
            roughness: 0.3,
            stroke: triColor,
            strokeWidth: 1.8,
          }
        );
        gen.toPaths(triDraw).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-tri-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? triColor,
            strokeWidth: p.strokeWidth ?? 1.8,
            fill: 'none',
            dashed: true,
          });
        });
        if (st.xLabel) {
          labels.push({
            key: `el-${index}-tri-x`,
            x: (sx1 + sx2) / 2,
            y: sy1 + 18,
            text: st.xLabel,
            size: 15,
            color: triColor,
            align: 'center',
            font: 'serif',
            backdrop: true,
          });
        }
        if (st.yLabel) {
          labels.push({
            key: `el-${index}-tri-y`,
            x: sx2 + 12,
            y: (sy1 + sy2) / 2,
            text: st.yLabel,
            size: 16,
            color: '#1D4ED8',
            align: 'left',
            font: 'serif',
            backdrop: true,
          });
        }
      }

      // Helper arrows parallel to curve
      el.arrows.forEach((arr, aIdx) => {
        const y1 = evaluateMathExpr(el.expr, arr.fromX);
        const y2 = evaluateMathExpr(el.expr, arr.toX);
        const dy = arr.dy ?? 28;
        const ax1 = toSvgX(arr.fromX);
        const ay1 = toSvgY(y1) + dy;
        const ax2 = toSvgX(arr.toX);
        const ay2 = toSvgY(y2) + dy;
        const aColor = arr.color ?? '#1D4ED8';
        const shaft = gen.line(ax1, ay1, ax2, ay2, {
          seed: seed + 400 + aIdx,
          roughness: Math.min(0.8, spec.roughness),
          stroke: aColor,
          strokeWidth: 2,
        });
        const head = gen.linearPath(buildArrowHeadPoints(ax1, ay1, ax2, ay2, 12), {
          seed: seed + 450 + aIdx,
          roughness: 0.6,
          stroke: aColor,
          strokeWidth: 2,
        });
        [shaft, head].forEach((draw, dIdx) => {
          gen.toPaths(draw).forEach((p, pIdx) => {
            paths.push({
              key: `el-${index}-parr-${aIdx}-${dIdx}-${pIdx}`,
              d: p.d,
              stroke: p.stroke ?? aColor,
              strokeWidth: p.strokeWidth ?? 2,
              fill: 'none',
            });
          });
        });
        if (arr.label) {
          labels.push({
            key: `el-${index}-parr-lbl-${aIdx}`,
            x: (ax1 + ax2) / 2,
            y: (ay1 + ay2) / 2 + (dy >= 0 ? 18 : -16),
            text: arr.label,
            size: 16,
            color: aColor,
            align: 'center',
            font: 'sketch',
            backdrop: true,
          });
        }
      });

      // Exact dots on the curve
      el.points.forEach((pt, pIdx) => {
        const py = evaluateMathExpr(el.expr, pt.x);
        const sx = toSvgX(pt.x);
        const sy = toSvgY(py);
        const r = pt.r ?? 6.5;
        const ptColor = pt.color ?? '#1D4ED8';
        const dot = gen.ellipse(sx, sy, r * 2, r * 2, {
          seed: seed + 500 + pIdx,
          roughness: 0.35,
          stroke: ptColor,
          strokeWidth: 2,
          fill: ptColor,
          fillStyle: 'solid',
        });
        gen.toPaths(dot).forEach((p, dIdx) => {
          paths.push({
            key: `el-${index}-pt-${pIdx}-${dIdx}`,
            d: p.d,
            stroke: p.stroke ?? ptColor,
            strokeWidth: p.strokeWidth ?? 2,
            fill: p.fill ?? ptColor,
          });
        });
        if (pt.label) {
          const offset = resolvePointLabelOffset(pt.labelPos, pt.labelOffset);
          labels.push({
            key: `el-${index}-pt-lbl-${pIdx}`,
            x: sx + offset.dx,
            y: sy + offset.dy,
            text: pt.label,
            size: pt.size ?? 18,
            color: '#111827',
            align: offset.align,
            font: pt.font ?? 'serif',
            backdrop: true,
          });
        }
      });
      return;
    }

    if (el.type === 'text') {
      const lines = el.maxWidth
        ? wrapTextLines(el.text, el.maxWidth, el.size, el.font)
        : el.text.split(/\r?\n/);
      const stepY = el.size * el.lineHeight;
      lines.forEach((line, lineIdx) => {
        if (!line) return;
        labels.push({
          key: `el-${index}-txt-${lineIdx}`,
          x: el.x,
          y: el.y + lineIdx * stepY,
          text: line,
          size: el.size,
          color: el.color ?? '#111827',
          align: el.align,
          font: el.font,
        });
      });
      return;
    }

    if (el.type === 'card') {
      const borderColor = el.color ?? '#1D4ED8';
      const fillColor = el.fill ?? '#F8FAFC';
      const padX = 28;
      let cursorY = el.y + 30;
      const pendingLabels: RenderedSketchLabel[] = [];

      if (el.badge) {
        pendingLabels.push({
          key: `el-${index}-card-badge`,
          x: el.x + padX,
          y: cursorY,
          text: el.badge.toUpperCase(),
          size: 12,
          color: borderColor,
          align: 'left',
          font: 'sans',
          bold: true,
        });
        cursorY += 28;
      }

      if (el.title) {
        const titleLines = wrapTextLines(el.title, el.w - padX * 2, 22, 'sans');
        titleLines.forEach((line, tIdx) => {
          if (!line) return;
          pendingLabels.push({
            key: `el-${index}-card-title-${tIdx}`,
            x: el.x + padX,
            y: cursorY,
            text: line,
            size: 22,
            color: '#111827',
            align: 'left',
            font: 'sans',
            bold: true,
          });
          cursorY += 30;
        });
        cursorY += 6;
      }

      if (el.body) {
        const bodyLines = wrapTextLines(el.body, el.w - padX * 2, el.size, el.font);
        const step = el.size * 1.42;
        bodyLines.forEach((line, bIdx) => {
          if (!line) {
            cursorY += step * 0.6;
            return;
          }
          pendingLabels.push({
            key: `el-${index}-card-body-${bIdx}`,
            x: el.x + padX,
            y: cursorY,
            text: line,
            size: el.size,
            color: '#3F3F46',
            align: 'left',
            font: el.font,
          });
          cursorY += step;
        });
      }

      const boxH = 52;
      const boxY = el.formula ? Math.max(cursorY + 8, el.y + el.h - boxH - 22) : cursorY;
      const contentBottom = el.formula ? boxY + boxH + 22 : cursorY + 18;
      const effectiveH = Math.max(el.h, contentBottom - el.y);

      const bgDraw = gen.rectangle(el.x, el.y, el.w, effectiveH, {
        seed,
        roughness: Math.min(0.9, spec.roughness * 0.7),
        stroke: 'none',
        strokeWidth: 0,
        fill: fillColor,
        fillStyle: 'solid',
      });
      gen.toPaths(bgDraw).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-cardbg-${pIdx}`,
          d: p.d,
          stroke: 'none',
          strokeWidth: 0,
          fill: p.fill ?? fillColor,
          opacity: 0.48,
        });
      });

      const borderDraw = gen.rectangle(el.x, el.y, el.w, effectiveH, {
        seed: seed + 1,
        roughness: Math.min(1.1, spec.roughness),
        stroke: borderColor,
        strokeWidth: 2,
      });
      gen.toPaths(borderDraw).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-cardbd-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? borderColor,
          strokeWidth: p.strokeWidth ?? 2,
          fill: 'none',
        });
      });

      labels.push(...pendingLabels);

      if (el.formula) {
        const boxDraw = gen.rectangle(el.x + padX, boxY, el.w - padX * 2, boxH, {
          seed: seed + 9,
          roughness: 0.7,
          stroke: borderColor,
          strokeWidth: 1.4,
          fill: '#FFFFFF',
          fillStyle: 'solid',
        });
        gen.toPaths(boxDraw).forEach((p, pIdx) => {
          paths.push({
            key: `el-${index}-card-fbox-${pIdx}`,
            d: p.d,
            stroke: p.stroke ?? borderColor,
            strokeWidth: p.strokeWidth ?? 1.4,
            fill: p.fill ?? '#FFFFFF',
          });
        });
        labels.push({
          key: `el-${index}-card-formula`,
          x: el.x + el.w / 2,
          y: boxY + boxH / 2,
          text: el.formula,
          size: 21,
          color: '#111827',
          align: 'center',
          font: 'serif',
        });
      }
      return;
    }

    if (el.type === 'formula') {
      const borderColor = el.color ?? '#1D4ED8';
      const fillColor = el.fill ?? '#DBEAFE';
      const bgDraw = gen.rectangle(el.x, el.y, el.w, el.h, {
        seed,
        roughness: 0.7,
        stroke: 'none',
        strokeWidth: 0,
        fill: fillColor,
        fillStyle: 'solid',
      });
      gen.toPaths(bgDraw).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-fbg-${pIdx}`,
          d: p.d,
          stroke: 'none',
          strokeWidth: 0,
          fill: p.fill ?? fillColor,
          opacity: 0.38,
        });
      });

      const bdDraw = gen.rectangle(el.x, el.y, el.w, el.h, {
        seed: seed + 1,
        roughness: Math.min(1.0, spec.roughness),
        stroke: borderColor,
        strokeWidth: 2,
      });
      gen.toPaths(bdDraw).forEach((p, pIdx) => {
        paths.push({
          key: `el-${index}-fbd-${pIdx}`,
          d: p.d,
          stroke: p.stroke ?? borderColor,
          strokeWidth: p.strokeWidth ?? 2,
          fill: 'none',
        });
      });

      const cx = el.x + el.w / 2;
      if (el.label) {
        labels.push({
          key: `el-${index}-flbl`,
          x: cx,
          y: el.y + 30,
          text: el.label.toUpperCase(),
          size: 12,
          color: borderColor,
          align: 'center',
          font: 'sans',
          bold: true,
        });
      }

      labels.push({
        key: `el-${index}-fexpr`,
        x: cx,
        y: el.y + (el.caption ? el.h * 0.48 : el.h * 0.54),
        text: el.formula,
        size: 26,
        color: '#111827',
        align: 'center',
        font: 'serif',
      });

      if (el.caption) {
        const capLines = wrapTextLines(el.caption, el.w - 48, 15, 'sans');
        capLines.forEach((line, cIdx) => {
          if (!line) return;
          labels.push({
            key: `el-${index}-fcap-${cIdx}`,
            x: cx,
            y: el.y + el.h - 32 + cIdx * 20,
            text: line,
            size: 15,
            color: '#52525B',
            align: 'center',
            font: 'sans',
          });
        });
      }
      return;
    }

    if (el.type === 'list') {
      let cursorY = el.y;
      const textColor = el.color ?? '#111827';
      if (el.title) {
        labels.push({
          key: `el-${index}-list-title`,
          x: el.x,
          y: cursorY,
          text: el.title,
          size: el.size + 4,
          color: textColor,
          align: 'left',
          font: 'sans',
          bold: true,
        });
        cursorY += (el.size + 4) * 1.65;
      }

      el.items.forEach((item, itemIdx) => {
        const prefix = el.ordered ? `${itemIdx + 1}.` : '•';
        labels.push({
          key: `el-${index}-list-pfx-${itemIdx}`,
          x: el.x,
          y: cursorY,
          text: prefix,
          size: el.size,
          color: '#1D4ED8',
          align: 'left',
          font: 'sans',
          bold: true,
        });

        const itemLines = wrapTextLines(item, el.w - 30, el.size, el.font);
        const step = el.size * 1.4;
        itemLines.forEach((line, lIdx) => {
          if (!line) return;
          labels.push({
            key: `el-${index}-list-${itemIdx}-${lIdx}`,
            x: el.x + 26,
            y: cursorY,
            text: line,
            size: el.size,
            color: textColor,
            align: 'left',
            font: el.font,
          });
          cursorY += step;
        });
        cursorY += 8;
      });
    }
  });

  return { paths, labels };
}
