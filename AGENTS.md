# Weather Visualization Project - AGENTS.md

## 프로젝트 개요

전세계 2D 지도 기반 기상 시각화 프로젝트.
구름, 비, 뇌우, 눈, 태풍 등을 애니메이션으로 시각화.
연/월/일/시/분/초 단위 시간 제어 지원.

## 기술 스택

| 계층 | 기술 |
|------|------|
| 프레임워크 | React 18 + TypeScript + Vite |
| 지도 엔진 | MapLibre GL JS + react-map-gl |
| 기상 데이터 | Open-Meteo (실시간/과거) + OpenWeatherMap (타일) |
| 레이더 타일 | RainViewer (무료, 5분 갱신) |
| 파티클 애니메이션 | WebGL Custom Layer (MapLibre) |
| 상태 관리 | Zustand |
| 스타일링 | Tailwind CSS |

## API 엔드포인트

### Open-Meteo (메인 데이터)
- 실시간: `https://api.open-meteo.com/v1/forecast`
- 과거: `https://archive-api.open-meteo.com/v1/archive`
- 파라미터: `latitude, longitude, hourly=temperature_2m,windspeed_10m,winddirection_10m,cloudcover,precipitation,rain,snowfall,thunderstorm`

### OpenWeatherMap Maps 1.0 (타일)
- URL: `https://tile.openweathermap.org/map/{layer}/{z}/{x}/{y}.png?appid={key}`
- 레이어: `clouds_new, precipitation_new, pressure_new, wind_new, temp_new`

### RainViewer (레이더 타일)
- API: `https://api.rainviewer.com/public/weather-maps.json`
- 타일: `{host}{path}/{size}/{z}/{x}/{y}/{color}/{options}.png`

## 프로젝트 구조

```
weather-viz/
├── AGENTS.md                 # 이 파일 - 프로젝트 컨텍스트
├── CONTEXT.md                # 현재 진행 상태 추적
├── PHASES.md                 # 단계별 상세 계획
├── src/
│   ├── components/
│   │   ├── Map/              # MapLibre 지도 컴포넌트
│   │   ├── Timeline/         # 시간 제어 슬라이더
│   │   ├── LayerPanel/       # 레이어 토글 UI
│   │   └── TyphoonInfo/      # 태풍 정보 패널
│   ├── layers/
│   │   ├── WeatherTiles.ts   # OWM/RainViewer 타일 관리
│   │   ├── WindParticles.ts  # WebGL 파티클 시스템
│   │   └── TyphoonTrack.ts   # 태풍 경로 레이어
│   ├── api/
│   │   ├── openMeteo.ts      # Open-Meteo API 클라이언트
│   │   └── rainViewer.ts     # RainViewer API 클라이언트
│   ├── hooks/
│   │   ├── useTimeline.ts    # 시간 제어 훅
│   │   └── useInterpolation.ts # 데이터 보간 훅
│   ├── stores/
│   │   └── weatherStore.ts   # Zustand 상태 관리
│   ├── types/
│   │   └── weather.ts        # 타입 정의
│   ├── App.tsx
│   └── main.tsx
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 코드 컨벤션

- TypeScript strict mode
- 함수형 컴포넌트 + hooks 패턴
- 커스텀 훅은 `use` 접두사
- API 은 `camelCase` 파일명
- 컴포넌트는 `PascalCase` 폴더/파일명
- CSS: Tailwind CSS 클래스 사용
- 에러 처리: try-catch + 사용자 친화적 메시지
- 주석: 한글 사용 가능, 복잡한 로직에만 추가

## 빌드 & 실행

```bash
npm install
npm run dev       # 개발 서버
npm run build     # 프로덕션 빌드
npm run lint      # 린트 검사
npm run typecheck # 타입 검사
```

## 주의사항

- OpenWeatherMap API 키는 `.env` 파일에 `VITE_OWM_API_KEY`로 저장
- RainViewer는 API 키 불필요
- Open-Meteo는 API 키 불필요 (비상업적)
- WebGL Custom Layer는 MapLibre의 `addLayer({ type: 'custom' })` 사용
- 태풍 데이터는 JTWC/JMA CSV를 직접 파싱하여 사용
