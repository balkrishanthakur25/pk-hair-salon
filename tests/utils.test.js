const crypto = require('crypto');
const { hashToken, generateBookingCode, verifyHmacSha256 } = require('../src/utils/crypto');
const { timeToMinutes, minutesToTime, getDayOfWeek } = require('../src/utils/time');

describe('Core Utilities', () => {
  test('generateBookingCode returns PK-YYYYMMDD-XXXX format', () => {
    const code = generateBookingCode();
    expect(code).toMatch(/^PK-\d{8}-[A-F0-9]{4}$/);
  });

  test('hashToken produces deterministic SHA-256 hex digest', () => {
    const h1 = hashToken('secret-token');
    const h2 = hashToken('secret-token');
    expect(h1).toBe(h2);
    expect(h1).toHaveLength(64);
  });

  test('verifyHmacSha256 validates authentic signatures and rejects tampered ones', () => {
    const secret = 'test-webhook-secret';
    const payload = JSON.stringify({ event: 'payment.captured' });
    const sig = 'sha256=' + crypto.createHmac('sha256', secret).update(payload).digest('hex');

    expect(verifyHmacSha256(payload, sig, secret, 'sha256=')).toBe(true);
    expect(verifyHmacSha256(payload, 'sha256=tampered', secret, 'sha256=')).toBe(false);
  });

  test('time helpers convert HH:mm <-> minutes and compute dayOfWeek accurately', () => {
    expect(timeToMinutes('09:30')).toBe(570);
    expect(minutesToTime(570)).toBe('09:30');
    // 2026-12-25 is a Friday (5)
    expect(getDayOfWeek('2026-12-25')).toBe(5);
  });
});
