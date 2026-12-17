// PostToolUse hook: formats each file an agent writes or edits with the project's Prettier
// config, so AI output always matches house style without a separate format step.
// Never fails the tool call: formatting problems are reported, not fatal.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import * as prettier from 'prettier';

const FORMATTABLE = /\.(?:[cm]?[jt]sx?|json|css|md|ya?ml)$/i;

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

try {
  const input = JSON.parse(await readStdin());
  const filePath = input?.tool_input?.file_path;
  const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

  if (!filePath || !FORMATTABLE.test(filePath)) process.exit(0);

  const absolute = path.resolve(projectDir, filePath);
  if (path.relative(projectDir, absolute).startsWith('..')) process.exit(0);

  const ignorePath = path.join(projectDir, '.prettierignore');
  const { ignored } = await prettier.getFileInfo(absolute, { ignorePath });
  if (ignored) process.exit(0);

  const options = (await prettier.resolveConfig(absolute)) ?? {};
  const source = await readFile(absolute, 'utf8');
  const formatted = await prettier.format(source, {
    ...options,
    filepath: absolute,
  });
  if (formatted !== source) await writeFile(absolute, formatted);
} catch (error) {
  console.error(`[format-file hook] skipped: ${error.message}`);
}
