const CACHE_NAME = "dona-sertaneja-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./dona.html",
  "./manifest.json",
  "./css/style.css",
  "./js/data.js",
  "./js/cloud-config.js",
  "./js/store.js",
  "./js/app.js",
  "./assets/images/logo-dona-sertaneja.jpg",
  "./assets/images/icon-192.png",
  "./assets/images/icon-512.png",
  "./assets/images/feijoada-individual-real.jpg",
  "./assets/images/feijoada-casal-real.jpg",
  "./assets/images/feijoada-familia-real.jpg",
  "./assets/images/baiao-individual.jpg",
  "./assets/images/baiao-casal.jpg",
  "./assets/images/baiao-familia.jpg",
  "./assets/images/extra-feijoada.jpg",
  "./assets/images/extra-arroz.jpg",
  "./assets/images/extra-farofa.jpg",
  "./assets/images/extra-couve.jpg",
  "./assets/images/extra-vinagrete.jpg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isStaticMedia = /\.(jpg|jpeg|png|webp|svg|ico)$/i.test(url.pathname);

  if (isStaticMedia) {
    /* Cache-first para imagens (carregamento instantâneo) */
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  /* Network-first para HTML/JS/CSS (sempre pega o cardápio e código mais novos) */
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
