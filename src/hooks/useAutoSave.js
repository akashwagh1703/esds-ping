import { useEffect, useCallback } from 'react'

const useAutoSave = (key, data, delay = 2000) => {
  const saveData = useCallback(() => {
    if (data && Object.keys(data).length > 0) {
      localStorage.setItem(key, JSON.stringify(data))
    }
  }, [key, data])

  useEffect(() => {
    const timer = setTimeout(() => {
      saveData()
    }, delay)

    return () => clearTimeout(timer)
  }, [data, delay, saveData])

  const loadData = useCallback(() => {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : null
  }, [key])

  const clearData = useCallback(() => {
    localStorage.removeItem(key)
  }, [key])

  return { loadData, clearData }
}

export default useAutoSave
