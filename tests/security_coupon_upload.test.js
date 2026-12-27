process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-1234567890';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-1234567890';

const request = require('supertest');
const jwt = require('jsonwebtoken');

const adminToken = jwt.sign(
  { sub: 'admin-1', actorType: 'ADMIN', role: 'SUPER_ADMIN', email: 'admin@pkhairsalon.com' },
  process.env.JWT_ACCESS_SECRET,
  { expiresIn: '15m' }
);

const mockPrisma = {
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  adminUser: {
    findUnique: jest.fn().mockResolvedValue({
      id: 'admin-1',
      fullName: 'Super Admin',
      email: 'admin@pkhairsalon.com',
      role: 'SUPER_ADMIN',
      isActive: true,
      passwordChangedAt: null,
    }),
  },
  offerCoupon: {
    findUnique: jest.fn(),
  },
  appointment: {
    findUnique: jest.fn(),
  },
  customerReview: {
    create: jest.fn(),
  },
  auditLog: { create: jest.fn().mockResolvedValue({}) },
};

jest.mock('../src/config/database', () => mockPrisma);
const app = require('../src/app');
const offerService = require('../src/services/offer.service');

describe('Coupons, Reviews, Security Headers, CORS & File Upload QA', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('Coupon percentage discount respects maxDiscountAmount cap', async () => {
    const now = Date.now();
    mockPrisma.offerCoupon.findUnique.mockResolvedValue({
      id: 'c1',
      code: 'PK20',
      discountType: 'PERCENTAGE',
      discountValue: '20',
      minOrderAmount: '300',
      maxDiscountAmount: '150',
      validFrom: new Date(now - 86400000),
      validUntil: new Date(now + 86400000),
      usageLimit: 100,
      usedCount: 10,
      isActive: true,
    });

    const res = await offerService.validateAndCalculateDiscount('pk20', 1000);
    expect(res.discountAmount).toBe(150);
  });

  test('Coupon rejects expired, inactive, or usage-exhausted coupons', async () => {
    const now = Date.now();
    mockPrisma.offerCoupon.findUnique.mockResolvedValueOnce({
      id: 'c2',
      code: 'EXPIRED',
      discountType: 'FIXED',
      discountValue: '100',
      minOrderAmount: '0',
      validFrom: new Date(now - 172800000),
      validUntil: new Date(now - 86400000),
      isActive: true,
    });
    await expect(offerService.validateAndCalculateDiscount('EXPIRED', 500)).rejects.toMatchObject({
      statusCode: 400,
    });

    mockPrisma.offerCoupon.findUnique.mockResolvedValueOnce({
      id: 'c3',
      code: 'MAXED',
      discountType: 'FIXED',
      discountValue: '100',
      minOrderAmount: '0',
      validFrom: new Date(now - 86400000),
      validUntil: new Date(now + 86400000),
      usageLimit: 5,
      usedCount: 5,
      isActive: true,
    });
    await expect(offerService.validateAndCalculateDiscount('MAXED', 500)).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('Fixed coupon never exceeds orderAmount (prevents negative totals)', async () => {
    const now = Date.now();
    mockPrisma.offerCoupon.findUnique.mockResolvedValue({
      id: 'c4',
      code: 'BIG500',
      discountType: 'FIXED',
      discountValue: '500',
      minOrderAmount: '0',
      validFrom: new Date(now - 86400000),
      validUntil: new Date(now + 86400000),
      isActive: true,
    });
    const res = await offerService.validateAndCalculateDiscount('BIG500', 300);
    expect(res.discountAmount).toBe(300);
  });

  test('Review submission rejects non-completed appointment and duplicate reviews', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValueOnce({
      id: '11111111-1111-1111-1111-111111111111',
      status: 'PENDING',
      review: null,
    });
    const pendingRes = await request(app)
      .post('/api/v1/admin/reviews')
      .send({ appointmentId: '11111111-1111-1111-1111-111111111111', rating: 5 });
    expect(pendingRes.status).toBe(400);

    mockPrisma.appointment.findUnique.mockResolvedValueOnce({
      id: '11111111-1111-1111-1111-111111111111',
      status: 'COMPLETED',
      review: { id: 'rev-1' },
    });
    const dupRes = await request(app)
      .post('/api/v1/admin/reviews')
      .send({ appointmentId: '11111111-1111-1111-1111-111111111111', rating: 5 });
    expect(dupRes.status).toBe(409);
  });

  test('Helmet security headers are set on responses', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
  });

  test('CORS rejects disallowed origins', async () => {
    const res = await request(app).get('/health').set('Origin', 'https://evil-attacker.example');
    expect(res.status).toBe(500);
  });

  test('Service image upload rejects unsupported MIME types and missing files', async () => {
    const badMime = await request(app)
      .post('/api/v1/services/11111111-1111-1111-1111-111111111111/image')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('not-an-image'), { filename: 'shell.sh', contentType: 'text/x-shellscript' });
    expect(badMime.status).toBe(400);

    const noFile = await request(app)
      .post('/api/v1/services/11111111-1111-1111-1111-111111111111/image')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(noFile.status).toBe(400);
  });
});
