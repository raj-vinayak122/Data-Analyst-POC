import cors from 'cors';
import express, { ErrorRequestHandler } from 'express';
import { answerQuestion, chatRequestSchema } from './chat';
import { IntentId, QueryRow } from './types';

const invalidQuestion = {
  success: false,
  error: 'Enter a question between 3 and 500 characters.',
};

const genericFailure = {
  success: false,
  error: 'The question could not be answered. Please try again.',
};

const jsonErrorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (error instanceof SyntaxError) {
    res.status(400).json({ success: false, error: 'Request body must be valid JSON.' });
    return;
  }
  next(error);
};

export function createApp(execute: (intent: IntentId) => QueryRow[]) {
  const app = express();
  app.disable('x-powered-by');
  app.use(
    cors({
      origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    }),
  );
  app.use(express.json({ limit: '10kb' }));
  app.use(jsonErrorHandler);

  app.get('/api/health', (_req, res) => {
    res.json({ success: true, status: 'ok' });
  });

  app.post('/api/chat', (req, res) => {
    const parsed = chatRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json(invalidQuestion);
      return;
    }

    try {
      const result = answerQuestion(parsed.data.question, execute);
      res.status(result.status).json(result.body);
    } catch (error) {
      console.error(error);
      res.status(500).json(genericFailure);
    }
  });

  return app;
}
