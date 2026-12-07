import { ArrowRight, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { Course, CourseStatus } from '../types/tutor';
import { calculateCourseProgress, filterCourses } from '../utils/tutorLogic';

interface CoursesViewProps {
  courses: Course[];
  documentsCountByCourse: Record<string, number>;
  onJoinCourse: (courseId: string) => void;
  onOpenCourseDocs: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onOpenNewCourse: () => void;
}

export function CoursesView({
  courses,
  documentsCountByCourse,
  onJoinCourse,
  onOpenCourseDocs,
  onDeleteCourse,
  onOpenNewCourse,
}: CoursesViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | CourseStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const nextCourse = courses.find((c) => c.status === 'active') ?? courses[0] ?? null;
  const filteredCourses = filterCourses(courses, statusFilter, searchQuery);

  return (
    <main className="mx-auto max-w-[1200px] px-4 sm:px-8 py-10 space-y-12">
      <section
        aria-labelledby="student-hero-title"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
      >
        <div className="lg:col-span-5 flex flex-col justify-between py-2">
          <div>
            <p className="text-sm text-zinc-500">Espace élève</p>
            <h1
              id="student-hero-title"
              className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] leading-[1.15]"
            >
              Apprenez en tête-à-tête, à votre rythme.
            </h1>
            <p className="mt-4 text-base text-zinc-600 leading-relaxed max-w-prose">
              Ici, pas de programme subi ni de classe surpeuplée. Rejoignez votre professeur IA quand vous êtes prêt, posez chaque question librement et avancez par compréhension réelle.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-200 grid grid-cols-3 gap-4">
            <div>
              <p className="text-2xl font-semibold text-[#111827] tabular-nums">
                {courses.filter((c) => c.status === 'active').length}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">Cours en cours</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#111827] tabular-nums">
                {courses.reduce((acc, c) => acc + c.milestones.filter((m) => m.completed).length, 0)}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">Notions acquises</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-[#111827] tabular-nums">1 : 1</p>
              <p className="text-xs text-zinc-500 mt-0.5">Format individuel</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {nextCourse ? (
            <div className="h-full rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-4 text-xs text-zinc-500">
                  <span>Prochaine séance recommandée</span>
                  <span className="font-mono tabular-nums">{nextCourse.lastActivityLabel}</span>
                </div>

                <div className="mt-5">
                  <p className="text-xs text-zinc-500">
                    {nextCourse.discipline} · Professeur IA · {nextCourse.durationMinutes} min
                  </p>
                  <h2 className="mt-1.5 text-2xl font-semibold text-[#111827] leading-snug">
                    {nextCourse.title}
                  </h2>
                </div>

                <p className="mt-4 text-sm sm:text-base text-zinc-700 leading-relaxed">
                  {nextCourse.objective}
                </p>
              </div>

              <div className="mt-8 pt-5 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 max-w-xs">
                  {(() => {
                    const progress = calculateCourseProgress(nextCourse.milestones);
                    return (
                      <div>
                        <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                          <span>Progression du module</span>
                          <span className="font-mono tabular-nums">
                            {progress.completedCount}/{progress.totalCount} étapes
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                          <div
                            className="h-full bg-[#1D4ED8] transition-all"
                            style={{ width: `${progress.percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <button
                  type="button"
                  onClick={() => onJoinCourse(nextCourse.id)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                >
                  <span>Rejoindre la séance</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full rounded-xl border border-zinc-200 bg-white p-8 flex flex-col items-start justify-center">
              <h2 className="text-xl font-semibold text-[#111827]">Aucun cours planifié</h2>
              <p className="mt-2 text-sm text-zinc-600">
                Créez votre premier cours particulier pour démarrer une séance avec votre professeur IA.
              </p>
              <button
                type="button"
                onClick={onOpenNewCourse}
                className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] cursor-pointer"
              >
                Créer un cours
              </button>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="courses-list-heading" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
          <div>
            <h2 id="courses-list-heading" className="text-2xl font-semibold text-[#111827]">
              Vos cours particuliers
            </h2>
            <p className="mt-1 text-sm text-zinc-500">
              Reprenez n’importe quelle salle d’étude exactement là où vous l’avez laissée.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <label htmlFor="courses-search-input" className="sr-only">
                Rechercher un cours
              </label>
              <input
                id="courses-search-input"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un cours…"
                className="w-full sm:w-64 rounded-lg border border-zinc-200 bg-white pl-9 pr-3 py-2 text-sm text-[#111827] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
              />
            </div>

            <div
              role="group"
              aria-label="Filtrer les cours par statut"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-zinc-100 border border-zinc-200"
            >
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'active', label: 'En cours' },
                  { id: 'completed', label: 'Terminés' },
                ] as const
              ).map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-zinc-600 hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center">
            <p className="text-base font-medium text-[#111827]">
              Aucun cours ne correspond à votre recherche.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Modifiez vos filtres ou créez un nouveau cours particulier sur mesure.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
              >
                Réinitialiser les filtres
              </button>
              <button
                type="button"
                onClick={onOpenNewCourse}
                className="px-4 py-2 text-sm font-medium text-white bg-[#111827] rounded-lg hover:bg-zinc-800 cursor-pointer"
              >
                Nouveau cours
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course) => {
              const progress = calculateCourseProgress(course.milestones);
              const isCompleted = course.status === 'completed';
              const docsCount = documentsCountByCourse[course.id] ?? 0;

              return (
                <article
                  key={course.id}
                  className="rounded-xl border border-zinc-200 bg-white p-6 flex flex-col justify-between hover:border-zinc-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-500">
                      <span className="truncate">
                        {course.discipline} · Séance {course.sessionNumber} sur {course.totalSessions}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono tabular-nums">
                          {isCompleted ? 'Cycle achevé' : `${course.durationMinutes} min`}
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteCourse(course.id)}
                          aria-label={`Supprimer le cours ${course.title}`}
                          title="Supprimer ce cours"
                          className="h-8 w-8 -mr-1.5 flex items-center justify-center rounded-lg text-zinc-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-3 text-xl font-semibold text-[#111827] leading-snug">
                      {course.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-zinc-600 leading-relaxed line-clamp-2">
                      {course.objective}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between text-xs text-zinc-500 mb-1.5">
                        <span>{isCompleted ? 'Acquis' : 'Avancement'}</span>
                        <span className="font-mono tabular-nums">{progress.percentage}%</span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full ${isCompleted ? 'bg-emerald-600' : 'bg-[#111827]'}`}
                          style={{ width: `${progress.percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenCourseDocs(course.id)}
                        className="px-3 py-2 text-xs font-medium text-zinc-600 hover:text-[#111827] hover:bg-zinc-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Leçons ({docsCount})
                      </button>

                      <button
                        type="button"
                        onClick={() => onJoinCourse(course.id)}
                        className="px-4 py-2 text-sm font-medium text-[#111827] bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                      >
                        {isCompleted ? 'Revoir le cours' : 'Rejoindre le cours'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
