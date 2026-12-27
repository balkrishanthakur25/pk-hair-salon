process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-1234567890';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-1234567890';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const mockPrisma = {
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  adminUser: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  staffMember: {
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  userSession: {
    create: jest.fn().mockResolvedValue({ id: 'sess-1' }),
    findUnique: jest.fn(),
    update: jest.fn(),
    updateMany: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
  },
  passwordResetToken: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
  },
  auditLog: {
    create: jest.fn().mockResolvedValue({ id: 'audit-1' }),
  },
  $transaction: jest.fn((cb) => cb(mockPrisma)),
};

jest.mock('../src/config/database', () => mockPrisma);
const app = require('../src/app');

describe('Authentication, RBAC & Session Management', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /health returns 200 when database is connected', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.database).toBe('connected');
  });

  test('POST /api/v1/auth/admin/login succeeds with valid credentials and returns JWTs', async () => {
    const passwordHash = await bcrypt.hash('PkSalon@2026!', 10);
    mockPrisma.adminUser.findUnique.mockResolvedValue({
      id: 'admin-1',
      fullName: 'PK Super Admin',
      email: 'admin@pkhairsalon.com',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    });
    mockPrisma.adminUser.update.mockResolvedValue({});

    const res = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'admin@pkhairsalon.com', password: 'PkSalon@2026!' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.accessToken).toBeDefined();
    expect(res.body.data.refreshToken).toBeDefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('POST /api/v1/auth/admin/login rejects invalid password', async () => {
    const passwordHash = await bcrypt.hash('PkSalon@2026!', 10);
    mockPrisma.adminUser.findUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@pkhairsalon.com',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    });

    const res = await request(app)
      .post('/api/v1/auth/admin/login')
      .send({ email: 'admin@pkhairsalon.com', password: 'WrongPassword!' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('RBAC blocks STAFF role from accessing admin dashboard', async () => {
    const staffToken = jwt.sign(
      { sub: 'staff-1', actorType: 'STAFF', role: 'STAFF', email: 'barber@pkhairsalon.com' },
      process.env.JWT_ACCESS_SECRET,
      { expiresIn: '15m' }
    );

    mockPrisma.staffMember.findUnique.mockResolvedValue({
      id: 'staff-1',
      fullName: 'Senior Barber',
      email: 'barber@pkhairsalon.com',
      isActive: true,
    });

    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${staffToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('Protected route rejects missing Bearer token with 401', async () => {
    const res = await request(app).get('/api/v1/customers');
    expect(res.status).toBe(401);
  });
});
