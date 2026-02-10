# Habit Streak Bingo

작고 완성된 미니앱: **하루 습관 체크 + 빙고 보상**.

## 기능

- 5x5 습관 빙고 보드 (총 25칸)
- 습관 이름 직접 수정 가능
- 각 칸 Done 체크/해제
- 스트릭 계산 (같은 습관은 하루에 최대 1회 증가)
- 날짜가 바뀌면 체크 상태 자동 리셋
- 가로/세로/대각선 빙고 판정
- 빙고 달성 시 보상 배너 노출
- 오늘 완료 개수 / 누적 빙고 수 통계
- `localStorage` 영구 저장

## 실행

정적 파일이라 별도 설치 없이 열면 됩니다.

```bash
open index.html
```

또는 임의의 static server로 실행 가능:

```bash
python3 -m http.server 8080
# http://localhost:8080 접속
```

## 저장 스키마

`localStorage` key: `habit-streak-bingo-v1`

```json
{
  "habits": ["...25 items..."],
  "checked": [false, true, ...],
  "streaks": [0, 3, ...],
  "lastCompletedDates": ["2026-02-11", null, ...],
  "lastCheckDate": "2026-02-11",
  "totalBingos": 4,
  "lastBingoCount": 1
}
```

## 다음 아이디어

- 빙고 라인별 하이라이트 애니메이션
- 주간/월간 리포트 차트
