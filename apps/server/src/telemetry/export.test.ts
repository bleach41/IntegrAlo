import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { MIGRATIONS } from '../database/migrations';
import { CsvOutput, EXPORT_BATCH_ROWS, readTelemetryBatches, writeTelemetryCsv } from './export';

const START = Date.UTC(2026, 11, 1);
const PERIOD_MS = 2000;

/** Temperature of reading i: 20.0 to 29.9 °C, so consecutive rows differ. */
const temperature = (i: number) => (200 + (i % 100)) / 10;

/** A database with `count` readings of one node, one every 2 s from START (seq = 1, 2, …). */
function databaseWith(count: number): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  for (const sql of MIGRATIONS) db.exec(sql);
  db.prepare("INSERT INTO nodes (id, module, fw, approval, first_seen, last_seen) VALUES ('n1', 'temperature', '0.3.0', 'approved', 0, 0)").run();
  const insert = db.prepare("INSERT INTO telemetry (node_id, received_at, seq, values_json) VALUES ('n1', ?, ?, ?)");
  db.exec('BEGIN');
  for (let i = 0; i < count; i++) insert.run(START + i * PERIOD_MS, i + 1, JSON.stringify({ temperature: temperature(i) }));
  db.exec('COMMIT');
  return db;
}

/** Collects what is written; every few writes it reports a full buffer, like a slow receiver. */
class FakeResponse extends EventEmitter implements CsvOutput {
  chunks: string[] = [];
  destroyed = false;
  ended = false;
  write(chunk: string): boolean {
    this.chunks.push(chunk);
    if (this.chunks.length % 7 !== 0) return true;
    setImmediate(() => this.emit('drain'));
    return false;
  }
  end(): void {
    this.ended = true;
  }
}

async function exportLines(count: number): Promise<string[]> {
  const db = databaseWith(count);
  const out = new FakeResponse();
  const to = START + count * PERIOD_MS; // a window that holds every reading
  await writeTelemetryCsv(out, readTelemetryBatches(db, 'n1', START, to), ['temperature']);
  db.close();
  assert.ok(out.ended, 'the download is closed');
  const text = out.chunks.join('');
  assert.ok(text.endsWith('\r\n'));
  return text.slice(0, -2).split('\r\n');
}

// 1 h, the old limit and either side of it, and 7 days at one reading every 2 s.
for (const count of [1800, 199_999, 200_000, 200_001, 302_400]) {
  test(`CSV download of ${count} readings has all of them, oldest first`, async () => {
    const lines = await exportLines(count);
    assert.equal(lines[0], 'time_iso,time_ms,seq,temperature');
    assert.equal(lines.length - 1, count, 'one row per reading');
    assert.equal(lines[1], `${new Date(START).toISOString()},${START},1,20`);
    const lastMs = START + (count - 1) * PERIOD_MS;
    assert.equal(lines.at(-1), `${new Date(lastMs).toISOString()},${lastMs},${count},${temperature(count - 1)}`);
  });
}

test('readings with the same time are neither lost nor repeated across batches', () => {
  const db = new DatabaseSync(':memory:');
  for (const sql of MIGRATIONS) db.exec(sql);
  db.prepare("INSERT INTO nodes (id, module, fw, approval, first_seen, last_seen) VALUES ('n1', 'temperature', '0.3.0', 'approved', 0, 0)").run();
  const insert = db.prepare("INSERT INTO telemetry (node_id, received_at, seq, values_json) VALUES ('n1', ?, ?, '{}')");
  for (let i = 0; i < 25; i++) insert.run(START + Math.floor(i / 10) * 1000, i + 1); // 10 readings per millisecond value
  const seqs = [...readTelemetryBatches(db, 'n1', START, START + 5000, 4)].flat().map((s) => s.seq);
  assert.deepEqual(seqs, Array.from({ length: 25 }, (_, i) => i + 1));
  db.close();
});

test('only the window and the node asked for are exported', () => {
  const db = databaseWith(100);
  db.prepare("INSERT INTO nodes (id, module, fw, approval, first_seen, last_seen) VALUES ('n2', 'temperature', '0.3.0', 'approved', 0, 0)").run();
  db.prepare("INSERT INTO telemetry (node_id, received_at, seq, values_json) VALUES ('n2', ?, 1, '{}')").run(START + 10 * PERIOD_MS);
  const samples = [...readTelemetryBatches(db, 'n1', START + 10 * PERIOD_MS, START + 19 * PERIOD_MS, 3)].flat();
  assert.deepEqual(samples.map((s) => s.seq), [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
  db.close();
});

test('a cancelled download stops writing', async () => {
  const db = databaseWith(EXPORT_BATCH_ROWS * 4);
  const out = new FakeResponse();
  out.write = function (chunk: string) {
    this.chunks.push(chunk);
    if (this.chunks.length === 2) this.destroyed = true; // the user closed the download after the first batch
    return true;
  };
  await writeTelemetryCsv(out, readTelemetryBatches(db, 'n1', START, START + EXPORT_BATCH_ROWS * 4 * PERIOD_MS), ['temperature']);
  db.close();
  assert.equal(out.chunks.length, 2, 'header and one batch');
  assert.equal(out.ended, false);
});
