import type { Course } from '../types/tutor';
import type { ScriptSegment, ScriptVariables } from '../types/courseScript';
import type { NormalizedSketchSlide } from './sketchBoard';
import { parseSketchBoardJson } from './sketchBoard';
import {
  getSlideDescription,
  getSlidePhrases,
  interpolateJsonStrings,
  interpolateScript,
  parseCourseScript,
} from './courseScript';

type CourseContentSource = Pick<
  Course,
  'contentId' | 'title' | 'discipline' | 'objective' | 'durationMinutes'
>;

export interface LoadedCourseSlide {
  order: number;
  board: string;
  title: string;
  subtitle: string;
  boardSpec: NormalizedSketchSlide;
  phrases: ScriptSegment[];
  description: string;
}

export interface LoadedCourseContent {
  courseId: string;
  slides: LoadedCourseSlide[];
}

export class CourseContentError extends Error {
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = 'CourseContentError';
    this.cause = cause;
  }
}

const contentCache = new Map<string, LoadedCourseContent>();

function getContentKey(source: CourseContentSource): string {
  return JSON.stringify({
    contentId: source.contentId,
    title: source.title,
    discipline: source.discipline,
    objective: source.objective,
    durationMinutes: source.durationMinutes,
  });
}

function getScriptUrl(contentId: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const relativePath = `content/courses/${encodeURIComponent(contentId)}/script.json`;
  return new URL(`${normalizedBase}${relativePath}`, window.location.href).toString();
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  );
}

async function fetchJson(url: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;

  try {
    response = await fetch(url, {
      signal,
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (signal?.aborted || isAbortError(error)) {
      throw error;
    }
    throw new CourseContentError(
      'Impossible de contacter le serveur pour charger la séance.',
      error,
    );
  }

  if (!response.ok) {
    throw new CourseContentError(
      `Le fichier « ${new URL(url).pathname} » est introuvable (${response.status}).`,
    );
  }

  try {
    return await response.json();
  } catch (error) {
    if (signal?.aborted) {
      throw error;
    }
    throw new CourseContentError(
      `Le fichier « ${new URL(url).pathname} » n’est pas un JSON valide.`,
      error,
    );
  }
}

function isBoardInsideCourse(
  boardUrl: string,
  scriptUrl: string,
): boolean {
  const board = new URL(boardUrl);
  const script = new URL(scriptUrl);
  if (board.origin !== script.origin) return false;
  const folder = script.pathname.slice(0, script.pathname.lastIndexOf('/') + 1);
  return board.pathname.startsWith(folder);
}

export async function loadCourseContent(
  source: CourseContentSource,
  options: { signal?: AbortSignal } = {},
): Promise<LoadedCourseContent> {
  const contentId = source.contentId || 'default';
  const cacheKey = getContentKey(source);
  const cached = contentCache.get(cacheKey);
  if (cached) return cached;

  const scriptUrl = getScriptUrl(contentId);
  const rawScript = await fetchJson(scriptUrl, options.signal);
  const parsedScript = parseCourseScript(rawScript, contentId);

  if (!parsedScript.ok) {
    throw new CourseContentError(
      `Le script du cours est invalide : ${parsedScript.error}`,
    );
  }

  const variables: ScriptVariables = {
    title: source.title,
    discipline: source.discipline,
    objective: source.objective,
    durationMinutes: source.durationMinutes,
  };
  const script = interpolateScript(parsedScript.script, variables);

  const slides = await Promise.all(
    script.slides.map(async (slide) => {
      const boardUrl = new URL(slide.board, scriptUrl).toString();

      if (!isBoardInsideCourse(boardUrl, scriptUrl)) {
        throw new CourseContentError(
          `La planche « ${slide.board} » sort du dossier du cours.`,
        );
      }

      const rawBoard = await fetchJson(boardUrl, options.signal);
      const interpolatedBoard = interpolateJsonStrings(rawBoard, variables);
      const parsedBoard = parseSketchBoardJson(
        JSON.stringify(interpolatedBoard),
      );

      if (!parsedBoard.ok) {
        throw new CourseContentError(
          `La planche « ${slide.board} » est invalide : ${parsedBoard.error}`,
        );
      }

      return {
        order: slide.order,
        board: slide.board,
        title: slide.title,
        subtitle: slide.subtitle,
        boardSpec: parsedBoard.spec,
        phrases: getSlidePhrases(slide),
        description: getSlideDescription(slide),
      } satisfies LoadedCourseSlide;
    }),
  );

  const content: LoadedCourseContent = {
    courseId: contentId,
    slides,
  };
  contentCache.set(cacheKey, content);
  return content;
}
