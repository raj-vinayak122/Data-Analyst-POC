import { useState } from 'react';
import { askQuestion } from './api';
import { Composer } from './components/Composer';
import { Transcript, TranscriptMessage } from './components/Transcript';
import { suggestions } from './suggestions';

export function App() {
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);

  async function submit(question: string) {
    const trimmed = question.trim();
    if (trimmed.length < 3 || loading) {
      return;
    }
    setLoading(true);
    setDraft('');
    const response = await askQuestion(trimmed);
    setMessages((current) => [
      ...current,
      {
        id: current.length + 1,
        question: trimmed,
        result: response.success ? response : undefined,
        error: response.success ? undefined : response.error,
      },
    ]);
    setLoading(false);
  }

  return (
    <main className="shell">
      <header>
        <p className="eyebrow">Sample banking book</p>
        <h1>Conversational Data Analyst</h1>
        <p className="lede">
          Ask about onboarding, branches, and transactions. Answers come from the local banking
          database.
        </p>
      </header>
      <div className="suggestions">
        {suggestions.map((suggestion) => (
          <button key={suggestion} type="button" onClick={() => void submit(suggestion)} disabled={loading}>
            {suggestion}
          </button>
        ))}
      </div>
      <Transcript messages={messages} />
      {loading ? <p className="loading">Looking that up…</p> : null}
      <Composer value={draft} loading={loading} onChange={setDraft} onSubmit={() => void submit(draft)} />
    </main>
  );
}
