(function () {
  const D = window.VB_DATA;
  const S = window.BG_STORE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const state = {
    page: "sponsorlar",
    user: JSON.parse(localStorage.getItem("vb_user") || "null"),
    lossFilter: "all",
    authMode: "login",
    meta: S.loadMeta(),
    srcs: {},
  };

  const pages = {
    sponsorlar: $("#page-sponsorlar"),
    category: $("#page-category"),
    etkinlik: $("#page-events"),
    aff: $("#page-aff"),
    tombala: $("#page-tombala"),
  };

  const categoryMeta = {
    deneme: { title: "Deneme Bonusları", desc: "Düşük yatırımlı veya kayıtsız deneme kampanyaları. Galaksiyi risksiz dene." },
    yatirim: { title: "Yatırım Bonusları", desc: "Her yatırıma ekstra bakiye. Yüksek kontrastlı, net şartlı paketler." },
    kayip: { title: "Kayıp Bonusları", desc: "Şansınız yaver gitmediğinde galaksinin koruması altındasınız. Kayıplarınızı telafi edecek geri ödeme kampanyalarını keşfedin." },
    hosgeldin: { title: "Hoşgeldin Bonusları", desc: "İlk üyelik ve ilk yatırım paketleri. Galaksiye giriş biletin." },
    ozel: { title: "Özel Bonuslar", desc: "BonusGalaksi üyelerine kilitli fırsatlar ve gizli kodlar." },
    risksiz: { title: "Risksiz Bahis", desc: "İlk bahiste riski azaltan iade kampanyaları." },
    dogumgunu: { title: "Doğum Günü", desc: "Doğum gününe özel nakit, freespin ve çark hakları." },
    cark: { title: "Çark Bonusları", desc: "Çevir, galaktik dilimi yakala. Freespin ve nakit düşer." },
    cekilis: { title: "Çekiliş", desc: "Bilet biriktir, canlı çekilişte nakit ve fiziksel ödül kazan." },
    bilet: { title: "Bilet Etkinliği", desc: "Tombala ve turnuva gecelerine giriş bileti kazandıran kampanyalar." },
    spor: { title: "Spor Tahmin", desc: "Tahmin ligi, oran boost ve kupon yarışları." },
  };

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-on"), 2400);
  }

  function esc(s) {
    return String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  }

  function ph(file, size, label) {
    return `<div class="ph"><b>${label || file}</b><small>${size} · ${file}</small></div>`;
  }

  function srcOf(slot) {
    return state.srcs[slot.id] || `assets/${slot.file}`;
  }

  function imgTag(slot) {
    return `<img class="slot-img" src="${esc(srcOf(slot))}" alt="" onerror="this.classList.add('is-off')">`;
  }

  function openLink(url) {
    if (!url) {
      toast("Bu öğeye admin panelden link ekle.");
      return;
    }
    window.open(url, "_blank", "noopener");
  }

  function isMenuOn(id) {
    if (!state.meta.menu) return true;
    return state.meta.menu[id] !== false;
  }

  function enabledMenus() {
    return D.menus.filter((m) => isMenuOn(m.id));
  }

  function renderNav() {
    const items = enabledMenus();
    $("#nav").innerHTML = items
      .map((m) => `<button class="nav-btn ${m.id === state.page ? "is-active" : ""}" data-page="${m.id}" type="button">${m.label}</button>`)
      .join("");
  }

  function renderSponsors() {
    $("#sponsor-grid").innerHTML = state.meta.sponsors
      .map(
        (s) => `<article class="sponsor-card glass glow-hover" data-link="${esc(s.imgHref)}">
      ${imgTag(s)}
      ${ph(s.file, s.size || D.sizes.brand)}
    </article>`
      )
      .join("");
  }

  function renderBanners() {
    $("#banner-grid").innerHTML = state.meta.banners
      .map(
        (b) => `<div class="banner-slot glass" data-link="${esc(b.imgHref)}">
      ${imgTag(b)}
      ${ph(b.file, b.size || D.sizes.banner)}
    </div>`
      )
      .join("");
  }

  function renderPopup() {
    $("#popup-grid").innerHTML = state.meta.popups
      .map(
        (p) => `<button class="popup-item" data-link="${esc(p.imgHref)}" type="button">
      ${imgTag(p)}
      ${ph(p.file, p.size || D.sizes.popup, p.file)}
    </button>`
      )
      .join("");
  }

  function campCard(offer) {
    return `<article class="camp-card glass">
      <div class="camp-visual" data-link="${esc(offer.imgHref)}">
        ${imgTag(offer)}
        ${ph(offer.file, offer.size || D.sizes.campaign)}
      </div>
      <div class="camp-body">
        <button class="btn-fill" type="button" data-link="${esc(offer.btnHref)}">Bonus Al <span class="material-symbols-outlined">arrow_forward</span></button>
      </div>
    </article>`;
  }

  function renderCategory(cat) {
    const meta = categoryMeta[cat];
    $("#cat-title").textContent = meta.title;
    $("#cat-desc").textContent = meta.desc;
    const wrap = $("#loss-filters");
    if (cat === "kayip") {
      wrap.hidden = false;
      wrap.innerHTML = ["Tümü", "Günlük", "Haftalık"]
        .map((label, i) => {
          const id = ["all", "daily", "weekly"][i];
          return `<button class="filter-btn ${state.lossFilter === id ? "is-active" : ""}" data-filter="${id}" type="button">${label}</button>`;
        })
        .join("");
    } else wrap.hidden = true;

    const grid = $("#cat-grid");
    grid.className = "campaign-grid";

    let list = state.meta.campaigns[cat] || [];
    if (cat === "kayip" && state.lossFilter !== "all") {
      list = list.filter((o) => o.loss === state.lossFilter);
    }
    grid.innerHTML = list.length
      ? list.map((o) => campCard(o)).join("")
      : `<p class="empty">Bu kategoride henüz kampanya yok.</p>`;
  }

  function renderEvents() {
    const list = state.meta.events;
    const featured = list.find((e) => e.featured) || list.find((e) => e.status === "live");
    const liveRest = list.filter((e) => e.status === "live" && e !== featured);
    const upcoming = list.filter((e) => e.status === "upcoming" || e.status === "done");

    const hero = featured
      ? `<article class="event-hero glass">
      <div class="event-cover" data-link="${esc(featured.imgHref)}">
        ${imgTag(featured)}
        ${ph(featured.file, featured.size || D.sizes.event)}
      </div>
      <div class="pad">
        <button class="btn btn-primary" type="button" data-link="${esc(featured.btnHref)}">Katıl</button>
      </div>
    </article>`
      : "";

    const extraLive = liveRest
      .map(
        (e) => `<article class="event-hero glass" style="margin-top:16px">
      <div class="event-cover" style="height:168px" data-link="${esc(e.imgHref)}">
        ${imgTag(e)}
        ${ph(e.file, e.size || D.sizes.event)}
      </div>
      <div class="pad" style="margin-top:-32px">
        <button class="btn btn-primary" type="button" data-link="${esc(e.btnHref)}">Katıl</button>
      </div>
    </article>`
      )
      .join("");

    $("#events-live").innerHTML = hero + extraLive;
    $("#events-done").innerHTML = upcoming
      .map((e) => {
        const muted = e.status === "done" ? " muted-block" : "";
        return `<div class="event-row${muted}">
        <div class="event-row-left" data-link="${esc(e.imgHref)}">
          <div class="event-ico"><span class="material-symbols-outlined">${e.icon || "event"}</span></div>
          <div class="event-ph">${imgTag(e)}${ph(e.file, e.size || D.sizes.event)}</div>
        </div>
        <button class="btn btn-soft" type="button" data-link="${esc(e.btnHref)}">Katıl</button>
      </div>`;
      })
      .join("");
  }

  function buildTombala() {
    const nums = [];
    while (nums.length < 25) {
      const n = 1 + Math.floor(Math.random() * 90);
      if (!nums.includes(n)) nums.push(n);
    }
    $("#tombala-grid").innerHTML = nums
      .map((n, i) => {
        if (i === 12) {
          return `<button class="bingo-cell star" type="button" aria-label="Joker">
            <span class="material-symbols-outlined ms-fill">star</span>
          </button>`;
        }
        return `<button class="bingo-cell" type="button">${String(n).padStart(2, "0")}</button>`;
      })
      .join("");
  }

  function placeTombalaBoard(id) {
    const board = $("#tombala-board");
    if (!board) return;
    if (id === "etkinlik") $("#events-bingo-slot").appendChild(board);
    else $("#tombala-slot").appendChild(board);
  }

  function closeNav() {
    $("#nav-wrap").classList.remove("is-open");
    $("#nav-backdrop").classList.remove("is-on");
  }

  function setPage(id) {
    if (!isMenuOn(id)) {
      const first = enabledMenus()[0];
      id = first ? first.id : "sponsorlar";
    }
    state.page = id;
    $$(".page").forEach((p) => p.classList.remove("is-on"));
    renderNav();
    $$(".nav-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.page === id));
    $("#home-hero").classList.toggle("is-off", id !== "sponsorlar");
    const tombalaWidget = $(".tombala-widget");
    if (tombalaWidget) tombalaWidget.hidden = !isMenuOn("tombala");

    if (id === "sponsorlar") pages.sponsorlar.classList.add("is-on");
    else if (id === "aff") {
      syncAffAuth();
      pages.aff.classList.add("is-on");
    } else if (id === "etkinlik") {
      renderEvents();
      placeTombalaBoard(id);
      pages.etkinlik.classList.add("is-on");
    } else if (id === "tombala") {
      placeTombalaBoard(id);
      pages.tombala.classList.add("is-on");
    } else {
      renderCategory(id);
      pages.category.classList.add("is-on");
    }
    closeNav();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openOverlay(sel) {
    $(sel).classList.add("is-on");
  }
  function closeOverlay(sel) {
    $(sel).classList.remove("is-on");
  }

  function applyAuthMode(mode, root) {
    state.authMode = mode;
    const title = root.querySelector("[data-auth-title]");
    const submit = root.querySelector("[data-auth-submit]");
    const nameWrap = root.querySelector("[data-auth-name-wrap]");
    if (title) title.textContent = mode === "login" ? "Giriş" : "Kayıt";
    if (submit) submit.textContent = mode === "login" ? "Giriş" : "Hesap Oluştur";
    if (nameWrap) nameWrap.style.display = mode === "register" ? "block" : "none";
    root.querySelectorAll(".auth-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.mode === mode));
  }

  function openAuth(mode) {
    applyAuthMode(mode, $("#auth-overlay"));
    openOverlay("#auth-overlay");
  }

  function syncAffAuth() {
    applyAuthMode(state.authMode, $("#aff-auth-card"));
  }

  function updateAuthUi() {
    $$("[data-auth='login']").forEach((b) => {
      b.textContent = state.user ? state.user.name : "Giriş";
    });
    $$("[data-auth='register']").forEach((b) => {
      b.style.display = state.user ? "none" : "";
    });
  }

  function submitAuth(form) {
    const email = form.querySelector("[name='email']").value.trim();
    const pass = form.querySelector("[name='password']").value.trim();
    const nameEl = form.querySelector("[name='name']");
    const name = (nameEl && nameEl.value.trim()) || email.split("@")[0];
    if (!email || !pass) return toast("E-posta ve şifre gerekli.");
    state.user = { name, email };
    localStorage.setItem("vb_user", JSON.stringify(state.user));
    updateAuthUi();
    closeOverlay("#auth-overlay");
    toast(state.authMode === "login" ? "Giriş başarılı." : "Kayıt tamamlandı.");
  }

  function applyTelegram() {
    $$("[data-tg]").forEach((a) => {
      const key = a.dataset.tg;
      if (state.meta.telegram[key]) a.href = state.meta.telegram[key];
    });
  }

  document.body.addEventListener("click", (e) => {
    const cell = e.target.closest(".bingo-cell:not(.star)");
    if (cell) {
      cell.classList.toggle("is-hit");
      return;
    }
    const tab = e.target.closest("[data-page]");
    if (tab) {
      e.preventDefault();
      setPage(tab.dataset.page);
      return;
    }
    const linkEl = e.target.closest("[data-link]");
    if (linkEl) {
      e.preventDefault();
      openLink(linkEl.getAttribute("data-link"));
      closeOverlay("#popup-overlay");
      return;
    }
    const auth = e.target.closest("[data-auth]");
    if (auth) {
      if (state.user && auth.dataset.auth === "login") {
        if (confirm("Çıkış yapılsın mı?")) {
          state.user = null;
          localStorage.removeItem("vb_user");
          updateAuthUi();
          toast("Çıkış yapıldı.");
        }
        return;
      }
      openAuth(auth.dataset.auth);
      return;
    }
    const legal = e.target.closest("[data-legal]");
    if (legal) {
      e.preventDefault();
      $("#legal-title").textContent = D.legal[legal.dataset.legal].title;
      $("#legal-body").innerHTML = D.legal[legal.dataset.legal].body;
      openOverlay("#legal-overlay");
      return;
    }
    const filter = e.target.closest("[data-filter]");
    if (filter) {
      state.lossFilter = filter.dataset.filter;
      renderCategory("kayip");
      return;
    }
    const authTab = e.target.closest(".auth-tab");
    if (authTab) {
      const root = authTab.closest("#auth-overlay, #aff-auth-card");
      applyAuthMode(authTab.dataset.mode, root);
      return;
    }
    if (e.target.closest("[data-close='popup']") || e.target.id === "popup-overlay") closeOverlay("#popup-overlay");
    if (e.target.closest("[data-close='auth']") || e.target.id === "auth-overlay") closeOverlay("#auth-overlay");
    if (e.target.closest("[data-close='legal']") || e.target.id === "legal-overlay") closeOverlay("#legal-overlay");
    if (e.target.closest("#open-menu")) {
      $("#nav-wrap").classList.toggle("is-open");
      $("#nav-backdrop").classList.toggle("is-on");
    }
    if (e.target.closest("#nav-backdrop")) closeNav();
  });

  $("#auth-form").addEventListener("submit", (e) => {
    e.preventDefault();
    submitAuth(e.target);
  });
  $("#aff-auth-form").addEventListener("submit", (e) => {
    e.preventDefault();
    submitAuth(e.target);
  });
  $("#aff-form").addEventListener("submit", (e) => {
    e.preventDefault();
    toast("Aff geçiş talebin alındı.");
    e.target.reset();
  });
  $("#tombala-draw").addEventListener("click", () => {
    const cells = $$(".bingo-cell:not(.star):not(.is-hit)");
    if (!cells.length) return toast("Kart doldu.");
    cells[Math.floor(Math.random() * cells.length)].classList.add("is-hit");
  });
  $("#tombala-reset").addEventListener("click", buildTombala);
  $$("[data-auth-telegram]").forEach((b) =>
    b.addEventListener("click", () => toast("Telegram girişini sonra bağlarız."))
  );

  const yearEl = $("#copy-year");
  if (yearEl) yearEl.textContent = D.year;

  S.hydrate().then(({ meta, srcs }) => {
    state.meta = meta;
    state.srcs = srcs;
    applyTelegram();
    renderBanners();
    renderSponsors();
    renderPopup();
    renderEvents();
    buildTombala();
    updateAuthUi();
    setPage(state.page);
    if (!sessionStorage.getItem("vb_popup")) {
      openOverlay("#popup-overlay");
      sessionStorage.setItem("vb_popup", "1");
    }
  });
})();
