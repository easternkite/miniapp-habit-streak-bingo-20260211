const STORAGE_KEY = "habit-streak-bingo-v1";
const SIZE = 5;
const TOTAL = SIZE * SIZE;

const defaultHabits = [
  "물 2L 마시기", "30분 걷기", "독서 20분", "영어 15분", "스트레칭",
  "단백질 챙기기", "코드 1커밋", "명상 10분", "비타민 먹기", "책상 정리",
  "일기 쓰기", "메일 정리", "뉴스레터 읽기", "플랭크 1분", "견과류 먹기",
  "야식 안 먹기", "스크린타임 1h↓", "아이디어 1개", "감사 3가지", "물건 제자리",
  "포모도로 3회", "지출 기록", "목표 리뷰", "가벼운 청소", "7시간 수면"
];

const rewardMessages = [
  "와! 집중력 폭발 🎯",
  "오늘 루틴, 진짜 레전드 🔥",
  "빙고 달성! 작은 승리가 큰 변화를 만든다 ✨",
  "꾸준함이 재능을 이겼다 💪",
  "오늘의 너, 꽤나 멋진데? 😎"
];

const boardEl = document.getElementById("board");
const todayLabelEl = document.getElementById("todayLabel");
const completedTodayEl = document.getElementById("completedToday");
const totalBingosEl = document.getElementById("totalBingos");
const rewardBannerEl = document.getElementById("rewardBanner");
const rewardMessageEl = document.getElementById("rewardMessage");
const resetButtonEl = document.getElementById("resetBoard");

const today = () => new Date().toISOString().slice(0, 10);

function yesterday(dateStr) {
  const date = new Date(dateStr + "T00:00:00");
  date.setDate(date.getDate() - 1);
  return date.toISOString().slice(0, 10);
}

function createInitialState() {
  return {
    habits: [...defaultHabits],
    checked: Array(TOTAL).fill(false),
    streaks: Array(TOTAL).fill(0),
    lastCompletedDates: Array(TOTAL).fill(null),
    lastCheckDate: today(),
    totalBingos: 0,
    lastBingoCount: 0
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();

    const parsed = JSON.parse(raw);
    const state = createInitialState();

    state.habits = Array.isArray(parsed.habits) ? parsed.habits.slice(0, TOTAL) : state.habits;
    while (state.habits.length < TOTAL) state.habits.push(`Habit ${state.habits.length + 1}`);

    state.checked = Array.isArray(parsed.checked) ? parsed.checked.slice(0, TOTAL).map(Boolean) : state.checked;
    while (state.checked.length < TOTAL) state.checked.push(false);

    state.streaks = Array.isArray(parsed.streaks) ? parsed.streaks.slice(0, TOTAL).map(v => Number(v) || 0) : state.streaks;
    while (state.streaks.length < TOTAL) state.streaks.push(0);

    state.lastCompletedDates = Array.isArray(parsed.lastCompletedDates)
      ? parsed.lastCompletedDates.slice(0, TOTAL).map(v => (typeof v === "string" ? v : null))
      : state.lastCompletedDates;
    while (state.lastCompletedDates.length < TOTAL) state.lastCompletedDates.push(null);

    state.lastCheckDate = typeof parsed.lastCheckDate === "string" ? parsed.lastCheckDate : today();
    state.totalBingos = Number(parsed.totalBingos) || 0;
    state.lastBingoCount = Number(parsed.lastBingoCount) || 0;

    return state;
  } catch {
    return createInitialState();
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getBingoLines() {
  const lines = [];

  for (let r = 0; r < SIZE; r++) {
    lines.push(Array.from({ length: SIZE }, (_, c) => r * SIZE + c));
  }

  for (let c = 0; c < SIZE; c++) {
    lines.push(Array.from({ length: SIZE }, (_, r) => r * SIZE + c));
  }

  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + i));
  lines.push(Array.from({ length: SIZE }, (_, i) => i * SIZE + (SIZE - 1 - i)));

  return lines;
}

const bingoLines = getBingoLines();

function findCompletedBingoLines() {
  return bingoLines.filter(line => line.every(index => state.checked[index]));
}

function maybeResetDay() {
  const current = today();
  if (state.lastCheckDate !== current) {
    state.checked = Array(TOTAL).fill(false);
    state.lastCheckDate = current;
    state.lastBingoCount = 0;
    saveState();
  }
}

function formatToday() {
  const d = new Date();
  todayLabelEl.textContent = d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    weekday: "short"
  });
}

function updateStats() {
  const completedToday = state.checked.filter(Boolean).length;
  completedTodayEl.textContent = String(completedToday);
  totalBingosEl.textContent = String(state.totalBingos);
}

function updateRewardBanner(currentBingoCount) {
  if (currentBingoCount <= 0) {
    rewardBannerEl.hidden = true;
    rewardMessageEl.textContent = "";
    return;
  }

  rewardBannerEl.hidden = false;

  if (currentBingoCount > state.lastBingoCount) {
    const random = rewardMessages[Math.floor(Math.random() * rewardMessages.length)];
    const added = currentBingoCount - state.lastBingoCount;
    state.totalBingos += added;
    state.lastBingoCount = currentBingoCount;
    rewardMessageEl.textContent = `${random} (오늘 ${currentBingoCount}빙고)`;
    saveState();
  } else {
    rewardMessageEl.textContent = `좋아! 오늘 ${currentBingoCount}빙고 달성 중 🎉`;
  }
}

function applyCellStyles(completedLines) {
  const inBingo = new Set(completedLines.flat());
  const cards = boardEl.querySelectorAll(".cell");
  cards.forEach((card, idx) => {
    card.classList.toggle("checked", state.checked[idx]);
    card.classList.toggle("bingo", inBingo.has(idx));
  });
}

function updateStreakOnCheck(index) {
  const current = today();
  const lastDate = state.lastCompletedDates[index];

  if (lastDate === current) return;

  if (lastDate === yesterday(current)) {
    state.streaks[index] += 1;
  } else {
    state.streaks[index] = 1;
  }

  state.lastCompletedDates[index] = current;
}

function renderBoard() {
  boardEl.innerHTML = "";

  for (let i = 0; i < TOTAL; i++) {
    const card = document.createElement("article");
    card.className = "cell";

    const habitInput = document.createElement("input");
    habitInput.className = "habit-name";
    habitInput.value = state.habits[i];
    habitInput.maxLength = 40;
    habitInput.setAttribute("aria-label", `Habit ${i + 1}`);
    habitInput.addEventListener("change", () => {
      state.habits[i] = habitInput.value.trim() || `Habit ${i + 1}`;
      habitInput.value = state.habits[i];
      saveState();
    });

    const controls = document.createElement("div");
    controls.className = "cell-controls";

    const label = document.createElement("label");
    label.className = "toggle";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = state.checked[i];
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        updateStreakOnCheck(i);
      }
      state.checked[i] = checkbox.checked;
      saveState();
      refresh();
    });

    const checkText = document.createElement("span");
    checkText.textContent = "Done";

    label.append(checkbox, checkText);

    const streak = document.createElement("span");
    streak.className = "streak";
    streak.textContent = `🔥 ${state.streaks[i]} day`;

    controls.append(label, streak);
    card.append(habitInput, controls);
    boardEl.append(card);
  }
}

function refresh() {
  renderBoard();
  const completedLines = findCompletedBingoLines();
  applyCellStyles(completedLines);
  updateRewardBanner(completedLines.length);
  updateStats();
}

resetButtonEl.addEventListener("click", () => {
  state.checked = Array(TOTAL).fill(false);
  state.lastBingoCount = 0;
  saveState();
  refresh();
});

const state = loadState();
maybeResetDay();
formatToday();
refresh();
