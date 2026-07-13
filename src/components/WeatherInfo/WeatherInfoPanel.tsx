import { useEffect, useState } from 'react'
import { useWeatherStore } from '../../stores/weatherStore'
import { fetchCurrentWeather, isThunderstorm, getWeatherDescriptionFromCode } from '../../api/openMeteo'
import type { WeatherData } from '../../types/weather'

export function WeatherInfoPanel() {
  const { selectedLat, selectedLon } = useWeatherStore()
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [weatherCode, setWeatherCode] = useState(0)

  useEffect(() => {
    let cancelled = false

    const loadWeather = async () => {
      setLoading(true)
      setError(null)

      try {
        const data = await fetchCurrentWeather(selectedLat, selectedLon)
        if (cancelled) return

        const now = new Date()
        const timeIndex = data.hourly.time.findIndex((t) => {
          const forecastTime = new Date(t)
          return forecastTime >= now
        })

        const idx = timeIndex >= 0 ? timeIndex : 0
        const code = (data.hourly as any).weathercode?.[idx] || 0

        setWeatherCode(code)
        setWeather({
          time: data.hourly.time[idx],
          temperature: data.hourly.temperature_2m[idx],
          windSpeed: data.hourly.windspeed_10m[idx],
          windDirection: data.hourly.winddirection_10m[idx],
          cloudCover: data.hourly.cloudcover[idx],
          precipitation: data.hourly.precipitation[idx],
          rain: data.hourly.rain[idx],
          snowfall: data.hourly.snowfall[idx],
          thunderstorm: isThunderstorm(code) ? 1 : 0,
        })
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '데이터 로딩 실패')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadWeather()

    return () => {
      cancelled = true
    }
  }, [selectedLat, selectedLon])

  return (
    <div className="absolute bottom-24 left-4 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700 p-4 min-w-[220px]">
      <h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">
        현재 위치 정보
      </h3>

      <div className="text-gray-400 text-xs mb-3 font-mono">
        {selectedLat.toFixed(4)}°N, {selectedLon.toFixed(4)}°E
      </div>

      {loading && (
        <div className="text-gray-400 text-sm">데이터 로딩 중...</div>
      )}

      {error && (
        <div className="text-red-400 text-sm">{error}</div>
      )}

      {weather && !loading && (
        <div className="space-y-2">
          <WeatherRow label="기온" value={`${weather.temperature}°C`} />
          <WeatherRow label="풍속" value={`${weather.windSpeed} km/h`} />
          <WeatherRow
            label="풍향"
            value={`${weather.windDirection}° ${getWindDirectionLabel(weather.windDirection)}`}
          />
          <WeatherRow label="구름" value={`${weather.cloudCover}%`} />
          <WeatherRow label="강수량" value={`${weather.precipitation} mm`} />
          <WeatherRow label="강우" value={`${weather.rain} mm`} />
          <WeatherRow label="적설" value={`${weather.snowfall} cm`} />

          <div className="pt-2 border-t border-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{getWeatherEmoji(weather, weatherCode)}</span>
              <span className="text-white text-sm">
                {getWeatherDescriptionFromCode(weatherCode)}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function WeatherRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-400 text-sm">{label}</span>
      <span className="text-white text-sm font-medium">{value}</span>
    </div>
  )
}

function getWindDirectionLabel(deg: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  const index = Math.round(deg / 45) % 8
  return directions[index]
}

function getWeatherEmoji(weather: WeatherData, code: number): string {
  if (isThunderstorm(code)) return '⛈️'
  if (weather.snowfall > 0) return '❄️'
  if (weather.rain > 5) return '🌧️'
  if (weather.rain > 0) return '🌦️'
  if (weather.cloudCover > 80) return '☁️'
  if (weather.cloudCover > 50) return '⛅'
  if (weather.cloudCover > 20) return '🌤️'
  return '☀️'
}
