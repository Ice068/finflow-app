import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

// Run against an isolated temp SQLite directory so we never touch user data
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'finflow-test-'))
process.env.DATA_DIR = tmpDir
delete process.env.TURSO_DATABASE_URL
delete process.env.TURSO_AUTH_TOKEN

const { initDatabase, getFullState, clearAllData, db } = await import('../server/db.js')

try {
  await initDatabase()

  // 1. Initial seed state check
  const initial = await getFullState()
  assert.equal(initial.initialBalance, 25000, 'Expected seeded initialBalance to be 25000')
  assert.ok(initial.expenses.length >= 4, 'Expected seeded expenses')
  assert.ok(initial.wishlist.length >= 3, 'Expected seeded wishlist items')

  // 2. Clear to empty state check
  await clearAllData(false)
  const empty = await getFullState()
  assert.equal(empty.initialBalance, 0, 'Expected 0 initialBalance after reset')
  assert.equal(empty.expenses.length, 0, 'Expected 0 expenses after reset')
  assert.equal(empty.wishlist.length, 0, 'Expected 0 wishlist after reset')

  // 3. Insert & read back
  await db.execute({
    sql: 'INSERT INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: ['exp-test-1', 'Test Coffee', 95, 'food', '2026-12-01', 'CI check', Date.now()],
  })
  const afterInsert = await getFullState()
  assert.equal(afterInsert.expenses.length, 1)
  assert.equal(afterInsert.expenses[0].amount, 95)

  console.log('✓ All SQLite (libSQL/Turso) database & state tests passed!')
} finally {
  db.close()
  try {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  } catch {
    // Ignore Windows temp file lock cleanup warning
  }
}
