# Weather Viz - 단계별 상세 계획

## Phase 1: 프로젝트 셋업 + 기본 지도

### 목표
React + TypeScript + Vite 프로젝트를 생성하고, MapLibre 지도 위에
OpenWeatherMap 타일과 RainViewer 레이더를 표시한다.

### 작업 목록
1. `npm create vite@latest weather-viz -- --template react-ts`
2. 패키지 설치:
   - `maplibre-gl`, `react-map-gl`
   - `zustand`
   - `tailwindcss`, `postcss`, `autoprefixer`
3. Tailwind 설정
4. `src/types/weather.ts` - 타입 정의
5. `src/api/openMeteo.ts` - Open-Meteo 클라이언트
6. `src/api/rainViewer.ts` - RainViewer 클라이언트
7. `src/stores/weatherStore.ts` - Zustand 스토어
8. `src/components/Map/WeatherMap.tsx` - 지도 컴포넌트
9. `src/layers/WeatherTiles.ts` - 타일 레이어 관리
10. `.env.example` - 환경변수 템플릿

### 산출물
- 웹 브라우저에서 전세계 지도 표시
- 구름/기온/기압 타일 오버레이 토글 가능
- RainViewer 레이더 타일 표시

---

## Phase 2: 타임라인 UI + 타일 프레임 애니메이션

### 목표
시간 제어 슬라이더를 통해 과거/현재 날씨 데이터를 탐색하고,
RainViewer 레이더 프레임을 애니메이션으로 재생한다.

### 작업 목록
1. `src/components/Timeline/Timeline.tsx` - 타임라인 슬라이더
2. `src/hooks/useTimeline.ts` - 시간 제어 로직
3. RainViewer 과거 프레임 로드 (2시간, 10분 간격)
4. opacity 보간으로 부드러운 프레임 전환
5. 재생/일시정지/속도 제어
6. Open-Meteo 과거 데이터 조회 연동

### 산출물
- 하단 타임라인 슬라이더 (연/월/일/시/분 표시)
- 레이더 타일 애니메이션 재생
- 시간 이동 시 데이터 갱신

---

## Phase 3: 바람 파티클 시스템

### 목표
Open-Meteo의 바람 벡터(u, v) 데이터를 WebGL Custom Layer로
파티클 시스템 시각화한다.

### 작업 목록
1. `src/layers/WindParticles.ts` - WebGL 파티클 레이어
2. GLSL 셰이더 작성 (버텍스/프래그먼트)
3. 바람 벡터 데이터를 텍스처로 변환
4. 파티클 위치 업데이트 (GPU 가속)
5. 바람 속도에 따른 파티클 색상/속도 조절
6. 지도 줌 레벨에 따른 파티클 밀도 조절

### 산출물
- 50K+ 파티클이 바람 방향/속도에 따라 이동
- 60fps 부드러운 애니메이션
- 바람 강도에 따른 색상 변화

---

## Phase 4: 태풍 추적

### 목표
태풍 데이터를 파싱하여 지도에 태풍 위치, 이름, 속도, 이동 경로를
표시한다.

### 작업 목록
1. 태풍 데이터 소스 확보 (JTWC/JMA CSV 또는 API)
2. `src/api/typhoon.ts` - 태풍 데이터 파서
3. `src/layers/TyphoonTrack.ts` - 태풍 경로 레이어
4. `src/components/TyphoonInfo/TyphoonPanel.tsx` - 정보 패널
5. 태풍 마커 (회전 애니메이션)
6. 과거 태풍 경로 표시

### 산출물
- 지도에 태풍 위치 마커 표시
- 태풍 이동 경로 선
- 태풍 이름, 카테고리, 속도 정보 패널

---

## Phase 5: 데이터 보간

### 목표
1시간 간격 API 데이터를 분/초 단위로 부드럽게 보간(interpolation)하여
끊김 없는 애니메이션을 구현한다.

### 작업 목록
1. `src/hooks/useInterpolation.ts` - 보간 훅
2. 시간 기반 보간 알고리즘 (Linear, Cubic)
3. 바람 벡터 보간
4. 타일 프레임 보간 (cross-fade)
5. 타임라인에서 분/초 단위 표시
6. 보간 간격 설정 UI

### 산출물
- 분/초 단위로 부드러운 날씨 변화 애니메이션
- 보간 간격 사용자 설정 가능

---

## Phase 6: UI 다듬기 & 최적화

### 목표
전체 UI를 다듬고, 성능을 최적화하며, 배포 준비를 한다.

### 작업 목록
1. 반응형 디자인
2. 다크/라이트 테마
3. 레이어 패널 UI 개선
4. 로딩 상태 처리
5. 에러 바운더리
6. 번들 크기 최적화 (코드 스플리팅)
7. 타일 캐싱 전략
8. Vercel/Netlify 배포

### 산출물
- 완성된 웹 애플리케이션
- 프로덕션 배포
