import { DatabaseSync } from 'node:sqlite';
import { IntentId, QueryRow, Series, VisualizationType } from './types';

export type IntentDefinition = {
  id: IntentId;
  dataset: string;
  sql: string;
  visualizationType: VisualizationType;
  title: string;
  xKey?: string;
  series?: Series[];
  label?: string;
  answer: (rows: QueryRow[]) => string;
};

function text(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return 'n/a';
  }
  return String(value);
}

function money(value: string | number | null | undefined): string {
  const amount = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(amount)) {
    return 'n/a';
  }
  return new Intl.NumberFormat('en-NZ', {
    style: 'currency',
    currency: 'NZD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const intents: Record<IntentId, IntentDefinition> = {
  monthly_onboarding: {
    id: 'monthly_onboarding',
    dataset: 'onboarding_applications',
    visualizationType: 'line',
    title: 'Monthly onboarding by segment',
    xKey: 'month',
    series: [
      { key: 'retail', label: 'Retail' },
      { key: 'sme', label: 'SME' },
      { key: 'corporate', label: 'Corporate' },
    ],
    sql: `
      SELECT
        strftime('%Y-%m', submitted_at) AS month,
        SUM(CASE WHEN c.segment = 'RETAIL' THEN 1 ELSE 0 END) AS retail,
        SUM(CASE WHEN c.segment = 'SME' THEN 1 ELSE 0 END) AS sme,
        SUM(CASE WHEN c.segment = 'CORPORATE' THEN 1 ELSE 0 END) AS corporate
      FROM onboarding_applications a
      JOIN customers c ON c.id = a.customer_id
      GROUP BY month
      ORDER BY month
    `,
    answer: (rows) =>
      `Monthly onboarding applications by customer segment across ${rows.length} months.`,
  },
  branch_rejection_rate: {
    id: 'branch_rejection_rate',
    dataset: 'onboarding_applications',
    visualizationType: 'bar',
    title: 'Rejection rate by branch',
    xKey: 'branch',
    series: [{ key: 'rejection_rate', label: 'Rejection rate %' }],
    sql: `
      SELECT
        b.name AS branch,
        COUNT(a.id) AS applications,
        SUM(CASE WHEN a.status = 'REJECTED' THEN 1 ELSE 0 END) AS rejected,
        ROUND(
          100.0 * SUM(CASE WHEN a.status = 'REJECTED' THEN 1 ELSE 0 END) / NULLIF(COUNT(a.id), 0),
          1
        ) AS rejection_rate
      FROM branches b
      LEFT JOIN onboarding_applications a ON a.branch_id = b.id
      GROUP BY b.id
      ORDER BY rejection_rate DESC, branch
    `,
    answer: (rows) => {
      const top = rows[0];
      if (!top) {
        return 'No branch applications are available.';
      }
      return `${text(top.branch)} has the highest rejection rate at ${text(top.rejection_rate)}%.`;
    },
  },
  segment_comparison: {
    id: 'segment_comparison',
    dataset: 'onboarding_applications',
    visualizationType: 'bar',
    title: 'Retail and SME onboarding',
    xKey: 'segment',
    series: [{ key: 'applications', label: 'Applications' }],
    sql: `
      SELECT c.segment AS segment, COUNT(a.id) AS applications
      FROM onboarding_applications a
      JOIN customers c ON c.id = a.customer_id
      WHERE c.segment IN ('RETAIL', 'SME')
      GROUP BY c.segment
      ORDER BY c.segment
    `,
    answer: (rows) => {
      const retail = rows.find((row) => row.segment === 'RETAIL');
      const sme = rows.find((row) => row.segment === 'SME');
      return `Retail onboarding volume is ${text(retail?.applications)} applications. SME onboarding volume is ${text(sme?.applications)} applications.`;
    },
  },
  top_customers: {
    id: 'top_customers',
    dataset: 'transactions',
    visualizationType: 'table',
    title: 'Top five customers by transaction value',
    sql: `
      SELECT
        c.name AS customer,
        c.segment AS segment,
        ROUND(SUM(t.amount), 2) AS transaction_value
      FROM customers c
      JOIN transactions t ON t.customer_id = c.id
      GROUP BY c.id
      ORDER BY transaction_value DESC
      LIMIT 5
    `,
    answer: (rows) => {
      const top = rows[0];
      if (!top) {
        return 'No transactions are available.';
      }
      return `${text(top.customer)} leads the top five customers with ${money(top.transaction_value)} in transaction value.`;
    },
  },
  branch_application_volume: {
    id: 'branch_application_volume',
    dataset: 'onboarding_applications',
    visualizationType: 'bar',
    title: 'Application volume by branch',
    xKey: 'branch',
    series: [{ key: 'applications', label: 'Applications' }],
    sql: `
      SELECT b.name AS branch, COUNT(a.id) AS applications
      FROM branches b
      LEFT JOIN onboarding_applications a ON a.branch_id = b.id
      GROUP BY b.id
      ORDER BY applications DESC, branch
    `,
    answer: (rows) => {
      const top = rows[0];
      if (!top) {
        return 'No branches are available.';
      }
      return `${text(top.branch)} has the highest onboarding volume with ${text(top.applications)} applications.`;
    },
  },
  total_applications: {
    id: 'total_applications',
    dataset: 'onboarding_applications',
    visualizationType: 'kpi',
    title: 'Total onboarding applications',
    label: 'Applications',
    sql: 'SELECT COUNT(*) AS value FROM onboarding_applications',
    answer: (rows) => `There are ${text(rows[0]?.value)} onboarding applications in total.`,
  },
  total_transaction_value: {
    id: 'total_transaction_value',
    dataset: 'transactions',
    visualizationType: 'kpi',
    title: 'Total transaction value',
    label: 'NZD',
    sql: 'SELECT ROUND(SUM(amount), 2) AS value FROM transactions',
    answer: (rows) => `Total transaction value is ${money(rows[0]?.value)}.`,
  },
  average_transaction_value: {
    id: 'average_transaction_value',
    dataset: 'transactions',
    visualizationType: 'kpi',
    title: 'Average transaction value',
    label: 'NZD',
    sql: 'SELECT ROUND(AVG(amount), 2) AS value FROM transactions',
    answer: (rows) => `Average transaction value is ${money(rows[0]?.value)}.`,
  },
  highest_transaction_month: {
    id: 'highest_transaction_month',
    dataset: 'transactions',
    visualizationType: 'kpi',
    title: 'Highest transaction month',
    label: 'NZD',
    sql: `
      SELECT strftime('%Y-%m', transacted_at) AS month, ROUND(SUM(amount), 2) AS value
      FROM transactions
      GROUP BY month
      ORDER BY value DESC
      LIMIT 1
    `,
    answer: (rows) => {
      const top = rows[0];
      if (!top) {
        return 'No transactions are available.';
      }
      return `${text(top.month)} has the highest transaction value at ${money(top.value)}.`;
    },
  },
  monthly_transaction_count: {
    id: 'monthly_transaction_count',
    dataset: 'transactions',
    visualizationType: 'line',
    title: 'Monthly transaction count',
    xKey: 'month',
    series: [{ key: 'transactions', label: 'Transactions' }],
    sql: `
      SELECT strftime('%Y-%m', transacted_at) AS month, COUNT(*) AS transactions
      FROM transactions
      GROUP BY month
      ORDER BY month
    `,
    answer: (rows) => `Transaction counts are shown for ${rows.length} months.`,
  },
};

export function runIntent(database: DatabaseSync, intent: IntentId): QueryRow[] {
  return database.prepare(intents[intent].sql).all() as QueryRow[];
}
