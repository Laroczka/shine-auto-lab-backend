'use strict';

const { google } = require('googleapis');

const TIMEZONE = 'America/Montreal';

const VEHICLE_COLOR = {
  'Sedan': 1,           // Lavender
  'Coupe': 2,           // Sage
  'Hatchback': 3,       // Grape
  'Other': 4,           // Flamingo
  'Sports Car / Exotic': 5, // Banana
  'SUV / Crossover': 6, // Tangerine
  'Truck / Pickup': 7,  // Peacock
  'Minivan / Van': 8,   // Blueberry
};

function parseTime12to24(time12) {
  const m = time12.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!m) return '09:00';
  let [, h, min, period] = m;
  h = parseInt(h, 10);
  if (period.toUpperCase() === 'PM' && h !== 12) h += 12;
  if (period.toUpperCase() === 'AM' && h === 12) h = 0;
  return `${String(h).padStart(2, '0')}:${min}`;
}

function buildDateTimePair(date, time12, durationHours = 3) {
  const time24 = parseTime12to24(time12);
  const start = `${date}T${time24}:00`;

  const [hh, mm] = time24.split(':').map(Number);
  let endH = hh + durationHours;
  const endTime = `${String(endH).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`;
  const end = `${date}T${endTime}`;

  return { start, end };
}

async function createBookingEvent(booking) {
  const {
    refNum,
    clientName,
    clientPhone,
    clientEmail,
    vehicleType,
    serviceType,
    serviceAddress,
    preferredDate,
    preferredTime,
    notes,
  } = booking;

  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_CLIENT_EMAIL,
      private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });

  const calendar = google.calendar({ version: 'v3', auth });

  const servicesLine = Array.isArray(serviceType) ? serviceType.join(', ') : serviceType;
  const { start, end } = buildDateTimePair(preferredDate, preferredTime);

  const description = [
    `Booking Ref: #${refNum}`,
    '',
    `Client: ${clientName}`,
    `Phone: ${clientPhone || '—'}`,
    `Email: ${clientEmail || '—'}`,
    '',
    `Vehicle: ${vehicleType}`,
    `Services: ${servicesLine}`,
    `Address: ${serviceAddress || '—'}`,
    notes ? `Notes: ${notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const event = {
    summary: `🚗 ${clientName} — ${vehicleType}`,
    description,
    location: serviceAddress || undefined,
    start: { dateTime: start, timeZone: TIMEZONE },
    end: { dateTime: end, timeZone: TIMEZONE },
    colorId: String(VEHICLE_COLOR[vehicleType] || 1),
    attendees: clientEmail ? [{ email: clientEmail }] : [],
  };

  const res = await calendar.events.insert({
    calendarId: process.env.GOOGLE_CALENDAR_ID,
    requestBody: event,
    sendUpdates: clientEmail ? 'externalOnly' : 'none',
  });

  return res.data;
}

module.exports = { createBookingEvent };
