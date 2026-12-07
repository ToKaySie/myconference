import type {
  ErrorRequestHandler,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from 'express';

export class AppError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, message: string, code = 'APP_ERROR') {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => unknown,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

function getRequestId(res: Response): string {
  return typeof res.locals.requestId === 'string'
    ? res.locals.requestId
    : 'unknown';
}

export const apiNotFound: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: 'Ressource API introuvable.',
    code: 'API_NOT_FOUND',
    requestId: getRequestId(res),
  });
};

export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const requestId = getRequestId(res);
  const errorShape = err as {
    type?: string;
    status?: number;
    statusCode?: number;
  };

  if (errorShape.type === 'entity.too.large') {
    res.status(413).json({
      error: 'Le contenu envoyé est trop volumineux.',
      code: 'PAYLOAD_TOO_LARGE',
      requestId,
    });
    return;
  }

  if (
    err instanceof SyntaxError &&
    errorShape.status === 400 &&
    'body' in err
  ) {
    res.status(400).json({
      error: 'Le corps de la requête contient un JSON invalide.',
      code: 'INVALID_JSON',
      requestId,
    });
    return;
  }

  if (err instanceof AppError) {
    if (err.status >= 500) {
      console.error(
        `[${requestId}] ${req.method} ${req.originalUrl} -> ${err.status} ${err.code}: ${err.message}`,
        err.cause ?? err,
      );
    }
    res.status(err.status).json({
      error: err.message,
      code: err.code,
      requestId,
    });
    return;
  }

  console.error(`[${requestId}] ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({
    error: 'Une erreur interne est survenue. Réessayez plus tard.',
    code: 'INTERNAL_ERROR',
    requestId,
  });
};
