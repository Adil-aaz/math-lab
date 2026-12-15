import { useEffect, useState } from 'react'
export function useTime(due?: number) {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (!due) return
    const update = () => setNow(Date.now())
    update()
    const timer = setInterval(update, 1000 * 30)
    const alarm = setTimeout(update, Math.max(0, Math.min(2147483647, due - Date.now() + 10)))
    window.addEventListener('focus', update)
    return () => {
      clearInterval(timer)
      clearTimeout(alarm)
      window.removeEventListener('focus', update)
    }
  }, [due])
  return now
}
