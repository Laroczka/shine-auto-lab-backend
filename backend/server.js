'use strict';

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bookingRouter = require('./routes/booking');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({
  origin: [
    'https://shine-autolab.com',
    'http://shine-autolab.com',
    'https://www.shine-autolab.com',
    'http://www.shine-autolab.com',
    'https://laroczka.github.io',
  ],
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

app.use('/api/booking', bookingRouter);

app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Shine Auto Lab backend running on port ${PORT}`);
});
