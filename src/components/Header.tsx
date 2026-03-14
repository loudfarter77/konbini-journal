import { useRef, useState } from 'react'
import { CATEGORIES, CATEGORY_SYMBOLS } from '../types/entry'
import type { Category } from '../types/entry'

const MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC']
const DAYS   = ['SUN','MON','TUE','WED','THU','FRI','SAT']

function fmtDate(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00')
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

function nowStrings() {
  const d = new Date()
  const date = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
  const time = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`
  return { date, time }
}

interface Props {
  text: string
  category: Category
  onTextChange: (v: string) => void
  onCategoryChange: (c: Category) => void
  onSubmit: () => void
  search: string
  onSearchChange: (v: string) => void
  filter: Category | null
  onClearFilter: () => void
  storeName: string
  onStoreNameChange: (name: string) => void
}

const MAX = 280

export function Header({
  text, category, onTextChange, onCategoryChange, onSubmit,
  search, onSearchChange, filter, onClearFilter,
  storeName, onStoreNameChange,
}: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const nameInputRef = useRef<HTMLInputElement>(null)
  const { date, time } = nowStrings()
  const [editingName, setEditingName] = useState(false)
  const [nameValue, setNameValue] = useState(storeName)

  const startEditing = () => {
    setNameValue(storeName)
    setEditingName(true)
    setTimeout(() => {
      nameInputRef.current?.select()
    }, 0)
  }

  const commitName = () => {
    const trimmed = nameValue.trim().toUpperCase() || 'KONBINI'
    onStoreNameChange(trimmed)
    setEditingName(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      onSubmit()
      textareaRef.current?.focus()
    }
  }

  return (
    <div style={{ flexShrink: 0, background: '#f7f3eb', borderBottom: '1px solid #d8d4cc', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div style={{ maxWidth: 500, margin: '0 auto', padding: '16px 24px 14px' }}>

        {/* Store name */}
        <div style={{ textAlign: 'center', marginBottom: 14 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.35em', color: '#ccc', marginBottom: 4 }}>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</div>
          <div style={{ fontSize: 12, letterSpacing: '0.3em', color: '#888', marginBottom: 3 }}>FOUND THINGS JOURNAL ／ 見つけたもの</div>

          {/* Editable store name */}
          {editingName ? (
            <input
              ref={nameInputRef}
              value={nameValue}
              onChange={e => setNameValue(e.target.value.toUpperCase().slice(0, 20))}
              onBlur={commitName}
              onKeyDown={e => { if (e.key === 'Enter') commitName(); if (e.key === 'Escape') setEditingName(false) }}
              style={{
                fontSize: 32, letterSpacing: '0.14em', color: '#1a1a1a',
                lineHeight: 1, marginBottom: 4, fontWeight: 400,
                background: 'transparent', border: 'none',
                borderBottom: '1px solid #bbb', textAlign: 'center',
                width: '100%', outline: 'none',
                fontFamily: "'Share Tech Mono', monospace",
              }}
            />
          ) : (
            <div
              onClick={startEditing}
              title="Tap to rename"
              style={{
                fontSize: 32, letterSpacing: '0.14em', color: '#1a1a1a',
                lineHeight: 1, marginBottom: 4, fontWeight: 400,
                cursor: 'text', userSelect: 'none',
              }}
            >
              {storeName}
            </div>
          )}

          <div style={{ fontSize: 11, letterSpacing: '0.22em', color: '#bbb', marginBottom: 4 }}>{fmtDate(date)} · {time}</div>
          <div style={{ fontSize: 11, letterSpacing: '0.35em', color: '#ccc' }}>━━━━━━━━━━━━━━━━━━━━━━━━━━━━━</div>
        </div>

        {/* Category pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center', marginBottom: 12 }}>
          {CATEGORIES.map(c => (
            <button
              key={c}
              onClick={() => onCategoryChange(c)}
              style={{
                fontSize: 11, letterSpacing: '0.1em', padding: '6px 12px',
                background: category === c ? '#1a1a1a' : 'transparent',
                border: `1px solid ${category === c ? '#1a1a1a' : '#ccc'}`,
                color: category === c ? '#f7f3eb' : '#777',
                cursor: 'pointer', transition: 'all 0.1s',
              }}
            >
              {CATEGORY_SYMBOLS[c]} {c}
            </button>
          ))}
        </div>

        {/* Input */}
        <div>
          <textarea
            ref={textareaRef}
            value={text}
            onChange={e => onTextChange(e.target.value.slice(0, MAX))}
            onKeyDown={handleKeyDown}
            placeholder="type what you found..."
            rows={2}
            style={{
              width: '100%', background: 'transparent',
              border: 'none', borderBottom: '1px solid #ccc',
              color: '#1a1a1a', fontSize: 15, lineHeight: 1.65,
              padding: '4px 0 4px', resize: 'none', letterSpacing: '0.03em',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 5 }}>
            <div style={{ fontSize: 11, color: '#bbb', letterSpacing: '0.1em' }}>
              {text.length}/{MAX} · ENTER TO PRINT
            </div>
            <button
              onClick={onSubmit}
              disabled={!text.trim()}
              style={{
                fontSize: 11, letterSpacing: '0.14em', padding: '7px 14px',
                background: text.trim() ? '#1a1a1a' : 'transparent',
                border: `1px solid ${text.trim() ? '#1a1a1a' : '#ddd'}`,
                color: text.trim() ? '#f7f3eb' : '#ccc',
                cursor: text.trim() ? 'pointer' : 'default', transition: 'all 0.12s',
              }}
            >
              PRINT ▸
            </button>
          </div>
        </div>
      </div>

      {/* Search + filter bar */}
      <div style={{ borderTop: '1px solid #e0dcd4', background: '#ede9e1' }}>
        <div style={{ maxWidth: 500, margin: '0 auto', padding: '7px 24px', display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="search..."
            style={{
              flex: 1, background: 'transparent', border: 'none',
              borderBottom: '1px solid #ccc', fontSize: 13, color: '#555',
              padding: '2px 0', letterSpacing: '0.1em',
            }}
          />
          <div
            style={{ fontSize: 12, color: '#aaa', letterSpacing: '0.1em', flexShrink: 0, cursor: 'pointer' }}
            onClick={onClearFilter}
          >
            {filter
              ? <span style={{ color: '#555', borderBottom: '1px solid #999' }}>{CATEGORY_SYMBOLS[filter]} {filter} ✕</span>
              : <span>ALL ITEMS</span>
            }
          </div>
        </div>
      </div>
    </div>
  )
}
