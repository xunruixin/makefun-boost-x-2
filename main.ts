// Boost X entry, round boost-x-daily-20261222-2000 (Node 22, standard library only).
// The entry itself is the four quote posts listed in POSTS.json; this program
// validates that hand-in (four distinct status URLs from one X account) and
// copies it byte-for-byte to the output directory, exiting 0.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const STATUS_URL = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;

function checkPosts(file: string): number {
  const parsed = JSON.parse(readFileSync(file, 'utf8')) as { posts?: unknown };
  if (!Array.isArray(parsed.posts) || parsed.posts.length !== 4) {
    throw new Error('POSTS.json must list exactly 4 posts for this round');
  }
  const handles = new Set<string>();
  const seenIds = new Set<string>();
  for (const entry of parsed.posts) {
    const match = typeof entry === 'string' ? STATUS_URL.exec(entry) : null;
    if (!match) throw new Error(`not an X status URL: ${String(entry)}`);
    handles.add(match[1].toLowerCase());
    if (seenIds.has(match[2])) throw new Error(`post id repeated: ${match[2]}`);
    seenIds.add(match[2]);
  }
  if (handles.size !== 1) throw new Error('the 4 posts must share one X account');
  // Report the ids in posting order so a swapped or stale link is easy to spot
  // in the run log before the hand-in is scored.
  const ordered = [...seenIds].sort((a, b) => (BigInt(a) < BigInt(b) ? -1 : 1));
  console.log(`posts by @${[...handles][0]}: ${ordered.join(', ')}`);
  return seenIds.size;
}

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
try {
  const count = checkPosts(join(botDir, 'POSTS.json'));
  copyFileSync(join(botDir, 'POSTS.json'), join(outputDir, 'POSTS.json'));
  console.log(`boost-x-daily-20261222-2000: ${count} posts validated and copied`);
} catch (err) {
  console.error(`POSTS.json hand-in failed from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
