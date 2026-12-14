import { useEffect, useState } from 'react'

/**
 * 与 LocalStorage 同步的状态：初始化时读取，变化时写回。
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // 存储不可用（如隐私模式）时静默忽略，应用仍可在内存中正常使用
    }
  }, [key, value])

  return [value, setValue]
}
