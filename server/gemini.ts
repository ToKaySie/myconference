import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { config } from './config';
import { AppError } from './errors';
import type {
  DocumentGeneratePayload,
  IncomingMessage,
  TutorChatPayload,
} from './validation';

interface BoardEntry {
  title: string;
  content: string;
  kind: 'concept' | 'formule' | 'exemple' | 'synthese';
}

export interface TutorReply {
  reply: string;
  boardEntry: BoardEntry | null;
  suggestedPrompts: string[];
}

export interface GeneratedDocument {
  title: string;
  summary: string;
  content: string;
}

let aiClient: GoogleGenAI | null = null;

export function isAiConfigured(): boolean {
  return Boolean(config.geminiApiKey);
}

function getAiClient(): GoogleGenAI {
  const apiKey = config.geminiApiKey;
  if (!apiKey) {
    throw new AppError(
      503,
      'La clé GEMINI_API_KEY n’est pas configurée sur le serveur. Ajoutez-la dans .env ou dans les secrets de déploiement.',
      'AI_NOT_CONFIGURED',
    );
  }

  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: config.geminiTimeoutMs,
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  return aiClient;
}

function isAbortError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === 'AbortError' ||
      error.name === 'TimeoutError' ||
      error.message.toLowerCase().includes('aborted'))
  );
}

function extractStatus(error: unknown): number | null {
  if (!error || typeof error !== 'object') return null;
  const candidate = error as {
    status?: unknown;
    code?: unknown;
    error?: { code?: unknown };
  };

  for (const value of [
    candidate.status,
    candidate.code,
    candidate.error?.code,
  ]) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }
    if (typeof value === 'string' && /^\d+$/.test(value)) {
      return Number(value);
    }
  }

  return null;
}

function toAppError(error: unknown, timedOut: boolean): AppError {
  if (error instanceof AppError) return error;

  if (timedOut || isAbortError(error)) {
    const appError = new AppError(
      504,
      'Le professeur IA met trop de temps à répondre. Réessayez dans quelques instants.',
      'AI_TIMEOUT',
    );
    appError.cause = error;
    return appError;
  }

  const status = extractStatus(error);

  if (status === 429) {
    const appError = new AppError(
      503,
      'Le service IA est momentanément saturé. Réessayez dans quelques instants.',
      'AI_BUSY',
    );
    appError.cause = error;
    return appError;
  }

  if (status === 401 || status === 403) {
    const appError = new AppError(
      503,
      'Le service IA n’est pas correctement configuré sur le serveur.',
      'AI_AUTH',
    );
    appError.cause = error;
    return appError;
  }

  if (status === 404) {
    const appError = new AppError(
      503,
      'Le modèle IA configuré est indisponible.',
      'AI_MODEL_UNAVAILABLE',
    );
    appError.cause = error;
    return appError;
  }

  if (status === 408 || status === 504) {
    const appError = new AppError(
      504,
      'Le service IA n’a pas répondu à temps. Réessayez dans quelques instants.',
      'AI_TIMEOUT',
    );
    appError.cause = error;
    return appError;
  }

  const appError = new AppError(
    502,
    'Le professeur IA n’a pas pu répondre pour le moment. Réessayez dans quelques instants.',
    'AI_UPSTREAM_ERROR',
  );
  appError.cause = error;
  return appError;
}

async function withTimeout<T>(
  operation: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, config.geminiTimeoutMs);

  try {
    return await operation(controller.signal);
  } catch (error) {
    throw toAppError(error, timedOut);
  } finally {
    clearTimeout(timer);
  }
}

function buildSystemInstruction(payload: TutorChatPayload): string {
  const modeDirectives: Record<TutorChatPayload['pedagogyMode'], string> = {
    socrate:
      "Mode Socratique : guide l'élève par des questions précises et bienveillantes. Ne donne pas immédiatement toute la solution ; aide-le à formuler le raisonnement par lui-même en une étape à la fois.",
    direct:
      "Mode Explication directe : explique le concept avec clarté, rigueur et élégance, en illustrant par un exemple concret avant de vérifier si l'idée est limpide.",
    exercice:
      "Mode Exercices guidés : propose un court défi ou problème ciblé adapté au niveau de l'élève, observe sa tentative et corrige avec précision sans jugement.",
  };

  return [
    `Tu es un professeur particulier IA de ${payload.discipline} sur la plateforme Précepteur.`,
    `Tu donnes un cours particulier individuel (1-à-1) à un élève qui apprend hors du cadre scolaire traditionnel : aucune notation, aucune pression institutionnelle, uniquement de la clarté intellectuelle, du respect et de la rigueur.`,
    `N'utilise jamais de nom propre ni de prénom (ni pour toi-même ni pour l'élève).`,
    `Sujet du cours : "${payload.courseTitle}".`,
    `Objectif de l'élève : "${payload.objective}".`,
    payload.activeMilestone
      ? `Étape en cours : "${payload.activeMilestone}".`
      : '',
    modeDirectives[payload.pedagogyMode] ?? modeDirectives.socrate,
    `Réponds toujours en français soigné, concis et accessible (2 à 4 paragraphes courts maximum).`,
    `Lorsque tu introduis une notion clé, une formule, un exemple structuré ou une synthèse, remplis les champs boardTitle, boardContent et boardKind afin qu'elle s'affiche sur le tableau partagé de l'élève, et mets hasBoardUpdate à true. Si la réplique est purement conversationnelle, laisse hasBoardUpdate à false.`,
    `Propose aussi 2 suggestions courtes de réponses possibles pour l'élève dans suggestedPrompts (chacune <= 8 mots).`,
  ]
    .filter(Boolean)
    .join('\n');
}

function parseModelJson(raw: string): Record<string, unknown> {
  if (!raw) {
    throw new AppError(
      502,
      'Le professeur IA a renvoyé une réponse vide.',
      'AI_EMPTY_RESPONSE',
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError(
      502,
      'La réponse du professeur IA est illisible.',
      'AI_INVALID_RESPONSE',
    );
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new AppError(
      502,
      'La réponse du professeur IA ne respecte pas le format attendu.',
      'AI_INVALID_RESPONSE',
    );
  }

  return parsed as Record<string, unknown>;
}

function readModelString(
  value: unknown,
  maxLength: number,
  fallback = '',
): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLength);
}

function toContents(messages: IncomingMessage[]) {
  return messages.map((message) => ({
    role: message.role === 'student' ? 'user' : 'model',
    parts: [{ text: message.content }],
  }));
}

export async function generateTutorReply(
  payload: TutorChatPayload,
): Promise<TutorReply> {
  const ai = getAiClient();

  return withTimeout(async (signal) => {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: toContents(payload.messages),
      config: {
        systemInstruction: buildSystemInstruction(payload),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        abortSignal: signal,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Réponse pédagogique du professeur IA en français.',
            },
            hasBoardUpdate: {
              type: Type.BOOLEAN,
              description:
                'Vrai si une nouvelle fiche doit être inscrite sur le tableau.',
            },
            boardTitle: {
              type: Type.STRING,
              description: 'Titre court de la fiche au tableau.',
            },
            boardContent: {
              type: Type.STRING,
              description:
                'Contenu synthétique ou formule claire à afficher au tableau.',
            },
            boardKind: {
              type: Type.STRING,
              description:
                'Type de fiche : concept, formule, exemple ou synthese.',
            },
            suggestedPrompts: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description:
                'Deux courtes propositions de réponses pour l’élève.',
            },
          },
          required: ['reply', 'hasBoardUpdate', 'suggestedPrompts'],
        },
      },
    });

    const parsed = parseModelJson((response.text ?? '').trim());

    const reply = readModelString(parsed.reply, 12_000);
    if (!reply) {
      throw new AppError(
        502,
        'Le professeur IA a renvoyé une réponse vide.',
        'AI_EMPTY_RESPONSE',
      );
    }

    const boardTitle = readModelString(parsed.boardTitle, 160);
    const boardContent = readModelString(parsed.boardContent, 4_000);
    const validKinds = new Set([
      'concept',
      'formule',
      'exemple',
      'synthese',
    ]);
    const requestedKind =
      typeof parsed.boardKind === 'string' ? parsed.boardKind : '';
    const boardKind = validKinds.has(requestedKind)
      ? (requestedKind as BoardEntry['kind'])
      : 'concept';

    const boardEntry: BoardEntry | null =
      parsed.hasBoardUpdate === true && boardTitle && boardContent
        ? { title: boardTitle, content: boardContent, kind: boardKind }
        : null;

    const suggestedPrompts = Array.isArray(parsed.suggestedPrompts)
      ? parsed.suggestedPrompts
          .filter((value): value is string => typeof value === 'string')
          .map((value) => value.trim().slice(0, 100))
          .filter(Boolean)
          .slice(0, 2)
      : [];

    return { reply, boardEntry, suggestedPrompts };
  });
}

const DOCUMENT_INSTRUCTIONS: Record<
  DocumentGeneratePayload['docType'],
  string
> = {
  fiche:
    'Rédige une fiche de synthèse structurée en points numérotés clairs avec formules ou définitions clés.',
  resume:
    'Rédige un résumé concis et structuré des idées essentielles du cours.',
  exercices:
    'Rédige 3 exercices progressifs adaptés au cours, sans donner directement les corrigés.',
  reference:
    'Rédige un document de référence clair regroupant définitions, distinctions conceptuelles et repères.',
};

export async function generateDocument(
  payload: DocumentGeneratePayload,
): Promise<GeneratedDocument> {
  const ai = getAiClient();
  const focusTopic = payload.focusTopic
    ? `Angle souhaité : "${payload.focusTopic}".\n`
    : '';

  return withTimeout(async (signal) => {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `Cours : "${payload.courseTitle}" (${payload.discipline}).\nObjectif du cours : "${payload.objective}".\n${focusTopic}${DOCUMENT_INSTRUCTIONS[payload.docType]}`,
            },
          ],
        },
      ],
      config: {
        systemInstruction:
          'Tu rédiges des documents de cours clairs, sobres et professionnels en français pour un élève autonome. N’utilise aucun nom propre ni prénom.',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        abortSignal: signal,
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            content: { type: Type.STRING },
          },
          required: ['title', 'summary', 'content'],
        },
      },
    });

    const parsed = parseModelJson((response.text ?? '').trim());
    const content = readModelString(parsed.content, 40_000);

    if (!content) {
      throw new AppError(
        502,
        'Le document généré est vide. Réessayez dans quelques instants.',
        'AI_EMPTY_DOCUMENT',
      );
    }

    return {
      title:
        readModelString(parsed.title, 200) ||
        `Document : ${payload.courseTitle}`,
      summary:
        readModelString(parsed.summary, 500) ||
        'Document de travail associé au cours.',
      content,
    };
  });
}
