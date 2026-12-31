import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { securityHeaders } from '../src/middleware/securityMiddleware.js';
import { createRateLimiter } from '../src/middleware/rateLimitMiddleware.js';

function createMockRes() {
  const headers = {};
  return {
    headers,
    statusCode: 200,
    body: null,
    setHeader(key, value) {
      headers[key.toLowerCase()] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

describe('Security & Rate Limit Middleware Unit Tests', () => {
  it('securityHeaders sets standard security headers and X-Request-Id', () => {
    const req = { headers: {} };
    const res = createMockRes();
    let nextCalled = false;

    securityHeaders(req, res, () => {
      nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.ok(req.requestId);
    assert.equal(res.headers['x-request-id'], req.requestId);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(
      res.headers['referrer-policy'],
      'strict-origin-when-cross-origin'
    );
  });

  it('createRateLimiter allows requests up to limit and returns 429 afterwards', () => {
    const limiter = createRateLimiter({
      windowMs: 60_000,
      maxRequests: 2,
      message: 'Rate limit exceeded',
    });

    const req = { ip: '127.0.0.1', headers: {} };

    // Request 1 -> allowed
    const res1 = createMockRes();
    let next1 = false;
    limiter(req, res1, () => {
      next1 = true;
    });
    assert.equal(next1, true);
    assert.equal(res1.headers['x-ratelimit-remaining'], '1');

    // Request 2 -> allowed
    const res2 = createMockRes();
    let next2 = false;
    limiter(req, res2, () => {
      next2 = true;
    });
    assert.equal(next2, true);
    assert.equal(res2.headers['x-ratelimit-remaining'], '0');

    // Request 3 -> blocked with 429
    const res3 = createMockRes();
    let next3 = false;
    limiter(req, res3, () => {
      next3 = true;
    });
    assert.equal(next3, false);
    assert.equal(res3.statusCode, 429);
    assert.equal(res3.body.success, false);
    assert.ok(res3.headers['retry-after']);
  });
});
