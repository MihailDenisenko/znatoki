const rounds = [
  "🎬 Мультяшные тайны",
  "🎵 Музыкальная шкатулка",
  "🔎 Бюро детективов",
  "📚 В гостях у сказки",
  "⚙️ Лаборатория чудес",
  "⚽ Финальный переполох",
];
// question, options, correct index, explanation, hint
const Q = [
  [
    "Кто предложил измерить удава в попугаях?",
    ["Мартышка", "Попугай", "Слонёнок", "Удав"],
    1,
    "Попугай придумал необычную мерку!",
    "Вспомните название мультфильма.",
  ],
  [
    "Как звали кота из Простоквашино?",
    ["Леопольд", "Гав", "Матроскин", "Васька"],
    2,
    "Матроскин — хозяйственный полосатый кот.",
    "Он очень любил молоко.",
  ],
  [
    "Что Карлсон носил на спине?",
    ["Пропеллер", "Ракету", "Парашют", "Крылья"],
    0,
    "Пропеллер помогал ему летать.",
    "Это устройство вращается.",
  ],
  [
    "Кто помогал крокодилу Гене строить дом друзей?",
    ["Винни-Пух", "Незнайка", "Карлсон", "Чебурашка"],
    3,
    "Чебурашка — верный друг Гены.",
    "У героя большие уши.",
  ],
  [
    "Угадайте песню по словам: улыбки, станет, светлей.",
    ["Антошка", "Улыбка", "Голубой вагон", "Облака"],
    1,
    "Это песня «Улыбка»! Спойте её вместе, если знаете.",
    "Песня о хорошем настроении.",
  ],
  [
    "Угадайте песню: белогривые, лошадки, небо.",
    ["Облака", "Чунга-Чанга", "Улыбка", "Крылатые качели"],
    0,
    "Это «Облака». Изобразите руками плывущее облако!",
    "Посмотрите мысленно вверх.",
  ],
  [
    "Угадайте песню: Антошка, картошка, копать.",
    ["Два весёлых гуся", "Песенка львёнка", "Антошка", "Голубой вагон"],
    2,
    "Это «Антошка»!",
    "Имя героя есть в названии.",
  ],
  [
    "Какой инструмент имеет чёрные и белые клавиши?",
    ["Скрипка", "Барабан", "Труба", "Фортепиано"],
    3,
    "На фортепиано мелодию играют клавишами.",
    "На нём можно играть двумя руками.",
  ],
  [
    "На столе три яблока. Ты взял два. Сколько яблок у тебя?",
    ["Одно", "Два", "Три", "Ноль"],
    1,
    "Ты взял два — именно столько у тебя.",
    "Вопрос не о том, что осталось на столе.",
  ],
  [
    "Что становится больше, когда из него убирают землю?",
    ["Камень", "Гора", "Яма", "Ведро"],
    2,
    "Чем больше земли выкопано, тем больше яма.",
    "Представьте лопату.",
  ],
  [
    "В забеге ты обогнал бегуна на втором месте. Какое место теперь твоё?",
    ["Второе", "Первое", "Третье", "Четвёртое"],
    0,
    "Ты занял место того, кого обогнал.",
    "Лидер всё ещё впереди.",
  ],
  [
    "Код замка: 2, 4, 8, 16, … Какое число дальше, если каждое удваивается?",
    ["18", "24", "30", "32"],
    3,
    "16 × 2 = 32. Замок открыт!",
    "Умножьте последнее число на два.",
  ],
  [
    "За кем побежала Алиса в Страну чудес?",
    ["За котом", "За белым кроликом", "За лисой", "За совой"],
    1,
    "Белый кролик торопился и смотрел на часы.",
    "У этого героя длинные уши.",
  ],
  [
    "Как зовут хоббита, отправившегося с гномами к Одинокой горе?",
    ["Фродо", "Сэм", "Бильбо", "Пиппин"],
    2,
    "Бильбо Бэггинс — герой книги «Хоббит».",
    "Это герой более раннего путешествия, чем поход Фродо.",
  ],
  [
    "Кто написал «Сказку о рыбаке и рыбке»?",
    ["Александр Пушкин", "Корней Чуковский", "Самуил Маршак", "Николай Носов"],
    0,
    "Эту сказку написал Александр Сергеевич Пушкин.",
    "Он также написал «Руслана и Людмилу».",
  ],
  [
    "Какой герой древнегреческих мифов совершил двенадцать подвигов?",
    ["Одиссей", "Персей", "Тесей", "Геракл"],
    3,
    "Геракл прославился двенадцатью подвигами.",
    "Один из подвигов связан с Немейским львом.",
  ],
  [
    "Как называется устройство, помогающее роботу измерять расстояние?",
    ["Колесо", "Датчик расстояния", "Корпус", "Аккумулятор"],
    1,
    "Датчик передаёт роботу сведения о препятствиях.",
    "Нужно устройство, которое измеряет.",
  ],
  [
    "Какая шахматная фигура ходит буквой Г?",
    ["Ладья", "Слон", "Конь", "Ферзь"],
    2,
    "Конь может перепрыгивать через другие фигуры.",
    "У фигуры форма головы животного.",
  ],
  [
    "У робота 4 колеса. Сколько колёс у трёх таких роботов?",
    ["12", "8", "7", "16"],
    0,
    "4 × 3 = 12 колёс.",
    "Сложите три четвёрки.",
  ],
  [
    "Какая из этих деталей обычно передаёт вращение между валами?",
    ["Лампочка", "Кнопка", "Пружина", "Шестерня"],
    3,
    "Зубья шестерён помогают передавать вращение.",
    "У детали есть зубья.",
  ],
  [
    "Сколько игроков одной футбольной команды на поле в начале обычного матча?",
    ["7", "11", "9", "12"],
    1,
    "В стандартном футболе — 11, включая вратаря.",
    "Вратаря тоже нужно посчитать.",
  ],
  [
    "Какая собака появилась от скрещивания мальтийской болонки и пуделя?",
    ["Корги", "Бигль", "Мальтипу", "Такса"],
    2,
    "Мальтипу — помесь мальтийской болонки и пуделя.",
    "Название объединяет части названий родителей.",
  ],
  [
    "Что помогает тесту для кексов стать пышнее?",
    ["Разрыхлитель", "Соль", "Вода", "Какао"],
    0,
    "Разрыхлитель выделяет газ, образующий пузырьки в тесте.",
    "Вспомните, что добавляют для подъёма теста.",
  ],
  [
    "Финальный код: у двух собак по 4 лапы, у двух птиц по 2. Сколько лап всего?",
    ["8", "10", "14", "12"],
    3,
    "8 + 4 = 12. Сокровище найдено!",
    "Сначала посчитайте собачьи, затем птичьи лапы.",
  ],
];
const app = document.querySelector("#app");
let s = {
  i: 0,
  stars: 0,
  wrong: [],
  hint: false,
  done: false,
  started: false,
  mute: false,
};
let storageOK = true;
try {
  const old = JSON.parse(localStorage.getItem("znatoki-v1"));
  if (old && Number.isInteger(old.i) && old.i >= 0 && old.i <= Q.length)
    Object.assign(s, old);
} catch (e) {
  storageOK = false;
}
function save() {
  try {
    localStorage.setItem("znatoki-v1", JSON.stringify(s));
  } catch (e) {
    storageOK = false;
    document.querySelector("#status").textContent =
      "Сохранение недоступно в этом браузере.";
  }
}
let ctx;
function tone(kind) {
  if (s.mute) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    let notes =
      kind === "bad"
        ? [330, 260]
        : kind === "win"
          ? [523, 659, 784, 1047, 784, 1047]
          : [523, 659, 784, 880];
    notes.forEach((f, i) => {
      let o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + i * 0.14;
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.13, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.3);
    });
  } catch (e) {}
}
function confetti() {
  for (let i = 0; i < 24; i++) {
    let el = document.createElement("span");
    el.className = "confetti";
    el.textContent = ["✦", "★", "●"][i % 3];
    el.style.left = Math.random() * 100 + "vw";
    el.style.color = ["#f7bd4c", "#ea7158", "#63c7b1"][i % 3];
    el.style.animationDelay = Math.random() * 0.4 + "s";
    document.body.append(el);
    setTimeout(() => el.remove(), 2100);
  }
}
function button(id, fn) {
  document.getElementById(id)?.addEventListener("click", fn);
}
function home() {
  app.innerHTML = `<img class="cover" src="cover.jpg" alt="Большое приключение маленьких и больших знатоков"><h1>Вперёд, знатоки!</h1><p>Тамара, Милана, Макар и Антон — соберите 24 звезды и откройте сокровище. Обсуждайте ответы вместе!</p><div class="rounds">${rounds.map((r) => `<div class="round">${r}</div>`).join("")}</div><button class="primary" id="start">${s.started ? (s.i === 24 ? "Посмотреть награду" : "Продолжить приключение") : "Начать приключение"}</button>${s.started ? '<button class="secondary" id="reset">Начать заново</button>' : ""}`;
  button("start", () => {
    s.started = true;
    save();
    tone("good");
    render();
  });
  button("reset", () => {
    if (confirm("Начать заново? Текущий прогресс будет сброшен.")) {
      s = {
        i: 0,
        stars: 0,
        wrong: [],
        hint: false,
        done: false,
        started: true,
        mute: s.mute,
      };
      save();
      render();
    }
  });
}
function render() {
  app.scrollTop = 0;

  // Финал игры
  if (s.i >= Q.length) {
    app.innerHTML = `
            <div class="result">
                <div class="result-star">🏆</div>
                <h1>Сокровище найдено!</h1>
                <div class="result-answer">
                    ⭐ ${s.stars} из ${Q.length}
                </div>
                <p>Вы — команда настоящих знатоков!</p>
                <button class="primary" id="celebrate">
                    ♫ Победная мелодия
                </button>
                <button class="secondary" id="back">
                    На главный экран
                </button>
            </div>
        `;

    button("celebrate", () => {
      tone("win");
      confetti();
    });

    button("back", home);
    return;
  }

  const q = Q[s.i];
  const r = Math.floor(s.i / 4);

  const progress = `
        <div class="meta">
            <span>ЗАДАНИЕ ${s.i + 1} / ${Q.length}</span>
            <span>⭐ ${s.stars}</span>
        </div>

        <div class="track">
            <div class="fill"
                style="width:${(s.i / Q.length) * 100}%">
            </div>
        </div>

        <div class="tag">${rounds[r]}</div>
    `;

  // Отдельный экран правильного ответа
  if (s.done) {
    app.innerHTML = `
            ${progress}

            <div class="result">

                <div class="result-star">★</div>

                <h1>Правильный ответ!</h1>

                <div class="result-answer">
                    ${q[1][q[2]]}
                </div>

                <p>${q[3]}</p>

            </div>

            <div class="result-actions">

                <button id="replay">
                    ♫ Повторить
                </button>

                <button class="primary" id="next">
                    ${
                      s.i === Q.length - 1
                        ? "Открыть сокровище"
                        : "Следующее задание"
                    } →
                </button>

            </div>
        `;

    button("replay", () => tone("good"));

    button("next", () => {
      s.i++;
      s.done = false;
      s.wrong = [];
      s.hint = false;

      save();
      render();

      if (s.i === Q.length) {
        tone("win");
        confetti();
      }
    });

    return;
  }

  // Экран вопроса
  app.innerHTML = `
        ${progress}

        <div class="symbol">
            ${["🎬", "🎵", "🔎", "📚", "⚙️", "🏆"][r]}
        </div>

        <h2>${q[0]}</h2>

        <div class="options">

            ${q[1]
              .map(
                (answer, i) => `
                <button
                    class="option
                    ${s.wrong.includes(i) ? "bad" : ""}"
                    data-i="${i}"
                    ${s.wrong.includes(i) ? "disabled" : ""}>
                    ${answer}
                </button>
            `,
              )
              .join("")}

        </div>

        ${
          s.wrong.length
            ? '<p style="text-align:center">Попробуйте ещё раз!</p>'
            : ""
        }

    `;

  app.querySelectorAll("[data-i]").forEach((b) => {
    b.onclick = () => {
      const i = Number(b.dataset.i);

      if (s.done || s.wrong.includes(i)) return;

      if (i === q[2]) {
        s.done = true;
        s.stars++;

        tone("good");
        confetti();
      } else {
        s.wrong.push(i);
        tone("bad");
      }

      save();
      render();
    };
  });
}

button("home", home);
const sound = document.querySelector("#sound");
function soundLabel() {
  sound.textContent = s.mute ? "🔇" : "🔊";
  sound.setAttribute("aria-label", s.mute ? "Включить звук" : "Выключить звук");
}
sound.onclick = () => {
  s.mute = !s.mute;
  save();
  soundLabel();
  if (!s.mute) tone("good");
};
soundLabel();
home();
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker
    .register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then(() => {
      document.querySelector("#status").textContent = storageOK
        ? "✓ Готово к игре без интернета"
        : "Автономный режим готов, сохранение недоступно";
    })
    .catch(
      () =>
        (document.querySelector("#status").textContent =
          "Автономный режим не настроен. Проверьте HTTPS."),
    );
} else
  document.querySelector("#status").textContent =
    "Локальный запуск. Для установки PWA откройте через HTTPS.";
// Reload when a new Service Worker takes control.
if ("serviceWorker" in navigator) {
  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}

// Fullscreen / TV mode

const fullscreenBtn = document.getElementById('fullscreen');

if (fullscreenBtn) {

    if (!document.fullscreenEnabled) {
        fullscreenBtn.hidden = true;
    }

    fullscreenBtn.onclick = async () => {

        try {

            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }

        } catch (error) {
            console.warn('Fullscreen unavailable', error);
        }

    };
}

// Automatic PWA refresh

if ('serviceWorker' in navigator) {

    let updating = false;

    navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => {
            if (updating) return;
            updating = true;
            location.reload();
        }
    );

}