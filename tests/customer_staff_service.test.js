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

const staff1Token = jwt.sign(
  { sub: '11111111-1111-1111-1111-111111111111', actorType: 'STAFF', role: 'STAFF', email: 'staff1@pkhairsalon.com' },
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
  staffMember: {
    findUnique: jest.fn().mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      fullName: 'Barber One',
      email: 'staff1@pkhairsalon.com',
      isActive: true,
      passwordChangedAt: null,
    }),
    count: jest.fn().mockResolvedValue(3),
  },
  customer: {
    findUnique: jest.fn(),
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  serviceCategory: {
    findMany: jest.fn().mockResolvedValue([{ id: 'cat-1', name: 'Haircuts', slug: 'haircuts' }]),
  },
  service: {
    findMany: jest.fn().mockResolvedValue([{ id: 'svc-1', name: 'Executive Cut', price: '499.00' }]),
  },
  appointment: {
    findMany: jest.fn().mockResolvedValue([]),
    count: jest.fn().mockResolvedValue(0),
    groupBy: jest.fn().mockResolvedValue([]),
  },
  payment: {
    aggregate: jest.fn().mockResolvedValue({ _sum: { amount: 0 } }),
  },
  offerCoupon: {
    aggregate: jest.fn().mockResolvedValue({ _count: { id: 1 }, _sum: { usedCount: 5 } }),
  },
  salonHoliday: {
    findMany: jest.fn().mockResolvedValue([]),
    create: jest.fn(),
    findUnique: jest.fn(),
    delete: jest.fn(),
  },
  auditLog: { create: jest.fn().mockResolvedValue({}) },
};

jest.mock('../src/config/database', () => mockPrisma);
const app = require('../src/app');

describe('Customers, Staff IDOR, Services, Holidays & Dashboard APIs', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('POST /api/v1/customers creates customer and rejects duplicate phone', async () => {
    mockPrisma.customer.findUnique.mockResolvedValueOnce(null);
    mockPrisma.customer.create.mockResolvedValueOnce({
      id: 'cust-1',
      fullName: 'Arjun Mehta',
      phone: '+919876543211',
    });

    const res = await request(app)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fullName: 'Arjun Mehta', phone: '+919876543211' });

    expect(res.status).toBe(201);
    expect(res.body.data.fullName).toBe('Arjun Mehta');

    mockPrisma.customer.findUnique.mockResolvedValueOnce({ id: 'cust-1' });
    const dupRes = await request(app)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fullName: 'Arjun Mehta', phone: '+919876543211' });

    expect(dupRes.status).toBe(409);
  });

  test('DELETE /api/v1/customers/:id soft-deactivates customer when appointments exist', async () => {
    mockPrisma.customer.findUnique.mockResolvedValueOnce({
      id: 'cust-1',
      _count: { appointments: 2, payments: 1 },
    });
    mockPrisma.customer.update.mockResolvedValueOnce({ id: 'cust-1', isActive: false });

    const res = await request(app)
      .delete('/api/v1/customers/cust-1')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.deactivated).toBe(true);
    expect(mockPrisma.customer.delete).not.toHaveBeenCalled();
  });

  test('Staff IDOR protection blocks STAFF from viewing another barber’s bookings', async () => {
    const otherStaffId = '22222222-2222-2222-2222-222222222222';
    const res = await request(app)
      .get(`/api/v1/staff/${otherStaffId}/bookings`)
      .set('Authorization', `Bearer ${staff1Token}`);

    expect(res.status).toBe(403);
  });

  test('Staff can view their own bookings', async () => {
    const ownStaffId = '11111111-1111-1111-1111-111111111111';
    const res = await request(app)
      .get(`/api/v1/staff/${ownStaffId}/bookings`)
      .set('Authorization', `Bearer ${staff1Token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test('GET /api/v1/services returns service catalog', async () => {
    const res = await request(app).get('/api/v1/services');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  test('GET /api/v1/admin/dashboard returns complete metrics for admin', async () => {
    const res = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.metrics).toHaveProperty('totalBookings');
    expect(res.body.data.metrics).toHaveProperty('totalRevenue');
    expect(res.body.data.metrics).toHaveProperty('activeCoupons');
  });

  test('Unknown route returns 404 JSON error', async () => {
    const res = await request(app).get('/api/v1/nonexistent-endpoint');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
