// Finds an installed Playwright for the scripts that render pictures. It is not a project dependency: install a copy with
// `npx playwright install chromium`, or point PLAYWRIGHT_MODULE / CHROMIUM_PATH at a specific one.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let found;
for (const name of [process.env.PLAYWRIGHT_MODULE, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) { try { found = require(name).chromium; break; } catch { /* try the next one */ } }
if (!found) throw new Error('Playwright not found. Install it (npx playwright install chromium) or set PLAYWRIGHT_MODULE.');
const executablePath = process.env.CHROMIUM_PATH ?? (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
export const chromium = { launch: () => found.launch(executablePath ? { executablePath } : {}) };
