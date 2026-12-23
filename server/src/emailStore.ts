import { readFile } from "node:fs/promises";
import pg from "pg";
import { z } from "zod";
import {
  ClassifiedEmailSchema,
  type Classification,
  type ClassifiedEmail,
  type Email,
} from "@gmail-reader/shared";

const { DATABASE_URL } = z.object({ DATABASE_URL: z.string().min(1) }).parse(process.env);

const pool = new pg.Pool({ connectionString: DATABASE_URL, connectionTimeoutMillis: 5000 });
// Without this, a lost idle connection (e.g. Postgres restarts) would stop the whole server.
pool.on("error", (error) => console.error("Database connection lost:", error.message));

// Creates the table if it is not there yet.
export async function prepareDatabase(): Promise<void> {
  await pool.query(await readFile(new URL("schema.sql", import.meta.url), "utf8"));
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}

// Returns the emails we have already classified, out of the ones asked for.
export async function findClassified(ids: string[]): Promise<ClassifiedEmail[]> {
  const { rows } = await pool.query(
    `SELECT id, sender, subject, received_at, category, priority, summary, reason
     FROM emails
     WHERE id = ANY($1)`,
    [ids],
  );
  return rows.map(toClassifiedEmail);
}

export async function saveClassified(
  email: Email,
  classification: Classification,
  model: string,
  needsNotification: boolean,
): Promise<ClassifiedEmail> {
  const { rows } = await pool.query(
    `INSERT INTO emails (id, sender, subject, received_at, category, priority, summary, reason, model, needs_notification)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (id) DO UPDATE SET
       category = EXCLUDED.category,
       priority = EXCLUDED.priority,
       summary = EXCLUDED.summary,
       reason = EXCLUDED.reason,
       model = EXCLUDED.model,
       classified_at = now()
     RETURNING *`,
    [
      email.id,
      withoutNull(email.from),
      withoutNull(email.subject),
      email.receivedAt,
      classification.category,
      classification.priority,
      classification.summary,
      classification.reason,
      model,
      needsNotification,
    ],
  );
  return toClassifiedEmail(rows[0]);
}

// Emails that still wait for their notification. After a day it is old news, so we skip it.
export async function findToNotify(): Promise<ClassifiedEmail[]> {
  const { rows } = await pool.query(
    `SELECT id, sender, subject, received_at, category, priority, summary, reason
     FROM emails
     WHERE needs_notification AND received_at > now() - interval '1 day'
     ORDER BY received_at`,
  );
  return rows.map(toClassifiedEmail);
}

export async function markNotified(id: string): Promise<void> {
  await pool.query("UPDATE emails SET needs_notification = false WHERE id = $1", [id]);
}

// Hides emails from the dashboard and the glasses. Gmail is not touched.
export async function markCleared(ids: string[]): Promise<void> {
  await pool.query(
    "UPDATE emails SET cleared = true, needs_notification = false WHERE id = ANY($1)",
    [ids],
  );
}

// Returns the ids that were cleared, out of the ones asked for.
export async function findCleared(ids: string[]): Promise<string[]> {
  const { rows } = await pool.query("SELECT id FROM emails WHERE cleared AND id = ANY($1)", [ids]);
  return rows.map((row) => row.id);
}

// Postgres text cannot hold the character U+0000, and a stranger wrote these fields.
function withoutNull(text: string): string {
  return text.replaceAll("\u0000", "");
}

// Turns a table row into our own type. pg gives "any", so Zod checks it.
function toClassifiedEmail(row: any): ClassifiedEmail {
  return ClassifiedEmailSchema.parse({
    id: row.id,
    from: row.sender,
    subject: row.subject,
    receivedAt: row.received_at.toISOString(), // pg returns TIMESTAMPTZ as a Date
    classification: {
      category: row.category,
      priority: row.priority,
      summary: row.summary,
      reason: row.reason,
    },
  });
}
