import { z } from 'zod';
import { intents } from './intents';
import { parseIntent } from './parser';
import { ChatFailure, ChatSuccess, IntentId, QueryRow } from './types';

export const chatRequestSchema = z.object({
  question: z.string().trim().min(3).max(500),
});

export type AnswerResult =
  | { status: 200; body: ChatSuccess }
  | { status: 422; body: ChatFailure };

export function answerQuestion(
  question: string,
  execute: (intent: IntentId) => QueryRow[],
): AnswerResult {
  const intent = parseIntent(question);
  if (!intent) {
    return {
      status: 422,
      body: {
        success: false,
        error: 'That question is not supported. Try one of the suggested banking questions.',
      },
    };
  }

  const definition = intents[intent];
  const data = execute(intent);
  const value = definition.visualizationType === 'kpi' ? (data[0]?.value ?? null) : undefined;

  return {
    status: 200,
    body: {
      success: true,
      answer: definition.answer(data),
      intent,
      dataset: definition.dataset,
      visualization: {
        type: definition.visualizationType,
        title: definition.title,
        xKey: definition.xKey,
        series: definition.series,
        label: definition.label,
        value,
      },
      data,
      metadata: {
        rowCount: data.length,
      },
    },
  };
}
