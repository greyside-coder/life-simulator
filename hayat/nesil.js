// Hayat: Türkiye — sevgili/eş bilgileri, çocukların kendi hayatları ve
// ölümden sonra bir çocukla oyuna devam etme.

// ── Sevgili ve eş ────────────────────────────────────────────
function yeniKisi(st) {
  const cins = st.cinsiyet === "erkek" ? "kadin" : "erkek";
  // Çoğu ilişki akranlar arasında olur ama yaş farkı büyük ilişkiler de var; parası ya da
  // makamı olanlar için büyük yaş farkı daha olası. Aday her zaman en az 18 yaşında.
  const zengin = st.aile.seviye >= 5 || st.para > AYAR.asgariUcret * 200 || (st.is && st.is.maas > AYAR.asgariUcret * 4) || (st.siyaset && st.siyaset.makam !== "uye");
  let yasFark = rnd(-4, 5);
  if (st.yas >= 18 && sans(zengin ? 0.5 : 0.25)) yasFark = (sans(zengin ? 0.7 : 0.5) ? -1 : 1) * rnd(6, 22);
  const yas = Math.max(18, Math.min(85, st.yas + yasFark));
  yasFark = yas - st.yas;
  // Yaşça çok büyük adaylar daha çok varlıklı ailelerden ya da iyi işlerden gelir
  const aile = yasFark >= 10 && sans(0.5) ? sec(AILE_DURUMLARI.filter(a => a.seviye >= 3)) : agirlikliSec(AILE_DURUMLARI);
  let meslek = "Öğrenci", maas = 0;
  if (yas >= 22 || (yas >= 18 && sans(0.5))) {
    if (sans(0.22)) meslek = cins === "kadin" && sans(0.6) ? "Ev hanımı" : "İş arıyor";
    else {
      const uygun = MESLEKLER.filter(m => m.egitim !== "universite" || (yas >= (m.bolum === "tip" ? 25 : 23) && (aile.seviye >= 2 || sans(0.4))));
      const m = sec(uygun);
      meslek = m.ad.replace(" (KPSS)", "");
      maas = AYAR.asgariUcret * m.carpan * st.sehir.maas * rnd(90, 125) / 100;
    }
  }
  const birikim = yas < 18 ? 0 : Math.max(0, aile.destek18 * rnd(30, 150) / 100 + maas * rnd(0, Math.max(0, yas - 22)) * 0.6);
  return { ad: sec(ISIMLER[cins]), soyad: sec(ISIMLER.soyad), cinsiyet: cins, yasFark, iliski: rnd(35, 60), meslek, maas, birikim, aile: aile.id };
}

function kisiAilesi(k) { return AILE_DURUMLARI.find(x => x.id === k.aile) || AILE_DURUMLARI[3]; }

function kisiOzet(st, k) {
  const parca = [`${st.yas + (k.yasFark || 0)} yaşında`, k.meslek || "?"];
  if (k.maas > 0) parca.push(`${tl(st, k.maas)}/ay`);
  if (k.aile) parca.push(`${kisiAilesi(k).ad.toLocaleLowerCase("tr")} bir aileden`);
  if (k.birikim != null) parca.push(`birikimi ${tl(st, k.birikim)}`);
  return parca.join(", ");
}

// Eski kayıtlardaki eksik bilgileri tamamlar
function kisiTamamla(st, k) {
  if (!k) return;
  if (!k.meslek) k.meslek = k.maas > 0 ? "Çalışıyor" : "Çalışmıyor";
  if (!k.aile) k.aile = "memur";
  if (k.birikim == null) k.birikim = 0;
}

// ── Çocuklar ─────────────────────────────────────────────────
function yeniCocuk(ebeveynZeka, dogum, seviye) {
  const cins = sec(["erkek", "kadin"]);
  return {
    ad: sec(ISIMLER[cins]), cinsiyet: cins, dogum,
    zeka: sinirla(Math.round((ebeveynZeka + rnd(20, 80)) / 2 + (seviye >= 3 ? 4 : 0))),
    saglik: rnd(75, 100), egitim: "yok", okul: null, lise: null, bolum: null,
    is: null, maas: 0, kidem: 0, es: null, cocuklar: [], para: 0, askerlik: cins === "erkek" ? "yok" : "muaf", olu: false,
  };
}

function cocukTamamla(c) {
  if (c.zeka == null) Object.assign(c, { zeka: rnd(30, 75), saglik: 90, egitim: "yok", okul: null, lise: null, bolum: null, is: null, maas: 0, kidem: 0, es: null, cocuklar: [], para: 0, askerlik: c.cinsiyet === "erkek" ? "yok" : "muaf", olu: false });
}

function cocukMeslekBul(c) {
  const uygun = MESLEKLER.filter(m => {
    if (m.bolum) return c.bolum === m.bolum;
    if (m.egitim === "meslek") return c.egitim === "meslek";
    return EGITIM_SIRASI[c.egitim] >= EGITIM_SIRASI[m.egitim];
  });
  const alan = uygun.filter(m => m.bolum);
  const m = alan.length && sans(0.8) ? sec(alan) : sec(uygun);
  c.is = m.ad; c.maas = AYAR.asgariUcret * m.carpan * rnd(90, 120) / 100; c.kidem = 0;
}

// Her yıl oyuncunun çocuklarını (ve torunlarını, sessizce) bir yıl yaşatır
function cocukYili() {
  for (const c of s.cocuklar) {
    cocukTamamla(c);
    if (c.olu) continue;
    cocukAdim(c, s.yas - c.dogum, true);
    for (const t of c.cocuklar) { cocukTamamla(t); if (!t.olu) cocukAdim(t, s.yas - c.dogum - t.dogum, false); }
  }
}

// ana: oyuncunun kendi çocuğu mu (günlüğe yazılır, oyuncuyu etkiler) yoksa torun mu
function cocukAdim(c, cy, ana) {
  const log2 = (m, tur) => { if (ana) log(m, tur); };
  const deg2 = (ad, n) => { if (ana) deg(s, ad, n); };
  const para2 = n => { if (ana) para(s, n); };
  {
    if (cy === 1) log2(`${c.ad} ilk adımlarını attı!`, "iyi");
    if (cy === 6) { c.okul = { tur: "ilkokul", ad: "İlkokul", bitis: 10 }; log2(`${c.ad} okula başladı. Önlüğünü sen ütüledin.`); }
    if (cy < 18 && c.okul) c.zeka = sinirla(c.zeka + rnd(0, 1));
    if (cy === 10 && c.okul) { c.egitim = "ilkokul"; c.okul = { tur: "ortaokul", ad: "Ortaokul", bitis: 14 }; }
    if (cy === 14 && c.okul) {
      c.egitim = "ortaokul";
      const puan = c.zeka + rnd(-10, 12);
      const lise = puan >= 85 ? LISELER[0] : puan >= 50 ? LISELER[1] : sans(0.3) ? LISELER[3] : LISELER[2];
      c.lise = lise.id; c.okul = { tur: "lise", ad: lise.ad, bitis: 18 };
      log2(`${c.ad} LGS'den ${sinirla(puan)} aldı ve ${lise.ad}'ne yerleşti.`, lise.id === "fen" ? "iyi" : "");
    }
    if (cy === 18 && c.okul && c.okul.tur === "lise") {
      c.egitim = c.lise === "meslek" ? "meslek" : "lise";
      const lise = LISELER.find(l => l.id === c.lise);
      const puan = sinirla(c.zeka * 4.2 + lise.yksBonus + rnd(-40, 40), 100, 560);
      const bolum = BOLUMLER.filter(b => !b.aof && puan >= b.min)[0];
      if (bolum && (c.lise !== "meslek" || sans(0.5))) {
        c.okul = { tur: "universite", ad: bolum.ad, bitis: 18 + bolum.yil, bolum: bolum.id };
        deg2("mutluluk", 8); log2(`${c.ad} YKS'de ${Math.round(puan)} puan aldı ve ${bolum.ad} bölümünü kazandı! Gururlusun.`, "iyi");
      } else { c.okul = null; cocukMeslekBul(c); log2(`${c.ad} liseyi bitirdi ve ${c.is} olarak çalışmaya başladı.`); }
    }
    if (c.okul && c.okul.tur === "universite" && cy >= c.okul.bitis) {
      c.egitim = "universite"; c.bolum = c.okul.bolum; c.okul = null; cocukMeslekBul(c);
      log2(`${c.ad} üniversiteden mezun oldu ve ${c.is} olarak işe başladı.`, "iyi");
    }
    if (c.cinsiyet === "erkek" && c.askerlik === "yok" && cy >= 20 && !c.okul && sans(0.6)) { c.askerlik = "tamam"; log2(`${c.ad} askerliğini yaptı, tezkeresini aldı.`); }
    if (c.is) {
      c.kidem++; c.maas *= 1 + rnd(-3, 6) / 100 + hukumet(s).politika.maas;
      c.para += c.maas * 12 * rnd(5, 20) / 100;
      if (sans(0.04)) { log2(`${c.ad} işinden çıkarıldı, yeni iş arıyor.`, "kotu"); c.is = null; c.maas = 0; }
    } else if (cy >= 18 && !c.okul && sans(0.5)) { cocukMeslekBul(c); log2(`${c.ad} ${c.is} olarak yeni bir işe girdi.`); }
    if (!c.es && cy >= 23 && cy <= 40 && sans(0.13)) {
      const escins = c.cinsiyet === "erkek" ? "kadin" : "erkek";
      c.es = sec(ISIMLER[escins]); deg2("mutluluk", 8); para2(-40000);
      log2(`${c.ad}, ${c.es} ile evlendi. Düğünde gözyaşlarını tutamadın, takıyı da sen taktın.`, "iyi");
    }
    if (c.es && cy <= 42 && c.cocuklar.length < 3 && sans(c.cocuklar.length ? 0.12 : 0.22)) {
      if (!ana) { c.cocuklar.push(yeniCocuk(c.zeka, cy, s.aile.seviye)); } else {
      const torun = yeniCocuk(c.zeka, cy, s.aile.seviye);
      c.cocuklar.push(torun); deg2("mutluluk", 10);
      log2(`Torunun ${torun.ad} dünyaya geldi! ${c.ad} artık ${c.cinsiyet === "kadin" ? "anne" : "baba"}.`, "iyi"); }
    }
    if (sans(cy < 50 ? 0.0006 : 0.004)) { c.olu = true; deg2("mutluluk", -35); log2(`Evlat acısı... ${c.ad} ${cy} yaşında hayatını kaybetti.`, "kotu"); }
  }
}

function cocukDurum(c, cy) {
  if (c.olu) return "Vefat etti";
  const p = [];
  if (c.okul) p.push(c.okul.tur === "universite" ? `Üniversite (${c.okul.ad})` : c.okul.ad);
  else if (c.is) p.push(c.is);
  else if (cy < 6) p.push("Okul öncesi");
  else if (cy >= 18) p.push("İş arıyor");
  if (c.es) p.push(`${c.es} ile evli`);
  if (c.cocuklar && c.cocuklar.length) p.push(`${c.cocuklar.length} çocuk`);
  return p.join(" · ");
}

// ── Ölümden sonra çocukla devam ──────────────────────────────
function servet(st) { return st.para + yatirimToplam(st) + st.evDegeri; }

function devamEdilebilir(st) { return st.cocuklar.filter(c => !c.olu); }

function cocuklaDevam(i) {
  const ata = s;
  const c = devamEdilebilir(ata)[i];
  if (!c) return;
  const cy = ata.yas - c.dogum;
  const mirascilar = devamEdilebilir(ata).length + (ata.es ? 1 : 0);
  const pay = Math.max(0, servet(ata)) / Math.max(1, mirascilar);
  const net = servet(ata);
  const aileId = net > 10000000 ? "zengin" : (ata.is && ata.is.memur) || ata.diploma === "universite" ? "memur" : ata.is && ata.is.kendi ? "esnaf" : net < 0 ? "yoksul" : "isci";
  const atanin = iyelik(ata.ad);
  const yeni = {
    ad: c.ad, soyad: ata.soyad, cinsiyet: c.cinsiyet, sehir: ata.sehir, aile: AILE_DURUMLARI.find(x => x.id === aileId),
    yas: cy, saglik: sinirla(c.saglik - Math.max(0, cy - 40)), mutluluk: 45, zeka: c.zeka,
    para: c.para + pay, altin: 0, yatirim: {}, endeks: ata.endeks, bolen: ata.bolen, enflasyon: ata.enflasyon,
    okul: c.okul, diploma: c.egitim, lise: c.lise, bolum: c.bolum, calisma: 0, yksTekrar: 0, kpss: false,
    is: c.is ? { ad: c.is, maas: c.maas, kidem: c.kidem, performans: 50, memur: !!(MESLEKLER.find(m => m.ad === c.is) || {}).kpss || ["Doktor", "Polis"].includes(c.is) } : null,
    hizmetYili: c.kidem, emekli: false, emekliMaas: 0,
    konut: cy < 18 || (!c.es && !c.is) ? "aile" : "kira", kira: AYAR.bazKira * ata.sehir.kira, evDegeri: 0, kredi: null, araba: false,
    sevgili: null, es: null, cocuklar: [], eskiEsler: 0,
    askerlik: c.askerlik, askerlikErteleme: 0,
    ebeveynFark: c.dogum, anne: ata.cinsiyet === "kadin" ? false : !!ata.es, baba: ata.cinsiyet === "erkek" ? false : !!ata.es,
    yapilan: {}, tekler: {}, kuyruk: [], log: [], olu: false, olumNedeni: "",
    hukumet: ata.hukumet, emeklilikDuzeltme: ata.emeklilikDuzeltme, faturaCarpani: ata.faturaCarpani, arabaCarpani: ata.arabaCarpani,
    kusak: (ata.kusak || 1) + 1, soy: (ata.soy || []).concat([{ ad: `${ata.ad} ${ata.soyad}`, yillar: `${ata.dogumYili || AYAR.baslangicYili}–${yil(ata)}` }]),
    dogumYili: yil(ata) - cy, ehliyet: false, dil: false, yuksekLisans: false, evcil: null,
  };
  if (yeni.konut === "kira" && ata.konut === "evSahibi" && mirascilar === 1) { yeni.konut = "evSahibi"; yeni.evDegeri = ata.evDegeri; yeni.para -= ata.evDegeri; }
  if (c.es) {
    const k = yeniKisi(yeni); k.ad = c.es; k.iliski = rnd(55, 80); k.yasFark = rnd(-3, 3);
    yeni.es = k;
  }
  yeni.cocuklar = (c.cocuklar || []).map(t => { cocukTamamla(t); return t; });
  s = yeni;
  log(`${atanin} hikâyesi bitti, ${s.kusak}. kuşak başlıyor. Artık ${s.yas} yaşındaki ${s.ad} ${s.soyad} olarak yaşıyorsun.`, "onemli");
  if (pay > 0) log(`${ata.ad} ardında ${tl(s, net)} bıraktı. ${mirascilar > 1 ? `${mirascilar} mirasçı arasında paylaşıldı, sana ${tl(s, pay)} düştü.` : "Hepsi sana kaldı."}`);
  else if (net < 0) log(`${ata.ad} ardında ${tl(s, -net)} borç bıraktı. Mirası reddettin, borçlar sana geçmedi.`);
  if (s.evDegeri > 0) log(`${ata.ad} ile oturduğunuz ev sana kaldı.`);
  if (s.es) log(`Eşin ${s.es.ad}: ${kisiOzet(s, s.es)}.`);
  if (s.cocuklar.length) log(`Çocukların: ${s.cocuklar.map(t => `${t.ad} (${s.yas - t.dogum})`).join(", ")}.`);
  kaydet();
  ekranOyun();
}
