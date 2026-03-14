export type Category =
  | 'OVERHEARD'
  | 'SPOTTED'
  | 'THOUGHT'
  | 'TEXTURE'
  | 'SMELL'
  | 'TASTE'
  | 'WEATHER'
  | 'OTHER'

export interface Entry {
  id: number
  category: Category
  text: string
  date: string
  time: string
}

export const CATEGORIES: Category[] = [
  'OVERHEARD', 'SPOTTED', 'THOUGHT', 'TEXTURE',
  'SMELL', 'TASTE', 'WEATHER', 'OTHER',
]

export const CATEGORY_SYMBOLS: Record<Category, string> = {
  OVERHEARD: '◉',
  SPOTTED:   '◈',
  THOUGHT:   '◇',
  TEXTURE:   '▦',
  SMELL:     '◎',
  TASTE:     '◑',
  WEATHER:   '◌',
  OTHER:     '□',
}
