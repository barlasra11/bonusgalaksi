window.BG_STORE = (function () {
  const META_KEY = "bg_content";
  const DB_NAME = "bonusgalaksi";
  const DB_STORE = "images";

  const MENUS = [
    { id: "sponsorlar", label: "Sponsorlar" },
    { id: "deneme", label: "Deneme" },
    { id: "yatirim", label: "Yatırım" },
    { id: "kayip", label: "Kayıp" },
    { id: "hosgeldin", label: "Hoşgeldin" },
    { id: "ozel", label: "Özel" },
    { id: "risksiz", label: "Risksiz" },
    { id: "dogumgunu", label: "Doğum Günü" },
    { id: "cark", label: "Çark" },
    { id: "cekilis", label: "Çekiliş" },
    { id: "bilet", label: "Bilet" },
    { id: "etkinlik", label: "Etkinlikler" },
    { id: "spor", label: "Spor Tahmin" },
    { id: "tombala", label: "Tombala" },
    { id: "aff", label: "Aff Geçiş" },
  ];
  const CATS = [
    ["deneme", "Deneme"],
    ["yatirim", "Yatırım"],
    ["kayip", "Kayıp"],
    ["hosgeldin", "Hoşgeldin"],
    ["ozel", "Özel"],
    ["risksiz", "Risksiz"],
    ["dogumgunu", "Doğum Günü"],
    ["cark", "Çark"],
    ["cekilis", "Çekiliş"],
    ["bilet", "Bilet"],
    ["spor", "Spor Tahmin"],
  ];

  function campaignSlots(cat) {
    const a = { id: `camp-${cat}-1`, file: `campaign-${cat}.png`, imgHref: "", btnHref: "", size: "1080×1080" };
    const b = { id: `camp-${cat}-2`, file: `campaign-${cat}-2.png`, imgHref: "", btnHref: "", size: "1080×1080" };
    if (cat === "kayip") {
      a.loss = "daily";
      b.loss = "weekly";
    }
    return [a, b];
  }

  const defaults = {
    menu: Object.fromEntries(MENUS.map((m) => [m.id, true])),
    telegram: { ana: "https://t.me/", sohbet: "https://t.me/", oran: "https://t.me/", etkinlik: "https://t.me/" },
    sponsors: [
      { id: "sponsor-1", file: "logo-sponsor-1.png", imgHref: "", size: "400×200" },
      { id: "sponsor-2", file: "logo-sponsor-2.png", imgHref: "", size: "400×200" },
    ],
    banners: [
      { id: "banner-1", file: "banner-1.png", imgHref: "", size: "1024×100" },
      { id: "banner-2", file: "banner-2.png", imgHref: "", size: "1024×100" },
    ],
    popups: [
      { id: "popup-1", file: "popup-1.png", imgHref: "", size: "1000×1000" },
      { id: "popup-2", file: "popup-2.png", imgHref: "", size: "1000×1000" },
    ],
    campaigns: Object.fromEntries(CATS.map(([id]) => [id, campaignSlots(id)])),
    events: [
      { id: "event-1", file: "event-tombala.png", imgHref: "", btnHref: "", size: "1200×630", status: "live", featured: true },
      { id: "event-2", file: "event-spor.png", imgHref: "", btnHref: "", size: "1200×630", status: "live" },
      { id: "event-3", file: "event-cark.png", imgHref: "", btnHref: "", size: "1200×630", status: "upcoming", icon: "event" },
      { id: "event-4", file: "event-bilet.png", imgHref: "", btnHref: "", size: "1200×630", status: "upcoming", icon: "event" },
      { id: "event-5", file: "event-mega.png", imgHref: "", btnHref: "", size: "1200×630", status: "done", icon: "event" },
      { id: "event-6", file: "event-yaz.png", imgHref: "", btnHref: "", size: "1200×630", status: "done", icon: "event" },
    ],
  };

  function clone(v) {
    return JSON.parse(JSON.stringify(v));
  }

  function mergeItem(base, extra) {
    if (!extra) return base;
    const keep = ["imgHref", "btnHref", "file"];
    keep.forEach((k) => {
      if (extra[k] != null) base[k] = extra[k];
    });
    return base;
  }

  function loadMeta() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(META_KEY) || "{}") || {};
    } catch {
      saved = {};
    }
    const out = clone(defaults);
    if (saved.telegram) Object.assign(out.telegram, saved.telegram);
    if (saved.menu) Object.assign(out.menu, saved.menu);
    ["sponsors", "banners", "popups", "events"].forEach((key) => {
      (saved[key] || []).forEach((item, i) => {
        if (out[key][i]) mergeItem(out[key][i], item);
      });
    });
    Object.keys(out.campaigns).forEach((cat) => {
      ((saved.campaigns || {})[cat] || []).forEach((item, i) => {
        if (out.campaigns[cat][i]) mergeItem(out.campaigns[cat][i], item);
      });
    });
    return out;
  }

  function saveMeta(meta) {
    const slim = {
      menu: meta.menu,
      telegram: meta.telegram,
      sponsors: meta.sponsors.map(({ id, file, imgHref }) => ({ id, file, imgHref })),
      banners: meta.banners.map(({ id, file, imgHref }) => ({ id, file, imgHref })),
      popups: meta.popups.map(({ id, file, imgHref }) => ({ id, file, imgHref })),
      campaigns: {},
      events: meta.events.map(({ id, file, imgHref, btnHref }) => ({ id, file, imgHref, btnHref })),
    };
    Object.keys(meta.campaigns).forEach((cat) => {
      slim.campaigns[cat] = meta.campaigns[cat].map(({ id, file, imgHref, btnHref }) => ({
        id,
        file,
        imgHref,
        btnHref,
      }));
    });
    localStorage.setItem(META_KEY, JSON.stringify(slim));
  }

  function openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(DB_STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function putImage(id, file) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).put(file, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getImage(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readonly");
      const req = tx.objectStore(DB_STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function deleteImage(id) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  const urlCache = {};

  async function imageSrc(id, file) {
    if (urlCache[id]) URL.revokeObjectURL(urlCache[id]);
    const blob = await getImage(id);
    if (blob) {
      urlCache[id] = URL.createObjectURL(blob);
      return urlCache[id];
    }
    return file ? `assets/${file}` : "";
  }

  async function hydrate() {
    const meta = loadMeta();
    const srcs = {};
    const slots = [
      ...meta.sponsors,
      ...meta.banners,
      ...meta.popups,
      ...meta.events,
      ...Object.values(meta.campaigns).flat(),
    ];
    await Promise.all(
      slots.map(async (s) => {
        srcs[s.id] = await imageSrc(s.id, s.file);
      })
    );
    return { meta, srcs };
  }

  return {
    CATS,
    MENUS,
    defaults,
    loadMeta,
    saveMeta,
    putImage,
    getImage,
    deleteImage,
    imageSrc,
    hydrate,
  };
})();
