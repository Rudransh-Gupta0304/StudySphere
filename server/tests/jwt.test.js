import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'unit-test-ephemeral-jwt-secret';
process.env.JWT_EXPIRES_IN = '1h';

import { signToken, verifyToken } from '../src/utils/jwt.js';

describe('JWT Utility Unit Tests', () => {
  it('signs and verifies a valid user ID payload', () => {
    const token = signToken('65f1a2b3c4d5e6f7a8b9c0d1');
    assert.equal(typeof token, 'string');
    assert.equal(token.split('.').length, 3);

    const decoded = verifyToken(token);
    assert.equal(decoded.sub, '65f1a2b3c4d5e6f7a8b9c0d1');
    assert.ok(decoded.exp > decoded.iat);
  });

  it('rejects a tampered JWT signature', () => {
    const token = signToken('65f1a2b3c4d5e6f7a8b9c0d1');
    const tampered = `${token.slice(0, -4)}xxxx`;

    assert.throws(() => verifyToken(tampered), {
      name: 'JsonWebTokenError',
    });
  });

  it('rejects malformed tokens', () => {
    assert.throws(() => verifyToken('not-a-valid-jwt'), {
      name: 'JsonWebTokenError',
    });
  });
});
