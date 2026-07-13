import type { TyphoonData } from '../../types/weather'

interface TyphoonInfoProps {
  typhoons: TyphoonData[]
  onSelect?: (typhoon: TyphoonData) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  TD: 'text-blue-400',
  TS: 'text-green-400',
  STS: 'text-yellow-400',
  TY: 'text-orange-400',
  SuperTY: 'text-red-500',
}

const CATEGORY_LABELS: Record<string, string> = {
  TD: '열대저압부',
  TS: '열대폭풍',
  STS: '강한 열대폭풍',
  TY: '태풍',
  SuperTY: '초강력 태풍',
}

export function TyphoonInfo({ typhoons, onSelect }: TyphoonInfoProps) {
  if (typhoons.length === 0) {
    return (
      <div className="absolute top-4 right-4 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700 p-4 min-w-[220px]">
        <h3 className="text-white font-semibold mb-2 text-sm uppercase tracking-wider">
          태풍 정보
        </h3>
        <p className="text-gray-400 text-sm">현재 활성 태풍 없음</p>
      </div>
    )
  }

  return (
    <div className="absolute top-4 right-4 bg-gray-900/90 backdrop-blur-sm rounded-lg border border-gray-700 p-4 min-w-[220px] max-w-[300px]">
      <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">
        태풍 정보
      </h3>

      <div className="space-y-3">
        {typhoons.map((typhoon) => (
          <button
            key={typhoon.id}
            onClick={() => onSelect?.(typhoon)}
            className="w-full text-left bg-gray-800/50 rounded-lg p-3 hover:bg-gray-800 transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-white font-medium">{typhoon.name}</span>
              <span
                className={`text-xs font-bold ${
                  CATEGORY_COLORS[typhoon.category] || 'text-gray-400'
                }`}
              >
                {CATEGORY_LABELS[typhoon.category] || typhoon.category}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 text-xs text-gray-400">
              <div>
                <span className="text-gray-500">풍속: </span>
                {typhoon.windSpeed} kt
              </div>
              <div>
                <span className="text-gray-500">기압: </span>
                {typhoon.pressure} hPa
              </div>
              <div>
                <span className="text-gray-500">이동: </span>
                {typhoon.movementSpeed} kt
              </div>
              <div>
                <span className="text-gray-500">위치: </span>
                {typhoon.position[1].toFixed(1)}°N{' '}
                {typhoon.position[0].toFixed(1)}°E
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
