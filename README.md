# Vocab Flashcards API

Backend for a personal vocabulary flashcard app. It stores words and uses Claude to draft definitions and example sentences. The front end lives in `vocab-flashcards-web`.

## Tech stack

- Node.js and Express
- PostgreSQL
- Anthropic SDK

## Getting started

```bash
npm install
cp .env.example .env   # then fill in your values
npm run migrate        # creates the words table
npm run dev
```

## Configuration

| Variable | Description |
| --- | --- |
| `APP_PASSWORD` | Password required to use the API. Use a long, random one. |
| `DATABASE_URL` | PostgreSQL connection string |
| `ANTHROPIC_API_KEY` | Key for generating definitions |
| `PORT` | Server port (default `3000`) |
| `NODE_ENV` | Set to `production` to connect to the database over SSL |

## Authentication

All `/words` and `/define` requests need this header:

```
Authorization: Bearer <APP_PASSWORD>
```

If `APP_PASSWORD` is not set, those routes refuse every request. `/health` is public. Repeated wrong passwords are temporarily blocked. Still use a long, random password.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `GET` | `/words` | List words, newest first |
| `POST` | `/words` | Add a word (`term`, `definition`, optional `example`, `status`) |
| `PATCH` | `/words/:id` | Update a word |
| `DELETE` | `/words/:id` | Delete a word |
| `POST` | `/define` | Generate a definition and example for a `term` |

Word status is `new`, `learning` or `known`.
