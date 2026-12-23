import { mkdir, readFile, writeFile } from "node:fs/promises";
import { OAuth2Client } from "google-auth-library";
import { z } from "zod";

// Read-only: the app can read emails but never send, change or delete them.
const SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];

// The tokens stay in a file, not in the database: see docs/adr/0014. The folder is in .gitignore.
const TOKEN_DIR = new URL("../../../.data/", import.meta.url);
const TOKEN_FILE = new URL("google-tokens.json", TOKEN_DIR);

const GoogleEnvSchema = z.object({
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REDIRECT_URI: z.url().default("http://localhost:3000/auth/google/callback"),
});

// The refresh token is what lets us read Gmail later without logging in again.
// We only check that field and keep the rest of what Google sent (looseObject).
const SavedTokensSchema = z.looseObject({ refresh_token: z.string() });

export function createOAuthClient(): OAuth2Client {
  const env = GoogleEnvSchema.parse(process.env);
  return new OAuth2Client({
    clientId: env.GOOGLE_CLIENT_ID,
    clientSecret: env.GOOGLE_CLIENT_SECRET,
    redirectUri: env.GOOGLE_REDIRECT_URI,
  });
}

// Step 1: the Google page where you sign in and allow access.
export function getAuthUrl(client: OAuth2Client, state: string): string {
  return client.generateAuthUrl({
    access_type: "offline", // ask for a refresh token, not only a short-lived access token
    prompt: "consent", // always show the consent screen, so Google sends the refresh token
    scope: SCOPES,
    state, // random value we check on return, so nobody else can start this flow
  });
}

// Step 2: Google sends you back with a one-time code; we trade it for tokens.
export async function saveTokensFromCode(client: OAuth2Client, code: string): Promise<void> {
  const { tokens } = await client.getToken(code);
  await mkdir(TOKEN_DIR, { recursive: true });
  // 0o600: only this user can read the file.
  await writeFile(TOKEN_FILE, JSON.stringify(tokens), { mode: 0o600 });
}

// Later requests: a client ready to call Gmail, or null if Gmail is not connected yet.
export async function loadAuthorizedClient(): Promise<OAuth2Client | null> {
  let saved: unknown;
  try {
    saved = JSON.parse(await readFile(TOKEN_FILE, "utf8"));
  } catch {
    return null; // no file yet: Gmail not connected
  }

  const client = createOAuthClient();
  client.setCredentials(SavedTokensSchema.parse(saved));
  return client;
}
