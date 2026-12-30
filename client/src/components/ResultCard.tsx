import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartSummary, copyText, toCsv } from '../copy';
import { ChatSuccess } from '../types';

const colors = ['#0f6e56', '#c46b2d', '#2c4c7c', '#6b4c7a'];

type ResultCardProps = {
  result: ChatSuccess;
};

export function ResultCard({ result }: ResultCardProps) {
  const [notice, setNotice] = useState('');

  async function copy(label: string, value: string) {
    try {
      await copyText(value);
      setNotice(`${label} copied`);
    } catch {
      setNotice(`${label} could not be copied`);
    }
  }

  const columns = Object.keys(result.data[0] ?? {});

  return (
    <article className="result">
      <p className="answer">{result.answer}</p>
      <p className="meta">
        {result.dataset} · {result.intent} · {result.metadata.rowCount} rows
      </p>
      {result.visualization.type === 'kpi' ? <Kpi result={result} /> : null}
      {result.visualization.type === 'bar' || result.visualization.type === 'line' ? (
        <Chart result={result} />
      ) : null}
      <details className="table-wrap" open={result.visualization.type === 'table'}>
        <summary>Data table</summary>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column}>{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {result.data.map((row, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <td key={column}>{formatCell(row[column])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <div className="copy-row">
        <button type="button" onClick={() => void copy('Answer', result.answer)}>
          Copy answer
        </button>
        <button type="button" onClick={() => void copy('Data', toCsv(result.data))}>
          Copy data
        </button>
        <button
          type="button"
          onClick={() =>
            void copy('Visualisation', chartSummary(result.visualization, result.metadata.rowCount))
          }
        >
          Copy visualisation
        </button>
      </div>
      {notice ? <p className="notice">{notice}</p> : null}
    </article>
  );
}

function Kpi({ result }: { result: ChatSuccess }) {
  return (
    <section className="kpi" aria-label={result.visualization.title}>
      <span>{result.visualization.label}</span>
      <strong>{formatCell(result.visualization.value)}</strong>
      <em>{result.visualization.title}</em>
    </section>
  );
}

function Chart({ result }: { result: ChatSuccess }) {
  const xKey = result.visualization.xKey ?? 'month';
  const series = result.visualization.series ?? [];
  const ChartComponent = result.visualization.type === 'line' ? LineChart : BarChart;

  return (
    <div className="chart" aria-label={result.visualization.title}>
      <ResponsiveContainer width="100%" height={280}>
        <ChartComponent data={result.data}>
          <CartesianGrid stroke="#e6dfd2" vertical={false} />
          <XAxis dataKey={xKey} tick={{ fill: '#3d3832', fontSize: 12 }} />
          <YAxis tick={{ fill: '#3d3832', fontSize: 12 }} />
          <Tooltip />
          <Legend />
          {series.map((item, index) =>
            result.visualization.type === 'line' ? (
              <Line
                key={item.key}
                type="monotone"
                dataKey={item.key}
                name={item.label}
                stroke={colors[index % colors.length]}
                strokeWidth={2}
                dot={false}
              />
            ) : (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.label}
                fill={colors[index % colors.length]}
                radius={2}
              />
            ),
          )}
        </ChartComponent>
      </ResponsiveContainer>
    </div>
  );
}

function formatCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'number') {
    return new Intl.NumberFormat('en-NZ', { maximumFractionDigits: 2 }).format(value);
  }
  return value;
}
