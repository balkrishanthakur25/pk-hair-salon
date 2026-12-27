process.env.NODE_ENV = 'test';

const AppError = require('../src/utils/AppError');

const mockTx = {
  service: { findUnique: jest.fn() },
  staffMember: { findUnique: jest.fn() },
  bookingSource: { findUnique: jest.fn() },
  salonHoliday: { findUnique: jest.fn() },
  salonWorkingHour: { findUnique: jest.fn() },
  staffAvailability: { findUnique: jest.fn() },
  staffTimeOff: { findFirst: jest.fn() },
  staffService: { count: jest.fn(), findUnique: jest.fn() },
  appointment: { findFirst: jest.fn(), findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  customer: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  offerCoupon: { update: jest.fn() },
};

const mockPrisma = {
  ...mockTx,
  auditLog: { create: jest.fn().mockResolvedValue({}) },
  notification: { create: jest.fn().mockResolvedValue({ id: 'n1', status: 'FAILED' }), update: jest.fn() },
  $transaction: jest.fn((cb) => cb(mockTx)),
};

jest.mock('../src/config/database', () => mockPrisma);
const bookingService = require('../src/services/booking.service');

describe('Booking Management & Overlap Prevention', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockTx.service.findUnique.mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Signature Haircut',
      price: '500.00',
      durationMinutes: 45,
      isActive: true,
    });
    mockTx.staffMember.findUnique.mockResolvedValue({
      id: '22222222-2222-2222-2222-222222222222',
      fullName: 'Vikram',
      isActive: true,
    });
    mockTx.bookingSource.findUnique.mockResolvedValue({
      id: '33333333-3333-3333-3333-333333333333',
      code: 'WEBSITE',
      isActive: true,
    });
    mockTx.salonHoliday.findUnique.mockResolvedValue(null);
    mockTx.salonWorkingHour.findUnique.mockResolvedValue({
      dayOfWeek: 5,
      openTime: '09:00',
      closeTime: '21:00',
      breakStart: '13:30',
      breakEnd: '14:00',
      isClosed: false,
    });
    mockTx.staffAvailability.findUnique.mockResolvedValue({
      dayOfWeek: 5,
      startTime: '09:00',
      endTime: '21:00',
      isAvailable: true,
    });
    mockTx.staffTimeOff.findFirst.mockResolvedValue(null);
    mockTx.staffService.count.mockResolvedValue(0);
    mockTx.customer.findUnique.mockResolvedValue({
      id: '44444444-4444-4444-4444-444444444444',
      fullName: 'Rohan',
      phone: '+919876543210',
    });
  });

  const basePayload = {
    customerName: 'Rohan',
    customerPhone: '+919876543210',
    serviceId: '11111111-1111-1111-1111-111111111111',
    staffId: '22222222-2222-2222-2222-222222222222',
    bookingSourceCode: 'WEBSITE',
    appointmentDate: '2027-01-15',
    startTime: '10:00',
  };

  test('creates a valid Website booking when slot is open', async () => {
    mockTx.appointment.findFirst.mockResolvedValue(null);
    mockTx.appointment.create.mockResolvedValue({
      id: 'appt-1',
      bookingCode: 'PK-20261225-ABCD',
      ...basePayload,
      status: 'PENDING',
      paymentStatus: 'PENDING',
      finalAmount: 500,
    });

    const result = await bookingService.createBooking(basePayload);
    expect(result.bookingCode).toMatch(/^PK-/);
    expect(result.status).toBe('PENDING');
  });

  test('rejects double booking when overlapping appointment exists (409)', async () => {
    mockTx.appointment.findFirst.mockResolvedValue({
      id: 'existing-appt',
      startTime: '10:15',
      endTime: '11:00',
    });

    await expect(bookingService.createBooking(basePayload)).rejects.toThrow(AppError);
    await expect(bookingService.createBooking(basePayload)).rejects.toMatchObject({
      statusCode: 409,
    });
  });

  test('rejects booking outside salon working hours (400)', async () => {
    await expect(
      bookingService.createBooking({ ...basePayload, startTime: '20:45' })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('rejects booking during salon break window (400)', async () => {
    await expect(
      bookingService.createBooking({ ...basePayload, startTime: '13:30' })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('rejects booking on a salon holiday (400)', async () => {
    mockTx.salonHoliday.findUnique.mockResolvedValueOnce({ name: 'Christmas Day' });
    await expect(bookingService.createBooking(basePayload)).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('rejects booking on a past date (400)', async () => {
    await expect(
      bookingService.createBooking({ ...basePayload, appointmentDate: '2020-01-01' })
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  test('rescheduleBooking updates appointment when new slot is free', async () => {
    mockTx.appointment.findUnique.mockResolvedValueOnce({
      id: 'appt-1',
      staffId: basePayload.staffId,
      status: 'CONFIRMED',
      service: { durationMinutes: 45 },
    });
    mockTx.appointment.findFirst.mockResolvedValueOnce(null);
    mockTx.appointment.update.mockResolvedValueOnce({
      id: 'appt-1',
      appointmentDate: new Date('2027-01-16T00:00:00.000Z'),
      startTime: '11:00',
      endTime: '11:45',
      staffId: basePayload.staffId,
    });

    const updated = await bookingService.rescheduleBooking('appt-1', {
      appointmentDate: '2027-01-16',
      startTime: '11:00',
    });
    expect(updated.startTime).toBe('11:00');
  });
});
