import { useMemo } from 'react';
import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  compileSketchSlide,
  type NormalizedSketchSlide,
  type SketchFontStyle,
  type SketchTextAlign,
} from '../lib/sketchBoard';

interface SketchBoardCanvasProps {
  spec: NormalizedSketchSlide;
  className?: string;
}

interface SketchBoardRendererProps {
  spec: NormalizedSketchSlide;
}

function getFontFamily(font: SketchFontStyle): string {
  if (font === 'serif') return 'Fraunces, Georgia, serif';
  if (font === 'sans') return '"Plus Jakarta Sans", sans-serif';
  if (font === 'mono') return 'ui-monospace, SFMono-Regular, Menlo, monospace';
  return 'var(--font-sketch)';
}

function getTextAnchor(align: SketchTextAlign): 'start' | 'middle' | 'end' {
  if (align === 'center') return 'middle';
  if (align === 'right') return 'end';
  return 'start';
}

export function SketchBoardCanvas({ spec, className }: SketchBoardCanvasProps) {
  const compiled = useMemo(() => compileSketchSlide(spec), [spec]);

  return (
    <svg
      viewBox={`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      className={className ?? 'w-full h-full block'}
      role="img"
      aria-label={`Schéma de la planche ${spec.title}`}
    >
      {compiled.paths.map((p) => (
        <path
          key={p.key}
          d={p.d}
          stroke={p.stroke}
          strokeWidth={p.strokeWidth}
          fill={p.fill}
          fillRule="evenodd"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={p.dashed ? '9 7' : undefined}
          opacity={p.opacity ?? 1}
        />
      ))}

      {compiled.labels.map((lbl) => (
        <g key={lbl.key}>
          {lbl.backdrop && (
            <text
              x={lbl.x}
              y={lbl.y}
              textAnchor={getTextAnchor(lbl.align)}
              dominantBaseline="central"
              fontSize={lbl.size}
              fontWeight={lbl.bold ? 600 : 400}
              fontFamily={getFontFamily(lbl.font)}
              fontStyle={lbl.font === 'serif' ? 'italic' : 'normal'}
              stroke="#FFFFFF"
              strokeWidth={6}
              strokeLinejoin="round"
              fill="#FFFFFF"
            >
              {lbl.text}
            </text>
          )}
          <text
            x={lbl.x}
            y={lbl.y}
            textAnchor={getTextAnchor(lbl.align)}
            dominantBaseline="central"
            fontSize={lbl.size}
            fontWeight={lbl.bold ? 600 : 400}
            fontFamily={getFontFamily(lbl.font)}
            fontStyle={lbl.font === 'serif' ? 'italic' : 'normal'}
            fill={lbl.color}
          >
            {lbl.text}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function SketchBoardRenderer({ spec }: SketchBoardRendererProps) {
  return (
    <section
      aria-label={`Planche générée : ${spec.title}`}
      data-testid="generated-board-slide"
      className="w-full rounded-2xl border border-zinc-200 bg-white overflow-hidden flex flex-col shadow-xs"
    >
      {/* Isolated Slide Header */}
      <div className="px-6 sm:px-8 py-4 sm:py-5 border-b border-zinc-200 bg-[#FAFAFA]/80">
        <p className="text-xs font-sans font-medium tracking-wide text-zinc-500">
          Diapositive · {spec.discipline}
        </p>
        <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-[#111827] leading-tight">
          {spec.title}
        </h2>
        {spec.subtitle && (
          <p className="mt-1 text-sm text-zinc-500">{spec.subtitle}</p>
        )}
      </div>

      {/* Excalidraw-style RoughJS SVG Stage */}
      <div
        className="w-full aspect-[1000/520] relative overflow-hidden"
        style={{ backgroundColor: spec.background }}
      >
        <SketchBoardCanvas spec={spec} />
      </div>
    </section>
  );
}
