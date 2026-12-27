process.env.NODE_ENV = 'test';
process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN = 'pk_verify_token_123';
process.env.WHATSAPP_APP_SECRET = 'pk_whatsapp_app_secret';

const crypto = require('crypto');
const request = require('supertest');

jest.mock('../src/config/database', () => ({
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  auditLog: { create: jest.fn().mockResolvedValue({}) },
}));

const app = require('../src/app');

describe('WhatsApp Business Cloud API Webhooks', () => {
  test('GET /api/v1/whatsapp/webhook verifies Meta challenge token', async () => {
    const res = await request(app).get(
      '/api/v1/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=pk_verify_token_123&hub.challenge=CHALLENGE_OK'
    );
    expect(res.status).toBe(200);
    expect(res.text).toBe('CHALLENGE_OK');
  });

  test('GET /api/v1/whatsapp/webhook rejects invalid verify token', async () => {
    const res = await request(app).get(
      '/api/v1/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=wrong_token&hub.challenge=CHALLENGE_OK'
    );
    expect(res.status).toBe(403);
  });

  test('POST /api/v1/whatsapp/webhook accepts valid X-Hub-Signature-256 and rejects invalid signature', async () => {
    const payload = { entry: [{ changes: [{ value: { messages: [{ id: 'wamid.1' }] } }] }] };
    const raw = JSON.stringify(payload);
    const sig = 'sha256=' + crypto.createHmac('sha256', process.env.WHATSAPP_APP_SECRET).update(raw).digest('hex');

    const validRes = await request(app)
      .post('/api/v1/whatsapp/webhook')
      .set('Content-Type', 'application/json')
      .set('X-Hub-Signature-256', sig)
      .send(raw);

    expect(validRes.status).toBe(200);
    expect(validRes.body.data.messageCount).toBe(1);

    const invalidRes = await request(app)
      .post('/api/v1/whatsapp/webhook')
      .set('Content-Type', 'application/json')
      .set('X-Hub-Signature-256', 'sha256=invalid')
      .send(raw);

    expect(invalidRes.status).toBe(401);
  });
});
