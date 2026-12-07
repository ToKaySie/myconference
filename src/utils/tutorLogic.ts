import type {
  Course,
  CourseStatus,
  LessonDocument,
  LessonDocumentType,
  LessonMilestone,
} from '../types/tutor';

export function filterCourses(
  courses: Course[],
  statusFilter: 'all' | CourseStatus,
  searchQuery: string,
): Course[] {
  const q = searchQuery.trim().toLowerCase();
  return courses.filter((course) => {
    if (statusFilter !== 'all' && course.status !== statusFilter) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      course.title.toLowerCase().includes(q) ||
      course.discipline.toLowerCase().includes(q) ||
      course.objective.toLowerCase().includes(q)
    );
  });
}

export function filterDocuments(
  documents: LessonDocument[],
  courses: Course[],
  courseIdFilter: string,
  searchQuery: string,
): LessonDocument[] {
  const validCourseIds = new Set(courses.map((c) => c.id));
  const q = searchQuery.trim().toLowerCase();

  return documents.filter((doc) => {
    if (!validCourseIds.has(doc.courseId)) {
      return false;
    }
    if (courseIdFilter !== 'all' && doc.courseId !== courseIdFilter) {
      return false;
    }
    if (!q) {
      return true;
    }
    const course = courses.find((c) => c.id === doc.courseId);
    return (
      doc.title.toLowerCase().includes(q) ||
      doc.summary.toLowerCase().includes(q) ||
      doc.content.toLowerCase().includes(q) ||
      (course ? course.title.toLowerCase().includes(q) : false)
    );
  });
}

export function calculateCourseProgress(milestones: LessonMilestone[]): {
  completedCount: number;
  totalCount: number;
  percentage: number;
} {
  const totalCount = milestones.length;
  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0 };
  }
  const completedCount = milestones.filter((m) => m.completed).length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function formatSessionDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export interface NewCourseInput {
  title: string;
  discipline: string;
  objective: string;
  durationMinutes: number;
  milestones?: string[];
}

export function validateNewCourseInput(input: NewCourseInput): {
  valid: boolean;
  errors: Partial<Record<'title' | 'discipline' | 'objective', string>>;
} {
  const errors: Partial<Record<'title' | 'discipline' | 'objective', string>> = {};
  if (!input.title.trim() || input.title.trim().length < 3) {
    errors.title = 'Indiquez un intitulé de cours d’au moins 3 caractères.';
  } else if (input.title.trim().length > 160) {
    errors.title = 'L’intitulé du cours ne doit pas dépasser 160 caractères.';
  }
  if (!input.discipline.trim()) {
    errors.discipline = 'Choisissez une discipline.';
  } else if (input.discipline.trim().length > 80) {
    errors.discipline = 'La discipline ne doit pas dépasser 80 caractères.';
  }
  if (!input.objective.trim() || input.objective.trim().length < 8) {
    errors.objective = 'Précisez votre objectif d’apprentissage (au moins 8 caractères).';
  } else if (input.objective.trim().length > 300) {
    errors.objective = 'L’objectif ne doit pas dépasser 300 caractères.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface NewDocumentInput {
  courseId: string;
  title: string;
  docType: LessonDocumentType;
  summary: string;
  content: string;
}

export function validateNewDocumentInput(input: NewDocumentInput): {
  valid: boolean;
  errors: Partial<Record<'courseId' | 'title' | 'content', string>>;
} {
  const errors: Partial<Record<'courseId' | 'title' | 'content', string>> = {};
  if (!input.courseId.trim()) {
    errors.courseId = 'Sélectionnez un cours existant.';
  }
  if (!input.title.trim() || input.title.trim().length < 3) {
    errors.title = 'Indiquez un titre d’au moins 3 caractères.';
  }
  if (!input.content.trim() || input.content.trim().length < 10) {
    errors.content = 'Rédigez le contenu du document (au moins 10 caractères).';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function createCourseFromInput(
  input: NewCourseInput,
  timestampMs = Date.now(),
): Course {
  const title = input.title.trim().slice(0, 160);
  const discipline = input.discipline.trim().slice(0, 80);
  const objective = input.objective.trim().slice(0, 300);
  const durationMinutes = Math.min(
    90,
    Math.max(20, Math.round(input.durationMinutes || 45)),
  );

  const milestoneTitles =
    input.milestones && input.milestones.length > 0
      ? input.milestones
      : [
          `Cadrage et questions de départ sur « ${title} »`,
          'Exploration du concept central avec exemple concret',
          'Mise en pratique guidée et synthèse personnelle',
        ];

  return {
    id: `course-${timestampMs}`,
    // Les nouveaux cours utilisent la séance générique tant que la
    // génération IA de scripts n’est pas disponible.
    contentId: 'default',
    title,
    discipline,
    objective,
    durationMinutes,
    sessionNumber: 1,
    totalSessions: Math.max(3, milestoneTitles.length),
    status: 'active',
    lastActivityLabel: 'Prêt à démarrer',
    pedagogyMode: 'socrate',
    milestones: milestoneTitles.map((mTitle, idx) => ({
      id: `ms-${timestampMs}-${idx + 1}`,
      title: mTitle,
      completed: false,
    })),
    messages: [
      {
        id: `msg-${timestampMs}-welcome`,
        role: 'tutor',
        content: `Bonjour. Nous ouvrons ce cours particulier de ${discipline} sur « ${title} ». Votre objectif est clair : ${objective}. Par quel aspect souhaitez-vous commencer cette première séance ?`,
        timestamp: 'Maintenant',
      },
    ],
    boardCards: [
      {
        id: `board-${timestampMs}-1`,
        title: `Objectif : ${title}`,
        content: objective,
        kind: 'concept',
        createdAt: 'Début',
      },
    ],
    suggestedPrompts: [
      'Commençons par les notions de base',
      'J’ai déjà une question précise',
    ],
  };
}

export function toggleMilestoneInCourses(
  courses: Course[],
  courseId: string,
  milestoneId: string,
): Course[] {
  return courses.map((course) => {
    if (course.id !== courseId) {
      return course;
    }
    const updatedMilestones = course.milestones.map((ms) =>
      ms.id === milestoneId ? { ...ms, completed: !ms.completed } : ms,
    );
    const allDone =
      updatedMilestones.length > 0 &&
      updatedMilestones.every((ms) => ms.completed);
    return {
      ...course,
      milestones: updatedMilestones,
      status: allDone ? 'completed' : 'active',
    };
  });
}

export function removeDocumentById(
  documents: LessonDocument[],
  docId: string,
): LessonDocument[] {
  return documents.filter((doc) => doc.id !== docId);
}

export function removeCourseAndDocuments(
  courses: Course[],
  documents: LessonDocument[],
  courseId: string,
): { courses: Course[]; documents: LessonDocument[] } {
  return {
    courses: courses.filter((course) => course.id !== courseId),
    documents: documents.filter((doc) => doc.courseId !== courseId),
  };
}

/**
 * Migre les cours stockés avant l’arrivée de contentId.
 * - cours connu du seed : son contenu porte le même identifiant ;
 * - cours personnalisé : séance générique « default » ;
 * - les anciens slides inline sont supprimés.
 */
export function hydrateCoursesWithContentId(
  storedCourses: Course[],
  seedCourses: Course[],
): Course[] {
  const knownContentIds = new Set(seedCourses.map((course) => course.contentId));

  return storedCourses.flatMap((course) => {
    if (!course || typeof course !== 'object') return [];

    const legacy = course as Course & {
      contentId?: string;
      slides?: unknown;
    };
    const storedContentId =
      typeof legacy.contentId === 'string' ? legacy.contentId.trim() : '';
    const contentId =
      storedContentId ||
      (knownContentIds.has(course.id) ? course.id : 'default');
    const { slides: _legacySlides, ...rest } = legacy;

    return [{ ...rest, contentId }];
  });
}
