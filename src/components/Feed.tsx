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
}

function DailyTotal({ date, entries, getDailyTotal, saveDailyTotal }: DailyTotalProps) {
  const [total,   setTotal]   = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [loaded,  setLoaded]  = useState(false)
  const isToday = date === todayStr()

  useEffect(() => {
    getDailyTotal(date).then(saved => {
      if (saved) setTotal(saved)
      setLoaded(true)
    })
  }, [date])

  const generate = async () => {
    setLoading(true)
    const prompt = `You are the cashier at a Tokyo convenience store called Konbini. A customer has been logging their found things today — small fragments of the world they noticed. Here are their entries:

${entries.map(e => `[${e.category}] ${e.text}`).join('\n')}

Write their お会計 (your total) — a short, poetic receipt note of 2-3 sentences. Observe what connects these fragments. Be specific to what they actually noticed. Write in the tone of a thoughtful cashier who has been paying attention. Receipt-style: clipped, precise, a little warm. End with something that lingers. Do not use bullet points or lists. Do not be generic. No greetings or sign-offs.`

    try {
      const res = await fetch(PROXY, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: prompt }],
        }),
      })
      const data = await res.json()
      const text = data.content?.[0]?.text ?? 'Could not generate total.'
      setTotal(text)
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

// ── Day Receipt (shareable) ───────────────────────────────────────
interface DayReceiptProps {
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

function DayReceipt({ date, dayEntries, printing, filter, onDelete, onFilterByCategory, getDailyTotal, saveDailyTotal, storeName }: DayReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null)
  const [sharing, setSharing] = useState(false)

  const shareReceipt = async () => {
    if (!receiptRef.current) return
    setSharing(true)
    try {
      const canvas = await html2canvas(receiptRef.current, {
        backgroundColor: '#f7f3eb',
        scale: 2,
        useCORS: true,
        logging: false,
      })
      canvas.toBlob(async (blob) => {
        if (!blob) return
        const file = new File([blob], `${storeName}-${date}.png`, { type: 'image/png' })
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${storeName} — ${fmtDate(date)}`,
          })
        } else {
          // Fallback: download
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `${storeName}-${date}.png`
          a.click()
          URL.revokeObjectURL(url)
        }
      }, 'image/png')
    } catch (e) {
      console.error(e)
    } finally {
      setSharing(false)
    }
  }

  return (
    <div>
      {/* Date header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '16px 0 8px' }}>
        <div style={{ flex: 1, borderTop: '1px dashed #ccc' }} />
        <div style={{ fontSize: 11, color: '#aaa', letterSpacing: '0.2em', whiteSpace: 'nowrap' }}>
          {fmtDate(date)}
        </div>
        <div style={{ flex: 1, borderTop: '1px dashed #ccc' }} />
      </div>

      {/* Snapshotted receipt area */}
      <div ref={receiptRef} style={{ background: '#f7f3eb', padding: '16px 12px', fontFamily: "'Share Tech Mono', monospace" }}>
        {/* Compact date header for snapshot */}
        <div style={{ textAlign: 'center', marginBottom: 10 }}>
          <div style={{ fontSize: 9, letterSpacing: '0.3em', color: '#ccc', marginBottom: 3 }}>━━━━━━━━━━━━━━━━━━━━━━━</div>
          <div style={{ fontSize: 18, letterSpacing: '0.12em', color: '#1a1a1a', lineHeight: 1.1, marginBottom: 2 }}>{storeName}</div>
          <div style={{ fontSize: 9, letterSpacing: '0.2em', color: '#bbb' }}>{fmtDate(date)}</div>
          <div style={{ fontSize: 9, letterSpacing: '0.3em', color: '#ccc', marginTop: 3 }}>━━━━━━━━━━━━━━━━━━━━━━━</div>
        </div>

        {/* Entries */}
        {dayEntries.map(entry => (
          <div key={entry.id} style={{ padding: '7px 0', borderBottom: '1px dashed #ddd' }}
            onMouseEnter={e => (e.currentTarget.querySelector('.tear-btn') as HTMLElement | null)?.style && ((e.currentTarget.querySelector('.tear-btn') as HTMLElement).style.opacity = '1')}
            onMouseLeave={e => (e.currentTarget.querySelector('.tear-btn') as HTMLElement | null)?.style && ((e.currentTarget.querySelector('.tear-btn') as HTMLElement).style.opacity = '0')}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ fontSize: 9, letterSpacing: '0.12em', color: '#888', background: '#e8e4dc', padding: '1px 5px', border: '1px solid #d4d0c8', display: 'inline-block' }}>
                {CATEGORY_SYMBOLS[entry.category]} {entry.category}
              </div>
              <button className="tear-btn" onClick={() => onDelete(entry.id)}
                style={{ fontSize: 9, background: 'transparent', border: 'none', color: '#bbb', cursor: 'pointer', marginLeft: 'auto', opacity: 0, transition: 'opacity 0.15s', padding: '1px 4px', letterSpacing: '0.1em' }}>
                ✕
              </button>
            </div>
            <div style={{ fontSize: 11, color: '#1a1a1a', lineHeight: 1.65, letterSpacing: '0.03em' }}>{entry.text}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <div style={{ fontSize: 9, color: '#bbb', letterSpacing: '0.14em' }}>{entry.time}</div>
              <Barcode seed={entry.id} width={36} height={8} />
            </div>
          </div>
        ))}

        {/* Daily total if exists */}
        <DailyTotal date={date} entries={dayEntries} getDailyTotal={getDailyTotal} saveDailyTotal={saveDailyTotal} />

        {/* Receipt footer */}
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <Barcode width={90} height={18} seed={dayEntries.length * 17 + 3} />
          <div style={{ fontSize: 9, color: '#ccc', letterSpacing: '0.2em', marginTop: 3 }}>
            {String(dayEntries.length).padStart(6, '0')}-FOUND
          </div>
          <div style={{ marginTop: 8, fontSize: 9, color: '#ccc', letterSpacing: '0.18em', lineHeight: 2 }}>
            ありがとうございました<br />THANK YOU FOR NOTICING
          </div>
        </div>
      </div>

      {/* Share button — outside snapshot area */}
      <button
        onClick={shareReceipt}
        disabled={sharing}
        style={{
          width: '100%', marginTop: 8, fontSize: 11, letterSpacing: '0.18em',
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
          <DayReceipt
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

        {/* Footer tally */}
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
          </div>
        )}
      </div>
    </div>
  )
}
