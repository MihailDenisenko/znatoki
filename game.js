// ZNATOKI 3.0

const CATEGORIES = [
  {
    id: "music",
    title: "Музыкальный вопрос",
    questions: [
      [
        "Угадайте песню: улыбка, радость, дружба",
        ["Антошка", "Улыбка", "Облака", "Чунга-Чанга"],
        1,
      ],
      [
        "Угадайте песню: небо, облака, лошадки",
        ["Облака", "Улыбка", "Антошка", "Колыбельная"],
        0,
      ],
      [
        "Угадайте песню: мальчик, картошка, ложка",
        ["Голубой вагон", "Облака", "Антошка", "Улыбка"],
        2,
      ],
      [
        "Угадайте песню: остров, кокосы, бананы",
        ["Улыбка", "Антошка", "Облака", "Чунга-Чанга"],
        3,
      ],
      [
        "Угадайте песню: поезд, друзья, путешествие",
        ["Голубой вагон", "Антошка", "Улыбка", "Облака"],
        0,
      ],
    ],
  },
  {
    id: "cinema",
    title: "Мультфильмы и фильмы",
    questions: [
      [
        "В каком мультфильме измеряли длину удава?",
        ["Маугли", "38 попугаев", "Ну, погоди!", "Винни-Пух"],
        1,
      ],
      [
        "Где жили Матроскин, Шарик и дядя Фёдор?",
        ["Простоквашино", "Цветочный город", "Изумрудный город", "Лукоморье"],
        0,
      ],
      [
        "В каком мультфильме герой летал с пропеллером?",
        ["Чебурашка", "Незнайка", "Малыш и Карлсон", "Маугли"],
        2,
      ],
      [
        "В каком фильме мальчик встретил своего двойника-робота?",
        ["Морозко", "Буратино", "Старик Хоттабыч", "Приключения Электроника"],
        3,
      ],
      [
        "В каком мультфильме маленький герой боялся своего отражения?",
        ["Крошка Енот", "Леопольд", "Котёнок Гав", "Умка"],
        0,
      ],
    ],
  },
  {
    id: "action",
    title: "Выполни задание",
    questions: [
      ["Покажите, как снеговик тает под весенним солнышком."],
      ["Изобразите робота, у которого заканчивается заряд батарейки."],
      ["Станцуйте так, словно пол сделан из горячего песка."],
      ["Покажите собаку, которая впервые увидела снег."],
      [
        "Изобразите оркестр, в котором каждый играет на воображаемом инструменте.",
      ],
    ],
  },
  {
    id: "quiz",
    title: "Знатоки всего на свете",
    questions: [
      [
        "Ты обогнал бегуна на втором месте. Какое место теперь твоё?",
        ["Первое", "Второе", "Третье", "Четвёртое"],
        1,
      ],
      [
        "Какая шахматная фигура ходит буквой Г?",
        ["Ладья", "Слон", "Конь", "Ферзь"],
        2,
      ],
      [
        "Кто совершил двенадцать подвигов?",
        ["Геракл", "Одиссей", "Персей", "Тесей"],
        0,
      ],
      [
        "На берёзе выросло 5 яблок. Два упали. Сколько яблок осталось на берёзе?",
        ["Три", "Пять", "Два", "Ни одного"],
        3,
      ],
      [
        "Какой рукой лучше размешивать горячий чай после зимней прогулки?",
        ["Правой", "Левой", "Лучше ложкой", "Любой"],
        2,
      ],
    ],
  },
];

const KEY = "znatoki-v3";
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

      save();
      tone("select");
      question();
    };
  });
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
  const isAction = cat.id === "action";

  screen("question");

  app.innerHTML = `
        <div class="meta">
            <span>ЗАДАНИЕ ${starsTotal() + 1} / ${TOTAL}</span>
            <span>⭐ ${starsTotal()}</span>
        </div>

        <div class="track">
            <div class="fill"
                style="width:${(starsTotal() / TOTAL) * 100}%">
            </div>
        </div>

        <div class="tag">${cat.title}</div>

        <div class="question-content">

            <h2>${q[0]}</h2>

            ${
              isAction
                ? `
                <div class="action-symbol">🎭</div>

                <button class="primary action-done" id="action-done">
    Выполнено! ✓
</button>
            `
                : `
                <div class="options">
                    ${q[1]
                      .map(
                        (answer, j) => `
                        <button class="option
                            ${s.wrong.includes(j) ? "bad" : ""}"
                            data-answer="${j}"
                            ${s.wrong.includes(j) ? "disabled" : ""}>
                            ${answer}
                        </button>
                    `,
                      )
                      .join("")}
                </div>

                ${
                  s.wrong.length
                    ? `
                    <p class="try-again">Попробуйте ещё раз!</p>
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

  button("back-board", () => {
    s.active = null;
    s.wrong = [];
    save();
    board();
  });

  button("action-done", complete);

  app.querySelectorAll("[data-answer]").forEach((el) => {
    el.onclick = () => {
      const answer = Number(el.dataset.answer);

      if (s.pending) return;

      if (answer === q[2]) {
        complete();
      } else {
        s.wrong.push(answer);
        save();
        tone("bad");
        question();
      }
    };
  });
}

// COMPLETE TASK

function complete() {
  if (s.pending || s.active === null) return;

  const i = s.active;

  s.pending = {
    category: i,
    question: s.counts[i],
  };

  s.counts[i]++;
  s.active = null;
  s.wrong = [];

  save();
  tone("good");
  result();
  confetti();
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

  screen("result");

  app.innerHTML = `
        <div class="meta">
            <span>${cat.title}</span>
            <span>⭐ ${starsTotal()} / ${TOTAL}</span>
        </div>

        <div class="result">

            <div class="result-star">★</div>

            <h1>${isAction ? "Браво, артисты!" : "Правильный ответ!"}</h1>

            <div class="result-answer">
                ${isAction ? "Задание выполнено!" : q[1][q[2]]}
            </div>

            <p>Вы заработали звезду!</p>

        </div>

        <button class="primary" id="next">
            ${
              starsTotal() === TOTAL
                ? "Открыть сокровище"
                : "Выбрать следующую категорию"
            } →
        </button>
    `;

  button("next", () => {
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
  });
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

// PWA

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  let refreshing = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    location.reload();
  });

  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      status.textContent = storageOK
        ? "✓ Готово к игре без интернета"
        : "Сохранение недоступно";
    })
    .catch(() => {
      status.textContent = "Автономный режим не готов";
    });
}
