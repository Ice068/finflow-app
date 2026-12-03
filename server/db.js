import { createClient } from '@libsql/client'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.resolve(__dirname, '../data')

export const DB_PATH = path.join(DATA_DIR, 'finflow.sqlite')
export const IS_TURSO = Boolean(process.env.TURSO_DATABASE_URL)

if (!IS_TURSO) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

export const db = IS_TURSO
  ? createClient({
      url: process.env.TURSO_DATABASE_URL,
      authToken: process.env.TURSO_AUTH_TOKEN,
    })
  : createClient({
      url: `file:${DB_PATH.replace(/\\/g, '/')}`,
    })

function getTodayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60000)
  return local.toISOString().split('T')[0]
}

export async function initDatabase() {
  await db.batch(
    [
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS extra_incomes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        date TEXT NOT NULL,
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        note TEXT DEFAULT '',
        created_at INTEGER NOT NULL
      )`,
      `CREATE TABLE IF NOT EXISTS wishlist (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        target_price REAL NOT NULL,
        saved_amount REAL NOT NULL DEFAULT 0,
        priority TEXT NOT NULL DEFAULT 'medium',
        note TEXT DEFAULT '',
        purchased INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL
      )`,
    ],
    'write'
  )

  const seededRes = await db.execute({
    sql: 'SELECT value FROM settings WHERE key = ?',
    args: ['seeded'],
  })
  if (seededRes.rows.length === 0) {
    await seedSampleData()
  }
}

export async function seedSampleData() {
  const today = getTodayISO()
  const now = Date.now()

  await db.batch(
    [
      {
        sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        args: ['initialBalance', '25000'],
      },
      {
        sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
        args: ['seeded', 'true'],
      },
      {
        sql: 'INSERT OR REPLACE INTO extra_incomes (id, title, amount, date, created_at) VALUES (?, ?, ?, ?, ?)',
        args: ['inc-1', 'รายได้เสริม / ฟรีแลนซ์', 3500, today, now],
      },
      {
        sql: 'INSERT OR REPLACE INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: ['exp-1', 'ค่าอาหารกลางวัน + กาแฟ', 245, 'food', today, 'ข้าวผัดกะเพรา + อเมริกาโน่เย็น', now - 1000],
      },
      {
        sql: 'INSERT OR REPLACE INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: ['exp-2', 'เติมน้ำมันรถ / BTS', 850, 'transport', today, 'เดินทางประจำสัปดาห์', now - 2000],
      },
      {
        sql: 'INSERT OR REPLACE INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: ['exp-3', 'ค่าอินเทอร์เน็ต + ค่าไฟ', 1890, 'bills', today, 'รอบบิลประจำเดือน', now - 3000],
      },
      {
        sql: 'INSERT OR REPLACE INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: ['exp-4', 'ซื้อของใช้เข้าบ้าน', 640, 'shopping', today, 'ซูเปอร์มาร์เก็ต', now - 4000],
      },
      {
        sql: 'INSERT OR REPLACE INTO wishlist (id, title, target_price, saved_amount, priority, note, purchased, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        args: ['wish-1', 'หูฟังตัดเสียงรบกวน (ANC)', 6990, 2500, 'medium', 'ไว้ใส่ทำงานและเดินทาง', 0, now - 1000],
      },
      {
        sql: 'INSERT OR REPLACE INTO wishlist (id, title, target_price, saved_amount, priority, note, purchased, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        args: ['wish-2', 'กองทุนสำรองฉุกเฉิน (ก้อนแรก)', 30000, 12000, 'high', 'เป้าหมายสำคัญเพื่อความมั่นคง', 0, now - 2000],
      },
      {
        sql: 'INSERT OR REPLACE INTO wishlist (id, title, target_price, saved_amount, priority, note, purchased, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        args: ['wish-3', 'ทริปเที่ยวเชียงใหม่ 3 วัน 2 คืน', 8500, 1500, 'low', 'ปลายปีนี้', 0, now - 3000],
      },
    ],
    'write'
  )
}

export async function getFullState() {
  const [settingsRes, incomesRes, expensesRes, wishlistRes] = await Promise.all([
    db.execute('SELECT key, value FROM settings'),
    db.execute('SELECT id, title, amount, date FROM extra_incomes ORDER BY created_at DESC'),
    db.execute('SELECT id, title, amount, category, date, note FROM expenses ORDER BY created_at DESC'),
    db.execute(
      'SELECT id, title, target_price, saved_amount, priority, note, purchased FROM wishlist ORDER BY created_at DESC'
    ),
  ])

  const settings = Object.fromEntries(settingsRes.rows.map((r) => [r.key, r.value]))

  const extraIncomes = incomesRes.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    amount: Number(r.amount),
    date: String(r.date),
  }))

  const expenses = expensesRes.rows.map((r) => ({
    id: String(r.id),
    title: String(r.title),
    amount: Number(r.amount),
    category: String(r.category),
    date: String(r.date),
    note: r.note ? String(r.note) : '',
  }))

  const wishlist = wishlistRes.rows.map((w) => ({
    id: String(w.id),
    title: String(w.title),
    targetPrice: Number(w.target_price),
    savedAmount: Number(w.saved_amount),
    priority: String(w.priority),
    note: w.note ? String(w.note) : '',
    purchased: Boolean(w.purchased),
  }))

  return {
    initialBalance: Number(settings.initialBalance) || 0,
    geminiApiKey: settings.geminiApiKey ? String(settings.geminiApiKey) : '',
    extraIncomes,
    expenses,
    wishlist,
    storageMode: IS_TURSO ? 'turso' : 'local',
  }
}

export async function clearAllData(withSample = false) {
  const currentKeyRes = await db.execute({
    sql: 'SELECT value FROM settings WHERE key = ?',
    args: ['geminiApiKey'],
  })
  const currentKey = currentKeyRes.rows[0]?.value

  const stmts = [
    'DELETE FROM extra_incomes',
    'DELETE FROM expenses',
    'DELETE FROM wishlist',
    {
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['initialBalance', '0'],
    },
    {
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['seeded', 'true'],
    },
  ]

  if (currentKey) {
    stmts.push({
      sql: 'INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)',
      args: ['geminiApiKey', String(currentKey)],
    })
  }

  await db.batch(stmts, 'write')

  if (withSample) {
    await seedSampleData()
  }
}
