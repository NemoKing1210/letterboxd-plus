import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ARTIFACT_FILES,
  MIN_USERSCRIPT_FILE,
  USERSCRIPT_FILE,
} from './lib/artifacts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');

const MAX_READABLE_LINE_LENGTH = 5000;
const MAX_USCRIPT_BYTES = 2 * 1024 * 1024;
const HEADER_FIELDS = ['name', 'namespace', 'version'];
const URL_FIELDS = ['updateURL', 'downloadURL'];

function fail(message) {
  console.error(`verify-artifacts: ${message}`);
  process.exit(1);
}

function hash(path) {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function measure(path) {
  const text = readFileSync(path, 'utf8');
  const lines = text.split(/\r?\n/);
  let maxLine = 0;
  for (const line of lines) {
    if (line.length > maxLine) maxLine = line.length;
  }
  return {
    text,
    bytes: Buffer.byteLength(text),
    lines: lines.length,
    maxLine,
  };
}

function parseHeader(text) {
  const match = text.match(
    /^\/\/ ==UserScript==\r?\n([\s\S]*?)^\/\/ ==\/UserScript==/m,
  );
  if (!match) return null;
  const entries = [];
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^\/\/\s+@(\S+)(?:\s+(.*))?$/);
    if (!field) continue;
    entries.push({ key: field[1], value: (field[2] ?? '').trim() });
  }
  return entries;
}

function headerValue(entries, key) {
  const values = entries
    .filter((entry) => entry.key === key)
    .map((entry) => entry.value);
  if (values.length !== 1) {
    fail(`expected exactly one @${key} in userscript header, found ${values.length}`);
  }
  return values[0];
}

function metadataSignature(entries) {
  return entries
    .filter((entry) => !URL_FIELDS.includes(entry.key))
    .map((entry) => `${entry.key}=${entry.value}`)
    .sort()
    .join('\n');
}

for (const name of ARTIFACT_FILES) {
  const built = join(dist, name);
  const install = join(root, name);
  if (!existsSync(built) || !existsSync(install)) {
    fail(`missing ${name}; run npm run build`);
  }
  if (hash(built) !== hash(install)) {
    fail(`${name} differs from dist/${name}`);
  }
  console.log(`ok  dist ↔ root  ${name}`);
}

const main = measure(join(root, USERSCRIPT_FILE));
const min = measure(join(root, MIN_USERSCRIPT_FILE));

if (main.bytes > MAX_USCRIPT_BYTES) {
  fail(
    `${USERSCRIPT_FILE} is ${main.bytes} bytes, over the ${MAX_USCRIPT_BYTES}-byte limit`,
  );
}
if (main.maxLine >= MAX_READABLE_LINE_LENGTH) {
  fail(
    `${USERSCRIPT_FILE} looks minified: longest line is ${main.maxLine} chars (limit < ${MAX_READABLE_LINE_LENGTH})`,
  );
}
if (min.maxLine <= MAX_READABLE_LINE_LENGTH) {
  fail(
    `${MIN_USERSCRIPT_FILE} does not look minified: longest line is ${min.maxLine} chars (expected > ${MAX_READABLE_LINE_LENGTH})`,
  );
}
if (min.bytes >= main.bytes) {
  fail(
    `${MIN_USERSCRIPT_FILE} (${min.bytes} bytes) is not smaller than ${USERSCRIPT_FILE} (${main.bytes} bytes)`,
  );
}

console.log(
  `ok  readable     ${USERSCRIPT_FILE} (${main.bytes} bytes, ${main.lines} lines, max line ${main.maxLine})`,
);
console.log(
  `ok  minified     ${MIN_USERSCRIPT_FILE} (${min.bytes} bytes, ${min.lines} lines, max line ${min.maxLine})`,
);

const mainHeader = parseHeader(main.text);
const minHeader = parseHeader(min.text);
if (!mainHeader) fail(`${USERSCRIPT_FILE} has no userscript metadata header`);
if (!minHeader) fail(`${MIN_USERSCRIPT_FILE} has no userscript metadata header`);

for (const field of HEADER_FIELDS) {
  const mainValue = headerValue(mainHeader, field);
  const minValue = headerValue(minHeader, field);
  if (mainValue !== minValue) {
    fail(
      `@${field} differs: ${USERSCRIPT_FILE} has ${JSON.stringify(mainValue)}, ${MIN_USERSCRIPT_FILE} has ${JSON.stringify(minValue)}`,
    );
  }
}
console.log(`ok  metadata     @name, @namespace, @version match`);

if (metadataSignature(mainHeader) !== metadataSignature(minHeader)) {
  fail(
    `userscript metadata differs beyond @updateURL/@downloadURL between ${USERSCRIPT_FILE} and ${MIN_USERSCRIPT_FILE}`,
  );
}

for (const [name, header] of [
  [USERSCRIPT_FILE, mainHeader],
  [MIN_USERSCRIPT_FILE, minHeader],
]) {
  for (const field of URL_FIELDS) {
    const value = headerValue(header, field);
    if (!value.endsWith(`/${name}`)) {
      fail(
        `@${field} in ${name} must end with /${name}, got ${JSON.stringify(value)}`,
      );
    }
  }
}
console.log(`ok  urls         @updateURL and @downloadURL match each artifact`);
