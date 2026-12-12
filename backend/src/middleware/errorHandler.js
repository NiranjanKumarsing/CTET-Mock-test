class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    this.isOperational = true;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || (err.name === 'ZodError' ? 400 : 500);

  if (err.name === 'ZodError') {
    return res.status(400).json({
      error: 'Validation failed.',
      details: err.errors.map((e) => ({ path: e.path.join('.'), message: e.message })),
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'A record with this unique value already exists.',
    });
  }

  if (err.code === 'P2025') {
    return res.status(404).json({
      error: 'Requested record was not found.',
    });
  }

  if (statusCode >= 500) {
    console.error('[SERVER ERROR]', err);
  }

  return res.status(statusCode).json({
    error: err.isOperational ? err.message : 'An unexpected server error occurred.',
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
