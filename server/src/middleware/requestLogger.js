/**
 * Logs concise HTTP request metrics (method, path, status, latency, requestId)
 * without ever printing request bodies, cookies, tokens, or credentials.
 */
export function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === 'test') {
    return next();
  }

  const start = process.hrtime.bigint();

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    const reqId = req.requestId ? ` [${req.requestId.slice(0, 8)}]` : '';
    console.log(
      `[StudySphere API]${reqId} ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs.toFixed(1)}ms`
    );
  });

  return next();
}
