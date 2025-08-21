// === СЛОВА из твоего скриншота ===
const WORDS = [
  { en: "achievement", ru: "достижение" },
  { en: "angrily", ru: "сердито" },
  { en: "anxious", ru: "тревожный" },
  { en: "backwards", ru: "назад" },
  { en: "behavior", ru: "поведение" },
  { en: "bother", ru: "беспокоить" },
  { en: "calmly", ru: "спокойно" },
  { en: "confused", ru: "запутанный" },
  { en: "embarrassed", ru: "смущённый" },
  { en: "exhausted", ru: "уставший" },
  { en: "fluently", ru: "свободно" },
  { en: "frightened", ru: "испуганный" },
  { en: "guilty", ru: "виноватый" },
  { en: "intercom", ru: "переговорное устройство" },
  { en: "nicely", ru: "любезно" },
  { en: "out of", ru: "из" },
  { en: "politely", ru: "любезно" },
  { en: "pull out", ru: "вытаскивать" },
  { en: "rescue team", ru: "спасательная команда" },
  { en: "stranger", ru: "незнакомец" },
  { en: "straw", ru: "трубочка" },
  { en: "take off", ru: "взлетать" },
  { en: "through", ru: "через" },
  { en: "towards", ru: "в направлении" },
  { en: "traffic lights", ru: "светофор" },
  { en: "typist", ru: "машинистка" }
];

// === ВСПОМОГАТЕЛЬНОЕ ===
const $ = (sel) => document.querySelector(sel);

const modeSelect = $("#modeSelect");
const restartBtn = $("#restartBtn");
const progressBar = $("#progressBar");
const progressText = $("#progressText");
const tagLang = $("#tagLang");
const promptEl = $("#prompt");
const form = $("#answerForm");
const input = $("#answerInput");
const feedback = $("#feedback");
const skipBtn = $("#skipBtn");

const summary = $("#summary");
const statCorrect = $("#statCorrect");
const statWrong = $("#statWrong");
const statPercent = $("#statPercent");
const statTime = $("#statTime");
const mistakesBody = $("#mistakesBody");
const againBtn = $("#againBtn");

let order = [];
let index = 0;
let correct = 0;
let wrong = 0;
let mistakes = [];
let startedAt = 0;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function norm(s) {
  return s
    .toLowerCase()
    .replaceAll("ё", "е")
    .replace(/[.,!?;:()«»"']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function setProgress(i, total) {
  progressText.textContent = `${i} / ${total}`;
  const pct = total ? Math.round((i / total) * 100) : 0;
  progressBar.style.width = `${pct}%`;
}

function currentPair() {
  return WORDS[order[index]];
}

function renderCard() {
  const pair = currentPair();
  const mode = modeSelect.value; // "en-ru" | "ru-en"
  tagLang.textContent = mode === "en-ru" ? "EN" : "RU";
  promptEl.textContent = mode === "en-ru" ? pair.en : pair.ru;
  input.value = "";
  input.placeholder = mode === "en-ru" ? "Введите перевод на русский" : "Введите перевод на английский";
  feedback.hidden = true;
  input.focus();
  setProgress(index, WORDS.length);
}

function showFeedback(ok, correctAnswer, yourAnswer) {
  feedback.hidden = false;
  feedback.className = "feedback " + (ok ? "ok" : "err");
  feedback.innerHTML = ok
    ? `✅ Верно: <b>${correctAnswer}</b>`
    : `❌ Неверно. Правильно: <b>${correctAnswer}</b><br/>Ваш ответ: <span>${yourAnswer || "—"}</span>`;
}

function nextCard() {
  index++;
  if (index >= WORDS.length) {
    finish();
  } else {
    renderCard();
  }
}

function check() {
  const pair = currentPair();
  const mode = modeSelect.value;
  const answer = norm(input.value);

  const correctAns = mode === "en-ru" ? norm(pair.ru) : norm(pair.en);
  const ok = answer === correctAns;

  showFeedback(ok, mode === "en-ru" ? pair.ru : pair.en, input.value);

  if (ok) {
    correct++;
  } else {
    wrong++;
    mistakes.push({
      word: mode === "en-ru" ? pair.en : pair.ru,
      right: mode === "en-ru" ? pair.ru : pair.en,
      yours: input.value.trim()
    });
  }

  // Небольшая задержка, чтобы увидеть фидбек
  setTimeout(nextCard, 450);
}

function finish() {
  // Скрыть карточку и показать результаты
  $("#card").hidden = true;
  summary.hidden = false;

  const total = WORDS.length;
  const percent = total ? Math.round((correct / total) * 100) : 0;

  statCorrect.textContent = String(correct);
  statWrong.textContent = String(wrong);
  statPercent.textContent = percent + "%";

  const elapsedMs = Date.now() - startedAt;
  const secs = Math.round(elapsedMs / 1000);
  const mins = Math.floor(secs / 60);
  const rest = secs % 60;
  statTime.textContent = mins > 0 ? `${mins}м ${rest}с` : `${rest}с`;

  // Таблица ошибок
  mistakesBody.innerHTML = "";
  for (const m of mistakes) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${m.word}</td>
      <td>${m.right}</td>
      <td>${m.yours || "—"}</td>
    `;
    mistakesBody.appendChild(tr);
  }

  setProgress(WORDS.length, WORDS.length);
}

function restart() {
  order = shuffle([...WORDS.keys()]);
  index = 0;
  correct = 0;
  wrong = 0;
  mistakes = [];
  startedAt = Date.now();

  $("#card").hidden = false;
  summary.hidden = true;
  renderCard();
}

// === События ===
form.addEventListener("submit", (e) => {
  e.preventDefault();
  check();
});
skipBtn.addEventListener("click", () => {
  // считаем пропуск как ошибку без ответа
  const pair = currentPair();
  const mode = modeSelect.value;
  wrong++;
  mistakes.push({
    word: mode === "en-ru" ? pair.en : pair.ru,
    right: mode === "en-ru" ? pair.ru : pair.en,
    yours: ""
  });
  showFeedback(false, mode === "en-ru" ? pair.ru : pair.en, "");
  setTimeout(nextCard, 350);
});

modeSelect.addEventListener("change", () => {
  // переключение режима не сбрасывает прогресс, а меняет язык подсказки текущей карточки
  renderCard();
});

restartBtn.addEventListener("click", restart);
againBtn.addEventListener("click", restart);

// Старт
document.addEventListener("DOMContentLoaded", restart);
