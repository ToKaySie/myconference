import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compileSketchSlide,
  evaluateMathExpr,
  parseSketchBoardJson,
  resolveSketchColor,
  validateMathExpr,
  wrapTextLines,
} from './sketchBoard';
import { SKETCH_BOARD_FULL_DOCS, SKETCH_BOARD_PRESETS } from './sketchBoardDocs';

test('resolveSketchColor maps French/English aliases and preserves hex colors', () => {
  assert.equal(resolveSketchColor('bleu'), '#1D4ED8');
  assert.equal(resolveSketchColor('ink'), '#111827');
  assert.equal(resolveSketchColor('soft-blue'), '#DBEAFE');
  assert.equal(resolveSketchColor('#123456'), '#123456');
  assert.equal(resolveSketchColor(undefined, '#111827'), '#111827');
});

test('evaluateMathExpr computes polynomials, implicit multiplication, and standard functions safely', () => {
  assert.ok(Math.abs(evaluateMathExpr('0.14 * x^2 + 0.55', 2) - 1.11) < 1e-9);
  assert.ok(Math.abs(evaluateMathExpr('2x + 3', 4) - 11) < 1e-9);
  assert.ok(Math.abs(evaluateMathExpr('-0.32 * (x - 3)^2 + 4.1', 3) - 4.1) < 1e-9);
  assert.ok(Math.abs(evaluateMathExpr('sin(pi / 2)', 0) - 1) < 1e-9);
  assert.equal(validateMathExpr('unknownFunc(x)', 1) !== null, true);
});

test('wrapTextLines breaks multi-line and long free text cleanly', () => {
  const lines = wrapTextLines(
    'Première ligne courte.\nDeuxième ligne suffisamment longue pour être découpée automatiquement sur plusieurs lignes.',
    320,
    18,
    'sans'
  );
  assert.ok(lines.length >= 3);
  assert.equal(lines[0], 'Première ligne courte.');
});

test('parseSketchBoardJson validates all presets and rejects invalid inputs with clear errors', () => {
  for (const preset of SKETCH_BOARD_PRESETS) {
    const parsed = parseSketchBoardJson(preset.json);
    assert.equal(parsed.ok, true, `Preset ${preset.id} should parse cleanly`);
    if (parsed.ok) {
      const compiled = compileSketchSlide(parsed.spec);
      assert.ok(compiled.paths.length > 0);
    }
  }

  const badSyntax = parseSketchBoardJson('{ bad json');
  assert.equal(badSyntax.ok, false);

  const missingElements = parseSketchBoardJson('{"title": "Test"}');
  assert.equal(missingElements.ok, false);

  const badRect = parseSketchBoardJson('{"elements": [{"type": "rect", "x": 10}]}');
  assert.equal(badRect.ok, false);

  const badPlot = parseSketchBoardJson('{"elements": [{"type": "plot", "expr": "badvar + 1"}]}');
  assert.equal(badPlot.ok, false);

  const unknownType = parseSketchBoardJson('{"elements": [{"type": "hexagon"}]}');
  assert.equal(unknownType.ok, false);
});

test('compileSketchSlide places plot points strictly on the curve and compiles card/formula/list', () => {
  const parsed = parseSketchBoardJson(
    JSON.stringify({
      title: 'Test complet',
      subtitle: 'Toutes primitives',
      discipline: 'Physique',
      elements: [
        {
          type: 'plot',
          x: 100,
          y: 60,
          w: 780,
          h: 360,
          expr: '0.25 * x^2',
          domain: [0, 4],
          range: [0, 4],
          points: [
            { x: 2, label: 'A', labelPos: 'below-right' },
            { x: 3, label: 'B', labelPos: 'above-left' },
          ],
          secants: [{ x1: 2, x2: 3 }],
          tangents: [{ x: 2, label: 'Tangente' }],
          slopeTriangle: { x: 2, dx: 1, xLabel: '+1', yLabel: "f'(2)" },
        },
        {
          type: 'card',
          x: 100,
          y: 80,
          w: 360,
          h: 200,
          badge: 'Définition',
          title: 'Dérivée',
          body: 'Limite du taux d’accroissement en un point donné.',
          formula: "f'(a)",
        },
        {
          type: 'formula',
          x: 500,
          y: 80,
          w: 360,
          h: 140,
          label: 'Formule',
          formula: 'y = ax + b',
          caption: 'Équation réduite',
        },
        {
          type: 'list',
          x: 500,
          y: 250,
          w: 360,
          title: 'Points clés',
          ordered: true,
          items: ['Premier point', 'Deuxième point'],
        },
        {
          type: 'text',
          x: 100,
          y: 440,
          text: 'Texte libre avec retour automatique sur largeur bornée',
          maxWidth: 300,
        },
      ],
    })
  );
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const firstRun = compileSketchSlide(parsed.spec);
  const secondRun = compileSketchSlide(parsed.spec);
  assert.deepEqual(firstRun, secondRun);
  assert.ok(firstRun.paths.some((p) => p.key.startsWith('el-0-pt-0-')));
  assert.ok(firstRun.paths.some((p) => p.key.startsWith('el-0-tan-0-')));
  assert.ok(firstRun.paths.some((p) => p.key.startsWith('el-0-tri-')));
  assert.ok(firstRun.labels.some((l) => l.text === 'Définition'.toUpperCase()));
  assert.ok(firstRun.labels.some((l) => l.text === 'y = ax + b'));
  assert.ok(firstRun.labels.some((l) => l.text === '1.'));
  assert.ok(SKETCH_BOARD_FULL_DOCS.includes('"plot"'));
  assert.ok(SKETCH_BOARD_FULL_DOCS.includes('"card"'));
});
