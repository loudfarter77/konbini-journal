import { useState, useEffect, useReducer } from 'react'
import { openDB } from 'idb'
import type { Entry } from '../types/entry'

const DB_NAME = 'konbini'
const STORE   = 'entries'
const SETTINGS_STORE = 'settings'
const TOTALS_STORE   = 'totals'
const VERSION = 2

async function getDB() {
  return openDB(DB_NAME, VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('date', 'date')
      }
      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE)
      }
      if (!db.objectStoreNames.contains(TOTALS_STORE)) {
        db.createObjectStore(TOTALS_STORE)
      }
    },
  })
}

// ── Reducer ──────────────────────────────────────────────────────
type Action =
  | { type: 'LOAD';   payload: Entry[] }
  | { type: 'ADD';    payload: Entry   }
  | { type: 'DELETE'; payload: number  }

function reducer(state: Entry[], action: Action): Entry[] {
  switch (action.type) {
    case 'LOAD':   return action.payload
    case 'ADD':    return [action.payload, ...state]
    case 'DELETE': return state.filter(e => e.id !== action.payload)
    default:       return state
  }
}

// ── Hook ─────────────────────────────────────────────────────────
export function useEntries() {
  const [entries, dispatch] = useReducer(reducer, [])
  const [ready, setReady]   = useState(false)
  const [storeName, setStoreName] = useState('KONBINI')

  useEffect(() => {
    ;(async () => {
      const db  = await getDB()
      const all = await db.getAll(STORE) as Entry[]
      all.sort((a, b) => b.id - a.id)
      dispatch({ type: 'LOAD', payload: all })
      const savedName = await db.get(SETTINGS_STORE, 'storeName')
      if (savedName) setStoreName(savedName)
      setReady(true)
    })()
  }, [])

  const addEntry = async (entry: Entry) => {
    const db = await getDB()
    await db.put(STORE, entry)
    dispatch({ type: 'ADD', payload: entry })
  }

  const deleteEntry = async (id: number) => {
    const db = await getDB()
    await db.delete(STORE, id)
    dispatch({ type: 'DELETE', payload: id })
  }

  const saveStoreName = async (name: string) => {
    const db = await getDB()
    await db.put(SETTINGS_STORE, name, 'storeName')
    setStoreName(name)
  }

  const getDailyTotal = async (date: string): Promise<string | null> => {
    const db = await getDB()
    return db.get(TOTALS_STORE, date) ?? null
  }

  const saveDailyTotal = async (date: string, text: string) => {
    const db = await getDB()
    await db.put(TOTALS_STORE, text, date)
  }

  return { entries, addEntry, deleteEntry, ready, storeName, saveStoreName, getDailyTotal, saveDailyTotal }
}
