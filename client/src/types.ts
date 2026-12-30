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
  intent: string;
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

export type ChatResponse = ChatSuccess | ChatFailure;
