import { build } from 'esbuild';
import { spawnSync } from 'node:child_process';

const suites = ['core', 'google-oauth'];
await build({
  entryPoints: suites.map(suite => 'tests/' + suite + '.test.ts'),
  outdir: '.test-output',
  outExtension: { '.js': '.mjs' },
  bundle: true, platform: 'node', format: 'esm', packages: 'external',
});
const result = spawnSync(process.execPath, ['--test', ...suites.map(suite => '.test-output/' + suite + '.test.mjs')], { stdio: 'inherit' });
process.exit(result.status ?? 1);
