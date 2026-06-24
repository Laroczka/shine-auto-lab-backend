'use strict';

const fetch = require('node-fetch');

const BASE = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`;

async function sendBookingNotification(booking) {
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

  const servicesLine = Array.isArray(serviceType) ? serviceType.join(', ') : serviceType;
  const phoneLink = clientPhone
    ? `<a href="tel:${clientPhone.replace(/\s/g, '')}">${clientPhone}</a>`
    : '—';

  const text = [
    `🔔 <b>New Booking — #${refNum}</b>`,
    '',
    `👤 <b>Client:</b> ${clientName}`,
    `📞 <b>Phone:</b> ${phoneLink}`,
    `📧 <b>Email:</b> ${clientEmail || '—'}`,
    '',
    `🚗 <b>Vehicle:</b> ${vehicleType}`,
    `✨ <b>Services:</b> ${servicesLine}`,
    `📍 <b>Address:</b> ${serviceAddress || '—'}`,
    '',
    `📅 <b>Date:</b> ${preferredDate}`,
    `⏰ <b>Time:</b> ${preferredTime}`,
    notes ? `\n📝 <b>Notes:</b> ${notes}` : '',
  ]
    .filter(line => line !== undefined)
    .join('\n');

  const res = await fetch(`${BASE}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: process.env.TELEGRAM_CHAT_ID,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Telegram API error ${res.status}: ${body}`);
  }

  return res.json();
}

module.exports = { sendBookingNotification };
