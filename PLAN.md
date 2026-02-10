**Scope**
- 습관 스트릭을 하루 단위로 체크하는 5x5 빙고 보드 UI
- 각 칸은 특정 습관(사용자 입력)과 연결, 체크 시 streak +1
- 빙고 달성 시 간단한 축하 메시지 및 보상 표시
- 데이터는 `localStorage`에 저장, 백엔드 없음

**Architecture**
- `index.html`: 단일 페이지 구조, 보드/설정/리워드 영역
- `styles.css`: 레이아웃, 상태(checked, bingo) 스타일
- `app.js`: 상태 관리, 렌더링, 입력/체크 이벤트, 저장/로드
- 저장 스키마: `{ habits: [...], checks: [...], streaks: {...}, lastCheckDate: 'YYYY-MM-DD' }`

**Milestones**
1. 기본 UI 골격과 5x5 보드 렌더
2. 습관 입력/수정 및 체크 토글 + 로컬 저장
3. 일일 리셋 로직 및 streak 계산
4. 빙고 판정 및 보상 메시지

**Acceptance Criteria**
- 사용자가 25개 습관을 입력/수정하고 저장할 수 있다
- 하루 체크는 한 번만 카운트되며 다음 날 자동 리셋된다
- 연속 체크 시 streak가 증가하고 UI에 표시된다
- 가로/세로/대각선 빙고를 정확히 판정한다
- 새로고침 후에도 상태가 유지된다
