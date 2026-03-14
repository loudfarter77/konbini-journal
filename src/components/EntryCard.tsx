import { useState } from 'react'
import { Barcode } from './Barcode'
import { CATEGORY_SYMBOLS } from '../types/entry'
import type { Entry, Category } from '../types/entry'

interface Props {
  entry: Entry
  printing: boolean
  onDelete: (id: number) => void
  onFilterByCategory: (cat: Category) => void
  actionsOnly?: boolean
}

export function EntryCard({ entry, printing, onDelete, onFilterByCategory, actionsOnly = false }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [hovered,    setHovered]    = useState(false)

  // actionsOnly mode: just show the delete confirm bar, used below the snapshot
  if (actionsOnly) {
    return confirming ? (
      <div style={{ background: '#1a1a1a', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 1 }}>
        <div style={{ fontSize: 11, color: '#f0ece4', letterSpacing: '0.1em', flex: 1 }}>TEAR — {entry.text.slice(0, 40)}...?</div>
        <button onClick={() => { onDelete(entry.id); setConfirming(false) }}
          style={{ fontSize: 11, padding: '4px 10px', background: '#f0ece4', border: 'none', color: '#1a1a1a', cursor: 'pointer', letterSpacing: '0.1em' }}>TEAR</button>
        <button onClick={() => setConfirming(false)}
          style={{ fontSize: 11, padding: '4px 10px', background: 'transparent', border: '1px solid #555', color: '#aaa', cursor: 'pointer', letterSpacing: '0.1em' }}>KEEP</button>
      </div>
    ) : null
  }

  return (
    <div style={{ animation: printing ? 'printIn 0.35s ease both' : 'none' }}>
      <div
        style={{ padding: '9px 0 7px', borderBottom: '1px dashed #ddd', position: 'relative' }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
          <button onClick={() => onFilterByCategory(entry.category)}
            style={{ fontSize: 11, letterSpacing: '0.12em', color: '#888', background: '#e8e4dc', padding: '3px 7px', border: '1px solid #d4d0c8', cursor: 'pointer' }}>
            {CATEGORY_SYMBOLS[entry.category]} {entry.category}
          </button>
          <button onClick={() => setConfirming(true)}
            style={{ fontSize: 11, background: 'transparent', border: 'none', color: '#bbb', cursor: 'pointer', letterSpacing: '0.1em', opacity: hovered ? 1 : 0, transition: 'opacity 0.15s', marginLeft: 'auto', padding: '3px 6px' }}>
            ✕ TEAR
          </button>
        </div>
        <div style={{ fontSize: 15, color: '#1a1a1a', lineHeight: 1.65, letterSpacing: '0.03em' }}>{entry.text}</div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
          <div style={{ fontSize: 11, color: '#bbb', letterSpacing: '0.14em' }}>{entry.time}</div>
          <Barcode seed={entry.id} />
        </div>
      </div>
      {confirming && (
        <div style={{ background: '#1a1a1a', padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ fontSize: 12, color: '#f0ece4', letterSpacing: '0.1em', flex: 1 }}>TEAR THIS RECEIPT?</div>
          <button onClick={() => { onDelete(entry.id); setConfirming(false) }}
            style={{ fontSize: 11, padding: '4px 10px', background: '#f0ece4', border: 'none', color: '#1a1a1a', cursor: 'pointer', letterSpacing: '0.1em' }}>TEAR</button>
          <button onClick={() => setConfirming(false)}
            style={{ fontSize: 11, padding: '4px 10px', background: 'transparent', border: '1px solid #555', color: '#aaa', cursor: 'pointer', letterSpacing: '0.1em' }}>KEEP</button>
        </div>
      )}
    </div>
  )
}
