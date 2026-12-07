# Environment Setup Guide

Copy `.env.example` to `.env` for local development. **Never commit `.env` or any credentials to Git.**

```bash
cp .env.example .env
```

> Firebase Authentication and Firebase Storage are **not used** and are not required for local development or Vercel deployment.

## Required / Optional Variables

| Variable | Required on Vercel | Description |
| --- | --- | --- |
| `NODE_ENV` | Yes (`production`) | Set to `production` in Vercel Project Settings (`development` locally) |
| `GEMINI_API_KEY` | Optional | Server-side Google Gemini API key. Never prefix with `VITE_`. When omitted, `/api/ai/analyze` gracefully falls back to the built-in institutional analytical engine. |
| `GEMINI_MODEL` | Optional | Defaults to `gemini-2.5-flash` |
| `PORT` | Local only | Local Express dev server port (`3000`); managed automatically by Vercel Functions in production |
