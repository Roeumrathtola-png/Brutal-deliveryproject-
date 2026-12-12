// Runs when no route matched the request.
export const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// One error handler for the whole API. It must be registered after all routes.
// Errors from express.json() (malformed JSON, body too large, aborted request)
// come through here too, so the client gets a JSON response instead of a crash
// or a stack trace printed to the terminal.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode;

  // Client errors (4xx): log one short line, send a clean JSON response
  if (status >= 400 && status < 500) {
    let message = err.expose ? err.message : 'Bad request';
    if (err.type === 'entity.parse.failed') {
      message = 'Invalid JSON in request body';
    } else if (err.type === 'entity.too.large') {
      message = 'Request body is too large';
    }
    console.warn(`[${status}] ${req.method} ${req.originalUrl}: ${message}`);
    return res.status(status).json({ success: false, message });
  }

  // Server errors (5xx): log the full error, send a generic message
  console.error(`[500] ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({ success: false, message: 'Internal server error' });
};
