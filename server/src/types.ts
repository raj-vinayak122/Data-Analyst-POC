export const intentIds = [
  'monthly_onboarding',
  'branch_rejection_rate',
  'segment_comparison',
  'top_customers',
  'branch_application_volume',
  'total_applications',
  'total_transaction_value',
  'average_transaction_value',
  'highest_transaction_month',
  'monthly_transaction_count',
] as const;

export type IntentId = (typeof intentIds)[number];

export type VisualizationType = 'line' | 'bar' | 'table' | 'kpi';

export type Series = {
  key: string;
  label: string;
};

export type Visualization = {
  type: VisualizationType;
  title: string;
  xKey?: string;
  series?: Series[];
  label?: string;
  value?: string | number | null;
};

export type QueryRow = Record<string, string | number | null>;

export type ChatSuccess = {
  success: true;
  answer: string;
  intent: IntentId;
  dataset: string;
  visualization: Visualization;
  data: QueryRow[];
  metadata: {
    rowCount: number;
  };
};

export type ChatFailure = {
  success: false;
  error: string;
};
