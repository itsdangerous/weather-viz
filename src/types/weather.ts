export interface WeatherData {
  time: string
  temperature: number
  windSpeed: number
  windDirection: number
  cloudCover: number
  precipitation: number
  rain: number
  snowfall: number
  thunderstorm: number
}

export interface WeatherHourlyData {
  time: string[]
  temperature_2m: number[]
  windspeed_10m: number[]
  winddirection_10m: number[]
  cloudcover: number[]
  precipitation: number[]
  rain: number[]
  snowfall: number[]
  thunderstorm: number[]
}

export interface OpenMeteoResponse {
  latitude: number
  longitude: number
  hourly: WeatherHourlyData
  hourly_units: Record<string, string>
}

export interface RainViewerFrame {
  time: number
  path: string
}

export interface RainViewerResponse {
  version: string
  generated: number
  host: string
  radar: {
    past: RainViewerFrame[]
    nowcast: RainViewerFrame[]
  }
  satellite: {
    infrared: RainViewerFrame[]
  }
}

export interface TyphoonData {
  id: string
  name: string
  category: string
  position: [number, number]
  windSpeed: number
  pressure: number
  movementSpeed: number
  movementDirection: number
  timestamp: string
}

export interface TyphoonTrack {
  id: string
  name: string
  points: TyphoonData[]
}

export type WeatherLayerType =
  | 'clouds_new'
  | 'precipitation_new'
  | 'pressure_new'
  | 'wind_new'
  | 'temp_new'

export interface LayerConfig {
  id: string
  name: string
  type: WeatherLayerType
  visible: boolean
  opacity: number
  source: 'openweathermap' | 'rainviewer'
}

export type TimeScale = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second'

export interface TimelineState {
  currentDate: Date
  scale: TimeScale
  isPlaying: boolean
  playbackSpeed: number
  minDate: Date
  maxDate: Date
}
