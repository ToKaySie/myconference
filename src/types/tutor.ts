export type PedagogyMode = 'socrate' | 'direct' | 'exercice';

export type CourseStatus = 'active' | 'completed';

export type BoardCardKind = 'concept' | 'formule' | 'exemple' | 'synthese';

export interface TutorMessage {
  id: string;
  role: 'student' | 'tutor';
  content: string;
  timestamp: string;
}

export interface BoardCard {
  id: string;
  title: string;
  content: string;
  kind: BoardCardKind;
  createdAt: string;
}

export interface LessonMilestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Course {
  id: string;
  /**
   * Identifiant du dossier de contenu sous public/content/courses/.
   * Le script et les planches d’une séance sont résolus à partir de cette clé.
   */
  contentId: string;
  title: string;
  discipline: string;
  objective: string;
  durationMinutes: number;
  sessionNumber: number;
  totalSessions: number;
  status: CourseStatus;
  lastActivityLabel: string;
  pedagogyMode: PedagogyMode;
  milestones: LessonMilestone[];
  messages: TutorMessage[];
  boardCards: BoardCard[];
  suggestedPrompts: string[];
}

export type LessonDocumentType = 'fiche' | 'resume' | 'exercices' | 'reference';

export interface LessonDocument {
  id: string;
  courseId: string;
  title: string;
  docType: LessonDocumentType;
  summary: string;
  content: string;
  updatedAt: string;
}

export type AppView = 'courses' | 'lessons' | 'boards' | 'classroom';

