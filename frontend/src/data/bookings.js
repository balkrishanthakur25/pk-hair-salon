// 30-minute slots per person from 9:00 AM to 9:00 PM (1:00 PM - 1:30 PM Lunch Break)
export const TIME_SLOTS_30_MIN = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '12:30 PM',
  // 01:00 PM - 01:30 PM Lunch Break
  '01:30 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
  '07:00 PM',
  '07:30 PM',
  '08:00 PM',
  '08:30 PM',
];

export const TIME_SLOTS_45_MIN = TIME_SLOTS_30_MIN;
export const TIME_SLOTS_9_TO_9 = TIME_SLOTS_30_MIN;

// Start with zero pre-booked tokens so all slots & tokens show available
export const INITIAL_BOOKINGS = [];
export const INITIAL_CUSTOMERS = [];
export const INITIAL_REVIEWS = [];
export const INITIAL_NOTIFICATIONS = [];
