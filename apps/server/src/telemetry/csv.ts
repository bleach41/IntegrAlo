import type { TelemetrySample } from './telemetry.service';

/**
 * CSV for analysis tools (MATLAB readtable, spreadsheets): comma separator, dot as decimal
 * mark, ISO 8601 time plus Unix milliseconds, one column per variable in manifest order.
 */
export function telemetryToCsv(samples: TelemetrySample[], variables: string[]): string {
  return csvHeader(variables) + csvRows(samples, variables);
}

/** First line: the column names. */
export function csvHeader(variables: string[]): string {
  return `${['time_iso', 'time_ms', 'seq', ...variables].join(',')}\r\n`;
}

/** One line per sample, each ended with CRLF, so batches can be written one after another. */
export function csvRows(samples: TelemetrySample[], variables: string[]): string {
  let text = '';
  for (const s of samples) {
    const cells = [new Date(s.receivedAt).toISOString(), String(s.receivedAt), String(s.seq)];
    for (const key of variables) cells.push(cell(s.values[key]));
    text += `${cells.join(',')}\r\n`;
  }
  return text;
}

function cell(value: unknown): string {
  if (value === undefined || value === null) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
