const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const anthropic = require('../anthropic');

const router = express.Router();

router.post('/', async (req, res, next) => {
  const term = req.body.term?.trim();
  if (!term) {
    return res.status(400).json({ error: 'term is required' });
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-opus-5',
      max_tokens: 1024,
      output_config: { effort: 'low' },
      tools: [
        {
          name: 'provide_definition',
          description: 'Provide a concise definition and example sentence for a vocabulary term.',
          input_schema: {
            type: 'object',
            properties: {
              definition: {
                type: 'string',
                description: 'A concise, clear definition of the term, one or two sentences.',
              },
              example: {
                type: 'string',
                description: 'A natural example sentence using the term.',
              },
            },
            required: ['definition', 'example'],
            additionalProperties: false,
          },
          strict: true,
        },
      ],
      tool_choice: { type: 'tool', name: 'provide_definition' },
      messages: [
        {
          role: 'user',
          content: `Define the word or phrase "${term}" for someone building a personal vocabulary flashcard deck.`,
        },
      ],
    });

    const toolUse = message.content.find((block) => block.type === 'tool_use');
    if (!toolUse) {
      throw new Error('Claude did not return a definition');
    }

    res.json(toolUse.input);
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return res.status(429).json({ error: 'Rate limited by Claude API, try again shortly' });
    }
    if (err instanceof Anthropic.AuthenticationError) {
      return res.status(500).json({ error: 'Claude API key is missing or invalid' });
    }
    next(err);
  }
});

module.exports = router;
