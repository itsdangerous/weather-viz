import { useEffect } from 'react'
import { useWeatherStore } from '../stores/weatherStore'

export function useKeyboardShortcuts() {
  const {
    isPlaying,
    setIsPlaying,
    stepDateForward,
    stepDateBackward,
    setTimeScale,
    timeScale,
  } = useWeatherStore()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return
      }

      switch (e.key) {
        case ' ':
          e.preventDefault()
          setIsPlaying(!isPlaying)
          break
        case 'ArrowRight':
          e.preventDefault()
          stepDateForward()
          break
        case 'ArrowLeft':
          e.preventDefault()
          stepDateBackward()
          break
        case '1':
          setTimeScale('year')
          break
        case '2':
          setTimeScale('month')
          break
        case '3':
          setTimeScale('day')
          break
        case '4':
          setTimeScale('hour')
          break
        case '5':
          setTimeScale('minute')
          break
        case '6':
          setTimeScale('second')
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isPlaying, setIsPlaying, stepDateForward, stepDateBackward, setTimeScale, timeScale])
}
