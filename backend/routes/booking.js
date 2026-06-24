'use strict';

const express = require('express');
const { sendBookingNotification } = require('../services/telegram');
const { createBookingEvent } = require('../services/calendar');

const router = express.Router();

router.post('/', async (req, res) => {
  const booking = req.body;

  if (!booking || !booking.clientName || !booking.preferredDate) {
    return res.status(400).json({ error: 'Missing required booking fields' });
  }

  const results = await Promise.allSettled([
    sendBookingNotification(booking),
    createBookingEvent(booking),
  ]);

  const [telegramResult, calendarResult] = results;

  const response = {
    ok: true,
    refNum: booking.refNum,
    telegram: telegramResult.status === 'fulfilled' ? 'sent' : 'failed',
    calendar: calendarResult.status === 'fulfilled' ? 'created' : 'failed',
  };

  if (telegramResult.status === 'rejected') {
    console.error('Telegram failed:', telegramResult.reason?.message);
  }
  if (calendarResult.status === 'rejected') {
    console.error('Calendar failed:', calendarResult.reason?.message);
  }

  res.json(response);
});

module.exports = router;
