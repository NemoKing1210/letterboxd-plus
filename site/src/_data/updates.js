import { readFileSync } from 'node:fs';
import { parseChangelog } from '../../lib/changelog.js';

const source = readFileSync(new URL('../../../CHANGELOG.md', import.meta.url), 'utf8');

export default parseChangelog(source);
