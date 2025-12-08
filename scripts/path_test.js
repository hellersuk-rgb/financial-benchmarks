import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
// Mimic server/index.js location (which is one level deeper than scripts/ ?)
// scripts/ is parallel to server/.
// But I want to mimic logic *relative to this file*.
// server/index.js does ../dist/index.html
// scripts/path_test.js doing ../dist/index.html would point to root/dist/index.html too.
// So the logic is identical.

const __dirname = path.dirname(__filename);
const indexPath = path.join(__dirname, '../dist/index.html');

console.log(`Current Dir: ${__dirname}`);
console.log(`Target Path: ${indexPath}`);
console.log(`Exists: ${fs.existsSync(indexPath)}`);
