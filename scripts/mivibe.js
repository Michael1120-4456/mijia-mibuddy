#!/usr/bin/env node
// 移植启动器：自动定位本技能包 vendor/ 内的 mivibe CLI，无需固定绝对路径。
// 用法：node <本脚本路径> <mivibe 原有参数...>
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
  console.error('启动 mivibe 失败：', result.error.message);
  process.exit(1);
}
process.exit(result.status === null ? 1 : result.status);
