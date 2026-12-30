import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from './app';
import { answerQuestion } from './chat';

test('an unsupported question does not execute SQL', () => {
  let called = false;
  const result = answerQuestion('What is the weather in Auckland?', () => {
    called = true;
    return [];
  });
  assert.equal(called, false);
  assert.equal(result.status, 422);
  assert.equal(result.body.success, false);
});

test('technical failures return a generic 500', async () => {
  const originalError = console.error;
  console.error = () => undefined;
  const app = createApp(() => {
    throw new Error('SELECT secret FROM internal');
  });
  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: 'Show the top five customers by transaction value.' }),
    });
    const body = (await response.json()) as { success: boolean; error: string };
    assert.equal(response.status, 500);
    assert.equal(body.success, false);
    assert.equal(body.error.includes('SELECT'), false);
    assert.equal(body.error.includes('secret'), false);
  } finally {
    console.error = originalError;
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});

test('invalid questions return 400', async () => {
  const app = createApp(() => []);
  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;

  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/chat`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question: 'no' }),
    });
    const body = (await response.json()) as { success: boolean };
    assert.equal(response.status, 400);
    assert.equal(body.success, false);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
