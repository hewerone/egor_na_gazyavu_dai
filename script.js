const $ = (id) => document.getElementById(id);
const audio = $("audio");
const generateBtn = $("generateBtn");
const buttonLabel = $("buttonLabel");
const hint = $("hint");
const loading = $("loading");
const result = $("result");
const progressBar = $("progressBar");
const progressPercent = $("loadingPercent");
const loadingText = $("loadingText");
const playBtn = $("playBtn");
const playIcon = $("playIcon");
const seek = $("seek");
const currentTime = $("currentTime");
const duration = $("duration");
const repeatBtn = $("repeatBtn");
const repeatLabel = $("repeatLabel");

let generating = false;
let seeking = false;
audio.loop = true; // Повтор включён по умолчанию.

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function setPlaying(playing) {
  playIcon.textContent = playing ? "Ⅱ" : "▶";
  playBtn.setAttribute("aria-label", playing ? "Пауза" : "Воспроизвести");
}

async function generate() {
  if (generating) return;
  generating = true;
  generateBtn.disabled = true;
  buttonLabel.textContent = "ИДЁТ ГЕНЕРАЦИЯ";
  hint.classList.add("hidden");
  result.classList.add("hidden");
  loading.classList.remove("hidden");
  progressBar.style.width = "0%";
  progressPercent.textContent = "0%";
  loadingText.textContent = "Подключаем музыкальную волну";
  audio.pause();
  audio.currentTime = 0;
  setPlaying(false);

  const stages = [
    [18, "Подключаем музыкальную волну"],
    [42, "Ищем идеальное звучание"],
    [68, "Собираем твой результат"],
    [88, "Почти готово..."],
    [100, "Трек готов"]
  ];
  let progress = 0;
  for (const [target, message] of stages) {
    loadingText.textContent = message;
    while (progress < target) {
      progress += 1;
      progressBar.style.width = `${progress}%`;
      progressPercent.textContent = `${progress}%`;
      await new Promise(resolve => setTimeout(resolve, 23));
    }
    await new Promise(resolve => setTimeout(resolve, 170));
  }

  loading.classList.add("hidden");
  result.classList.remove("hidden");
  buttonLabel.textContent = "СГЕНЕРИРОВАТЬ СНОВА";
  hint.classList.remove("hidden");
  hint.textContent = "Твой музыкальный момент уже здесь";
  generateBtn.disabled = false;
  generating = false;

  // Запускаем трек после действия пользователя. Если браузер запретит
  // автозапуск, пользователь сможет нажать Play.
  try {
    await audio.play();
    setPlaying(true);
  } catch (error) {
    setPlaying(false);
    hint.textContent = "Нажми ▶ в плеере, чтобы включить трек";
  }
}

generateBtn.addEventListener("click", generate);
$("againBtn").addEventListener("click", generate);

playBtn.addEventListener("click", async () => {
  if (audio.paused) {
    try { await audio.play(); setPlaying(true); }
    catch (error) { setPlaying(false); }
  } else {
    audio.pause();
    setPlaying(false);
  }
});

repeatBtn.addEventListener("click", () => {
  audio.loop = !audio.loop;
  repeatBtn.classList.toggle("active", audio.loop);
  repeatBtn.title = audio.loop ? "Повтор включён" : "Повтор выключен";
  repeatBtn.setAttribute("aria-label", repeatBtn.title);
  repeatLabel.textContent = audio.loop ? "ПОВТОР ВКЛЮЧЁН" : "ПОВТОР ВЫКЛЮЧЕН";
});

audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (!seeking && Number.isFinite(audio.duration) && audio.duration > 0) {
    seek.value = String((audio.currentTime / audio.duration) * 100);
  }
});
audio.addEventListener("play", () => setPlaying(true));
audio.addEventListener("pause", () => setPlaying(false));
audio.addEventListener("ended", () => setPlaying(false));

seek.addEventListener("input", () => {
  seeking = true;
  if (Number.isFinite(audio.duration)) {
    currentTime.textContent = formatTime((Number(seek.value) / 100) * audio.duration);
  }
});
seek.addEventListener("change", () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = (Number(seek.value) / 100) * audio.duration;
  seeking = false;
});
