const express = require('express');
const pool = require('../db');

const router = express.Router();
const VALID_STATUSES = ['new', 'learning', 'known'];

// GET /words
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM words ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /words
router.post('/', async (req, res, next) => {
  try {
    const { term, definition, example, status } = req.body;

    if (!term || !definition) {
      return res.status(400).json({ error: 'term and definition are required' });
    }
    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const result = await pool.query(
      `INSERT INTO words (term, definition, example, status)
       VALUES ($1, $2, $3, COALESCE($4, 'new'))
       RETURNING *`,
      [term, definition, example ?? null, status ?? null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /words/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { term, definition, example, status } = req.body;

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of: ${VALID_STATUSES.join(', ')}` });
    }

    const fields = { term, definition, example, status };
    const updates = Object.entries(fields).filter(([, value]) => value !== undefined);

    if (updates.length === 0) {
      return res.status(400).json({ error: 'no fields provided to update' });
    }

    const setClause = updates.map(([key], i) => `${key} = $${i + 1}`).join(', ');
    const values = updates.map(([, value]) => value);

    const result = await pool.query(
      `UPDATE words SET ${setClause} WHERE id = $${values.length + 1} RETURNING *`,
      [...values, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'word not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /words/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM words WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'word not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
