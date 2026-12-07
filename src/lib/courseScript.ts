import type {
  CourseScript,
  ScriptSegment,
  ScriptSlide,
  ScriptVariables,
} from '../types/courseScript';

export type CourseScriptParseResult =
  | { ok: true; script: CourseScript }
  | { ok: false; error: string };

const MAX_SLIDES = 50;
const MAX_SEGMENTS_PER_SLIDE = 100;
const MAX_PHRASE_LENGTH = 2_000;
const MAX_DESCRIPTION_LENGTH = 2_000;
const MAX_BOARD_PATH_LENGTH = 500;

function invalid(error: string): CourseScriptParseResult {
  return { ok: false, error };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readOrder(value: unknown, label: string): number | null {
  if (
    typeof value !== 'number' ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 1_000
  ) {
    return null;
  }
  return value;
}

function readOptionalString(
  value: unknown,
  maxLength: number,
): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (trimmed.length > maxLength) return null;
  return trimmed;
}

function isSafeBoardPath(value: string): boolean {
  if (!value || value.length > MAX_BOARD_PATH_LENGTH) return false;
  if (value.startsWith('/') || value.startsWith('\\')) return false;
  if (value.includes('\\')) return false;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  if (!value.toLowerCase().endsWith('.json')) return false;
  return value
    .split('/')
    .every((part) => part.length > 0 && part !== '.' && part !== '..');
}

export function parseCourseScript(
  raw: unknown,
  expectedCourseId?: string,
): CourseScriptParseResult {
  if (!isRecord(raw)) {
    return invalid('La racine du script doit être un objet JSON.');
  }

  if (raw.version !== 1) {
    return invalid('Version de script non supportée (attendu : 1).');
  }

  if (typeof raw.courseId !== 'string' || !raw.courseId.trim()) {
    return invalid('Le champ « courseId » est requis.');
  }
  const courseId = raw.courseId.trim();
  if (courseId.length > 120) {
    return invalid('Le champ « courseId » est trop long.');
  }
  if (expectedCourseId && courseId !== expectedCourseId) {
    return invalid(
      `Le script appartient au cours « ${courseId} » au lieu de « ${expectedCourseId} ».`,
    );
  }

  if (!Array.isArray(raw.slides) || raw.slides.length === 0) {
    return invalid('Le script doit contenir au moins une diapositive.');
  }
  if (raw.slides.length > MAX_SLIDES) {
    return invalid(
      `Le script ne doit pas dépasser ${MAX_SLIDES} diapositives.`,
    );
  }

  const slides: ScriptSlide[] = [];
  const slideOrders = new Set<number>();

  for (let slideIndex = 0; slideIndex < raw.slides.length; slideIndex += 1) {
    const rawSlide = raw.slides[slideIndex];
    const slideLabel = `Diapositive #${slideIndex + 1}`;

    if (!isRecord(rawSlide)) {
      return invalid(`${slideLabel} : un objet JSON est attendu.`);
    }

    const order = readOrder(rawSlide.order, `${slideLabel}.order`);
    if (order === null) {
      return invalid(`${slideLabel} : « order » doit être un entier positif.`);
    }
    if (slideOrders.has(order)) {
      return invalid(`Deux diapositives utilisent le même ordre ${order}.`);
    }
    slideOrders.add(order);

    if (typeof rawSlide.board !== 'string') {
      return invalid(`${slideLabel} : le champ « board » est requis.`);
    }
    const board = rawSlide.board.trim();
    if (!isSafeBoardPath(board)) {
      return invalid(
        `${slideLabel} : « board » doit être un chemin relatif terminé par .json, sans « .. ».`,
      );
    }

    if (typeof rawSlide.title !== 'string' || !rawSlide.title.trim()) {
      return invalid(`${slideLabel} : le champ « title » est requis.`);
    }
    const title = rawSlide.title.trim();
    if (title.length > 200) {
      return invalid(`${slideLabel} : le titre est trop long.`);
    }

    const subtitle = readOptionalString(rawSlide.subtitle, 300);
    if (subtitle === null) {
      return invalid(`${slideLabel} : le sous-titre est invalide.`);
    }

    if (!Array.isArray(rawSlide.segments) || rawSlide.segments.length === 0) {
      return invalid(`${slideLabel} : « segments » doit être non vide.`);
    }
    if (rawSlide.segments.length > MAX_SEGMENTS_PER_SLIDE) {
      return invalid(
        `${slideLabel} : « segments » ne doit pas dépasser ${MAX_SEGMENTS_PER_SLIDE} éléments.`,
      );
    }

    const segments: ScriptSegment[] = [];
    const segmentOrders = new Set<number>();
    let descriptionCount = 0;

    for (
      let segmentIndex = 0;
      segmentIndex < rawSlide.segments.length;
      segmentIndex += 1
    ) {
      const rawSegment = rawSlide.segments[segmentIndex];
      const segmentLabel = `${slideLabel}, segment #${segmentIndex + 1}`;

      if (!isRecord(rawSegment)) {
        return invalid(`${segmentLabel} : un objet JSON est attendu.`);
      }

      const segmentOrder = readOrder(rawSegment.order, `${segmentLabel}.order`);
      if (segmentOrder === null) {
        return invalid(
          `${segmentLabel} : « order » doit être un entier positif.`,
        );
      }
      if (segmentOrders.has(segmentOrder)) {
        return invalid(
          `${segmentLabel} : l’ordre ${segmentOrder} est déjà utilisé.`,
        );
      }
      segmentOrders.add(segmentOrder);

      if (rawSegment.type !== 'phrase' && rawSegment.type !== 'description') {
        return invalid(
          `${segmentLabel} : « type » doit valoir « phrase » ou « description ».`,
        );
      }

      if (typeof rawSegment.text !== 'string') {
        return invalid(`${segmentLabel} : le champ « text » est requis.`);
      }
      const text = rawSegment.text.trim();
      if (!text) {
        return invalid(`${segmentLabel} : le texte ne peut pas être vide.`);
      }
      const maxLength =
        rawSegment.type === 'description'
          ? MAX_DESCRIPTION_LENGTH
          : MAX_PHRASE_LENGTH;
      if (text.length > maxLength) {
        return invalid(
          `${segmentLabel} : le texte ne doit pas dépasser ${maxLength} caractères.`,
        );
      }

      if (rawSegment.type === 'description') {
        descriptionCount += 1;
      }

      segments.push({
        order: segmentOrder,
        type: rawSegment.type,
        text,
      });
    }

    if (descriptionCount !== 1) {
      return invalid(
        `${slideLabel} : exactement une description est requise (type « description »).`,
      );
    }

    const sortedSegments = [...segments].sort((a, b) => a.order - b.order);
    if (sortedSegments[sortedSegments.length - 1]?.type !== 'description') {
      return invalid(
        `${slideLabel} : la description doit être le dernier segment de la diapositive.`,
      );
    }
    if (!sortedSegments.some((segment) => segment.type === 'phrase')) {
      return invalid(`${slideLabel} : au moins une phrase est requise.`);
    }

    slides.push({
      order,
      board,
      title,
      subtitle,
      segments: sortedSegments,
    });
  }

  slides.sort((a, b) => a.order - b.order);

  return {
    ok: true,
    script: {
      version: 1,
      courseId,
      slides,
    },
  };
}

function replacePlaceholders(text: string, variables: ScriptVariables): string {
  const replacements: Record<string, string> = {
    title: variables.title,
    discipline: variables.discipline,
    objective: variables.objective,
    durationMinutes:
      variables.durationMinutes === undefined
        ? ''
        : String(variables.durationMinutes),
  };

  return text.replace(
    /\{\{\s*([a-zA-Z]+)\s*\}\}/g,
    (match, key: string) => replacements[key] ?? match,
  );
}

export function interpolateScript(
  script: CourseScript,
  variables: ScriptVariables,
): CourseScript {
  return {
    ...script,
    slides: script.slides.map((slide) => ({
      ...slide,
      title: replacePlaceholders(slide.title, variables),
      subtitle: replacePlaceholders(slide.subtitle, variables),
      segments: slide.segments.map((segment) => ({
        ...segment,
        text: replacePlaceholders(segment.text, variables),
      })),
    })),
  };
}

export function interpolateJsonStrings(
  value: unknown,
  variables: ScriptVariables,
): unknown {
  if (typeof value === 'string') {
    return replacePlaceholders(value, variables);
  }
  if (Array.isArray(value)) {
    return value.map((item) => interpolateJsonStrings(item, variables));
  }
  if (isRecord(value)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        interpolateJsonStrings(item, variables),
      ]),
    );
  }
  return value;
}

export function getSlidePhrases(slide: ScriptSlide): ScriptSegment[] {
  return slide.segments.filter((segment) => segment.type === 'phrase');
}

export function getSlideDescription(slide: ScriptSlide): string {
  return (
    slide.segments.find((segment) => segment.type === 'description')?.text ?? ''
  );
}
