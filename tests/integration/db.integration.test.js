require('dotenv').config();
const request = require('supertest');
const prisma = require('../../src/config/database');
const app = require('../../src/app');

const describeIfDb = process.env.RUN_INTEGRATION_TESTS === 'true' && process.env.DATABASE_URL ? describe : describe.skip;

describeIfDb('PK Hair Salon — Real PostgreSQL Integration & Security Suite', () => {
  let adminToken;
  let adminRefreshToken;
  let staffToken;
  let staffId;
  let secondStaffId;
  let categoryId;
  let serviceId;
  let customerId;
  let concurrentCustomerId;
  let appointmentId;
  let holidayId;
  const testDate = '2027-01-15'; // Friday

  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    // Clean up test records created during integration run
    if (appointmentId) {
      await prisma.notification.deleteMany({ where: { appointmentId } }).catch(() => {});
      await prisma.payment.deleteMany({ where: { appointmentId } }).catch(() => {});
      await prisma.appointment.deleteMany({ where: { id: appointmentId } }).catch(() => {});
    }
    if (holidayId) {
      await prisma.salonHoliday.deleteMany({ where: { id: holidayId } }).catch(() => {});
    }
    if (customerId) {
      await prisma.customer.deleteMany({ where: { id: customerId } }).catch(() => {});
    }
    if (concurrentCustomerId) {
      await prisma.customer.deleteMany({ where: { id: concurrentCustomerId } }).catch(() => {});
    }
    if (staffId) {
      await prisma.staffMember.deleteMany({ where: { id: staffId } }).catch(() => {});
    }
    if (secondStaffId) {
      await prisma.staffMember.deleteMany({ where: { id: secondStaffId } }).catch(() => {});
    }
    if (serviceId) {
      await prisma.service.deleteMany({ where: { id: serviceId } }).catch(() => {});
    }
    if (categoryId) {
      await prisma.serviceCategory.deleteMany({ where: { id: categoryId } }).catch(() => {});
    }
    await prisma.$disconnect();
  });

  test('1. Health check confirms live PostgreSQL connectivity', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.database).toBe('connected');
  });

  test('2. Seeded Super Admin login succeeds and returns JWTs', async () => {
    const res = await request(app).post('/api/v1/auth/admin/login').send({
      email: process.env.SEED_ADMIN_EMAIL || 'admin@pkhairsalon.com',
      password: process.env.SEED_ADMIN_PASSWORD || 'PkSalon@2026!',
    });
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toBeDefined();
    adminToken = res.body.data.accessToken;
    adminRefreshToken = res.body.data.refreshToken;
  });

  test('3. Create Service Category and Service in PostgreSQL', async () => {
    const catRes = await request(app)
      .post('/api/v1/services/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Integration Cat ${Date.now()}`, displayOrder: 99 });
    expect(catRes.status).toBe(201);
    categoryId = catRes.body.data.id;

    const svcRes = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        categoryId,
        name: `Integration Cut ${Date.now()}`,
        price: 650,
        durationMinutes: 45,
      });
    expect(svcRes.status).toBe(201);
    serviceId = svcRes.body.data.id;
  });

  test('4. Create Staff Members, verify Staff Login & IDOR restriction', async () => {
    const unique = Date.now();
    const s1 = await request(app)
      .post('/api/v1/staff')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Integration Barber 1',
        email: `barber1.${unique}@pkhairsalon.com`,
        phone: `+9199${String(unique).slice(-8)}`,
        password: 'BarberPass@2026!',
        serviceIds: [serviceId],
      });
    expect(s1.status).toBe(201);
    staffId = s1.body.data.id;

    const s2 = await request(app)
      .post('/api/v1/staff')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        fullName: 'Integration Barber 2',
        email: `barber2.${unique}@pkhairsalon.com`,
        phone: `+9198${String(unique).slice(-8)}`,
        password: 'BarberPass@2026!',
      });
    expect(s2.status).toBe(201);
    secondStaffId = s2.body.data.id;

    const loginRes = await request(app).post('/api/v1/auth/staff/login').send({
      email: `barber1.${unique}@pkhairsalon.com`,
      password: 'BarberPass@2026!',
    });
    expect(loginRes.status).toBe(200);
    staffToken = loginRes.body.data.accessToken;

    // Staff cannot view another barber's bookings (IDOR protection)
    const idorRes = await request(app)
      .get(`/api/v1/staff/${secondStaffId}/bookings`)
      .set('Authorization', `Bearer ${staffToken}`);
    expect(idorRes.status).toBe(403);

    // Staff cannot access admin dashboard (RBAC)
    const rbacRes = await request(app)
      .get('/api/v1/admin/dashboard')
      .set('Authorization', `Bearer ${staffToken}`);
    expect(rbacRes.status).toBe(403);
  });

  test('5. Create Customer & verify SQL injection payload is safely handled', async () => {
    const uniquePhone = `+9197${String(Date.now()).slice(-8)}`;
    const custRes = await request(app)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ fullName: 'Integration Customer', phone: uniquePhone });
    expect(custRes.status).toBe(201);
    customerId = custRes.body.data.id;

    // SQLi attempt in search query
    const sqliRes = await request(app)
      .get(`/api/v1/customers?search=${encodeURIComponent("'; DROP TABLE customers; --")}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(sqliRes.status).toBe(200);
    expect(Array.isArray(sqliRes.body.data)).toBe(true);
  });

  test('6. Concurrent bookings for the same slot: 1 succeeds (201) and 1 fails (409)', async () => {
    const payload = {
      customerName: 'Concurrent Client',
      customerPhone: `+9196${String(Date.now()).slice(-8)}`,
      serviceId,
      staffId,
      bookingSourceCode: 'WEBSITE',
      appointmentDate: testDate,
      startTime: '11:00',
    };

    const [r1, r2] = await Promise.all([
      request(app).post('/api/v1/bookings').send(payload),
      request(app).post('/api/v1/bookings').send(payload),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const winner = r1.status === 201 ? r1.body.data : r2.body.data;
    appointmentId = winner.id;

    // Verify notification and audit log were persisted in PostgreSQL
    const notifCount = await prisma.notification.count({ where: { appointmentId } });
    expect(notifCount).toBeGreaterThanOrEqual(1);
    const auditCount = await prisma.auditLog.count({ where: { entityId: appointmentId } });
    expect(auditCount).toBeGreaterThanOrEqual(1);

    // Track auto-created concurrent customer for post-appointment cleanup in afterAll
    if (winner.customerId !== customerId) {
      concurrentCustomerId = winner.customerId;
    }
  });

  test('7. Reschedule, Holiday Restriction, Offline Payment & Customer Payment History', async () => {
    // Reschedule to 15:00
    const reschedRes = await request(app)
      .patch(`/api/v1/bookings/${appointmentId}/reschedule`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ appointmentDate: testDate, startTime: '15:00' });
    expect(reschedRes.status).toBe(200);
    expect(reschedRes.body.data.startTime).toBe('15:00');

    // Create Holiday on 2027-01-20 and verify booking is blocked
    const holRes = await request(app)
      .post('/api/v1/admin/holidays')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ date: '2027-01-20', name: 'Integration Holiday' });
    expect(holRes.status).toBe(201);
    holidayId = holRes.body.data.id;

    const holBookRes = await request(app).post('/api/v1/bookings').send({
      customerName: 'Holiday Client',
      customerPhone: `+9195${String(Date.now()).slice(-8)}`,
      serviceId,
      staffId,
      bookingSourceCode: 'WALK_IN',
      appointmentDate: '2027-01-20',
      startTime: '11:00',
    });
    expect(holBookRes.status).toBe(400);

    // Record UPI payment
    const payRes = await request(app)
      .post('/api/v1/payments/offline')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ appointmentId, method: 'UPI', upiTransactionRef: `UPI-${Date.now()}` });
    expect(payRes.status).toBe(201);

    // Cancel appointment
    const cancelRes = await request(app)
      .post(`/api/v1/bookings/${appointmentId}/cancel`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ cancellationReason: 'Integration test cancel' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.status).toBe('CANCELLED');
  });

  test('8. Refresh token rotation and session revocation', async () => {
    const refreshRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: adminRefreshToken });
    expect(refreshRes.status).toBe(200);
    const newAccessToken = refreshRes.body.data.accessToken;

    // Old refresh token must now be rejected (rotated)
    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: adminRefreshToken });
    expect(reuseRes.status).toBe(401);

    // Logout revokes session
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Authorization', `Bearer ${newAccessToken}`)
      .send({ refreshToken: refreshRes.body.data.refreshToken });
    expect(logoutRes.status).toBe(200);
  });
});
