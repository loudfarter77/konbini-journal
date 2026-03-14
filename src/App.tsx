import { useState } from 'react'
import { Header } from './components/Header'
import { Feed }   from './components/Feed'
import { useEntries } from './hooks/useEntries'
import type { Category } from './types/entry'

export default function App() {
  const { entries, addEntry, deleteEntry, storeName, saveStoreName, getDailyTotal, saveDailyTotal } = useEntries()

  const [text,     setText]     = useState('')
  const [category, setCategory] = useState<Category>('SPOTTED')
  const [filter,   setFilter]   = useState<Category | null>(null)
  const [search,   setSearch]   = useState('')
  const [printing, setPrinting] = useState<number | null>(null)

  const submit = () => {
    if (!text.trim()) return
    const now  = new Date()
    const date = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`
    const time = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`
    const id   = now.getTime()
    addEntry({ id, category, text: text.trim().slice(0, 280), date, time })
    setPrinting(id)
    setTimeout(() => setPrinting(null), 500)
    setText('')
  }

  const filtered = entries.filter(e => {
    if (filter && e.category !== filter) return false
    if (search && !e.text.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const handleFilterByCategory = (cat: Category) => {
    setFilter(prev => prev === cat ? null : cat)
  }

  return (
    <div style={{
      height: '100dvh',
      display: 'flex',
      flexDirection: 'column',
      background: '#f0ece4',
      backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 23px, #e8e4dc 23px, #e8e4dc 24px)',
      fontFamily: "'Share Tech Mono', monospace",
      overflow: 'hidden',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        textarea, input, button { font-family: 'Share Tech Mono', monospace; }
        textarea:focus, input:focus { outline: none; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #ccc; }
        @keyframes printIn {
          from { opacity: 0; transform: translateY(-6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <Header
        text={text}
        category={category}
        onTextChange={setText}
        onCategoryChange={setCategory}
        onSubmit={submit}
        search={search}
        onSearchChange={setSearch}
        filter={filter}
        onClearFilter={() => setFilter(null)}
        storeName={storeName}
        onStoreNameChange={saveStoreName}
      />

      <Feed
        entries={entries}
        filtered={filtered}
        printing={printing}
        filter={filter}
        onDelete={deleteEntry}
        onFilterByCategory={handleFilterByCategory}
        getDailyTotal={getDailyTotal}
        saveDailyTotal={saveDailyTotal}
      />
    </div>
  )
}
