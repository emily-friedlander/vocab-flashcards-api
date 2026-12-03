const express = require('express');
const cors = require('cors');
const { rateLimit } = require('express-rate-limit');
const requireAuth = require('./auth');
const wordsRouter = require('./routes/words');
const defineRouter = require('./routes/define');

const app = express();

// The host's proxy sits in front of the app, so read the visitor's address from it.
app.set('trust proxy', 1);

// Only wrong passwords count: 2 per address every 15 minutes.
const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 2,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (req, res) => res.statusCode !== 401,
  message: { error: 'Too many wrong password attempts. Try again in 15 minutes.' },
});

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/words', passwordLimiter, requireAuth, wordsRouter);
app.use('/define', passwordLimiter, requireAuth, defineRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

module.exports = app;
