import { BookOpen, Check, Copy, Play, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  parseSketchBoardJson,
  type NormalizedSketchSlide,
} from '../lib/sketchBoard';
import {
  SKETCH_BOARD_FULL_DOCS,
  SKETCH_BOARD_PRESETS,
} from '../lib/sketchBoardDocs';
import { SketchBoardRenderer } from './SketchBoardRenderer';

const BOARD_STORAGE_KEY = 'precepteur.board.json.v2';

function loadInitialBoardJson(): string {
  try {
    const saved = window.localStorage.getItem(BOARD_STORAGE_KEY);
    if (saved && parseSketchBoardJson(saved).ok) {
      return saved;
    }
  } catch {
    // Ignore storage read issues.
  }
  return SKETCH_BOARD_PRESETS[0].json;
}

export function BoardsView() {
  const [jsonInput, setJsonInput] = useState<string>(loadInitialBoardJson);
  const [generatedSpec, setGeneratedSpec] = useState<NormalizedSketchSlide>(() => {
    const parsed = parseSketchBoardJson(loadInitialBoardJson());
    if (parsed.ok) return parsed.spec;
    const fallback = parseSketchBoardJson(SKETCH_BOARD_PRESETS[0].json);
    return fallback.ok
      ? fallback.spec
      : {
          title: 'Planche',
          subtitle: '',
          discipline: 'Planche',
          background: '#FFFFFF',
          roughness: 1.3,
          elements: [],
        };
  });
  const [generatedJsonSnapshot, setGeneratedJsonSnapshot] =
    useState<string>(loadInitialBoardJson);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [copiedDocs, setCopiedDocs] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOARD_STORAGE_KEY, generatedJsonSnapshot);
    } catch {
      // Ignore storage quota issues.
    }
  }, [generatedJsonSnapshot]);

  const handleGenerate = () => {
    const result = parseSketchBoardJson(jsonInput);
    if (!result.ok) {
      setErrorMsg(result.error);
      return;
    }
    setErrorMsg(null);
    setGeneratedSpec(result.spec);
    setGeneratedJsonSnapshot(jsonInput);
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonInput);
      const formatted = JSON.stringify(parsed, null, 2);
      setJsonInput(formatted);
      setErrorMsg(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Syntaxe JSON invalide.';
      setErrorMsg(`JSON invalide : ${msg}`);
    }
  };

  const handleSelectPreset = (presetJson: string) => {
    setJsonInput(presetJson);
    const parsed = parseSketchBoardJson(presetJson);
    if (parsed.ok) {
      setGeneratedSpec(parsed.spec);
      setGeneratedJsonSnapshot(presetJson);
      setErrorMsg(null);
    }
  };

  const handleCopyDocs = async () => {
    try {
      await navigator.clipboard.writeText(SKETCH_BOARD_FULL_DOCS);
      setCopiedDocs(true);
      window.setTimeout(() => setCopiedDocs(false), 2400);
    } catch {
      // Fallback copy via temporary textarea if clipboard permission is restricted
      const el = document.createElement('textarea');
      el.value = SKETCH_BOARD_FULL_DOCS;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopiedDocs(true);
        window.setTimeout(() => setCopiedDocs(false), 2400);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  const hasPendingEdits = jsonInput.trim() !== generatedJsonSnapshot.trim();

  return (
    <main className="mx-auto max-w-[1280px] px-4 sm:px-8 py-8 sm:py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-zinc-200">
        <div className="max-w-2xl">
          <p className="text-sm text-zinc-500">Atelier visuel</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#111827]">Planches</h1>
          <p className="mt-2 text-base text-zinc-600 leading-relaxed">
            Écrivez du JSON simplifié façon Excalidraw et générez instantanément la diapositive illustrée correspondante.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setDocsOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4" />
            <span>Documentation JSON</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopyDocs()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-zinc-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedDocs ? (
              <>
                <Check className="h-4 w-4" />
                <span>Documentation copiée</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copier toute la doc</span>
              </>
            )}
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left JSON Editor Panel */}
        <section
          aria-label="Éditeur JSON de planche"
          className="lg:col-span-5 rounded-xl border border-zinc-200 bg-white p-5 space-y-4 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-zinc-500">Exemples :</span>
            <div className="flex flex-wrap items-center gap-1.5">
              {SKETCH_BOARD_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.json)}
                  className="px-2.5 py-1 text-xs font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label
                htmlFor="board-json-editor"
                className="text-sm font-medium text-[#111827]"
              >
                Code JSON de la diapo
              </label>
              <button
                type="button"
                onClick={handleFormat}
                className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
              >
                Formater
              </button>
            </div>
            <textarea
              id="board-json-editor"
              value={jsonInput}
              onChange={(e) => {
                setJsonInput(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              spellCheck={false}
              rows={20}
              className="w-full rounded-xl border border-zinc-300 bg-[#FAFAFA] px-3.5 py-3 font-mono text-xs leading-relaxed text-[#111827] focus:border-[#1D4ED8] focus:bg-white focus:outline-none resize-y"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 leading-relaxed"
            >
              {errorMsg}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-xs text-zinc-500">
              {hasPendingEdits ? 'Modifications prêtes à générer' : 'Planche synchronisée'}
            </span>

            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Générer la diapo</span>
            </button>
          </div>
        </section>

        {/* Right Landscape Generated Slide Preview */}
        <div className="lg:col-span-7 space-y-3">
          <SketchBoardRenderer spec={generatedSpec} />
          <div className="flex items-center justify-between text-xs text-zinc-500 px-1">
            <span>
              Repère 1000 × 520 · {generatedSpec.elements.length} élément
              {generatedSpec.elements.length > 1 ? 's' : ''}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
              <span>Rendu vectoriel à main levée</span>
            </span>
          </div>
        </div>
      </div>

      {/* Full Documentation Modal */}
      {docsOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-docs-title"
        >
          <div className="w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white shadow-xl flex flex-col max-h-[88vh]">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 shrink-0">
              <div>
                <h2 id="board-docs-title" className="text-xl font-semibold text-[#111827]">
                  Documentation complète — Planches JSON
                </h2>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Référence complète du format simplifié style Excalidraw (repère 1000 × 520).
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyDocs()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedDocs ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copié</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copier toute la documentation</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setDocsOpen(false)}
                  aria-label="Fermer la documentation"
                  className="h-9 w-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-[#111827] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto">
              <pre
                data-testid="board-docs-content"
                className="whitespace-pre-wrap font-mono text-xs sm:text-[13px] leading-relaxed text-[#111827] bg-[#FAFAFA] border border-zinc-200 rounded-xl p-5"
              >
                {SKETCH_BOARD_FULL_DOCS}
              </pre>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
