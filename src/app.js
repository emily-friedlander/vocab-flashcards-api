const express = require('express');
const cors = require('cors');
const requireAuth = require('./auth');
const wordsRouter = require('./routes/words');
const defineRouter = require('./routes/define');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/words', requireAuth, wordsRouter);
app.use('/define', requireAuth, defineRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
});

module.exports = app;
