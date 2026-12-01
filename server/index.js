import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, DB_PATH, getFullState, clearAllData } from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '../dist')
const HAS_DIST = fs.existsSync(path.join(DIST_DIR, 'index.html'))

const PORT = Number(process.env.PORT || process.env.API_PORT) || 3001
const HOST = process.env.HOST || '0.0.0.0'

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(data))
}

function serveStatic(res, pathname) {
  if (!HAS_DIST) return false
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '')
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath)

  if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html')
  }

  const ext = path.extname(filePath).toLowerCase()
  const mime = MIME_TYPES[ext] || 'application/octet-stream'
  const cacheHeader = ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable'

  res.writeHead(200, {
    'Content-Type': mime,
    'Cache-Control': cacheHeader,
  })
  fs.createReadStream(filePath).pipe(res)
  return true
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 1e6) {
        req.destroy()
        reject(new Error('Payload too large'))
      }
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function getTodayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  const local = new Date(now.getTime() - offset * 60000)
  return local.toISOString().split('T')[0]
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    })
    return res.end()
  }

  const url = new URL(req.url, `http://localhost:${PORT}`)
  const pathname = url.pathname

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, db: 'sqlite', path: DB_PATH })
    }

    // Full state
    if (req.method === 'GET' && pathname === '/api/state') {
      return sendJson(res, 200, getFullState())
    }

    // Update initial balance
    if (req.method === 'PUT' && pathname === '/api/settings/initial-balance') {
      const body = await readBody(req)
      const val = Math.max(0, Number(body.amount) || 0)
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
        'initialBalance',
        String(val)
      )
      return sendJson(res, 200, getFullState())
    }

    // Update Gemini API key
    if (req.method === 'PUT' && pathname === '/api/settings/gemini-key') {
      const body = await readBody(req)
      const key = String(body.geminiApiKey || '').trim()
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(
        'geminiApiKey',
        key
      )
      return sendJson(res, 200, getFullState())
    }

    // Extra incomes
    if (req.method === 'POST' && pathname === '/api/incomes') {
      const body = await readBody(req)
      const title = String(body.title || '').trim()
      const amount = Number(body.amount)
      if (!title || isNaN(amount) || amount <= 0) {
        return sendJson(res, 400, { error: 'Invalid income payload' })
      }
      const id = `inc-${Date.now()}`
      const date = body.date || getTodayISO()
      db.prepare(
        'INSERT INTO extra_incomes (id, title, amount, date, created_at) VALUES (?, ?, ?, ?, ?)'
      ).run(id, title, amount, date, Date.now())
      return sendJson(res, 201, getFullState())
    }

    const incomeMatch = pathname.match(/^\/api\/incomes\/([^/]+)$/)
    if (req.method === 'DELETE' && incomeMatch) {
      db.prepare('DELETE FROM extra_incomes WHERE id = ?').run(decodeURIComponent(incomeMatch[1]))
      return sendJson(res, 200, getFullState())
    }

    // Expenses
    if (req.method === 'POST' && pathname === '/api/expenses') {
      const body = await readBody(req)
      const title = String(body.title || '').trim()
      const amount = Number(body.amount)
      if (!title || isNaN(amount) || amount <= 0) {
        return sendJson(res, 400, { error: 'Invalid expense payload' })
      }
      const id = `exp-${Date.now()}`
      const category = String(body.category || 'other')
      const date = body.date || getTodayISO()
      const note = String(body.note || '').trim()
      db.prepare(
        'INSERT INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).run(id, title, amount, category, date, note, Date.now())
      return sendJson(res, 201, getFullState())
    }

    const expenseMatch = pathname.match(/^\/api\/expenses\/([^/]+)$/)
    if (req.method === 'DELETE' && expenseMatch) {
      db.prepare('DELETE FROM expenses WHERE id = ?').run(decodeURIComponent(expenseMatch[1]))
      return sendJson(res, 200, getFullState())
    }

    // Wishlist
    if (req.method === 'POST' && pathname === '/api/wishlist') {
      const body = await readBody(req)
      const title = String(body.title || '').trim()
      const targetPrice = Number(body.targetPrice)
      const savedAmount = Math.max(0, Number(body.savedAmount) || 0)
      if (!title || isNaN(targetPrice) || targetPrice <= 0) {
        return sendJson(res, 400, { error: 'Invalid wishlist payload' })
      }
      const id = `wish-${Date.now()}`
      const priority = String(body.priority || 'medium')
      const note = String(body.note || '').trim()
      db.prepare(
        'INSERT INTO wishlist (id, title, target_price, saved_amount, priority, note, purchased, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
      ).run(id, title, targetPrice, Math.min(savedAmount, targetPrice), priority, note, Date.now())
      return sendJson(res, 201, getFullState())
    }

    const wishSaveMatch = pathname.match(/^\/api\/wishlist\/([^/]+)\/save$/)
    if (req.method === 'PATCH' && wishSaveMatch) {
      const id = decodeURIComponent(wishSaveMatch[1])
      const body = await readBody(req)
      const delta = Number(body.delta)
      const item = db.prepare('SELECT target_price, saved_amount FROM wishlist WHERE id = ?').get(id)
      if (!item) return sendJson(res, 404, { error: 'Not found' })
      const next = Math.max(0, Math.min(item.target_price, item.saved_amount + (delta || 0)))
      db.prepare('UPDATE wishlist SET saved_amount = ? WHERE id = ?').run(next, id)
      return sendJson(res, 200, getFullState())
    }

    const wishPurchaseMatch = pathname.match(/^\/api\/wishlist\/([^/]+)\/purchase$/)
    if (req.method === 'POST' && wishPurchaseMatch) {
      const id = decodeURIComponent(wishPurchaseMatch[1])
      const body = await readBody(req)
      const recordAsExpense = body.recordAsExpense !== false
      const item = db.prepare('SELECT * FROM wishlist WHERE id = ?').get(id)
      if (!item) return sendJson(res, 404, { error: 'Not found' })
      if (!item.purchased) {
        db.exec('BEGIN')
        try {
          db.prepare('UPDATE wishlist SET purchased = 1, saved_amount = target_price WHERE id = ?').run(id)
          if (recordAsExpense) {
            db.prepare(
              'INSERT INTO expenses (id, title, amount, category, date, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
            ).run(
              `exp-${Date.now()}`,
              `ซื้อตามเป้า: ${item.title}`,
              item.target_price,
              'shopping',
              getTodayISO(),
              item.note || 'ทำเครื่องหมายว่าซื้อแล้วจากรายการที่อยากซื้อ',
              Date.now()
            )
          }
          db.exec('COMMIT')
        } catch (err) {
          db.exec('ROLLBACK')
          throw err
        }
      }
      return sendJson(res, 200, getFullState())
    }

    const wishDeleteMatch = pathname.match(/^\/api\/wishlist\/([^/]+)$/)
    if (req.method === 'DELETE' && wishDeleteMatch) {
      db.prepare('DELETE FROM wishlist WHERE id = ?').run(decodeURIComponent(wishDeleteMatch[1]))
      return sendJson(res, 200, getFullState())
    }

    // Reset
    if (req.method === 'POST' && pathname === '/api/reset') {
      const body = await readBody(req)
      clearAllData(Boolean(body.withSample))
      return sendJson(res, 200, getFullState())
    }

    // Serve built React SPA for non-API GET requests
    if (!pathname.startsWith('/api') && req.method === 'GET' && serveStatic(res, pathname)) {
      return
    }

    return sendJson(res, 404, { error: 'Not found' })
  } catch (err) {
    console.error('[API Error]', err)
    return sendJson(res, 500, { error: err.message || 'Internal server error' })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`FinFlow server running on http://${HOST}:${PORT}`)
  console.log(`SQLite DB file: ${DB_PATH}`)
  if (HAS_DIST) {
    console.log(`Serving production frontend from: ${DIST_DIR}`)
  }
})
