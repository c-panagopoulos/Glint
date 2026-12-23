// Run from the project root: npm run pack:glasses
// Builds the app that is installed on the phone: glasses/build/gmailreader.ehpk
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { z } from "zod";

// The address of the server comes from .env, so it is not in the repository.
const { DASHBOARD_URL } = z.object({ DASHBOARD_URL: z.url({ protocol: /^https$/ }) }).parse(process.env);
const server = new URL(DASHBOARD_URL).origin;

const folder = fileURLToPath(new URL(".", import.meta.url));
const run = (...command: string[]) =>
  execFileSync("npx", command, {
    cwd: folder,
    stdio: "inherit",
    env: { ...process.env, VITE_API_URL: server },
  });

run("vite", "build", "--base", "./", "--outDir", "build/app");

const manifest = JSON.parse(readFileSync(`${folder}app.json`, "utf8"));
manifest.permissions[0].whitelist = [server];
mkdirSync(`${folder}build`, { recursive: true });
writeFileSync(`${folder}build/app.json`, JSON.stringify(manifest, null, 2));

run("evenhub", "pack", "build/app.json", "build/app", "-o", "build/gmailreader.ehpk");
