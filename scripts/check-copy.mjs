import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync } from 'node:fs';

// Check repository text, including new files before they are staged.
const paths = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
}).split('\0');
const dashes = [0x2013, 0x2014].map(code => String.fromCodePoint(code));
const encoded = /&(?:[nm]dash|#0*821[12]|#x0*201[34]);|\\u(?:201[34]|\{0*201[34]\})/i;

for (const path of paths) {
  if (!/\.(?:[cm]?[jt]sx?|css|scss|html?|mdx?|txt|json|webmanifest|svg|ya?ml|xml|toml)$/i.test(path)) continue;
  if (!existsSync(path) || !lstatSync(path).isFile()) continue;
  const lines = readFileSync(path, 'utf8').split('\n');
  lines.forEach((line, index) => {
    if (!encoded.test(line) && !dashes.some(dash => line.includes(dash))) return;
    console.error(`${path}:${index + 1}: no en or em dashes (U+2013, U+2014). Rephrase or use ASCII '-'.`);
    process.exitCode = 1;
  });
}
