const { spawnSync } = require('node:child_process')
const path = require('node:path')
for (const name of [
  'check',
  'library-test',
  'keyboard-test',
  'swap-test',
  'storage-test',
  'ceiling-test',
  'mount-test',
  'verify',
  'compare',
  'audit',
]) {
  console.log('Running', name)
  const result = spawnSync(process.execPath, [path.join(__dirname, name + '.cjs')], {
    stdio: 'inherit',
    timeout: 65000,
  })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
