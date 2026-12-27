export const BUSINESS_INFO = {
  name: 'PK Salon',
  type: "Men's Salon",
  tagline: "Premium Men's Grooming & Styling Experience.",
  heroHeading: 'Look Good. Feel Great.',
  address: 'Turpura, Bastar, Chhattisgarh, India',
  shortAddress: 'Turpura, Bastar, Chhattisgarh',
  landmark: 'Near Ram Mandir',
  phone: '9238790128',
  whatsappNumber: '919238790128',
  currency: '₹',
  currencyCode: 'INR',
  openingHours: '9:00 AM to 9:00 PM',
  openingHoursShort: '9:00 AM – 9:00 PM',
  openHour24: 9,
  closeHour24: 21,
};

export function isSalonOpenNow(date = new Date()) {
  const hour = date.getHours();
  return hour >= BUSINESS_INFO.openHour24 && hour < BUSINESS_INFO.closeHour24;
}

export const WHY_CHOOSE_US = [
  {
    id: 'precision',
    title: 'Precision Craftsmanship',
    description: 'Tailored haircuts and beard sculpting designed around your face structure.',
  },
  {
    id: 'hygiene',
    title: 'Sanitized Tools',
    description: 'Clean, sterilized clippers, blades, and combs before every single session.',
  },
  {
    id: 'products',
    title: 'Quality Grooming',
    description: 'Skin-friendly oils, charcoal masks, and styling products for hair and beard.',
  },
  {
    id: 'time',
    title: '30-Min Dedicated Slot',
    description: 'Every booking reserves a dedicated 30-minute slot with zero rushing (1:00–1:30 PM Lunch).',
  },
];

export const TESTIMONIALS = [
  {
    id: 't1',
    name: 'Rohan Kashyap',
    service: 'Hair & Beard',
    rating: 5,
    comment: 'Cleanest cut in Bastar. Very punctual 30-minute slot.',
    date: 'Recent',
  },
  {
    id: 't2',
    name: 'Aarav Thakur',
    service: 'Hair Cutting Only',
    rating: 5,
    comment: 'Great service at ₹60 and easy online token booking.',
    date: 'Recent',
  },
  {
    id: 't3',
    name: 'Vikram Netam',
    service: 'Facial & Hair Spa',
    rating: 5,
    comment: 'Booked online, got my token, and walked right into my chair.',
    date: 'Recent',
  },
];
