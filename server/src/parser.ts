import { IntentId } from './types';

function includesAny(question: string, words: readonly string[]): boolean {
  return words.some((word) => question.includes(word));
}

const specificBeforeBroad: Array<{ id: IntentId; match: (question: string) => boolean }> = [
  {
    id: 'monthly_transaction_count',
    match: (question) =>
      question.includes('transaction') &&
      includesAny(question, ['monthly', 'per month', 'by month', 'each month']) &&
      includesAny(question, ['count', 'number', 'volume', 'how many']),
  },
  {
    id: 'average_transaction_value',
    match: (question) => question.includes('average') && question.includes('transaction'),
  },
  {
    id: 'highest_transaction_month',
    match: (question) =>
      includesAny(question, ['highest', 'peak', 'busiest']) &&
      question.includes('transaction') &&
      question.includes('month'),
  },
  {
    id: 'top_customers',
    match: (question) =>
      question.includes('customer') && includesAny(question, ['top', 'five', '5']),
  },
  {
    id: 'total_transaction_value',
    match: (question) =>
      question.includes('transaction') && includesAny(question, ['value', 'amount', 'total']),
  },
  {
    id: 'branch_rejection_rate',
    match: (question) =>
      includesAny(question, ['rejection', 'rejected']) && includesAny(question, ['branch', 'branches']),
  },
  {
    id: 'segment_comparison',
    match: (question) =>
      (question.includes('retail') && question.includes('sme')) ||
      (question.includes('compare') && question.includes('segment')) ||
      (question.includes('compare') && includesAny(question, ['retail', 'sme'])),
  },
  {
    id: 'monthly_onboarding',
    match: (question) =>
      question.includes('onboarding') &&
      includesAny(question, ['monthly', 'per month', 'by month', 'each month']),
  },
  {
    id: 'branch_application_volume',
    match: (question) =>
      includesAny(question, ['branch', 'branches']) &&
      includesAny(question, ['application', 'onboarding']),
  },
  {
    id: 'total_applications',
    match: (question) =>
      includesAny(question, ['total', 'how many', 'count', 'number']) &&
      includesAny(question, ['application', 'onboarding']),
  },
];

export function parseIntent(question: string): IntentId | null {
  const normalised = question.toLowerCase();
  const match = specificBeforeBroad.find((candidate) => candidate.match(normalised));
  return match?.id ?? null;
}
