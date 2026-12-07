import { useEffect, useState } from 'react';
import type { Course } from '../types/tutor';
import {
  CourseContentError,
  loadCourseContent,
  type LoadedCourseContent,
} from '../lib/courseContent';

export interface UseCourseContentResult {
  status: 'loading' | 'ready' | 'error';
  content: LoadedCourseContent | null;
  message: string | null;
  retry: () => void;
}

interface ContentState {
  status: 'loading' | 'ready' | 'error';
  content: LoadedCourseContent | null;
  message: string | null;
}

export function useCourseContent(course: Course): UseCourseContentResult {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ContentState>({
    status: 'loading',
    content: null,
    message: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading', content: null, message: null });

    loadCourseContent(course, { signal: controller.signal })
      .then((content) => {
        if (controller.signal.aborted) return;
        setState({ status: 'ready', content, message: null });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          error instanceof CourseContentError
            ? error.message
            : 'Impossible de charger la séance pour le moment.';
        setState({ status: 'error', content: null, message });
      });

    return () => controller.abort();
  }, [
    attempt,
    course.contentId,
    course.durationMinutes,
    course.discipline,
    course.objective,
    course.title,
  ]);

  return {
    ...state,
    retry: () => setAttempt((value) => value + 1),
  };
}
