import { FormEvent } from 'react';

type ComposerProps = {
  value: string;
  loading: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function Composer({ value, loading, onChange, onSubmit }: ComposerProps) {
  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <label htmlFor="question">Ask a business question</label>
      <textarea
        id="question"
        value={value}
        maxLength={500}
        rows={3}
        placeholder="Ask about onboarding, branches, or transactions"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            onSubmit();
          }
        }}
      />
      <div className="composer-row">
        <span>{value.trim().length}/500</span>
        <button type="submit" disabled={loading || value.trim().length < 3}>
          {loading ? 'Looking that up…' : 'Ask'}
        </button>
      </div>
    </form>
  );
}
