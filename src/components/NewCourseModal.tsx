import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { validateNewCourseInput } from '../utils/tutorLogic';

interface NewCourseModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: {
    title: string;
    discipline: string;
    objective: string;
    durationMinutes: number;
  }) => void;
}

const DISCIPLINES = ['Mathématiques', 'Philosophie', 'Physique', 'Langues', 'Histoire'];

export function NewCourseModal({ open, onClose, onCreate }: NewCourseModalProps) {
  const [title, setTitle] = useState('');
  const [discipline, setDiscipline] = useState('Mathématiques');
  const [objective, setObjective] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [errors, setErrors] = useState<Partial<Record<'title' | 'discipline' | 'objective', string>>>({});

  if (!open) {
    return null;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateNewCourseInput({
      title,
      discipline,
      objective,
      durationMinutes,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onCreate({ title, discipline, objective, durationMinutes });
    setTitle('');
    setObjective('');
    setDurationMinutes(45);
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/35 px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-course-dialog-title"
    >
      <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
          <div>
            <h2 id="new-course-dialog-title" className="text-xl font-semibold text-[#111827]">
              Préparer un nouveau cours particulier
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Définissez votre sujet et votre objectif. Aucun prérequis scolaire imposé.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
            className="h-9 w-9 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-[#111827] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label htmlFor="course-title-input" className="block text-sm font-medium text-[#111827]">
              Sujet du cours
            </label>
            <input
              id="course-title-input"
              type="text"
              maxLength={160}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="Ex. Lois de Kepler, Géométrie vectorielle, Éthique..."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-700" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="course-discipline-select" className="block text-sm font-medium text-[#111827]">
                Discipline
              </label>
              <select
                id="course-discipline-select"
                value={discipline}
                onChange={(e) => setDiscipline(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              >
                {DISCIPLINES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="course-duration-select" className="block text-sm font-medium text-[#111827]">
                Durée d’une séance
              </label>
              <select
                id="course-duration-select"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#1D4ED8] focus:outline-none"
              >
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="course-objective-input" className="block text-sm font-medium text-[#111827]">
              Ce que vous voulez comprendre ou maîtriser
            </label>
            <textarea
              id="course-objective-input"
              rows={3}
              maxLength={300}
              value={objective}
              onChange={(e) => {
                setObjective(e.target.value);
                if (errors.objective) setErrors((prev) => ({ ...prev, objective: undefined }));
              }}
              placeholder="Ex. Comprendre pourquoi les orbites sont elliptiques sans me perdre dans les calculs."
              className="mt-1.5 w-full rounded-lg border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-zinc-400 focus:border-[#1D4ED8] focus:outline-none"
            />
            {errors.objective && (
              <p className="mt-1 text-xs text-red-700" role="alert">
                {errors.objective}
              </p>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-zinc-700 hover:text-[#111827] rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer"
            >
              Créer le cours
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
