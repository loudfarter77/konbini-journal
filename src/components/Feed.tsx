import { useState, useEffect, useRef } from 'react'
import html2canvas from 'html2canvas'
import { EntryCard } from './EntryCard'
import { Barcode } from './Barcode'
import { CATEGORIES, CATEGORY_SYMBOLS } from '../types/entry'
import type { Entry, Category } from '../types/entry'

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
const DAYS   = ['SUN','MON','TUE','WED','THU','FRI','SAT']
const PROXY  = 'https://konbini-ai.nicholaschan60.workers.dev'

function fmtDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
}

// ── Daily Total (AI) ─────────────────────────────────────────────
interface DailyTotalProps {
  date: string
  entries: Entry[]
  getDailyTotal: (date: string) => Promise<string | null>
  saveDailyTotal: (date: string, text: string) => Promise<void>
  onTotalChange?: (text: string | null) => void
}

function DailyTotal({ date, entries, getDailyTotal, saveDailyTotal, onTotalChange }: DailyTotalProps) {
  const [total,   setTotal]   = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loaded,  setLoaded]  = useState(false)
  const isToday = date === todayStr()

  useEffect(() => {
    getDailyTotal(date).then(saved => {
      if (saved) { setTotal(saved); onTotalChange?.(saved) }
      setLoaded(true)
    })
  }, [date])

  const generate = async () => {
    setLoading(true)
    const prompt = `You are the spirit of a small Tokyo convenience store — warm, a little magical, quietly observant. A customer has been collecting fragments of their day, small things they noticed and held onto. Here are their findings:

${entries.map(e => `[${e.category}] ${e.text}`).join('\n')}

Write their お会計 — their total for the day. 2-3 sentences. Find the hidden thread connecting what they noticed. Be whimsical and tender. Use gentle, surprising imagery. Write as if the world is slightly more alive than people realise — as if the cat on the fire escape and the rain and the elevator song are all somehow in conversation. Avoid being generic or greeting-card sweet. No bullet points. No greetings or sign-offs. End on something that feels like a small gift.`

    try {
      const res = await fetch(PROXY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }] }),
      })
      const data = await res.json()
      const text = data.content?.[0]?.text ?? 'Could not generate total.'
      setTotal(text)
      onTotalChange?.(text)
      await saveDailyTotal(date, text)
    } catch {
      setTotal('Connection error. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!loaded) return null

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ borderTop: '1px dashed #ccc', marginBottom: 12 }} />
      <div style={{ fontSize: 11, letterSpacing: '0.3em', color: '#888', marginBottom: 10, textAlign: 'center' }}>
        お会計 ／ YOUR TOTAL
      </div>
      {total ? (
        <>
          <div style={{ fontSize: 12, color: '#333', lineHeight: 1.8, letterSpacing: '0.03em', marginBottom: 10, fontStyle: 'italic' }}>
            {total}
          </div>
          {isToday && (
            <button onClick={generate} disabled={loading}
              style={{ fontSize: 10, letterSpacing: '0.14em', padding: '4px 10px', background: 'transparent', border: '1px solid #ddd', color: '#bbb', cursor: loading ? 'default' : 'pointer' }}>
              {loading ? '◎ PROCESSING...' : '↺ REGENERATE'}
            </button>
          )}
        </>
      ) : (
        isToday && entries.length > 0 && (
          <button onClick={generate} disabled={loading}
            style={{ width: '100%', fontSize: 11, letterSpacing: '0.18em', padding: '10px 0', background: 'transparent', border: '1px solid #ccc', color: '#888', cursor: loading ? 'default' : 'pointer', transition: 'all 0.15s' }}>
            {loading ? '◎ PROCESSING ···' : '◎ PRINT YOUR TOTAL'}
          </button>
        )
      )}
    </div>
  )
}

// ── Day section ───────────────────────────────────────────────────
interface DaySectionProps {
  date: string
  dayEntries: Entry[]
  printing: number | null
  filter: Category | null
  onDelete: (id: number) => void
  onFilterByCategory: (cat: Category) => void
  getDailyTotal: (date: string) => Promise<string | null>
  saveDailyTotal: (date: string, text: string) => Promise<void>
  storeName: string
}

function DaySection({ date, dayEntries, printing, filter, onDelete, onFilterByCategory, getDailyTotal, saveDailyTotal, storeName }: DaySectionProps) {
  const [sharing, setSharing] = useState(false)
  const [dailyTotal, setDailyTotal] = useState<string | null>(null)

  const shareReceipt = async () => {
    setSharing(true)
    try {
      // Build an offscreen receipt div
      const el = document.createElement('div')
      el.style.cssText = `
        position: fixed; left: -9999px; top: 0;
        width: 380px; padding: 24px 20px;
        background: #f7f3eb;
        font-family: 'Share Tech Mono', monospace;
      `

      el.innerHTML = `
        <div style="text-align:center;margin-bottom:14px;">
          <div style="font-size:8px;letter-spacing:0.35em;color:#ccc;margin-bottom:3px;">━━━━━━━━━━━━━━━━━━━━━━━</div>
          <div style="font-size:9px;letter-spacing:0.28em;color:#999;margin-bottom:3px;">FOUND THINGS JOURNAL ／ 見つけたもの</div>
          <div style="font-size:26px;letter-spacing:0.12em;color:#1a1a1a;line-height:1.1;margin-bottom:3px;">${storeName}</div>
          <div style="font-size:9px;letter-spacing:0.2em;color:#bbb;margin-bottom:3px;">${fmtDate(date)}</div>
          <div style="font-size:8px;letter-spacing:0.35em;color:#ccc;">━━━━━━━━━━━━━━━━━━━━━━━</div>
        </div>
        ${dayEntries.map(e => `
          <div style="padding:8px 0;border-bottom:1px dashed #ddd;">
            <div style="font-size:8px;letter-spacing:0.12em;color:#888;background:#e8e4dc;padding:1px 5px;border:1px solid #d4d0c8;display:inline-block;margin-bottom:3px;">
              ${CATEGORY_SYMBOLS[e.category]} ${e.category}
            </div>
            <div style="font-size:11px;color:#1a1a1a;line-height:1.65;letter-spacing:0.03em;">${e.text}</div>
            <div style="font-size:8px;color:#bbb;letter-spacing:0.14em;margin-top:3px;">${e.time}</div>
          </div>
        `).join('')}
        ${dailyTotal ? `
          <div style="margin-top:16px;border-top:1px dashed #ccc;padding-top:12px;">
            <div style="font-size:9px;letter-spacing:0.3em;color:#888;text-align:center;margin-bottom:8px;">お会計 ／ YOUR TOTAL</div>
            <div style="font-size:11px;color:#333;line-height:1.8;letter-spacing:0.03em;font-style:italic;">${dailyTotal}</div>
          </div>
        ` : ''}
        <div style="text-align:center;margin-top:16px;">
          <div style="font-size:8px;color:#ccc;letter-spacing:0.2em;margin-top:4px;">${String(dayEntries.length).padStart(6,'0')}-FOUND</div>
          <div style="margin-top:10px;font-size:9px;color:#ccc;letter-spacing:0.2em;line-height:2;">ありがとうございました<br/>THANK YOU FOR NOTICING</div>
        </div>
      `

      document.body.appendChild(el)

      const canvas = await html2canvas(el, {
        backgroundColor: '#f7f3eb',
        scale: 2,
        useCORS: true,
        logging: false,
      })

      document.body.removeChild(el)

      canvas.toBlob(async (blob) => {
        if (!blob) return
        const file = new File([blob], `${storeName}-${date}.png`, { type: 'image/png' })
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: `${storeName} — ${fmtDate(date)}` })
        } else {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `${storeName}-${date}.png`
          a.click()
          URL.revokeObjectURL(url)
        }
        setSharing(false)
      }, 'image/png')
    } catch (e) {
      console.error(e)
      setSharing(false)
    }
  }

  return (
    <div>
      {/* Date separator */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 8px' }}>
        <div style={{ flex: 1, borderTop: '1px dashed #ccc' }} />
        <div style={{ fontSize: 11, color: '#aaa', letterSpacing: '0.2em', whiteSpace: 'nowrap' }}>{fmtDate(date)}</div>
        <div style={{ flex: 1, borderTop: '1px dashed #ccc' }} />
      </div>

      {/* Normal entries */}
      {dayEntries.map(entry => (
        <EntryCard
          key={entry.id}
          entry={entry}
          printing={printing === entry.id}
          onDelete={onDelete}
          onFilterByCategory={onFilterByCategory}
        />
      ))}

      {/* Daily total */}
      <DailyTotal
        date={date}
        entries={dayEntries}
        getDailyTotal={getDailyTotal}
        saveDailyTotal={saveDailyTotal}
        onTotalChange={setDailyTotal}
      />

      {/* Share button */}
      <button
        onClick={shareReceipt}
        disabled={sharing}
        style={{
          width: '100%', marginTop: 12, fontSize: 11, letterSpacing: '0.18em',
          padding: '9px 0', background: 'transparent',
          border: '1px solid #ccc', color: '#888',
          cursor: sharing ? 'default' : 'pointer', transition: 'all 0.15s',
        }}
      >
        {sharing ? '◎ PREPARING...' : '↑ SHARE THIS RECEIPT'}
      </button>
    </div>
  )
}

// ── Feed ─────────────────────────────────────────────────────────
interface Props {
  entries: Entry[]
  filtered: Entry[]
  printing: number | null
  filter: Category | null
  onDelete: (id: number) => void
  onFilterByCategory: (cat: Category) => void
  getDailyTotal: (date: string) => Promise<string | null>
  saveDailyTotal: (date: string, text: string) => Promise<void>
  storeName: string
}

export function Feed({ entries, filtered, printing, filter, onDelete, onFilterByCategory, getDailyTotal, saveDailyTotal, storeName }: Props) {
  const grouped = filtered.reduce<Record<string, Entry[]>>((acc, e) => {
    if (!acc[e.date]) acc[e.date] = []
    acc[e.date].push(e)
    return acc
  }, {})

  const totalChars = entries.reduce((s, e) => s + e.text.length, 0)

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '0 24px 80px' }}>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#bbb', fontSize: 13, letterSpacing: '0.2em', lineHeight: 2.2 }}>
            NO ITEMS FOUND<br />
            <span style={{ fontSize: 11 }}>type something above to begin your roll</span>
          </div>
        )}

        {Object.entries(grouped).map(([date, dayEntries]) => (
          <DaySection
            key={date}
            date={date}
            dayEntries={dayEntries}
            printing={printing}
            filter={filter}
            onDelete={onDelete}
            onFilterByCategory={onFilterByCategory}
            getDailyTotal={getDailyTotal}
            saveDailyTotal={saveDailyTotal}
            storeName={storeName}
          />
        ))}

        {entries.length > 0 && (
          <div style={{ marginTop: 28 }}>
            <div style={{ borderTop: '1px solid #d0ccc4', marginBottom: 10 }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', letterSpacing: '0.12em', marginBottom: 4 }}>
              <span>TOTAL ITEMS</span><span>{entries.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#888', letterSpacing: '0.12em', marginBottom: 8 }}>
              <span>TOTAL CHARS</span><span>{totalChars}</span>
            </div>
            {CATEGORIES.map(c => {
              const count = entries.filter(e => e.category === c).length
              if (!count) return null
              return (
                <div key={c}
                  style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#aaa', letterSpacing: '0.1em', marginBottom: 3, cursor: 'pointer' }}
                  onClick={() => onFilterByCategory(c)}>
                  <span style={{ borderBottom: filter === c ? '1px solid #555' : 'none', color: filter === c ? '#444' : '#aaa' }}>
                    {CATEGORY_SYMBOLS[c]} {c}
                  </span>
                  <span>{'▪'.repeat(Math.min(count, 20))} {count}</span>
                </div>
              )
            })}
            <div style={{ borderTop: '1px dashed #d0ccc4', margin: '10px 0' }} />
            <div style={{ textAlign: 'center', marginTop: 10 }}>
              <Barcode width={100} height={20} seed={entries.length * 17 + 3} />
              <div style={{ fontSize: 11, color: '#ccc', letterSpacing: '0.2em', marginTop: 4 }}>
                {String(entries.length).padStart(6, '0')}-FOUND
              </div>
            </div>
            <div style={{ textAlign: 'center', marginTop: 14, fontSize: 12, color: '#ccc', letterSpacing: '0.2em', lineHeight: 2.2 }}>
              ありがとうございました<br />THANK YOU FOR NOTICING
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
