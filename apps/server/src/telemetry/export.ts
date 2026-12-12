import { setImmediate } from 'node:timers/promises';
import { csvHeader, csvRows } from './csv';

import type { DatabaseSync } from 'node:sqlite';
import type { TelemetrySample } from './telemetry.service';

/** Readings read and written per step of a CSV download. */
export const EXPORT_BATCH_ROWS = 5000;

/**
 * A node's readings between from and to (Unix ms), oldest first, in batches. Each batch
 * continues after the last row of the previous one (time, then row id), so the whole
 * window is read however long it is, with only one batch in memory.
 */
export function* readTelemetryBatches(
  db: DatabaseSync,
  nodeId: string,
  from: number,
  to: number,
  batchSize = EXPORT_BATCH_ROWS,
): Generator<TelemetrySample[]> {
  const first = db.prepare(
    'SELECT id, received_at, seq, values_json FROM telemetry WHERE node_id = ? AND received_at BETWEEN ? AND ? ORDER BY received_at, id LIMIT ?',
  );
  const next = db.prepare(
    'SELECT id, received_at, seq, values_json FROM telemetry WHERE node_id = ? AND (received_at, id) > (?, ?) AND received_at <= ? ORDER BY received_at, id LIMIT ?',
  );
  let rows = first.all(nodeId, from, to, batchSize) as Row[];
  while (rows.length > 0) {
    yield rows.map((r) => ({ receivedAt: r.received_at, seq: r.seq, values: JSON.parse(r.values_json) }));
    if (rows.length < batchSize) return;
    const last = rows[rows.length - 1];
    rows = next.all(nodeId, last.received_at, last.id, to, batchSize) as Row[];
  }
}

interface Row {
  id: number;
  received_at: number;
  seq: number;
  values_json: string;
}

/** The part of a writable stream (an HTTP response) the download writes to. */
export interface CsvOutput {
  write(chunk: string): boolean;
  end(): void;
  once(event: 'drain' | 'close', listener: () => void): unknown;
  off(event: 'drain' | 'close', listener: () => void): unknown;
  readonly destroyed: boolean;
}

/**
 * Writes the CSV batch by batch. When the receiver is slower than the database it waits for it
 * ('drain'), and it stops if the download is cancelled. Between batches it lets the server
 * attend other requests and MQTT messages.
 */
export async function writeTelemetryCsv(
  out: CsvOutput,
  batches: Iterable<TelemetrySample[]>,
  variables: string[],
): Promise<void> {
  out.write(csvHeader(variables));
  for (const batch of batches) {
    if (out.destroyed) return;
    if (!out.write(csvRows(batch, variables))) await drainOrClose(out);
    await setImmediate();
  }
  if (!out.destroyed) out.end();
}

function drainOrClose(out: CsvOutput): Promise<void> {
  if (out.destroyed) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      out.off('drain', done);
      out.off('close', done);
      resolve();
    };
    out.once('drain', done);
    out.once('close', done);
  });
}
