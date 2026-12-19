/* Sentieri della Natura: offline support.
   - At install: the game, photos, voice, fonts and the 3D viewer are saved on the device.
   - 3D models are saved the first time they are opened (or all at once from the parents area).
   - The page and config.js are checked online first, so updates arrive; offline the saved copy is used.
   - The leaderboard server is never cached. */
const CORE = "sn-core-dd83664ed43b";
const MODELS = "sn-models-892a261150cf";
const PRECACHE = ["./", "fonts/baloo-2-latin-600-normal.woff2", "fonts/baloo-2-latin-800-normal.woff2", "fonts/fonts.css", "fonts/nunito-latin-500-normal.woff2", "fonts/nunito-latin-600-italic.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "foto/agama.jpg", "foto/alligatore.jpg", "foto/ape.jpg", "foto/barbagianni.jpg", "foto/biacco.jpg", "foto/cane.jpg", "foto/coccinella.jpg", "foto/colibri.jpg", "foto/delfino.jpg", "foto/farfalla.jpg", "foto/formica.jpg", "foto/gallina.jpg", "foto/granchio.jpg", "foto/lumaca.jpg", "foto/nefila.jpg", "foto/orso.jpg", "foto/pagliaccio.jpg", "foto/pescepalla.jpg", "foto/pinguino.jpg", "foto/pipistrello.jpg", "foto/pseudoscorpione.jpg", "foto/ragno.jpg", "foto/rana.jpg", "foto/rospo.jpg", "foto/scorpione.jpg", "foto/squalo.jpg", "foto/stella.jpg", "foto/tartaruga.jpg", "foto/tritone.jpg", "foto/trota.jpg", "icons/apple-touch-icon.png", "icons/favicon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "lib/three/addons/controls/OrbitControls.js", "lib/three/addons/environments/RoomEnvironment.js", "lib/three/addons/loaders/GLTFLoader.js", "lib/three/addons/utils/BufferGeometryUtils.js", "lib/three/three.module.js", "manifest.webmanifest", "scarica.html", "voce/album.mp3", "voce/card_agama.mp3", "voce/card_alligatore.mp3", "voce/card_ape.mp3", "voce/card_barbagianni.mp3", "voce/card_biacco.mp3", "voce/card_cane.mp3", "voce/card_coccinella.mp3", "voce/card_colibri.mp3", "voce/card_delfino.mp3", "voce/card_farfalla.mp3", "voce/card_formica.mp3", "voce/card_gallina.mp3", "voce/card_granchio.mp3", "voce/card_lumaca.mp3", "voce/card_nefila.mp3", "voce/card_orso.mp3", "voce/card_pagliaccio.mp3", "voce/card_pescepalla.mp3", "voce/card_pinguino.mp3", "voce/card_pipistrello.mp3", "voce/card_pseudoscorpione.mp3", "voce/card_ragno.mp3", "voce/card_rana.mp3", "voce/card_rospo.mp3", "voce/card_scorpione.mp3", "voce/card_squalo.mp3", "voce/card_stella.mp3", "voce/card_tartaruga.mp3", "voce/card_tritone.mp3", "voce/card_trota.mp3", "voce/end_anfibi.mp3", "voce/end_aracnidi.mp3", "voce/end_insetti.mp3", "voce/end_mammiferi.mp3", "voce/end_pesci.mp3", "voce/end_rettili.mp3", "voce/end_uccelli.mp3", "voce/intro_anfibi.mp3", "voce/intro_aracnidi.mp3", "voce/intro_insetti.mp3", "voce/intro_mammiferi.mp3", "voce/intro_pesci.mp3", "voce/intro_rettili.mp3", "voce/intro_uccelli.mp3", "voce/is_agama.mp3", "voce/is_alligatore.mp3", "voce/is_ape.mp3", "voce/is_barbagianni.mp3", "voce/is_biacco.mp3", "voce/is_cane.mp3", "voce/is_coccinella.mp3", "voce/is_colibri.mp3", "voce/is_delfino.mp3", "voce/is_farfalla.mp3", "voce/is_formica.mp3", "voce/is_gallina.mp3", "voce/is_granchio.mp3", "voce/is_lumaca.mp3", "voce/is_nefila.mp3", "voce/is_orso.mp3", "voce/is_pagliaccio.mp3", "voce/is_pescepalla.mp3", "voce/is_pinguino.mp3", "voce/is_pipistrello.mp3", "voce/is_pseudoscorpione.mp3", "voce/is_ragno.mp3", "voce/is_rana.mp3", "voce/is_rospo.mp3", "voce/is_scorpione.mp3", "voce/is_squalo.mp3", "voce/is_stella.mp3", "voce/is_tartaruga.mp3", "voce/is_tritone.mp3", "voce/is_trota.mp3", "voce/look.mp3", "voce/look_agama.mp3", "voce/look_alligatore.mp3", "voce/look_ape.mp3", "voce/look_barbagianni.mp3", "voce/look_biacco.mp3", "voce/look_cane.mp3", "voce/look_coccinella.mp3", "voce/look_colibri.mp3", "voce/look_delfino.mp3", "voce/look_farfalla.mp3", "voce/look_formica.mp3", "voce/look_gallina.mp3", "voce/look_nefila.mp3", "voce/look_orso.mp3", "voce/look_pagliaccio.mp3", "voce/look_pescepalla.mp3", "voce/look_pinguino.mp3", "voce/look_pipistrello.mp3", "voce/look_pseudoscorpione.mp3", "voce/look_ragno.mp3", "voce/look_rana.mp3", "voce/look_rospo.mp3", "voce/look_scorpione.mp3", "voce/look_squalo.mp3", "voce/look_tartaruga.mp3", "voce/look_tritone.mp3", "voce/look_trota.mp3", "voce/noquiz.mp3", "voce/not_anfibi.mp3", "voce/not_aracnidi.mp3", "voce/not_insetti.mp3", "voce/not_mammiferi.mp3", "voce/not_pesci.mp3", "voce/not_rettili.mp3", "voce/not_uccelli.mp3", "voce/ok_agama.mp3", "voce/ok_alligatore.mp3", "voce/ok_ape.mp3", "voce/ok_barbagianni.mp3", "voce/ok_biacco.mp3", "voce/ok_cane.mp3", "voce/ok_coccinella.mp3", "voce/ok_colibri.mp3", "voce/ok_delfino.mp3", "voce/ok_farfalla.mp3", "voce/ok_formica.mp3", "voce/ok_gallina.mp3", "voce/ok_nefila.mp3", "voce/ok_orso.mp3", "voce/ok_pagliaccio.mp3", "voce/ok_pescepalla.mp3", "voce/ok_pinguino.mp3", "voce/ok_pipistrello.mp3", "voce/ok_pseudoscorpione.mp3", "voce/ok_ragno.mp3", "voce/ok_rana.mp3", "voce/ok_rospo.mp3", "voce/ok_scorpione.mp3", "voce/ok_squalo.mp3", "voce/ok_tartaruga.mp3", "voce/ok_tritone.mp3", "voce/ok_trota.mp3", "voce/pause.mp3", "voce/pick1_anfibi.mp3", "voce/pick1_aracnidi.mp3", "voce/pick1_insetti.mp3", "voce/pick1_mammiferi.mp3", "voce/pick1_pesci.mp3", "voce/pick1_rettili.mp3", "voce/pick1_uccelli.mp3", "voce/pickn_anfibi.mp3", "voce/pickn_aracnidi.mp3", "voce/pickn_insetti.mp3", "voce/pickn_mammiferi.mp3", "voce/pickn_pesci.mp3", "voce/pickn_rettili.mp3", "voce/pickn_uccelli.mp3", "voce/q_agama.mp3", "voce/q_alligatore.mp3", "voce/q_ape.mp3", "voce/q_barbagianni.mp3", "voce/q_biacco.mp3", "voce/q_cane.mp3", "voce/q_coccinella.mp3", "voce/q_colibri.mp3", "voce/q_delfino.mp3", "voce/q_farfalla.mp3", "voce/q_formica.mp3", "voce/q_gallina.mp3", "voce/q_nefila.mp3", "voce/q_orso.mp3", "voce/q_pagliaccio.mp3", "voce/q_pescepalla.mp3", "voce/q_pinguino.mp3", "voce/q_pipistrello.mp3", "voce/q_pseudoscorpione.mp3", "voce/q_ragno.mp3", "voce/q_rana.mp3", "voce/q_rospo.mp3", "voce/q_scorpione.mp3", "voce/q_squalo.mp3", "voce/q_tartaruga.mp3", "voce/q_tritone.mp3", "voce/q_trota.mp3", "voce/right_agama.mp3", "voce/right_alligatore.mp3", "voce/right_ape.mp3", "voce/right_barbagianni.mp3", "voce/right_biacco.mp3", "voce/right_cane.mp3", "voce/right_coccinella.mp3", "voce/right_colibri.mp3", "voce/right_delfino.mp3", "voce/right_farfalla.mp3", "voce/right_formica.mp3", "voce/right_gallina.mp3", "voce/right_nefila.mp3", "voce/right_orso.mp3", "voce/right_pagliaccio.mp3", "voce/right_pescepalla.mp3", "voce/right_pinguino.mp3", "voce/right_pipistrello.mp3", "voce/right_pseudoscorpione.mp3", "voce/right_ragno.mp3", "voce/right_rana.mp3", "voce/right_rospo.mp3", "voce/right_scorpione.mp3", "voce/right_squalo.mp3", "voce/right_tartaruga.mp3", "voce/right_tritone.mp3", "voce/right_trota.mp3", "voce/tap_end.mp3", "voce/tap_next.mp3", "voce/tap_ready.mp3", "voce/welcome.mp3"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(PRECACHE.map(u => new Request(u, {cache: "reload"})))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => (k.startsWith("sn-core-") && k !== CORE) || (k.startsWith("sn-models-") && k !== MODELS)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* Safari asks for audio in byte ranges and will not play a full answer to a range request. */
async function withRange(req, res) {
  const range = req.headers.get("range");
  if (!range || !res || res.status !== 200) return res;
  const buf = await res.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  if (!m) return res;
  let start = m[1] ? +m[1] : 0, end = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, size - +m[2]); end = size - 1; }
  end = Math.min(end, size - 1);
  if (start > end) return new Response(null, {status: 416, headers: {"Content-Range": `bytes */${size}`}});
  return new Response(buf.slice(start, end + 1), {status: 206, statusText: "Partial Content", headers: {
    "Content-Type": res.headers.get("Content-Type") || "application/octet-stream",
    "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes"}});
}

async function networkFirst(req, key) {
  const c = await caches.open(CORE);
  try {
    const res = await fetch(req.url, {cache: "no-cache", credentials: "same-origin"});
    if (res.ok) c.put(key, res.clone());
    return res;
  } catch (e) {
    return (await c.match(key, {ignoreSearch: true})) || Response.error();
  }
}

async function cacheFirst(req, name) {
  const plain = new Request(req.url);   // cache whole files, never partial ones
  const hit = await caches.match(plain, {ignoreSearch: true});
  if (hit) return withRange(req, hit);
  const res = await fetch(plain);
  if (res.ok) { const c = await caches.open(name); await c.put(plain, res.clone()); }
  return withRange(req, res);
}

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;
  if (req.mode === "navigate") { e.respondWith(networkFirst(req, "./")); return; }
  if (url.pathname.endsWith("/config.js")) { e.respondWith(networkFirst(req, req.url)); return; }
  e.respondWith(cacheFirst(req, url.pathname.includes("/modelli/") ? MODELS : CORE));
});
