import { useEffect, useMemo, useState } from 'react';
import { BoardsView } from './components/BoardsView';
import { CoursesView } from './components/CoursesView';
import { LessonRoom } from './components/LessonRoom';
import { LessonsDocsView } from './components/LessonsDocsView';
import { NewCourseModal } from './components/NewCourseModal';
import { TopNav } from './components/TopNav';
import { INITIAL_COURSES, INITIAL_DOCUMENTS } from './data/seedData';
import type {
  AppView,
  Course,
  LessonDocument,
  LessonDocumentType,
} from './types/tutor';
import {
  createCourseFromInput,
  hydrateCoursesWithContentId,
  removeCourseAndDocuments,
} from './utils/tutorLogic';

const COURSES_STORAGE_KEY = 'precepteur.courses.v3';
const DOCS_STORAGE_KEY = 'precepteur.documents.v3';

function loadStoredCourses(): Course[] {
  try {
    const raw = window.localStorage.getItem(COURSES_STORAGE_KEY);
    if (!raw) return INITIAL_COURSES;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_COURSES;
    return hydrateCoursesWithContentId(parsed as Course[], INITIAL_COURSES);
  } catch {
    return INITIAL_COURSES;
  }
}

function loadStoredDocuments(): LessonDocument[] {
  try {
    const raw = window.localStorage.getItem(DOCS_STORAGE_KEY);
    if (!raw) return INITIAL_DOCUMENTS;
    const parsed = JSON.parse(raw) as LessonDocument[];
    return Array.isArray(parsed) ? parsed : INITIAL_DOCUMENTS;
  } catch {
    return INITIAL_DOCUMENTS;
  }
}

function formatCurrentClock(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export default function App() {
  const [courses, setCourses] = useState<Course[]>(loadStoredCourses);
  const [documents, setDocuments] = useState<LessonDocument[]>(loadStoredDocuments);
  const [activeView, setActiveView] = useState<AppView>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'classroom' : 'courses';
  });
  const [activeCourseId, setActiveCourseId] = useState<string>(() => {
    const initial = loadStoredCourses();
    return initial[0]?.id ?? INITIAL_COURSES[0]?.id ?? '';
  });
  const [lessonsCourseFilter, setLessonsCourseFilter] = useState<string>('all');
  const [newCourseOpen, setNewCourseOpen] = useState(false);
  const [isGeneratingDoc, setIsGeneratingDoc] = useState(false);
  const [docGenError, setDocGenError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses));
    } catch {
      // Ignore storage quota issues gracefully.
    }
  }, [courses]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(documents));
    } catch {
      // Ignore storage quota issues gracefully.
    }
  }, [documents]);

  const documentsCountByCourse = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const doc of documents) {
      counts[doc.courseId] = (counts[doc.courseId] ?? 0) + 1;
    }
    return counts;
  }, [documents]);

  const activeCourse = courses.find((c) => c.id === activeCourseId) ?? courses[0];

  const handleJoinCourse = (courseId: string) => {
    setActiveCourseId(courseId);
    setActiveView('classroom');
  };

  const handleOpenCourseDocs = (courseId: string) => {
    setLessonsCourseFilter(courseId);
    setActiveView('lessons');
  };

  const handleCreateCourse = (input: {
    title: string;
    discipline: string;
    objective: string;
    durationMinutes: number;
  }) => {
    const created = createCourseFromInput(input);
    setCourses((prev) => [created, ...prev]);
    setActiveCourseId(created.id);
    setActiveView('courses');
  };

  const handleAddDocument = (input: {
    courseId: string;
    title: string;
    docType: LessonDocumentType;
    summary: string;
    content: string;
  }) => {
    const doc: LessonDocument = {
      id: `doc-${Date.now()}`,
      courseId: input.courseId,
      title: input.title,
      docType: input.docType,
      summary: input.summary,
      content: input.content,
      updatedAt: `Aujourd’hui · ${formatCurrentClock()}`,
    };
    setDocuments((prev) => [doc, ...prev]);
  };

  const handleGenerateDocument = async (input: {
    courseId: string;
    docType: LessonDocumentType;
    focusTopic?: string;
  }): Promise<LessonDocument | null> => {
    const course = courses.find((c) => c.id === input.courseId);
    if (!course) return null;

    setIsGeneratingDoc(true);
    setDocGenError(null);

    try {
      const response = await fetch('/api/tutor/document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseTitle: course.title,
          discipline: course.discipline,
          objective: course.objective,
          docType: input.docType,
          focusTopic: input.focusTopic,
        }),
      });

      const data = (await response.json()) as {
        title?: string;
        summary?: string;
        content?: string;
        error?: string;
      };

      if (!response.ok) {
        setDocGenError(data.error ?? 'Impossible de rédiger le document.');
        return null;
      }

      const created: LessonDocument = {
        id: `doc-${Date.now()}`,
        courseId: course.id,
        title: data.title ?? `Fiche : ${course.title}`,
        docType: input.docType,
        summary: data.summary ?? 'Document rédigé pour votre cours.',
        content: data.content ?? '',
        updatedAt: `Aujourd’hui · ${formatCurrentClock()}`,
      };

      setDocuments((prev) => [created, ...prev]);
      return created;
    } catch {
      setDocGenError('Erreur réseau lors de la génération du document.');
      return null;
    } finally {
      setIsGeneratingDoc(false);
    }
  };

  const handleDeleteCourse = (courseId: string) => {
    const remainingCourses = courses.filter((c) => c.id !== courseId);
    const { courses: nextCourses, documents: nextDocuments } = removeCourseAndDocuments(
      courses,
      documents,
      courseId
    );
    setCourses(nextCourses);
    setDocuments(nextDocuments);

    if (activeCourseId === courseId) {
      setActiveCourseId(remainingCourses[0]?.id ?? '');
    }
    if (lessonsCourseFilter === courseId) {
      setLessonsCourseFilter('all');
    }
    if (activeView === 'classroom' && activeCourseId === courseId) {
      setActiveView('courses');
    }
  };

  if (activeView === 'classroom' && activeCourse) {
    return <LessonRoom course={activeCourse} onLeave={() => setActiveView('courses')} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA]">
      <TopNav
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'lessons') {
            setDocGenError(null);
          }
          setActiveView(view);
        }}
        onOpenNewCourse={() => setNewCourseOpen(true)}
      />

      <div className="flex-1">
        {activeView === 'courses' && (
          <CoursesView
            courses={courses}
            documentsCountByCourse={documentsCountByCourse}
            onJoinCourse={handleJoinCourse}
            onOpenCourseDocs={handleOpenCourseDocs}
            onDeleteCourse={handleDeleteCourse}
            onOpenNewCourse={() => setNewCourseOpen(true)}
          />
        )}

        {activeView === 'lessons' && (
          <LessonsDocsView
            courses={courses}
            documents={documents}
            initialCourseFilter={lessonsCourseFilter}
            onAddDocument={handleAddDocument}
            onGenerateDocument={handleGenerateDocument}
            onJoinCourse={handleJoinCourse}
            isGenerating={isGeneratingDoc}
            generationError={docGenError}
          />
        )}

        {activeView === 'boards' && <BoardsView />}
      </div>

      <footer className="border-t border-zinc-200 bg-white mt-12">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>Précepteur · Cours particuliers avec professeur IA</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveView('courses')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Mes cours
            </button>
            <button
              type="button"
              onClick={() => setActiveView('lessons')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Mes leçons
            </button>
            <button
              type="button"
              onClick={() => setActiveView('boards')}
              className="hover:text-[#111827] cursor-pointer"
            >
              Planches
            </button>
          </div>
        </div>
      </footer>

      <NewCourseModal
        open={newCourseOpen}
        onClose={() => setNewCourseOpen(false)}
        onCreate={handleCreateCourse}
      />
    </div>
  );
}
