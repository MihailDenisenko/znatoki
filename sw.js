const CACHE = "znatoki-v4.5";

const ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./game.js",
  "./questions.js",
  "./manifest.webmanifest",
  "./cover.jpg",
  "./icon-192.png",
  "./icon-512.png",

  // Игровое поле
  "./images/categories-bg.webp",
  "./images/category-music.png",
  "./images/category-cinema.png",
  "./images/category-action.png",
  "./images/category-quiz.png",
  "./images/star-on.png",
  "./images/star-off.png",
  "./images/check.png",

  // Музыка
  "./categories/music/01-ulybka.mp4",
  "./categories/music/02-oblaka.mp4",
  "./categories/music/03-antoshka.mp4",
  "./categories/music/04-chunga-changa.mp4",
  "./categories/music/05-goluboy-vagon.mp4",

  // Кино
  "./categories/video/01-38-popugaev.mp4",
  "./categories/video/02-prostokvashino.mp4",
  "./categories/video/03-karlson.mp4",
  "./categories/video/04-elektronik.mp4",
  "./categories/video/05-kroshka-enot.mp4",

  // Задания
  "./categories/actions/01-snegovik.webp",
  "./categories/actions/02-robot.webp",
  "./categories/actions/03-goryachiy-pesok.webp",
  "./categories/actions/04-sobaka.webp",
  "./categories/actions/05-orkestr.webp",

  // Квиз
  "./categories/quiz/01-begun.webp",
  "./categories/quiz/02-shahmaty.webp",
  "./categories/quiz/03-gerakl.webp",
  "./categories/quiz/04-bereza.webp",
  "./categories/quiz/05-lojka.webp",
];

// СООБЩЕНИЯ О ХОДЕ ЗАГРУЗКИ

async function notify(data) {
  const clients = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });

  clients.forEach((client) => client.postMessage(data));
}

// ЗАГРУЗКА С ПОВТОРНЫМИ ПОПЫТКАМИ

async function download(cache, path) {
  const url = new URL(path, self.registration.scope);

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url.href, {
        cache: "reload",
      });

      if (response.status !== 200) {
        throw new Error("HTTP " + response.status);
      }

      await cache.put(url.href, response);

      return;
    } catch (error) {
      if (attempt === 2) throw error;

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
}

// УСТАНОВКА

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);

      let loaded = 0;

      try {
        for (const path of ASSETS) {
          await download(cache, path);

          loaded++;

          await notify({
            type: "CACHE_PROGRESS",
            loaded,
            total: ASSETS.length,
            percent: Math.round((loaded / ASSETS.length) * 100),
          });
        }

        await self.skipWaiting();
      } catch (error) {
        await caches.delete(CACHE);

        await notify({
          type: "CACHE_ERROR",
          message: String(error),
        });

        throw error;
      }
    })(),
  );
});

// АКТИВАЦИЯ

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();

      await Promise.all(
        keys
          .filter((key) => key.startsWith("znatoki-") && key !== CACHE)
          .map((key) => caches.delete(key)),
      );

      await self.clients.claim();

      await notify({
        type: "CACHE_READY",
      });
    })(),
  );
});

// ПРОВЕРКА АВТОНОМНОЙ ГОТОВНОСТИ

self.addEventListener("message", (event) => {
  if (event.data?.type !== "CHECK_CACHE") return;

  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);

      const missing = [];

      for (const path of ASSETS) {
        if (!(await cache.match(path))) {
          missing.push(path);
        }
      }

      event.source?.postMessage({
        type: "CACHE_STATUS",
        ready: missing.length === 0,
        missing,
        version: CACHE,
      });
    })(),
  );
});

// ЧАСТИЧНОЕ ЧТЕНИЕ ВИДЕО ИЗ КЕША

async function videoRange(request, cached) {
  const blob = await cached.blob();
  const size = blob.size;

  const range = request.headers.get("Range");

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);

  function invalidRange() {
    return new Response(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${size}`,
      },
    });
  }

  if (!match || (!match[1] && !match[2])) {
    return invalidRange();
  }

  let start;
  let end;

  if (!match[1]) {
    const suffix = Number(match[2]);

    if (suffix <= 0) return invalidRange();

    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);

    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }

  if (start >= size || start < 0 || end < start) {
    return invalidRange();
  }

  const chunk = blob.slice(start, end + 1);

  return new Response(chunk, {
    status: 206,

    headers: {
      "Content-Type": "video/mp4",
      "Content-Length": String(chunk.size),
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Accept-Ranges": "bytes",
    },
  });
}

// ЗАГРУЗКА РЕСУРСОВ

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);

      const cached = await cache.match(request.url);

      if (cached) {
        if (url.pathname.endsWith(".mp4") && request.headers.has("Range")) {
          return videoRange(request, cached);
        }

        return cached;
      }

      try {
        return await fetch(request);
      } catch (error) {
        if (request.mode === "navigate") {
          const fallback = await cache.match("./index.html");

          if (fallback) return fallback;
        }

        throw error;
      }
    })(),
  );
});
