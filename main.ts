import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Mask API keys, then emails, then card numbers, in that order, leaving
// every other byte untouched. The log is valid UTF-8 and every pattern
// only names ASCII characters, so the bytes are handled as latin1: each
// byte maps to exactly one character and back, which keeps multi-byte
// characters intact without paying for a UTF-8 decode/encode round trip
// and preserves CR LF endings and a missing final newline exactly.
const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const entries = readdirSync(inputDir).filter((entry) => entry.endsWith('.in'));
if (entries.length !== 1) {
  throw new Error(`expected exactly one .in file, found ${entries.length}`);
}
const name = entries[0];

const text = readFileSync(join(inputDir, name), 'latin1');
const masked = text
  .replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]')
  .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, '[EMAIL]')
  .replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(join(outputDir, name.slice(0, -3) + '.out'), masked, 'latin1');
