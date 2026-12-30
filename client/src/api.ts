import { ChatResponse } from './types';

export async function askQuestion(question: string): Promise<ChatResponse> {
  let response: Response;
  try {
    response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ question }),
    });
  } catch {
    return { success: false, error: 'The service is unavailable. Please try again.' };
  }

  try {
    return (await response.json()) as ChatResponse;
  } catch {
    return { success: false, error: 'The service returned an unreadable response.' };
  }
}
