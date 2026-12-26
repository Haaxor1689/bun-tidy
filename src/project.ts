import { readFile, readdir } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, sep } from 'node:path';

export type BunTool = 'fmt' | 'lint';

export const CONFIG_FILE = 'bunfig.toml';
export const LINT_CONFIG_FILES = [
  CONFIG_FILE,
  '.oxlintrc.json',
  '.oxlintrc.jsonc',
  'oxlint.config.ts',
  'oxlint.config.mts',
  'eslint.config.js',
  'eslint.config.mjs',
  'eslint.config.cjs',
  'eslint.config.ts',
  'eslint.config.mts',
  'eslint.config.cts',
  '.eslintrc',
  '.eslintrc.js',
  '.eslintrc.cjs',
  '.eslintrc.yaml',
  '.eslintrc.yml',
  '.eslintrc.json',
  'package.json',
];

/** True when bunfig.toml configures the tool. Without a section, the project uses another linter or formatter. */
export function hasToolSection(toml: string, tool: BunTool): boolean {
  const firstTable = toml.search(/^\s*\[/m);
  const topLevelKeys = firstTable === -1 ? toml : toml.slice(0, firstTable);

  return (
    new RegExp(`^\\s*\\[{1,2}\\s*${tool}\\s*[.\\]]`, 'm').test(toml) ||
    new RegExp(`^\\s*${tool}\\s*[.=]`, 'm').test(topLevelKeys)
  );
}

async function isLintConfigured(directory: string): Promise<boolean> {
  try {
    const files = await readdir(directory);

    if (files.some((file) => file !== CONFIG_FILE && file !== 'package.json' && LINT_CONFIG_FILES.includes(file))) {
      return true;
    }

    if (files.includes(CONFIG_FILE) && hasToolSection(await readFile(join(directory, CONFIG_FILE), 'utf8'), 'lint')) {
      return true;
    }

    if (files.includes('package.json')) {
      const packageJson: unknown = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));

      return typeof packageJson === 'object' && packageJson !== null && Object.hasOwn(packageJson, 'eslintConfig');
    }

    return false;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      return false;
    }

    throw error;
  }
}

/** The document directory for formatting, or the nearest lint configuration within the workspace. */
export async function findProjectRoot(
  filePath: string,
  workspaceRoot: string,
  tool: BunTool,
): Promise<string | undefined> {
  let directory = dirname(filePath);

  if (tool === 'fmt') {
    return isInside(workspaceRoot, directory) ? directory : undefined;
  }

  while (isInside(workspaceRoot, directory)) {
    if (await isLintConfigured(directory)) {
      return directory;
    }

    const parent = dirname(directory);

    if (parent === directory) {
      return undefined;
    }

    directory = parent;
  }

  return undefined;
}

function isInside(root: string, directory: string): boolean {
  const path = relative(root, directory);

  // On Windows, the path between two drives is absolute.
  return path !== '..' && !path.startsWith(`..${sep}`) && !isAbsolute(path);
}
