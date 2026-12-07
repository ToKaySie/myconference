import { ArrowRight, FilePlus2, FileText, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type { Course, LessonDocument, LessonDocumentType } from '../types/tutor';
import { filterDocuments, validateNewDocumentInput } from '../utils/tutorLogic';

interface LessonsDocsViewProps {
  courses: Course[];
  documents: LessonDocument[];
  initialCourseFilter?: string;
  onAddDocument: (input: {
    courseId: string;
    title: string;
    docType: LessonDocumentType;
    summary: string;
    content: string;
  }) => void;
  onGenerateDocument: (input: {
    courseId: string;
    docType: LessonDocumentType;
    focusTopic?: string;
  }) => Promise<LessonDocument | null>;
  onJoinCourse: (courseId: string) => void;
  isGenerating: boolean;
  generationError: string | null;
}

const DOC_TYPE_LABELS: Record<LessonDocumentType, string> = {
  fiche: 'Fiche de synthèse',
  resume: 'Résumé',
  exercices: 'Exercices',
  reference: 'Document de référence',
};

export function LessonsDocsView({
  courses,
  documents,
  initialCourseFilter = 'all',
  onAddDocument,
  onGenerateDocument,
  onJoinCourse,
  isGenerating,
  generationError,
}: LessonsDocsViewProps) {
  const [courseFilter, setCourseFilter] = useState<string>(initialCourseFilter);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    documents[0]?.id ?? null
  );

  const [modalMode, setModalMode] = useState<'closed' | 'manual' | 'ai'>('closed');
  const [formCourseId, setFormCourseId] = useState(courses[0]?.id ?? '');
  const [formType, setFormType] = useState<LessonDocumentType>('fiche');
  const [formTitle, setFormTitle] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formErrors, setFormErrors] = useState<
    Partial<Record<'courseId' | 'title' | 'content', string>>
  >({});

  useEffect(() => {
    setCourseFilter(initialCourseFilter);
  }, [initialCourseFilter]);

  const filteredDocuments = filterDocuments(documents, courses, courseFilter, searchQuery);

  useEffect(() => {
    if (
      filteredDocuments.length > 0 &&
      !filteredDocuments.some((d) => d.id === selectedDocId)
    ) {
      setSelectedDocId(filteredDocuments[0].id);
    } else if (filteredDocuments.length === 0) {
      setSelectedDocId(null);
    }
  }, [filteredDocuments, selectedDocId]);

  const selectedDoc =
    filteredDocuments.find((d) => d.id === selectedDocId) ?? filteredDocuments[0] ?? null;
  const selectedCourse = selectedDoc
    ? courses.find((c) => c.id === selectedDoc.courseId) ?? null
    : null;

  const openModal = (mode: 'manual' | 'ai') => {
    const defaultCourseId =
      courseFilter !== 'all' ? courseFilter : courses[0]?.id ?? '';
    setFormCourseId(defaultCourseId);
    setFormType('fiche');
    setFormTitle('');
    setFormSummary('');
    setFormContent('');
    setFormTopic('');
    setFormErrors({});
    setModalMode(mode);
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateNewDocumentInput({
      courseId: formCourseId,
      title: formTitle,
      docType: formType,
      summary: formSummary,
      content: formContent,
    });
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    onAddDocument({
      courseId: formCourseId,
      title: formTitle.trim(),
      docType: formType,
      summary:
        formSummary.trim() || 'Document de travail rattaché au cours.',
      content: formContent.trim(),
    });
    setModalMode('closed');
  };

  const handleAiSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formCourseId) {
      setFormErrors({ courseId: 'Sélectionnez un cours existant.' });
      return;
    }
    const created = await onGenerateDocument({
      courseId: formCourseId,
      docType: formType,
      focusTopic: formTopic.trim() || undefined,
    });
    if (created) {
      setSelectedDocId(created.id);
      setModalMode('closed');
    }
  };

  return (
    <main className="mx-auto max-w-[1200px] px-4 sm:px-8 py-10 space-y-8">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-zinc-200">
        <div className="max-w-2xl">
          <p className="text-sm text-zinc-500">Bibliothèque de cours</p>
          <h1 className="mt-2 text-3xl font-semibold text-[#111827]">Mes leçons</h1>
          <p className="mt-2 text-base text-zinc-600 leading-relaxed">
            Tous les documents de référence, fiches de synthèse et séries d’exercices correspondant à vos cours existants.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={courses.length === 0}
            onClick={() => openModal('manual')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] bg-white border border-zinc-200 hover:bg-zinc-50 disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="h-4 w-4" />
            <span>Ajouter un document</span>
          </button>

          <button
            type="button"
            disabled={courses.length === 0}
            onClick={() => openModal('ai')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>Générer une fiche IA</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <label htmlFor="lessons-course-filter" className="text-xs font-medium text-zinc-600 whitespace-nowrap">
            Cours associé :
          </label>
          <select
            id="lessons-course-filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
          >
            <option value="all">Tous les cours ({courses.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title} ({c.discipline})
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <label htmlFor="lessons-search-input" className="sr-only">
            Rechercher un document
          </label>
          <input
            id="lessons-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un document…"
            className="w-full sm:w-64 rounded-lg border border-zinc-200 bg-white pl-9 pr-3 py-2 text-sm text-[#111827] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>
      </div>

      {filteredDocuments.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-10 text-center space-y-4">
          <p className="text-base font-medium text-[#111827]">
            Aucun document disponible pour cette sélection.
          </p>
          <p className="text-sm text-zinc-500">
            Ajoutez votre propre fiche ou demandez au professeur IA de rédiger un document pour l’un de vos cours.
          </p>
          <div className="flex items-center justify-center gap-3">
            {(courseFilter !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setCourseFilter('all');
                  setSearchQuery('');
                }}
                className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
              >
                Afficher tous les documents
              </button>
            )}
            <button
              type="button"
              onClick={() => openModal('ai')}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Générer une fiche IA
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            aria-label="Liste des documents de leçon"
            className="lg:col-span-5 space-y-3"
          >
            {filteredDocuments.map((doc) => {
              const linkedCourse = courses.find((c) => c.id === doc.courseId);
              const active = selectedDoc?.id === doc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedDocId(doc.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    active
                      ? 'border-[#111827] bg-white shadow-xs'
                      : 'border-zinc-200 bg-white/70 hover:bg-white hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="truncate">
                      {linkedCourse?.discipline ?? 'Cours'} · {DOC_TYPE_LABELS[doc.docType]}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">{doc.updatedAt}</span>
                  </div>

                  <h2 className="mt-2 text-base font-semibold text-[#111827] leading-snug font-sans">
                    {doc.title}
                  </h2>

                  {linkedCourse && (
                    <p className="mt-1 text-xs text-[#1D4ED8] truncate">
                      Cours : {linkedCourse.title}
                    </p>
                  )}

                  <p className="mt-2 text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                    {doc.summary}
                  </p>
                </button>
              );
            })}
          </div>

          <article
            aria-label="Lecteur de document"
            className="lg:col-span-7 rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 space-y-6"
          >
            {selectedDoc && (
              <>
                <div className="space-y-3 pb-5 border-b border-zinc-200">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <FileText className="h-3.5 w-3.5" />
                      <span>{DOC_TYPE_LABELS[selectedDoc.docType]}</span>
                    </span>
                    {selectedCourse && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">{selectedCourse.discipline}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums whitespace-nowrap">
                      {selectedDoc.updatedAt}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold text-[#111827] leading-snug">
                        {selectedDoc.title}
                      </h2>

                      {selectedCourse && (
                        <p className="mt-1.5 text-sm text-zinc-600">
                          Associé au cours :{' '}
                          <span className="font-medium text-[#111827]">{selectedCourse.title}</span>
                        </p>
                      )}
                    </div>

                    {selectedCourse && (
                      <button
                        type="button"
                        onClick={() => onJoinCourse(selectedCourse.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Rejoindre le cours</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="text-sm text-zinc-600 bg-[#FAFAFA] border border-zinc-200 rounded-lg p-4 leading-relaxed">
                  {selectedDoc.summary}
                </p>

                <div className="text-sm sm:text-[15px] text-[#111827] whitespace-pre-wrap leading-relaxed font-sans">
                  {selectedDoc.content}
                </div>
              </>
            )}
          </article>
        </div>
      )}

      {modalMode !== 'closed' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 px-4 py-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
              <div>
                <h2 id="doc-modal-title" className="text-xl font-semibold text-[#111827]">
                  {modalMode === 'ai'
                    ? 'Générer un document avec le professeur IA'
                    : 'Ajouter un document de leçon'}
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Ce document sera directement rattaché à l’un de vos cours existants.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalMode('closed')}
                aria-label="Fermer la fenêtre"
                className="h-9 w-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-[#111827] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalMode === 'manual' ? (
              <form onSubmit={handleManualSubmit} noValidate className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="doc-course-select" className="block text-sm font-medium text-[#111827]">
                      Cours existant
                    </label>
                    <select
                      id="doc-course-select"
                      value={formCourseId}
                      onChange={(e) => setFormCourseId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                    {formErrors.courseId && (
                      <p className="mt-1 text-xs text-red-700" role="alert">
                        {formErrors.courseId}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="doc-type-select" className="block text-sm font-medium text-[#111827]">
                      Type de document
                    </label>
                    <select
                      id="doc-type-select"
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as LessonDocumentType)}
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="fiche">Fiche de synthèse</option>
                      <option value="resume">Résumé</option>
                      <option value="exercices">Exercices</option>
                      <option value="reference">Document de référence</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="doc-title-input" className="block text-sm font-medium text-[#111827]">
                    Titre du document
                  </label>
                  <input
                    id="doc-title-input"
                    type="text"
                    value={formTitle}
                    onChange={(e) => {
                      setFormTitle(e.target.value);
                      if (formErrors.title) setFormErrors((p) => ({ ...p, title: undefined }));
                    }}
                    placeholder="Ex. Méthode d’étude d’une tangente"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                  />
                  {formErrors.title && (
                    <p className="mt-1 text-xs text-red-700" role="alert">
                      {formErrors.title}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="doc-summary-input" className="block text-sm font-medium text-[#111827]">
                    Résumé court (optionnel)
                  </label>
                  <input
                    id="doc-summary-input"
                    type="text"
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    placeholder="Ex. Points essentiels à retenir pour cette notion."
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="doc-content-input" className="block text-sm font-medium text-[#111827]">
                    Contenu du document
                  </label>
                  <textarea
                    id="doc-content-input"
                    rows={5}
                    value={formContent}
                    onChange={(e) => {
                      setFormContent(e.target.value);
                      if (formErrors.content) setFormErrors((p) => ({ ...p, content: undefined }));
                    }}
                    placeholder="Définitions, formules, étapes ou exercices…"
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                  />
                  {formErrors.content && (
                    <p className="mt-1 text-xs text-red-700" role="alert">
                      {formErrors.content}
                    </p>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalMode('closed')}
                    className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-medium text-white bg-[#111827] hover:bg-zinc-800 rounded-lg cursor-pointer"
                  >
                    Enregistrer le document
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={(e) => void handleAiSubmit(e)} noValidate className="mt-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ai-doc-course-select" className="block text-sm font-medium text-[#111827]">
                      Cours existant
                    </label>
                    <select
                      id="ai-doc-course-select"
                      value={formCourseId}
                      onChange={(e) => setFormCourseId(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ai-doc-type-select" className="block text-sm font-medium text-[#111827]">
                      Format souhaité
                    </label>
                    <select
                      id="ai-doc-type-select"
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as LessonDocumentType)}
                      className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                    >
                      <option value="fiche">Fiche de synthèse</option>
                      <option value="resume">Résumé</option>
                      <option value="exercices">Série d’exercices</option>
                      <option value="reference">Document de référence</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="ai-doc-topic-input" className="block text-sm font-medium text-[#111827]">
                    Précision sur le contenu (optionnel)
                  </label>
                  <input
                    id="ai-doc-topic-input"
                    type="text"
                    value={formTopic}
                    onChange={(e) => setFormTopic(e.target.value)}
                    placeholder="Ex. Insister sur les cas limites et exemples simples."
                    className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
                  />
                </div>

                {generationError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3" role="alert">
                    {generationError}
                  </p>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setModalMode('closed')}
                    className="px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isGenerating}
                    className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:bg-zinc-400 rounded-lg cursor-pointer"
                  >
                    {isGenerating ? 'Rédaction en cours…' : 'Rédiger le document'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
