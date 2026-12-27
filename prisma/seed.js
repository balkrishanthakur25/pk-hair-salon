require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding PK Hair Salon database...');

  // 1. Booking Sources
  const sources = [
    { code: 'WEBSITE', label: 'Website Booking', description: 'Direct online booking from PK Hair Salon website' },
    { code: 'WHATSAPP', label: 'WhatsApp Booking', description: 'Booking created via WhatsApp Business Cloud API' },
    { code: 'WALK_IN', label: 'Walk-in Booking', description: 'In-person walk-in booking recorded by salon desk' },
  ];

  for (const src of sources) {
    await prisma.bookingSource.upsert({
      where: { code: src.code },
      update: { label: src.label, description: src.description },
      create: src,
    });
  }

  // 2. Salon Working Hours (0 = Sunday .. 6 = Saturday)
  const workingHours = [
    { dayOfWeek: 0, openTime: '10:00', closeTime: '20:00', breakStart: '14:00', breakEnd: '14:30', isClosed: false },
    { dayOfWeek: 1, openTime: '09:00', closeTime: '21:00', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
    { dayOfWeek: 2, openTime: '09:00', closeTime: '21:00', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
    { dayOfWeek: 3, openTime: '09:00', closeTime: '21:00', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
    { dayOfWeek: 4, openTime: '09:00', closeTime: '21:00', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
    { dayOfWeek: 5, openTime: '09:00', closeTime: '21:30', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
    { dayOfWeek: 6, openTime: '09:00', closeTime: '22:00', breakStart: '13:30', breakEnd: '14:00', isClosed: false },
  ];

  for (const wh of workingHours) {
    await prisma.salonWorkingHour.upsert({
      where: { dayOfWeek: wh.dayOfWeek },
      update: wh,
      create: wh,
    });
  }

  // 3. Business Settings & Brand Identity
  const defaultSettings = [
    {
      key: 'salon_profile',
      value: {
        salonName: 'PK Hair Salon',
        tagline: 'Precision Grooming & Luxury Men’s Hair Studio',
        phone: '+91-9800000000',
        email: 'contact@pkhairsalon.com',
        address: 'PK Hair Salon Flagship Studio',
        currency: 'INR',
        timezone: 'Asia/Kolkata',
        slotIntervalMinutes: 15,
        bookingBufferMinutes: 0,
      },
    },
    {
      key: 'brand_theme',
      value: {
        brandName: 'PK Hair Salon',
        colors: {
          navyBlue: '#0A192F',
          electricBlue: '#007BFF',
          white: '#FFFFFF',
          silver: '#C0C7D1',
        },
      },
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.businessSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  // 4. Default Super Admin (change password immediately after first login)
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@pkhairsalon.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'PkSalon@2026!';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      fullName: 'PK Salon Super Admin',
      email: adminEmail,
      phone: '+919800000001',
      passwordHash,
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });

  // 5. Default Service Categories & Services
  const categories = [
    { name: 'Haircuts & Styling', slug: 'haircuts-styling', description: 'Signature men’s cuts, fades, and styling', displayOrder: 1 },
    { name: 'Beard & Shave', slug: 'beard-shave', description: 'Precision beard sculpting and luxury hot towel shaves', displayOrder: 2 },
    { name: 'Hair Treatments', slug: 'hair-treatments', description: 'Scalp spa, keratin, and hair strengthening rituals', displayOrder: 3 },
    { name: 'Facial & Grooming', slug: 'facial-grooming', description: 'Detan, charcoal facials, and express grooming', displayOrder: 4 },
  ];

  const categoryMap = {};
  for (const cat of categories) {
    const record = await prisma.serviceCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description, displayOrder: cat.displayOrder },
      create: cat,
    });
    categoryMap[cat.slug] = record.id;
  }

  const services = [
    {
      categoryId: categoryMap['haircuts-styling'],
      name: 'Signature Executive Haircut',
      slug: 'signature-executive-haircut',
      description: 'Consultation, precision cut, wash, and blow-dry styling.',
      price: '499.00',
      durationMinutes: 45,
    },
    {
      categoryId: categoryMap['haircuts-styling'],
      name: 'Skin Fade & Taper',
      slug: 'skin-fade-taper',
      description: 'Sharp zero/skin fade blended seamlessly with textured top.',
      price: '599.00',
      durationMinutes: 45,
    },
    {
      categoryId: categoryMap['beard-shave'],
      name: 'Beard Sculpt & Hot Towel Shave',
      slug: 'beard-sculpt-hot-towel',
      description: 'Precision beard trim, razor line-up, and soothing hot towel finish.',
      price: '349.00',
      durationMinutes: 30,
    },
    {
      categoryId: categoryMap['hair-treatments'],
      name: 'Keratin & Scalp Revitalizing Spa',
      slug: 'keratin-scalp-spa',
      description: 'Deep conditioning scalp massage and frizz-control keratin treatment.',
      price: '1299.00',
      durationMinutes: 60,
    },
  ];

  for (const svc of services) {
    await prisma.service.upsert({
      where: { slug: svc.slug },
      update: {
        name: svc.name,
        description: svc.description,
        price: svc.price,
        durationMinutes: svc.durationMinutes,
      },
      create: svc,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
