import { QueryRow, Visualization } from './types';

export function toCsv(rows: QueryRow[]): string {
  if (rows.length === 0) {
    return '';
  }
  const columns = Object.keys(rows[0] ?? {});
  const lines = [
    columns.map(escapeCell).join(','),
    ...rows.map((row) => columns.map((column) => escapeCell(row[column])).join(',')),
  ];
  return lines.join('\n');
}

export function chartSummary(visualization: Visualization, rowCount: number): string {
  const series = visualization.series?.map((item) => item.label).join(', ') ?? 'none';
  return [
    `type: ${visualization.type}`,
    `title: ${visualization.title}`,
    `x: ${visualization.xKey ?? 'none'}`,
    `series: ${series}`,
    `rows: ${rowCount}`,
  ].join('\n');
}

function escapeCell(value: string | number | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

export async function copyText(value: string): Promise<void> {
  await navigator.clipboard.writeText(value);
}
