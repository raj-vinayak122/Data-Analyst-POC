import { ChatSuccess } from '../types';
import { ResultCard } from './ResultCard';

export type TranscriptMessage = {
  id: number;
  question: string;
  result?: ChatSuccess;
  error?: string;
};

type TranscriptProps = {
  messages: TranscriptMessage[];
};

export function Transcript({ messages }: TranscriptProps) {
  if (messages.length === 0) {
    return <p className="empty">Ask a question, or start from one of the suggestions.</p>;
  }

  return (
    <ol className="transcript">
      {messages.map((message) => (
        <li key={message.id}>
          <p className="question">{message.question}</p>
          {message.error ? (
            <p className="error" role="alert">
              {message.error}
            </p>
          ) : null}
          {message.result ? <ResultCard result={message.result} /> : null}
        </li>
      ))}
    </ol>
  );
}
