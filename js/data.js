window.VB_DATA = {
  brand: "BonusGalaksi",
  year: 2026,
  telegram: {
    ana: { href: "https://t.me/", label: "Ana Kanal" },
    sohbet: { href: "https://t.me/", label: "Sohbet" },
    oran: { href: "https://t.me/", label: "Özel Oran" },
    etkinlik: { href: "https://t.me/", label: "Etkinlik" },
  },
  menus: [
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
  ],
  banners: [
    { file: "banner-1.png", href: "#sponsor-1" },
    { file: "banner-2.png", href: "#sponsor-2" },
  ],
  popups: [
    { file: "popup-1.png", href: "#sponsor-1", label: "Popup 1" },
    { file: "popup-2.png", href: "#sponsor-2", label: "Popup 2" },
  ],
  sites: [
    {
      id: "sponsor-1",
      file: "logo-sponsor-1.png",
      cats: ["deneme", "yatirim", "kayip", "hosgeldin", "ozel", "risksiz", "dogumgunu", "cark", "cekilis", "bilet", "spor"],
    },
    {
      id: "sponsor-2",
      file: "logo-sponsor-2.png",
      cats: ["deneme", "yatirim", "kayip", "hosgeldin", "ozel", "risksiz", "dogumgunu", "cark", "cekilis", "bilet", "spor"],
    },
  ],
  campaigns: {
    deneme: "campaign-deneme.png",
    hosgeldin: "campaign-hosgeldin.png",
    kayip: "campaign-kayip.png",
    yatirim: "campaign-yatirim.png",
    ozel: "campaign-ozel.png",
    risksiz: "campaign-risksiz.png",
    dogumgunu: "campaign-dogumgunu.png",
    cark: "campaign-cark.png",
    cekilis: "campaign-cekilis.png",
    bilet: "campaign-bilet.png",
    spor: "campaign-spor.png",
  },
  offers: {
    deneme: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    yatirim: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    kayip: [
      { siteId: "sponsor-1", loss: "daily" },
      { siteId: "sponsor-2", loss: "weekly" },
    ],
    hosgeldin: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    ozel: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    risksiz: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    dogumgunu: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    cark: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    cekilis: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    bilet: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
    spor: [{ siteId: "sponsor-1" }, { siteId: "sponsor-2" }],
  },
  events: [
    { status: "live", file: "event-tombala.png", featured: true },
    { status: "live", file: "event-spor.png" },
    { status: "upcoming", file: "event-cark.png", icon: "event" },
    { status: "upcoming", file: "event-bilet.png", icon: "event" },
    { status: "done", file: "event-mega.png", icon: "event" },
    { status: "done", file: "event-yaz.png", icon: "event" },
  ],
  sizes: {
    logo: "1736×450",
    banner: "1024×100",
    popup: "1000×1000",
    brand: "400×200",
    campaign: "1080×1080",
    event: "1200×630",
  },
  legal: {
    terms: {
      title: "Kullanım Koşulları",
      body: `<p>BonusGalaksi, üçüncü taraf markaların kampanyalarını listeleyen bir yönlendirme platformudur. Sitede yer alan bonuslar ilgili operatörler tarafından sağlanır.</p>
      <p>18 yaşından küçüklerin platformu kullanması yasaktır. Kumar bağımlılığı riski taşır; lütfen sorumlu oynayın.</p>
      <p>Hesap oluştururken verdiğiniz bilgilerin doğru olması gerekir. BonusGalaksi, kampanya şartlarını değiştirme veya listeyi güncelleme hakkını saklı tutar.</p>`,
    },
    privacy: {
      title: "Gizlilik Politikası",
      body: `<p>Topladığımız veriler hesap oluşturma, form gönderimi ve site deneyimini iyileştirmek için kullanılır.</p>
      <p>Çerezler oturum, tercih ve analitik amaçlı tutulabilir. Verileriniz üçüncü taraf bahis operatörleriyle, sizin yönlendirmeniz dışında paylaşılmaz.</p>`,
    },
    cookies: {
      title: "Çerez Politikası",
      body: `<p>Zorunlu çerezler giriş oturumu ve güvenlik için kullanılır. Tercih çerezleri popup gösterimini hatırlar.</p>
      <p>Analitik çerezler isteğe bağlıdır. Tarayıcı ayarlarınızdan çerezleri silebilirsiniz.</p>`,
    },
  },
};
