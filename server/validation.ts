import { AppError } from './errors';

export type PedagogyMode = 'socrate' | 'direct' | 'exercice';
export type DocumentType = 'fiche' | 'resume' | 'exercices' | 'reference';

export interface IncomingMessage {
  role: 'student' | 'tutor';
  content: string;
}

export interface TutorChatPayload {
  courseTitle: string;
  discipline: string;
  objective: string;
  pedagogyMode: PedagogyMode;
  activeMilestone?: string;
  messages: IncomingMessage[];
}

export interface DocumentGeneratePayload {
  courseTitle: string;
  discipline: string;
  objective: string;
  docType: DocumentType;
  focusTopic?: string;
}

const PEDAGOGY_MODES: readonly PedagogyMode[] = ['socrate', 'direct', 'exercice'];
const DOCUMENT_TYPES: readonly DocumentType[] = [
  'fiche',
  'resume',
  'exercices',
  'reference',
];

const MAX_MESSAGES = 50;
const KEPT_MESSAGES = 16;

function invalid(message: string): never {
  throw new AppError(400, message, 'INVALID_PAYLOAD');
}

function asRecord(value: unknown, message: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    invalid(message);
  }
  return value as Record<string, unknown>;
}

function readString(
  value: unknown,
  field: string,
  options: {
    required?: boolean;
    min?: number;
    max: number;
    fallback?: string;
  },
): string {
  const { required = false, min = 1, max, fallback = '' } = options;

  if (value === undefined || value === null) {
    if (required) {
      invalid(`Le champ « ${field} » est requis.`);
    }
    return fallback;
  }

  if (typeof value !== 'string') {
    invalid(`Le champ « ${field} » doit être une chaîne de caractères.`);
  }

  const trimmed = value.trim();
  if (required && trimmed.length < min) {
    invalid(`Le champ « ${field} » est requis.`);
  }
  if (trimmed.length > max) {
    invalid(`Le champ « ${field} » ne doit pas dépasser ${max} caractères.`);
  }
  return trimmed;
}

function readOptionalString(
  value: unknown,
  field: string,
  max: number,
): string | undefined {
  const parsed = readString(value, field, { max });
  return parsed.length > 0 ? parsed : undefined;
}

function readEnum<T extends string>(
  value: unknown,
  field: string,
  allowed: readonly T[],
  fallback: T,
): T {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string' || !allowed.includes(value as T)) {
    invalid(`La valeur du champ « ${field} » est invalide.`);
  }
  return value as T;
}

export function parseTutorChatPayload(raw: unknown): TutorChatPayload {
  const body = asRecord(
    raw,
    'Le corps de la requête doit être un objet JSON.',
  );

  const courseTitle = readString(body.courseTitle, 'courseTitle', {
    required: true,
    max: 160,
  });
  const discipline = readString(body.discipline, 'discipline', {
    required: true,
    max: 80,
  });
  const objective = readString(body.objective, 'objective', {
    max: 300,
  });
  const pedagogyMode = readEnum(
    body.pedagogyMode,
    'pedagogyMode',
    PEDAGOGY_MODES,
    'socrate',
  );
  const activeMilestone = readOptionalString(
    body.activeMilestone,
    'activeMilestone',
    160,
  );

  if (!Array.isArray(body.messages) || body.messages.length === 0) {
    invalid("Le champ « messages » doit contenir au moins un message.");
  }
  if (body.messages.length > MAX_MESSAGES) {
    invalid(`Le champ « messages » ne doit pas dépasser ${MAX_MESSAGES} éléments.`);
  }

  const messages: IncomingMessage[] = body.messages.map((item, index) => {
    const message = asRecord(
      item,
      `Le message #${index + 1} doit être un objet JSON.`,
    );

    if (message.role !== 'student' && message.role !== 'tutor') {
      invalid(
        `Le rôle du message #${index + 1} doit être « student » ou « tutor ».`,
      );
    }

    const content = readString(
      message.content,
      `messages[${index}].content`,
      { required: true, max: 2_000 },
    );

    return { role: message.role, content };
  });

  return {
    courseTitle,
    discipline,
    objective,
    pedagogyMode,
    activeMilestone,
    messages: messages.slice(-KEPT_MESSAGES),
  };
}

export function parseDocumentPayload(raw: unknown): DocumentGeneratePayload {
  const body = asRecord(
    raw,
    'Le corps de la requête doit être un objet JSON.',
  );

  const courseTitle = readString(body.courseTitle, 'courseTitle', {
    required: true,
    max: 160,
  });
  const discipline = readString(body.discipline, 'discipline', {
    required: true,
    max: 80,
  });
  const objective = readString(body.objective, 'objective', {
    max: 300,
  });
  const docType = readEnum(
    body.docType,
    'docType',
    DOCUMENT_TYPES,
    'fiche',
  );
  const focusTopic = readOptionalString(body.focusTopic, 'focusTopic', 200);

  return {
    courseTitle,
    discipline,
    objective,
    docType,
    focusTopic,
  };
}
