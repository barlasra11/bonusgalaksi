(function () {
  const S = window.BG_STORE;
  const $ = (s, r = document) => r.querySelector(s);

  let meta = S.loadMeta();
  let page = "home";
  const srcs = {};

  const NAV = [
    { id: "menu", label: "Menü", icon: "tune", desc: "Her sekmeyi ayrı ayrı aktif veya pasif yap. Pasif olanlar sitede gizlenir; menü ortada orantılı kalır." },
    { id: "home", label: "Ana Sayfa", icon: "stars", desc: "Sponsor logoları (400×200) ve üst bannerlar." },
    { id: "popup", label: "Popup", icon: "web_asset", desc: "Girişte çıkan kare afişler." },
    { id: "telegram", label: "Telegram", icon: "send", desc: "Ana sayfadaki kanal butonlarının linkleri." },
    ...S.CATS.map(([id, label]) => ({
      id,
      label,
      icon: "image",
      desc: `${label} sayfası — 1080×1080 görseller, görsel ve Bonus Al linki.`,
    })),
    { id: "etkinlik", label: "Etkinlikler", icon: "event", desc: "Etkinlik kapakları ve Katıl buton linkleri." },
  ];

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-on"), 2000);
  }

  function markSaved(busy) {
    const el = $("#save-state");
    el.textContent = busy ? "Kaydediliyor…" : "Kayıtlı";
    el.classList.toggle("is-busy", !!busy);
  }

  function persist() {
    markSaved(true);
    S.saveMeta(meta);
    markSaved(false);
  }

  function ph(file, size) {
    return `<div class="ph"><b>${file}</b><small>${size} · ${file}</small></div>`;
  }

  function previewClass(size) {
    if (size === "400×200") return "is-sponsor";
    if (size === "1024×100") return "is-banner";
    if (size === "1200×630") return "is-event";
    if (size === "1000×1000" || size === "1080×1080") return "is-square is-popup";
    return "is-square";
  }

  function slotCard(slot, opts) {
    const src = srcs[slot.id] || `assets/${slot.file}`;
    const showBtn = opts && opts.button;
    return `<article class="admin-slot glass">
      <div class="admin-preview ${previewClass(slot.size)}">
        <img src="${src}" alt="" onerror="this.classList.add('is-off')">
        ${ph(slot.file, slot.size)}
        <label class="admin-upload">
          <span class="material-symbols-outlined" style="font-size:18px">upload</span>
          Görsel seç
          <input type="file" accept="image/*" data-upload="${slot.id}">
        </label>
        <button class="admin-clear" type="button" data-clear="${slot.id}">Kaldır</button>
      </div>
      <div class="admin-fields">
        <p class="admin-hint">Üret: ${slot.size}</p>
        <label>Görsel linki</label>
        <input type="url" placeholder="https://" data-id="${slot.id}" data-field="imgHref" value="${slot.imgHref || ""}">
        ${
          showBtn
            ? `<label>Buton linki</label>
        <input type="url" placeholder="https://" data-id="${slot.id}" data-field="btnHref" value="${slot.btnHref || ""}">`
            : ""
        }
      </div>
    </article>`;
  }

  function findSlot(id) {
    const lists = [meta.sponsors, meta.banners, meta.popups, meta.events, ...Object.values(meta.campaigns)];
    for (const list of lists) {
      const hit = list.find((s) => s.id === id);
      if (hit) return hit;
    }
    return null;
  }

  function renderNav() {
    $("#admin-nav").innerHTML = NAV.map(
      (n) => `<button type="button" data-admin-page="${n.id}" class="${n.id === page ? "is-active" : ""}">
        <span class="material-symbols-outlined">${n.icon}</span>${n.label}
      </button>`
    ).join("");
  }

  function menuSwitch(menuId) {
    if (!menuId) return "";
    const on = meta.menu[menuId] !== false;
    return `<div class="menu-switch glass">
      <span>Sitede bu alan</span>
      <div class="pair">
        <button type="button" data-menu-id="${menuId}" data-menu-on="1" class="${on ? "is-on" : ""}">Aktif</button>
        <button type="button" data-menu-id="${menuId}" data-menu-on="0" class="${on ? "" : "is-off"}">Pasif</button>
      </div>
    </div>`;
  }

  function menuPageHtml() {
    return `<div class="menu-list">${S.MENUS.map((m) => {
      const on = meta.menu[m.id] !== false;
      return `<article class="menu-row glass ${on ? "" : "is-passive"}">
        <div>
          <h3>${m.label}</h3>
          <p>${on ? "Sitede görünüyor" : "Sitede gizli"}</p>
        </div>
        <div class="pair">
          <button type="button" data-menu-id="${m.id}" data-menu-on="1" class="${on ? "is-on" : ""}">Aktif</button>
          <button type="button" data-menu-id="${m.id}" data-menu-on="0" class="${on ? "" : "is-off"}">Pasif</button>
        </div>
      </article>`;
    }).join("")}</div>`;
  }

  function render() {
    const info = NAV.find((n) => n.id === page);
    $("#admin-title").textContent = info.label;
    $("#admin-desc").textContent = info.desc;

    let html = "";
    if (page === "menu") {
      html = menuPageHtml();
    } else if (page === "home") {
      html += menuSwitch("sponsorlar");
      html += `<h2 class="section-title">Ana Sponsorlar</h2><div class="admin-grid">`;
      html += meta.sponsors.map((s) => slotCard(s, { button: false })).join("");
      html += `</div><h2 class="section-title">Bannerlar</h2><div class="admin-grid">`;
      html += meta.banners.map((s) => slotCard(s, { button: false })).join("");
      html += `</div>`;
    } else if (page === "popup") {
      html = `<div class="admin-grid">${meta.popups.map((s) => slotCard(s, { button: false })).join("")}</div>`;
    } else if (page === "telegram") {
      const labels = { ana: "Ana Kanal", sohbet: "Sohbet", oran: "Özel Oran", etkinlik: "Etkinlik" };
      html = `<div class="admin-tg"><div class="form-card glass">${Object.keys(meta.telegram)
        .map(
          (k) => `<label>${labels[k]}</label>
        <input type="url" data-tg="${k}" value="${meta.telegram[k] || ""}" placeholder="https://t.me/">`
        )
        .join("")}</div></div>`;
    } else if (page === "etkinlik") {
      html = menuSwitch("etkinlik") + `<div class="admin-grid">${meta.events.map((s) => slotCard(s, { button: true })).join("")}</div>`;
    } else if (meta.campaigns[page]) {
      html = menuSwitch(page) + `<div class="admin-grid">${meta.campaigns[page].map((s) => slotCard(s, { button: true })).join("")}</div>`;
    }
    $("#admin-view").innerHTML = html;
  }

  async function refreshSrc(id) {
    const slot = findSlot(id);
    srcs[id] = await S.imageSrc(id, slot && slot.file);
  }

  async function boot() {
    const hydrated = await S.hydrate();
    meta = hydrated.meta;
    if (!meta.menu) meta.menu = { ...S.defaults.menu };
    Object.assign(srcs, hydrated.srcs);
    renderNav();
    render();
  }

  document.body.addEventListener("click", (e) => {
    const toggle = e.target.closest("[data-menu-id]");
    if (toggle) {
      const id = toggle.dataset.menuId;
      const on = toggle.dataset.menuOn === "1";
      const active = S.MENUS.filter((m) => meta.menu[m.id] !== false).length;
      if (!on && meta.menu[id] !== false && active <= 1) {
        toast("En az bir menü açık kalmalı.");
        return;
      }
      meta.menu[id] = on;
      persist();
      render();
      toast(on ? "Aktif edildi." : "Pasif edildi.");
      return;
    }
    const nav = e.target.closest("[data-admin-page]");
    if (nav) {
      page = nav.dataset.adminPage;
      renderNav();
      render();
      return;
    }
    const clear = e.target.closest("[data-clear]");
    if (clear) {
      const id = clear.dataset.clear;
      S.deleteImage(id).then(async () => {
        await refreshSrc(id);
        persist();
        render();
        toast("Görsel kaldırıldı.");
      });
    }
  });

  document.body.addEventListener("change", async (e) => {
    const upload = e.target.closest("[data-upload]");
    if (!upload) return;
    const file = upload.files && upload.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return toast("Sadece görsel yükle.");
    await S.putImage(upload.dataset.upload, file);
    await refreshSrc(upload.dataset.upload);
    persist();
    render();
    toast("Görsel kaydedildi.");
  });

  document.body.addEventListener("input", (e) => {
    const tg = e.target.closest("[data-tg]");
    if (tg) {
      meta.telegram[tg.dataset.tg] = tg.value.trim();
      persist();
      return;
    }
    const field = e.target.closest("[data-field]");
    if (!field) return;
    const slot = findSlot(field.dataset.id);
    if (!slot) return;
    slot[field.dataset.field] = field.value.trim();
    persist();
  });

  boot();
})();
