#!/usr/bin/env node
// 移植啟動器：自動定位本技能包 vendor/ 內的 mivibe CLI，無需固定絕對路徑。
// 用法：node <本腳本路徑> <mivibe 原有參數...>
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const cli = resolve(here, '..', 'vendor', 'bin', 'mivibe.js');
const args = process.argv.slice(2);

const result = spawnSync(process.execPath, [cli, ...args], {
  stdio: 'inherit',
  env: process.env,
});

if (result.error) {
  console.error('啟動 mivibe 失敗：', result.error.message);
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
