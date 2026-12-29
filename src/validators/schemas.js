const { z } = require('zod');

const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
const phoneRegex = /^\+?[0-9]{10,15}$/;

const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(6),
  }),
});

const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(10),
  }),
});

const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().email(),
    actorType: z.enum(['ADMIN', 'STAFF']).optional().default('ADMIN'),
  }),
});

const resetPasswordSchema = z.object({
  body: z.object({
    token: z.string().min(10),
    newPassword: z.string().min(8).max(100),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(6),
    newPassword: z.string().min(8).max(100),
  }),
});

const customerRegisterSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(120),
    phone: z.string().regex(phoneRegex, 'Please enter a valid 10-digit mobile number'),
    email: z.string().email().optional().or(z.literal('')),
    password: z.string().min(4).max(100),
  }),
});

const customerLoginSchema = z.object({
  body: z.object({
    phone: z.string().regex(phoneRegex, 'Please enter a valid 10-digit mobile number'),
    password: z.string().min(4).max(100),
  }),
});

const customerCheckPhoneSchema = z.object({
  body: z.object({
    phone: z.string().regex(phoneRegex, 'Please enter a valid 10-digit mobile number'),
  }),
});

const rescheduleBookingSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    appointmentDate: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
    startTime: z.string().regex(timeRegex, 'Start time must be HH:mm'),
    staffId: z.string().uuid().optional(),
  }),
});

const cancelBookingSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z
    .object({
      cancellationReason: z.string().max(500).optional(),
    })
    .optional(),
});

const createBookingSchema = z.object({
  body: z.object({
    customerName: z.string().min(2).max(120),
    customerPhone: z.string().regex(phoneRegex, 'Invalid phone number format'),
    customerEmail: z.string().email().optional().or(z.literal('')),
    serviceId: z.string().uuid(),
    staffId: z.string().uuid(),
    bookingSourceCode: z.enum(['WEBSITE', 'WHATSAPP', 'WALK_IN']),
    appointmentDate: z.string().regex(dateRegex, 'Date must be YYYY-MM-DD'),
    startTime: z.string().regex(timeRegex, 'Start time must be HH:mm'),
    couponCode: z.string().max(40).optional(),
    notes: z.string().max(500).optional(),
  }),
});

const updateBookingStatusSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    status: z.enum(['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED', 'NO_SHOW']),
    cancellationReason: z.string().max(500).optional(),
  }),
});

const createCustomerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(120),
    phone: z.string().regex(phoneRegex, 'Invalid phone number format'),
    email: z.string().email().optional().or(z.literal('')),
    dateOfBirth: z.string().regex(dateRegex).optional(),
    notes: z.string().max(1000).optional(),
  }),
});

const createStaffSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).max(120),
    email: z.string().email(),
    phone: z.string().regex(phoneRegex),
    password: z.string().min(8),
    specialization: z.string().max(200).optional(),
    bio: z.string().max(1000).optional(),
    commissionRate: z.number().min(0).max(100).optional(),
    serviceIds: z.array(z.string().uuid()).optional(),
  }),
});

const createServiceSchema = z.object({
  body: z.object({
    categoryId: z.string().uuid(),
    name: z.string().min(2).max(120),
    description: z.string().max(1000).optional(),
    price: z.number().positive(),
    durationMinutes: z.number().int().min(5).max(480),
    isActive: z.boolean().optional(),
  }),
});

const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    description: z.string().max(500).optional(),
    displayOrder: z.number().int().min(0).optional(),
    isActive: z.boolean().optional(),
  }),
});

const recordOfflinePaymentSchema = z.object({
  body: z.object({
    appointmentId: z.string().uuid(),
    method: z.enum(['CASH', 'UPI']),
    amount: z.number().positive().optional(),
    upiTransactionRef: z.string().max(100).optional(),
  }),
});

const verifyOnlinePaymentSchema = z.object({
  body: z.object({
    gatewayOrderId: z.string().min(5),
    gatewayPaymentId: z.string().min(5),
    gatewaySignature: z.string().min(10),
  }),
});

const processRefundSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    amount: z.number().positive().optional(),
    reason: z.string().min(3).max(500),
  }),
});

const createCouponSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(30),
    title: z.string().min(3).max(120),
    description: z.string().max(500).optional(),
    discountType: z.enum(['PERCENTAGE', 'FIXED']),
    discountValue: z.number().positive(),
    minOrderAmount: z.number().min(0).optional(),
    maxDiscountAmount: z.number().positive().optional(),
    validFrom: z.string(),
    validUntil: z.string(),
    usageLimit: z.number().int().positive().optional(),
  }),
});

const createReviewSchema = z.object({
  body: z.object({
    appointmentId: z.string().uuid(),
    rating: z.number().int().min(1).max(5),
    comment: z.string().max(1000).optional(),
  }),
});

const updateCustomerSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    fullName: z.string().min(2).max(120).optional(),
    phone: z.string().regex(phoneRegex, 'Invalid phone number format').optional(),
    email: z.string().email().optional().nullable().or(z.literal('')),
    dateOfBirth: z.string().regex(dateRegex).optional().nullable(),
    notes: z.string().max(1000).optional().nullable(),
    isActive: z.boolean().optional(),
  }),
});

const updateStaffSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    fullName: z.string().min(2).max(120).optional(),
    phone: z.string().regex(phoneRegex).optional(),
    specialization: z.string().max(200).optional().nullable(),
    bio: z.string().max(1000).optional().nullable(),
    commissionRate: z.number().min(0).max(100).optional(),
    isActive: z.boolean().optional(),
  }),
});

const assignStaffServicesSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    serviceIds: z.array(z.string().uuid()),
  }),
});

const updateStaffAvailabilitySchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    availabilities: z
      .array(
        z.object({
          dayOfWeek: z.number().int().min(0).max(6),
          startTime: z.string().regex(timeRegex),
          endTime: z.string().regex(timeRegex),
          isAvailable: z.boolean(),
        })
      )
      .min(1),
  }),
});

const addStaffTimeOffSchema = z.object({
  params: z.object({ id: z.string().uuid() }),
  body: z.object({
    startDate: z.string().regex(dateRegex),
    endDate: z.string().regex(dateRegex),
    reason: z.string().max(500).optional(),
  }),
});

const createOnlineOrderSchema = z.object({
  body: z.object({
    appointmentId: z.string().uuid(),
  }),
});

const createHolidaySchema = z.object({
  body: z.object({
    date: z.string().regex(dateRegex),
    name: z.string().min(2).max(120),
    description: z.string().max(500).optional(),
  }),
});

const updateWorkingHoursSchema = z.object({
  body: z.object({
    hours: z
      .array(
        z.object({
          dayOfWeek: z.number().int().min(0).max(6),
          openTime: z.string().regex(timeRegex),
          closeTime: z.string().regex(timeRegex),
          breakStart: z.string().regex(timeRegex).optional().nullable(),
          breakEnd: z.string().regex(timeRegex).optional().nullable(),
          isClosed: z.boolean(),
        })
      )
      .min(1),
  }),
});

module.exports = {
  loginSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  customerRegisterSchema,
  customerLoginSchema,
  createBookingSchema,
  updateBookingStatusSchema,
  rescheduleBookingSchema,
  cancelBookingSchema,
  createCustomerSchema,
  updateCustomerSchema,
  createStaffSchema,
  updateStaffSchema,
  assignStaffServicesSchema,
  updateStaffAvailabilitySchema,
  addStaffTimeOffSchema,
  createServiceSchema,
  createCategorySchema,
  createOnlineOrderSchema,
  recordOfflinePaymentSchema,
  verifyOnlinePaymentSchema,
  processRefundSchema,
  createCouponSchema,
  createReviewSchema,
  createHolidaySchema,
  updateWorkingHoursSchema,
};
