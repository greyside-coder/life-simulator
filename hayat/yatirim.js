// Hayat: Türkiye — yatırım araçları.
// Paralar oyunda 2026 lirası (reel) cinsinden tutulduğu için getiriler de reeldir:
// enflasyonun üstünde kazanırsan servetin büyür, altında kalırsan erir.

const YATIRIM_ARACLARI = [
  { id: "mevduat", ad: "Vadeli mevduat (faiz)", ikon: "🏦", aciklama: "Düşük risk; getiri faiz politikasına bağlı",
    getiri: st => ({ cinar: rnd(2, 8), gok: rnd(-9, -2), marti: rnd(-5, 1) })[st.hukumet] ?? rnd(-3, 3), satis: 1 },
  { id: "altin", ad: "Altın", ikon: "🪙", aciklama: "Kriz zamanlarında değer kazanır", getiri: () => rnd(-12, 22), satis: 0.98 },
  { id: "doviz", ad: "Dolar / Euro", ikon: "💵", aciklama: "Kur şoklarında kazandırır", getiri: st => rnd(-10, 16) + (st.hukumet === "gok" ? 4 : 0), satis: 0.99 },
  { id: "borsa", ad: "Borsa İstanbul hisseleri", ikon: "📈", aciklama: "Uzun vadede iyi ama yıllık dalgalanması sert", getiri: st => rnd(-35, 45) + (st.hukumet === "gok" ? 5 : 0), satis: 0.995 },
  { id: "kripto", ad: "Kripto para", ikon: "₿", aciklama: "Çok yüksek risk: ikiye katlanabilir ya da sıfırlanabilir",
    getiri: () => sans(0.06) ? -90 : rnd(-60, 110), satis: 0.97 },
  { id: "arsa", ad: "Arsa", ikon: "🌾", aciklama: "Yavaş ama istikrarlı; satarken komisyon var", getiri: () => rnd(-4, 14), satis: 0.93 },
];

const aracBul = id => YATIRIM_ARACLARI.find(a => a.id === id);

function yatirimHazirla(st) {
  if (!st.yatirim) st.yatirim = {};
  for (const a of YATIRIM_ARACLARI) st.yatirim[a.id] = st.yatirim[a.id] || 0;
  // Eski kayıtlardaki altın
  if (st.altin) { st.yatirim.altin += st.altin; st.altin = 0; }
}

function yatirimToplam(st) {
  if (!st.yatirim) return st.altin || 0;
  return Object.values(st.yatirim).reduce((t, x) => t + x, 0) + (st.altin || 0);
}

// Her yıl çağrılır
function yatirimYili(st) {
  yatirimHazirla(st);
  const parca = [];
  st.faizGeliri = 0;
  for (const a of YATIRIM_ARACLARI) {
    const v = st.yatirim[a.id];
    if (v <= 0) continue;
    const g = a.getiri(st);
    if (a.id === "mevduat" && st.faizCek) {
      // Faiz her ay hesaba geçer; anapara aynı kalır ama enflasyonla reel olarak erir
      const nominal = Math.max(0.01, st.enflasyon + g / 100);
      st.faizGeliri = v * nominal / 12;
      st.yatirim.mevduat = v / (1 + st.enflasyon);
      parca.push(`mevduat faizi yıllık %${Math.round(nominal * 100)}, ayda ${tl(st, st.faizGeliri)} faiz geliri`);
      continue;
    }
    st.yatirim[a.id] = v * (1 + g / 100);
    parca.push(`${a.ad.split(" (")[0]} ${g >= 0 ? "+" : "-"}%${Math.abs(g)}`);
  }
  if (parca.length) log(`Yatırımlarının bu yılki getirisi (enflasyon düşülmüş): ${parca.join(", ")}.`, "yatirim");
}

// Borç batağında önce yatırımlar bozulur
function yatirimlariBoz(st) {
  yatirimHazirla(st);
  let top = 0;
  for (const a of YATIRIM_ARACLARI) { top += st.yatirim[a.id] * a.satis; st.yatirim[a.id] = 0; }
  st.para += top;
  return top;
}

function yatirimKarari() {
  yatirimHazirla(s);
  const sat = YATIRIM_ARACLARI.filter(a => s.yatirim[a.id] > 0);
  return {
    baslik: "Yatırım 💼",
    metin: `Nakit: ${tl(s, s.para)} · Yıllık enflasyon: %${Math.round(s.enflasyon * 100)}. Nakit TL her yıl erir; ne yapmak istersin?`,
    secenekler: (s.para > 1000 ? YATIRIM_ARACLARI.map(a => ({
      t: `${a.ikon} ${a.ad} al · ${a.aciklama}${s.yatirim[a.id] > 0 ? ` (elinde ${tl(s, s.yatirim[a.id])})` : ""}`,
      f: () => { s.kuyruk.unshift({ ozel: "yatirimMiktar", arac: a.id }); },
    })) : []).concat(sat.map(a => ({
      t: `💱 ${a.ad} sat (${tl(s, s.yatirim[a.id] * a.satis)})`,
      f: () => { const m = s.yatirim[a.id] * a.satis; s.yatirim[a.id] = 0; para(s, m); return `${a.ad} pozisyonunu ${tl(s, m)} karşılığında bozdun.`; },
    }))).concat(s.yatirim.mevduat > 0 ? [{
      t: s.faizCek ? "🔁 Faizi çekmeyi bırak, anaparaya eklensin" : "💸 Faizi her ay maaş gibi çek (aylık gelir)",
      f: () => { s.faizCek = !s.faizCek; return s.faizCek ? "Bankaya talimat verdin: mevduat faizin her ay hesabına aylık gelir olarak yatacak." : "Faiz artık anaparaya ekleniyor."; },
    }] : []).concat([{ t: "Vazgeç", f: () => "" }]),
  };
}

function yatirimMiktarKarari(k) {
  const a = aracBul(k.arac);
  const al = oran => () => {
    const m = Math.max(0, s.para) * oran;
    para(s, -m); s.yatirim[a.id] += m;
    return `${tl(s, m)} ile ${a.ad.toLocaleLowerCase("tr")} aldın.`;
  };
  return { baslik: a.ad, metin: `Nakit paranın ne kadarını yatırmak istersin? (${tl(s, s.para)})`, secenekler: [
    { t: `%25 (${tl(s, s.para * 0.25)})`, f: al(0.25) },
    { t: `%50 (${tl(s, s.para * 0.5)})`, f: al(0.5) },
    { t: `Tamamı (${tl(s, s.para)})`, f: al(1) },
    { t: "Vazgeç", f: () => "" },
  ] };
}
