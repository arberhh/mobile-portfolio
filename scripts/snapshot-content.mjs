// Pulls the current projects, profile and articles from Supabase into
// src/content/snapshot.json. The app renders from that snapshot first (it's
// what static web export bakes into each page's HTML, and what native shows
// instantly) and then refreshes from Supabase at runtime.
//
// Without Supabase env vars (e.g. CI on pull requests) it keeps the
// committed snapshot and exits cleanly.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outFile = join(root, "src/content/snapshot.json");

function loadDotEnv() {
  const envFile = join(root, ".env");
  if (!existsSync(envFile)) return;
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && process.env[match[1]] === undefined) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

loadDotEnv();

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.warn("snapshot-content: Supabase env not set, keeping the committed snapshot.");
  process.exit(0);
}

async function get(path) {
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!response.ok) {
    throw new Error(`GET ${path} failed: ${response.status} ${await response.text()}`);
  }
  return response.json();
}

// The same queries the app runs (src/services/supabase-service).
const queries = JSON.parse(readFileSync(join(root, "src/content/queries.json"), "utf8"));
const projects = await get(queries.projects);
const [profile] = await get(queries.profile);
const articles = await get(queries.articles);

writeFileSync(
  outFile,
  `${JSON.stringify({ projects, profile: profile ?? null, articles }, null, 2)}\n`,
);
console.log(
  `snapshot-content: wrote ${projects.length} projects and ${articles.length} articles to src/content/snapshot.json`,
);
