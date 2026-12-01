import { formatCurrency } from './format'

/**
 * Computes a 0-100 financial health score and structured proactive insights
 * completely locally (100% free, zero API calls required).
 */
export function analyzeFinances(data, metrics) {
  const {
    totalIncome,
    totalSpent,
    remainingBalance,
    spentRatio,
    activeWishlist,
    totalWishlistRemaining,
    categoryBreakdown,
  } = metrics

  let score = 80
  const insights = []

  if (totalIncome <= 0) {
    return {
      score: 50,
      grade: 'รอข้อมูล',
      statusText: 'เริ่มกรอกเงินตั้งต้นเพื่อรับการวิเคราะห์',
      insights: [
        {
          type: 'info',
          title: 'เริ่มต้นด้วยการระบุเงินตั้งต้น',
          body: 'กรอกยอดเงินตั้งต้นหรือรายรับเดือนนี้ เพื่อให้ AI ช่วยวางแผนงบประมาณและคำนวณเป้าหมายการออมให้คุณได้แม่นยำขึ้น',
        },
      ],
    }
  }

  // Score calculation
  if (remainingBalance < 0) {
    score -= 45
    insights.push({
      type: 'danger',
      title: 'ใช้จ่ายเกินงบตั้งต้นแล้ว!',
      body: `ยอดคงเหลือติดลบ ${formatCurrency(Math.abs(remainingBalance))} แนะนำให้ชะลอรายจ่ายไม่จำเป็นและทบทวนรายการในหมวดที่ใช้สูงสุดทันที`,
    })
  } else if (spentRatio >= 80) {
    score -= 25
    insights.push({
      type: 'warning',
      title: `ใช้เงินไปแล้ว ${spentRatio.toFixed(0)}% ของงบทั้งหมด`,
      body: `เหลือเงินอีก ${formatCurrency(remainingBalance)} ควรจำกัดรายจ่ายรายวันและเก็บสำรองไว้สำหรับค่าใช้จ่ายจำเป็น`,
    })
  } else if (spentRatio <= 45) {
    score += 12
    insights.push({
      type: 'success',
      title: 'คุมงบได้ดีเยี่ยม!',
      body: `คุณใช้ไปเพียง ${spentRatio.toFixed(0)}% ของเงินทั้งหมด และยังมีเงินคงเหลือ ${formatCurrency(remainingBalance)} สามารถแบ่งบางส่วนไปเติมเป้าหมายออมได้`,
    })
  } else {
    insights.push({
      type: 'info',
      title: `ใช้จ่ายไปแล้ว ${spentRatio.toFixed(0)}% ของเงินตั้งต้น`,
      body: `คงเหลือ ${formatCurrency(remainingBalance)} อยู่ในเกณฑ์สมดุล แนะนำกันเงินออมอย่างน้อย 20% (${formatCurrency(totalIncome * 0.2)})`,
    })
  }

  // Top spending category insight
  if (categoryBreakdown.length > 0) {
    const top = categoryBreakdown[0]
    if (top.percentage >= 45 && totalSpent > 0) {
      score -= 8
      insights.push({
        type: 'warning',
        title: `หมวด "${top.label}" สูงถึง ${top.percentage.toFixed(0)}%`,
        body: `จ่ายไป ${formatCurrency(top.total)} หากลดหมวดนี้ลงได้ 15% จะมีเงินเก็บเพิ่มขึ้นทันที ${formatCurrency(top.total * 0.15)}`,
      })
    } else {
      insights.push({
        type: 'info',
        title: `หมวดที่ใช้จ่ายมากที่สุด: ${top.label}`,
        body: `ยอดรวม ${formatCurrency(top.total)} (${top.percentage.toFixed(0)}% ของรายจ่ายทั้งหมด)`,
      })
    }
  }

  // Wishlist readiness insight
  if (activeWishlist.length > 0) {
    const closest = [...activeWishlist].sort(
      (a, b) => (a.targetPrice - a.savedAmount) - (b.targetPrice - b.savedAmount)
    )[0]
    const needMore = Math.max(0, closest.targetPrice - closest.savedAmount)

    if (needMore === 0) {
      score += 8
      insights.push({
        type: 'success',
        title: `พร้อมซื้อ "${closest.title}" แล้ว!`,
        body: `คุณเก็บเงินครบ ${formatCurrency(closest.targetPrice)} แล้ว สามารถกดทำเครื่องหมายซื้อได้เลย`,
      })
    } else if (remainingBalance >= needMore) {
      insights.push({
        type: 'success',
        title: `เป้าหมายใกล้สำเร็จ: ${closest.title}`,
        body: `ขาดอีกเพียง ${formatCurrency(needMore)} (จากทั้งหมดที่ต้องเก็บอีก ${formatCurrency(totalWishlistRemaining)} สำหรับ ${activeWishlist.length} รายการ)`,
      })
    } else {
      insights.push({
        type: 'info',
        title: `ต้องเก็บเงินเพิ่มรวม ${formatCurrency(totalWishlistRemaining)}`,
        body: `สำหรับ ${activeWishlist.length} รายการที่อยากได้ หากออมวันละ ${formatCurrency(Math.ceil(totalWishlistRemaining / 60))} จะครบทั้งหมดภายใน ~2 เดือน`,
      })
    }
  }

  score = Math.max(0, Math.min(100, Math.round(score)))
  let grade = 'ดีมาก'
  if (score >= 85) grade = 'ยอดเยี่ยม'
  else if (score >= 70) grade = 'ดี'
  else if (score >= 50) grade = 'พอใช้'
  else grade = 'ต้องระวัง'

  return {
    score,
    grade,
    statusText:
      score >= 80
        ? 'การเงินแข็งแรงมาก มีวินัยในการคุมงบ'
        : score >= 60
        ? 'การเงินอยู่ในเกณฑ์ดี แต่ยังปรับเพิ่มเงินออมได้'
        : 'ควรลดรายจ่ายฟุ่มเฟือยและตั้งงบรายวันอย่างเคร่งครัด',
    insights,
  }
}

/**
 * Generates a smart, personalized Thai financial advisor reply locally (100% free).
 */
export function generateLocalAIReply(userMessage, data, metrics) {
  const q = (userMessage || '').toLowerCase()
  const {
    totalIncome,
    totalSpent,
    remainingBalance,
    spentRatio,
    activeWishlist,
    totalWishlistTarget,
    totalWishlistSaved,
    totalWishlistRemaining,
    categoryBreakdown,
  } = metrics
  const analysis = analyzeFinances(data, metrics)

  // 1. 50/30/20 rule
  if (q.includes('50/30/20') || q.includes('แบ่งเงิน') || q.includes('สัดส่วน') || q.includes('จัดสรร')) {
    const needs = totalIncome * 0.5
    const wants = totalIncome * 0.3
    const savings = totalIncome * 0.2
    return (
      `📊 **แผนจัดสรรเงินตามกฎ 50 / 30 / 20** (จากงบรวม ${formatCurrency(totalIncome)}):\n\n` +
      `• **50% ค่าใช้จ่ายจำเป็น (Needs):** ${formatCurrency(needs)} — อาหารหลัก, เดินทาง, ค่าน้ำค่าไฟ\n` +
      `• **30% ความสุขส่วนตัว / อยากได้ (Wants):** ${formatCurrency(wants)} — ช้อปปิ้ง, ท่องเที่ยว, ของที่อยากซื้อ\n` +
      `• **20% เงินออม & ลงทุน (Savings):** ${formatCurrency(savings)} — เงินสำรองฉุกเฉินและเป้าหมายระยะยาว\n\n` +
      `💡 ตอนนี้คุณใช้จ่ายไปแล้ว **${formatCurrency(totalSpent)}** (เหลือ **${formatCurrency(remainingBalance)}**) ` +
      (remainingBalance >= savings
        ? `ยังสามารถกันเงินออมก้อน ${formatCurrency(savings)} ไว้ได้สบายๆ เลยครับ!`
        : `แนะนำให้ชะลอรายจ่ายหมวด Wants เพื่อรักษาเงินออมให้ได้อย่างน้อย ${formatCurrency(Math.max(0, remainingBalance))} นะครับ`)
    )
  }

  // 2. Wishlist / what to buy first / how much more to save
  if (
    q.includes('ซื้อ') ||
    q.includes('อยากได้') ||
    q.includes('เป้าหมาย') ||
    q.includes('เก็บอีก') ||
    q.includes('เก็บเพิ่ม') ||
    q.includes('วันละ')
  ) {
    if (activeWishlist.length === 0) {
      return (
        `🎯 ตอนนี้คุณยังไม่มีรายการที่อยากซื้อค้างอยู่ครับ\n\n` +
        `ลองไปที่แท็บ **"อยากซื้อ & ออม"** เพื่อเพิ่มของที่อยากได้และระบุราคาเป้าหมาย แล้วกลับมาถามผมได้ทุกเมื่อ ผมจะช่วยคำนวณว่าต้องเก็บอีกเท่าไรและควรซื้อชิ้นไหนก่อนดี!`
      )
    }

    const priorityWeight = { high: 1, medium: 2, low: 3 }
    const sorted = [...activeWishlist].sort((a, b) => {
      const pw = (priorityWeight[a.priority] || 2) - (priorityWeight[b.priority] || 2)
      if (pw !== 0) return pw
      return (a.targetPrice - a.savedAmount) - (b.targetPrice - b.savedAmount)
    })

    const lines = sorted.map((item, idx) => {
      const need = Math.max(0, item.targetPrice - item.savedAmount)
      const pct = Math.min(100, Math.round((item.savedAmount / item.targetPrice) * 100))
      const daily30 = Math.ceil(need / 30)
      return `${idx + 1}. **${item.title}** — ราคา ${formatCurrency(item.targetPrice)} (เก็บแล้ว ${pct}%)\n   ↳ ต้องเก็บเพิ่มอีก **${formatCurrency(need)}** (ถ้าเก็บ 30 วัน = วันละ ${formatCurrency(daily30)})`
    })

    const topItem = sorted[0]
    const topNeed = Math.max(0, topItem.targetPrice - topItem.savedAmount)

    return (
      `🛍️ **สรุปเป้าหมายที่อยากซื้อ (${activeWishlist.length} รายการ):**\n` +
      `• มูลค่ารวม: ${formatCurrency(totalWishlistTarget)} | เก็บได้แล้ว: ${formatCurrency(totalWishlistSaved)}\n` +
      `• **ต้องเก็บเพิ่มทั้งหมดอีก: ${formatCurrency(totalWishlistRemaining)}**\n\n` +
      `📌 **ลำดับที่แนะนำให้โฟกัสก่อน:**\n${lines.join('\n')}\n\n` +
      `💡 **คำแนะนำ:** แนะนำโฟกัสที่ **"${topItem.title}"** เป็นอันดับแรก ` +
      (topNeed === 0
        ? `เพราะเก็บครบแล้ว ซื้อได้เลย!`
        : remainingBalance >= topNeed * 1.5
        ? `ขาดอีก ${formatCurrency(topNeed)} ซึ่งเงินคงเหลือของคุณ (${formatCurrency(remainingBalance)}) เพียงพอที่จะแบ่งมาเติมได้โดยไม่กระทบสภาพคล่องครับ`
        : `แนะนำทยอยเก็บวันละ ${formatCurrency(Math.max(50, Math.ceil(topNeed / 30)))} เพื่อไม่ให้กระทบเงินคงเหลือหลักครับ`)
    )
  }

  // 3. Reduce spending / save money
  if (q.includes('ประหยัด') || q.includes('ลดรายจ่าย') || q.includes('ฟุ่มเฟือย') || q.includes('แพง')) {
    if (categoryBreakdown.length === 0) {
      return `✨ ตอนนี้ยังไม่มีประวัติรายจ่ายบันทึกไว้เลยครับ ลองบันทึกรายจ่ายประจำวันสัก 2-3 รายการ แล้วผมจะช่วยวิเคราะห์จุดที่ประหยัดได้ทันที!`
    }
    const top = categoryBreakdown[0]
    const save15 = Math.round(top.total * 0.15)
    const save25 = Math.round(top.total * 0.25)
    return (
      `✂️ **จุดที่ช่วยลดรายจ่ายได้เร็วที่สุดของคุณ:**\n\n` +
      `1. **โฟกัสหมวด "${top.label}"** ซึ่งตอนนี้อยู่ที่ **${formatCurrency(top.total)}** (${top.percentage.toFixed(0)}% ของรายจ่ายทั้งหมด)\n` +
      `   • หากลดลง 15% จะประหยัดได้ **${formatCurrency(save15)}**\n` +
      `   • หากลดลง 25% จะประหยัดได้ **${formatCurrency(save25)}**\n` +
      `2. **ใช้กฎรอ 48 ชั่วโมง** ก่อนซื้อของที่ไม่ได้อยู่ในรายการจำเป็น\n` +
      `3. **ตั้งงบรายวัน:** จากเงินคงเหลือ ${formatCurrency(remainingBalance)} หากแบ่งใช้ 30 วัน แนะนำคุมให้อยู่ไม่เกิน **${formatCurrency(Math.max(0, Math.floor(remainingBalance / 30)))}/วัน**\n\n` +
      `💬 อยากให้ผมช่วยคำนวณแผนเก็บเงินซื้อของที่อยากได้ด้วยไหมครับ?`
    )
  }

  // 4. General overview / health check (default smart summary)
  const topCatText =
    categoryBreakdown.length > 0
      ? `หมวดที่จ่ายเยอะสุดคือ **${categoryBreakdown[0].label}** (${formatCurrency(categoryBreakdown[0].total)})`
      : 'ยังไม่มีรายการค่าใช้จ่าย'

  return (
    `🤖 **สรุปสุขภาพการเงินของคุณ (คะแนน ${analysis.score}/100 — ${analysis.grade})**\n\n` +
    `• **เงินตั้งต้น + รายรับรวม:** ${formatCurrency(totalIncome)}\n` +
    `• **จ่ายไปแล้วทั้งหมด:** ${formatCurrency(totalSpent)} (${spentRatio.toFixed(0)}%)\n` +
    `• **ยอดเงินคงเหลือปัจจุบัน:** ${formatCurrency(remainingBalance)}\n` +
    `• **เป้าหมายที่อยากซื้อ (${activeWishlist.length} ชิ้น):** ต้องเก็บเพิ่มอีก **${formatCurrency(totalWishlistRemaining)}**\n\n` +
    `🔍 **ข้อสังเกต:** ${topCatText} — ${analysis.statusText}\n\n` +
    `✨ คุณสามารถถามเพิ่มเติมได้เลย เช่น:\n` +
    `• "ช่วยจัดสรรเงินแบบ 50/30/20 ให้หน่อย"\n` +
    `• "ควรซื้อของชิ้นไหนก่อนดี ต้องเก็บวันละเท่าไร?"\n` +
    `• "ช่วยดูหน่อยว่าลดรายจ่ายตรงไหนได้บ้าง"`
  )
}

/**
 * Optional free Gemini API integration (only used if user enters their own free Google AI Studio key).
 * Falls back gracefully to the 100% free built-in local AI advisor.
 */
export async function askFinancialAdvisor(userMessage, data, metrics, history = []) {
  const apiKey = (data.geminiApiKey || '').trim()

  if (!apiKey) {
    // Small natural typing delay for smooth UX
    await new Promise((r) => setTimeout(r, 420))
    return {
      text: generateLocalAIReply(userMessage, data, metrics),
      source: 'local',
    }
  }

  const contextSummary = {
    เงินตั้งต้น: data.initialBalance,
    รายรับรวมทั้งหมด: metrics.totalIncome,
    รายจ่ายรวมทั้งหมด: metrics.totalSpent,
    ยอดเงินคงเหลือ: metrics.remainingBalance,
    รายจ่ายตามหมวดหมู่: metrics.categoryBreakdown.map((c) => ({
      หมวด: c.label,
      ยอดรวม: c.total,
      เปอร์เซ็นต์: Math.round(c.percentage),
    })),
    รายการที่อยากซื้อที่ยังไม่ซื้อ: metrics.activeWishlist.map((w) => ({
      ชื่อ: w.title,
      ราคาเป้าหมาย: w.targetPrice,
      เก็บได้แล้ว: w.savedAmount,
      ต้องเก็บอีก: Math.max(0, w.targetPrice - w.savedAmount),
      ความสำคัญ: w.priority,
    })),
    ต้องเก็บเพิ่มรวมทั้งหมด: metrics.totalWishlistRemaining,
  }

  const systemPrompt =
    `คุณคือ FinFlow AI ที่ปรึกษาการเงินส่วนตัวที่เป็นมิตร ชัดเจน และให้คำแนะนำเชิงปฏิบัติได้จริงเป็นภาษาไทย ` +
    `ตอบกระชับ อ่านง่าย ใช้ bullet points และตัวเลขจริงของผู้ใช้ด้านล่างนี้เสมอ:\n` +
    JSON.stringify(contextSummary, null, 2)

  try {
    const contents = [
      ...history.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }],
      })),
      { role: 'user', parts: [{ text: userMessage }] },
    ]

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 700,
          },
        }),
      }
    )

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    const json = await res.json()
    const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text
    if (!reply) throw new Error('Empty reply')

    return { text: reply, source: 'gemini' }
  } catch {
    return {
      text:
        generateLocalAIReply(userMessage, data, metrics) +
        `\n\n_(หมายเหตุ: เชื่อมต่อ Gemini API ไม่สำเร็จ จึงสลับมาใช้ระบบ AI วิเคราะห์ในเครื่องแบบฟรีให้แทนครับ)_`,
      source: 'local-fallback',
    }
  }
}
