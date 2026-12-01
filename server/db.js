import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../data')
export const DB_PATH = path.join(DATA_DIR, 'finflow.sqlite')

fs.mkdirSync(DATA_DIR, { recursive: true })

export const db = new DatabaseSync(DB_PATH)

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS extra_incomes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    date TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    note TEXT DEFAULT '',
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS wishlist (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    target_price REAL NOT NULL,
    saved_amount REAL NOT NULL DEFAULT 0,
    priority TEXT NOT NULL DEFAULT 'medium',
    note TEXT DEFAULT '',
    purchased INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
`)

function getTodayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60000)
  return local.toISOString().split('T')[0]
}

export function seedSampleData() {
  const today = getTodayISO()
  const now = Date.now()

  db.exec('BEGIN')
  try {
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('initialBalance', '25000')
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('seeded', 'true')

    db.prepare(
      'INSERT INTO extra_incomes (id, title, amount, date, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run('inc-1', 'รายได้เสริม / ฟรีแลนซ์', 3500, today, now)

    const insertExp = db.prepare(
      'INSERT INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    insertExp.run('exp-1', 'ค่าอาหารกลางวัน + กาแฟ', 245, 'food', today, 'ข้าวผัดกะเพรา + อเมริกาโน่เย็น', now - 1000)
    insertExp.run('exp-2', 'เติมน้ำมันรถ / BTS', 850, 'transport', today, 'เดินทางประจำสัปดาห์', now - 2000)
    insertExp.run('exp-3', 'ค่าอินเทอร์เน็ต + ค่าไฟ', 1890, 'bills', today, 'รอบบิลประจำเดือน', now - 3000)
    insertExp.run('exp-4', 'ซื้อของใช้เข้าบ้าน', 640, 'shopping', today, 'ซูเปอร์มาร์เก็ต', now - 4000)

    const insertWish = db.prepare(
      'INSERT INTO wishlist (id, title, target_price, saved_amount, priority, note, purchased, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    )
    insertWish.run('wish-1', 'หูฟังตัดเสียงรบกวน (ANC)', 6990, 2500, 'medium', 'ไว้ใส่ทำงานและเดินทาง', 0, now - 1000)
    insertWish.run('wish-2', 'กองทุนสำรองฉุกเฉิน (ก้อนแรก)', 30000, 12000, 'high', 'เป้าหมายสำคัญเพื่อความมั่นคง', 0, now - 2000)
    insertWish.run('wish-3', 'ทริปเที่ยวเชียงใหม่ 3 วัน 2 คืน', 8500, 1500, 'low', 'ปลายปีนี้', 0, now - 3000)

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

// Auto-seed once on brand-new database
const seededRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('seeded')
if (!seededRow) {
  seedSampleData()
}

export function getFullState() {
  const settingsRows = db.prepare('SELECT key, value FROM settings').all()
  const settings = Object.fromEntries(settingsRows.map((r) => [r.key, r.value]))

  const extraIncomes = db
    .prepare('SELECT id, title, amount, date FROM extra_incomes ORDER BY created_at DESC')
    .all()

  const expenses = db
    .prepare('SELECT id, title, amount, category, date, note FROM expenses ORDER BY created_at DESC')
    .all()

  const wishlistRows = db
    .prepare(
      'SELECT id, title, target_price, saved_amount, priority, note, purchased FROM wishlist ORDER BY created_at DESC'
    )
    .all()

  const wishlist = wishlistRows.map((w) => ({
    id: w.id,
    title: w.title,
    targetPrice: w.target_price,
    savedAmount: w.saved_amount,
    priority: w.priority,
    note: w.note || '',
    purchased: Boolean(w.purchased),
  }))

  return {
    initialBalance: Number(settings.initialBalance) || 0,
    geminiApiKey: settings.geminiApiKey || '',
    extraIncomes,
    expenses,
    wishlist,
  }
}

export function clearAllData(withSample = false) {
  const currentKey = db.prepare('SELECT value FROM settings WHERE key = ?').get('geminiApiKey')
  db.exec('BEGIN')
  try {
    db.exec('DELETE FROM extra_incomes; DELETE FROM expenses; DELETE FROM wishlist;')
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('initialBalance', '0')
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('seeded', 'true')
    if (currentKey) {
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
        'geminiApiKey',
        currentKey.value
      )
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  if (withSample) {
    seedSampleData()
  }
}
