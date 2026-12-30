import assert from 'node:assert/strict';
import test from 'node:test';
import { chatRequestSchema } from './chat';
import { parseIntent } from './parser';

test('routes the four example questions', () => {
  assert.equal(
    parseIntent('Show monthly onboarding applications by customer segment.'),
    'monthly_onboarding',
  );
  assert.equal(
    parseIntent('Which branches have the highest rejection rate?'),
    'branch_rejection_rate',
  );
  assert.equal(parseIntent('Compare retail and SME onboarding volumes.'), 'segment_comparison');
  assert.equal(
    parseIntent('Show the top five customers by transaction value.'),
    'top_customers',
  );
});

test('checks monthly transaction count before total transaction value', () => {
  assert.equal(parseIntent('Show the monthly transaction count.'), 'monthly_transaction_count');
  assert.equal(parseIntent('What is the total transaction value?'), 'total_transaction_value');
});

test('rejects a question outside the banking intents', () => {
  assert.equal(parseIntent('What is the weather in Auckland?'), null);
});

test('validates question length', () => {
  assert.equal(chatRequestSchema.safeParse({ question: '  Yes ' }).success, true);
  assert.equal(chatRequestSchema.safeParse({ question: 'ab' }).success, false);
  assert.equal(chatRequestSchema.safeParse({ question: 'x'.repeat(501) }).success, false);
  assert.equal(chatRequestSchema.safeParse({}).success, false);
});
