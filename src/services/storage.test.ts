import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { addSampleData } from './records'
import { emptyData, loadData, parseBackup, saveData, storageKey } from './storage'

const store = new Map<string, string>()
const legacy = JSON.stringify({ ...emptyData(), settings: { theme: 'dark' } })

beforeEach(() => {
  store.clear()
  store.set('fintrack.data.v1', legacy)
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  })
})
afterEach(() => vi.unstubAllGlobals())

it('tạo khóa theo UID và giữ nguyên dữ liệu V1.0 khi khởi tạo', () => {
  expect(storageKey('A')).toBe('fintrack.data.v1.A')
  expect(() => storageKey(' ')).toThrow()
  expect(loadData('A').data).toEqual(emptyData())
  expect(store.size).toBe(1)
  expect(store.get('fintrack.data.v1')).toBe(legacy)
})

it('nhập V1.0, tạo dữ liệu mẫu và đặt lại A độc lập với B', () => {
  saveData('B', parseBackup(legacy))
  saveData('A', addSampleData(emptyData()))
  expect(loadData('B').data.transactions).toHaveLength(0)
  expect(loadData('A').data.transactions).toHaveLength(48)
  saveData('A', emptyData())
  expect(loadData('B').data.settings.theme).toBe('dark')
  expect(loadData('A').data.settings.theme).toBe('light')
  expect(store.get('fintrack.data.v1')).toBe(legacy)
})

it('từ chối khóa đích, thông tin phiên và JSON hỏng trước khi ghi', () => {
  saveData('A', parseBackup(legacy))
  for (const invalid of ['{', JSON.stringify({ ...emptyData(), uid: 'B' }),
    JSON.stringify({ ...emptyData(), settings: { theme: 'dark', token: 'invalid' } }),
    JSON.stringify({ ...emptyData(), storageKey: 'fintrack.data.v1.B' })]) {
    expect(() => saveData('A', parseBackup(invalid))).toThrow()
    expect(store.get(storageKey('A'))).toBe(legacy)
    expect(store.has(storageKey('B'))).toBe(false)
  }
})
