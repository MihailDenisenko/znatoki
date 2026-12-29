// ZNATOKI 3.0

const KEY = "znatoki-v4";
const app = document.querySelector("#app");
const status = document.querySelector("#status");
const sound = document.querySelector("#sound");

const TOTAL = CATEGORIES.reduce((sum, c) => sum + c.questions.length, 0);

function newState(mute = false) {
  return {
    counts: [0, 0, 0, 0],
    active: null,
    wrong: [],
    pending: null,
    revealedWords: 3,
    confirmedQuestions: [],
    started: false,
    mute,
  };
}

let s = newState();
let storageOK = true;
let boardShown = false;

try {
  const old = JSON.parse(localStorage.getItem(KEY));

  if (
    old &&
    Array.isArray(old.counts) &&
    old.counts.length === CATEGORIES.length &&
    old.counts.every(
      (n, i) =>
        Number.isInteger(n) && n >= 0 && n <= CATEGORIES[i].questions.length,
    )
  ) {
    s = { ...s, ...old };
  }
} catch (e) {
  storageOK = false;
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {
    storageOK = false;
    status.textContent = "Сохранение недоступно";
  }
}

function starsTotal() {
  return s.counts.reduce((a, b) => a + b, 0);
}

function button(id, fn) {
  document.getElementById(id)?.addEventListener("click", fn);
}

function screen(name) {
  app.dataset.screen = name;
  app.scrollTop = 0;
  document.body.dataset.screen = name;
}

// SOUND

let ctx;

function tone(kind = "good") {
  if (s.mute) return;

  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();

    ctx.resume();

    const notes =
      kind === "bad"
        ? [330, 260]
        : kind === "win"
          ? [523, 659, 784, 1047, 784, 1047]
          : kind === "select"
            ? [523, 659]
            : [523, 659, 784, 880];

    notes.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.13;

      o.type = "sine";
      o.frequency.value = f;

      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      o.connect(g);
      g.connect(ctx.destination);

      o.start(t);
      o.stop(t + 0.3);
    });
  } catch (e) {}
}

function confetti() {
  for (let i = 0; i < 30; i++) {
    const el = document.createElement("span");

    el.className = "confetti";
    el.textContent = ["✦", "★", "●"][i % 3];
    el.style.left = Math.random() * 100 + "vw";
    el.style.color = ["#f7bd4c", "#ea7158", "#63c7b1"][i % 3];
    el.style.animationDelay = Math.random() * 0.4 + "s";

    document.body.append(el);

    setTimeout(() => el.remove(), 2200);
  }
}

async function enterFullscreen() {
  try {
    if (!document.fullscreenElement && document.fullscreenEnabled) {
      await document.documentElement.requestFullscreen();
    }
  } catch (error) {
    console.warn("Fullscreen:", error);
  }

  try {
    if (window.screen.orientation?.lock) {
      await window.screen.orientation.lock("landscape");
    }
  } catch (error) {
    console.warn("Orientation:", error);
  }
}

// HOME

function home() {
  screen("home");

  app.innerHTML = `
        <img class="cover" src="cover.jpg"
            alt="Большое приключение знатоков">

        <h1>Вперёд, знатоки!</h1>

        <p>Четыре категории. ${TOTAL} заданий.
           Соберите все звёзды!</p>

        <button class="primary" id="start">
            ${s.started ? "Продолжить приключение" : "Начать приключение"}
        </button>

        ${
          s.started
            ? `
            <button class="secondary" id="reset">
                Начать заново
            </button>
        `
            : ""
        }
    `;

  button("start", () => {
    enterFullscreen();

    s.started = true;
    save();
    tone("good");

    if (s.pending) {
      result();
    } else if (s.active !== null) {
      question();
    } else {
      board();
    }
  });

  button("reset", () => {
    if (!confirm("Начать игру заново?")) return;

    enterFullscreen();

    s = newState(s.mute);
    s.started = true;
    boardShown = false;

    save();
    board();
  });
}

// CATEGORY BOARD

function board(earned = null) {
  if (starsTotal() === TOTAL) {
    finalScreen();
    return;
  }

  screen("board");

  const intro = !boardShown;
  boardShown = true;

  app.innerHTML = `
        <div class="game-board ${intro ? "board-intro" : ""}">

            <img class="board-background"
                src="images/categories-bg.webp"
                alt="Выберите категорию следующего задания">

            ${CATEGORIES.map((cat, i) => {
              const count = s.counts[i];
              const completed = count === cat.questions.length;

              return `
                    <button
                        class="category category-${cat.id}
                            ${completed ? "completed" : ""}"
                        data-category="${i}"
                        style="--delay:${300 + i * 250}ms"
                        aria-label="${cat.title}: ${count} из ${cat.questions.length}"
                        ${completed ? "disabled" : ""}>

                        <img class="category-art"
                            src="images/category-${cat.id}.png"
                            alt="${cat.title}">

                        <div class="category-stars">

                            ${cat.questions
                              .map(
                                (_, j) => `
                                <img
                                    class="board-star
                                        ${
                                          earned === i && j === count - 1
                                            ? "new-star"
                                            : ""
                                        }"
                                    src="images/star-${j < count ? "on" : "off"}.png"
                                    alt="">
                            `,
                              )
                              .join("")}

                        </div>

                        ${
                          completed
                            ? `
                            <img class="category-check"
                                src="images/check.png"
                                alt="Выполнено">
                        `
                            : ""
                        }

                    </button>
                `;
            }).join("")}

        </div>
    `;

  app.querySelectorAll("[data-category]").forEach((el) => {
    el.onclick = () => {
      const i = Number(el.dataset.category);

      if (s.counts[i] >= CATEGORIES[i].questions.length) return;

      s.active = i;
      s.wrong = [];
      s.revealedWords = 3;

      save();
      tone("select");
      question();
    };
  });
}

// RANDOM ANSWER CONFIRMATION

const CONFIRM_CHANCE = 0.25;

const CONFIRM_PHRASES = [
  "А вы точно уверены?",
  "Знатоки, это ваш окончательный ответ?",
  "Хм... Может быть, стоит ещё подумать?",
  "Вся команда согласна?",
  "А вдруг правильный ответ другой?",
  "Последний шанс изменить решение!",
  "Совещание окончено?"
];

function confirmAnswer(q, answer, onConfirm) {

  const key = `${s.active}:${s.counts[s.active]}`;

  s.confirmedQuestions ??= [];

  if (
    s.confirmedQuestions.includes(key) ||
    Math.random() >= CONFIRM_CHANCE
  ) {
    onConfirm();
    return;
  }

  s.confirmedQuestions.push(key);
  save();

  const phrase = CONFIRM_PHRASES[
    Math.floor(Math.random() * CONFIRM_PHRASES.length)
  ];

  const dialog = document.createElement("dialog");

  dialog.className = "answer-confirm";

  dialog.innerHTML = `
    <div class="confirm-stars">★ ★ ★</div>

    <h2 class="confirm-title"></h2>

    <p>Вы выбрали ответ:</p>

    <div class="confirm-answer"></div>

    <div class="confirm-buttons">

      <button class="confirm-yes">
        Да, наш ответ!
      </button>

      <button class="confirm-no">
        Ещё подумаем
      </button>

    </div>
  `;

  dialog.querySelector(".confirm-title")
    .textContent = phrase;

  dialog.querySelector(".confirm-answer")
    .textContent = q.answers[answer];

  app.append(dialog);

  dialog.addEventListener("close", () => {
    dialog.remove();
  });

  dialog.querySelector(".confirm-yes").onclick = () => {
    dialog.close();
    dialog.remove();
    onConfirm();
  };

  dialog.querySelector(".confirm-no").onclick = () => {
    dialog.close();
  };

  dialog.showModal();

  tone("select");
}

// QUESTION

function question() {
  const i = s.active;

  if (!CATEGORIES[i] || s.counts[i] >= CATEGORIES[i].questions.length) {
    s.active = null;
    save();
    board();
    return;
  }

  const cat = CATEGORIES[i];
  const q = cat.questions[s.counts[i]];

  const isMusic = cat.id === "music";
  const isAction = cat.id === "action";

  screen("question");

  // Количество открытых слов

  const revealed = Math.min(
    q.words?.length || 6,
    Math.max(3, s.revealedWords || 3),
  );

  // Музыкальные слова

  const musicWords = isMusic
    ? `

        <div class="music-words">

            ${q.words
              .map(
                (word, j) => `

                <div class="music-word
                    ${j < revealed ? "revealed" : "locked"}">

                    ${j < revealed ? word : "?"}

                </div>

            `,
              )
              .join("")}

        </div>

        <div class="reveal-controls">

            ${
              revealed < q.words.length
                ? `

                <button class="reveal-word" id="reveal-word">
                    ＋ Открыть ещё слово
                    (${revealed}/${q.words.length})
                </button>

            `
                : ""
            }

        </div>

    `
    : "";

  // Варианты ответа

  const answers = !isAction
    ? `

        <div class="options">

            ${q.answers
              .map(
                (answer, j) => `

                <button
                    class="option
                    ${s.wrong.includes(j) ? "bad" : ""}"

                    data-answer="${j}"

                    ${s.wrong.includes(j) ? "disabled" : ""}>

                    ${answer}

                </button>

            `,
              )
              .join("")}

        </div>

    `
    : "";

  // Основной экран

  app.innerHTML = `

        <div class="meta">

            <span>
                ЗАДАНИЕ ${starsTotal() + 1} / ${TOTAL}
            </span>

            <span>⭐ ${starsTotal()}</span>

        </div>

        <div class="track">

            <div class="fill"
                style="width:${(starsTotal() / TOTAL) * 100}%">
            </div>

        </div>

        <div class="tag">${cat.title}</div>

        <div class="question-content
            ${isMusic ? "music-question" : ""}
            ${isAction ? "action-question" : ""}">

            ${
              isAction
                ? `

                <div class="action-layout">

                    

                    <div class="action-text">

                        <h2>${q.text}</h2>

                        <button
                            class="primary action-done"
                            id="action-done">

                            Выполнено! ✓

                        </button>

                    </div>

                </div>

            `
                : `

                <h2>${isMusic ? "Угадайте песню по словам!" : q.text}</h2>

                ${musicWords}

                ${answers}

                ${
                  s.wrong.length
                    ? `
                    <p class="try-again">
                        Попробуйте ещё раз!
                    </p>
                `
                    : ""
                }

            `
            }

        </div>

        <button class="back-board" id="back-board">
            ← К выбору категорий
        </button>

    `;

  // Возвращение к категориям

  button("back-board", () => {
    s.active = null;
    s.wrong = [];
    s.revealedWords = 3;

    save();
    board();
  });

  // Открытие дополнительного слова

  button("reveal-word", () => {
    if (revealed >= q.words.length) return;

    s.revealedWords = revealed + 1;

    save();
    tone("select");
    question();

    const opened = app.querySelectorAll(".music-word")[s.revealedWords - 1];

    opened?.classList.add("word-appear");
  });

  // Выполнение творческого задания

  button("action-done", complete);

  // Проверка ответов

  app.querySelectorAll("[data-answer]").forEach((el) => {
    el.onclick = () => {
      const answer = Number(el.dataset.answer);

      if (s.pending || s.wrong.includes(answer)) {
        return;
      }

      confirmAnswer(q, answer, () => {
        if (q.answers[answer] === q.correct) {
          complete();
        } else {
          s.wrong.push(answer);

          save();
          tone("bad");
          question();
        }
      });
    };
  });
}

// COMPLETE TASK

function complete() {
  if (s.pending || s.active === null) return;

  const i = s.active;
  const cat = CATEGORIES[i];

  s.pending = {
    category: i,
    question: s.counts[i],
  };

  s.counts[i]++;
  s.active = null;
  s.wrong = [];
  s.revealedWords = 3;

  save();

  if (cat.id === "music" || cat.id === "cinema") {
    playRewardVideo();
  } else {
    tone("good");
    result();
    confetti();
  }
}

function playRewardVideo() {
  if (!s.pending) {
    board();
    return;
  }

  const cat = CATEGORIES[s.pending.category];
  const q = cat.questions[s.pending.question];

  screen("video");

  app.innerHTML = `

        <div class="video-screen">

            <video
                id="reward-video"
                class="reward-video"
                src="${q.media}"
                playsinline
                preload="auto"
                ${s.mute ? "muted" : ""}>
            </video>

            <div class="video-caption">
                ✓ ${q.correct}
            </div>

            <button
                class="video-play"
                id="video-play"
                hidden>

                ▶ Воспроизвести

            </button>

            <button
                class="video-skip"
                id="video-skip">

                Пропустить →

            </button>

        </div>

    `;

  const video = document.getElementById("reward-video");
  const playBtn = document.getElementById("video-play");

  let finished = false;

  function finishVideo() {
    if (finished) return;

    finished = true;

    video.pause();

    video.removeAttribute("src");
    video.load();

    finishReward();
  }

  // Автоматическое возвращение после видео

  video.addEventListener("ended", finishVideo);

  // Если файл отсутствует или повреждён

  video.addEventListener("error", () => {
    if (finished) return;

    finished = true;
    result();
  });

  // Пропуск ролика

  button("video-skip", finishVideo);

  // Ручной запуск, если браузер запретил autoplay

  button("video-play", () => {
    video
      .play()
      .then(() => {
        playBtn.hidden = true;
      })
      .catch(() => {
        result();
      });
  });

  // Автоматический запуск

  video.play().catch(() => {
    if (!finished) {
      playBtn.hidden = false;
    }
  });
}

function finishReward() {
  if (!s.pending) {
    board();
    return;
  }

  const i = s.pending.category;
  const cat = CATEGORIES[i];

  s.pending = null;

  save();

  if (starsTotal() === TOTAL) {
    tone("win");
    finalScreen();
    confetti();
  } else {
    if (s.counts[i] === cat.questions.length) {
      tone("win");
    }

    board(i);
  }
}

// RESULT

function result() {
  if (!s.pending) {
    board();
    return;
  }

  const i = s.pending.category;
  const cat = CATEGORIES[i];
  const q = cat.questions[s.pending.question];

  const isAction = cat.id === "action";
  const isQuiz = cat.id === "quiz";

  screen("result");

  app.innerHTML = `

        <div class="meta">

            <span>${cat.title}</span>

            <span>⭐ ${starsTotal()} / ${TOTAL}</span>

        </div>

        <div class="result-layout
          ${isQuiz || isAction ? "with-image" : ""}">

            ${
              isQuiz || isAction
                ? `

                <img
                    class="result-image"
                    src="${q.media}"
                    alt="Иллюстрация правильного ответа">

            `
                : ""
            }

            <div class="result">

                <div class="result-star">★</div>

                <h1>${isAction ? "Браво, артисты!" : "Правильный ответ!"}</h1>

                <div class="result-answer">

                    ${isAction ? "Задание выполнено!" : q.correct}

                </div>

                ${
                  q.explanation
                    ? `
                    <p class="answer-explanation">
                        ${q.explanation}
                    </p>
                `
                    : ""
                }

                <p>Вы заработали звезду!</p>

            </div>

        </div>

        <button class="primary" id="next">

            ${
              starsTotal() === TOTAL
                ? "Открыть сокровище"
                : "Выбрать следующую категорию"
            } →

        </button>

    `;

  button("next", finishReward);
}

// FINAL

function finalScreen() {
  screen("final");

  app.innerHTML = `
        <div class="result">

            <div class="result-star">🏆</div>

            <h1>Сокровище найдено!</h1>

            <div class="result-answer">
                ⭐ ${starsTotal()} из ${TOTAL}
            </div>

            <p>Вы — команда настоящих знатоков!</p>

            <button class="primary" id="finish">
                На главный экран
            </button>

        </div>
    `;

  button("finish", home);
}

// CONTROLS

button("home", home);

function soundLabel() {
  sound.textContent = s.mute ? "🔇" : "🔊";
}

sound.onclick = () => {
  s.mute = !s.mute;
  save();
  soundLabel();

  if (!s.mute) tone("good");
};

soundLabel();

const fullscreenBtn = document.getElementById("fullscreen");

if (fullscreenBtn) {
  fullscreenBtn.hidden = !document.fullscreenEnabled;

  fullscreenBtn.onclick = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.warn("Fullscreen unavailable", e);
    }
  };
}

home();

// PWA — АВТОНОМНАЯ РАБОТА

if (
    "serviceWorker" in navigator &&
    location.protocol !== "file:"
) {

    let refreshing = false;

    const EXPECTED_CACHE = "znatoki-v4.4";

    status.textContent =
        "Подготовка автономного режима…";


    // ПРОВЕРКА КЕША

    function checkOffline() {

        navigator.serviceWorker.controller?.postMessage({
            type: "CHECK_CACHE"
        });

    }


    // ИНДИКАТОР ЗАГРУЗКИ

    navigator.serviceWorker.addEventListener(
        "message",
        event => {

            const data = event.data;

            if (data.type === "CACHE_PROGRESS") {

                status.innerHTML = `

                    <div class="offline-label">
                        Загрузка ресурсов:
                        ${data.percent}%
                        (${data.loaded}/${data.total})
                    </div>

                    <div class="offline-track">

                        <div
                            class="offline-fill"
                            style="width:${data.percent}%">
                        </div>

                    </div>

                `;

            }

            if (data.type === "CACHE_READY") {

                checkOffline();

            }

            if (data.type === "CACHE_STATUS") {

                if (
                    data.ready &&
                    data.version === EXPECTED_CACHE
                ) {

                    status.textContent = storageOK
                        ? "✓ Готово к игре без интернета"
                        : "✓ Автономный режим готов. Сохранение прогресса недоступно";

                } else {

                    status.textContent =
                        "⚠ Автономный режим не готов";

                    console.warn(
                        "Missing resources:",
                        data.missing
                    );

                }

            }

            if (data.type === "CACHE_ERROR") {

                status.textContent =
                    "⚠ Ошибка загрузки. Проверьте интернет и обновите приложение.";

                console.error(data.message);

            }

        }
    );


    // ОБНОВЛЕНИЕ ПРИЛОЖЕНИЯ

    navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {

            if (refreshing) return;

            refreshing = true;

            location.reload();

        }
    );


    // РЕГИСТРАЦИЯ

    navigator.serviceWorker
        .register("./sw.js", {
            updateViaCache: "none"
        })

        .then(registration => {

            if (!registration.installing &&
                !registration.waiting) {

                checkOffline();

            }

            return navigator.serviceWorker.ready;

        })

        .then(() => {

            checkOffline();

        })

        .catch(error => {

            status.textContent =
                "⚠ Автономный режим не готов";

            console.error(error);

        });

}
