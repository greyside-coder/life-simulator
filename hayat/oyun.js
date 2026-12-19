// Hayat: Türkiye — oyun motoru ve arayüz.

const KAYIT_ANAHTARI = "hayat-turkiye-kayit-v1";
let s = null; // oyunun durumu

// ── Yardımcılar ──────────────────────────────────────────────
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const sans = p => Math.random() < p;
const sec = dizi => dizi[Math.floor(Math.random() * dizi.length)];
const sinirla = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
function deg(st, ad, n) { st[ad] = sinirla(Math.round(st[ad] + n)); }
function para(st, n) { st.para += n; }
function agirlikliSec(dizi) {
  const top = dizi.reduce((t, x) => t + x.agirlik, 0);
  let r = Math.random() * top;
  for (const x of dizi) { r -= x.agirlik; if (r <= 0) return x; }
  return dizi[0];
}
function tl(st, n) {
  const v = n * st.endeks / st.bolen;
  const a = Math.abs(v);
  const isaret = v < 0 ? "-" : "";
  if (a >= 1e9) return `${isaret}${(a / 1e9).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} milyar ₺`;
  if (a >= 1e6) return `${isaret}${(a / 1e6).toLocaleString("tr-TR", { maximumFractionDigits: 1 })} milyon ₺`;
  return `${isaret}${Math.round(a).toLocaleString("tr-TR")} ₺`;
}
// Türkçe ünlü uyumuyla yer ekleri: bulunma("İzmir") → "İzmir'de", yonelme("Bursa") → "Bursa'ya"
function sonUnlu(ad) { const u = ad.toLocaleLowerCase("tr").match(/[aıoueiöü]/g); return u ? u[u.length - 1] : "e"; }
const kalin = ad => "aıou".includes(sonUnlu(ad));
function bulunma(ad) { const sert = "fstkçşhp".includes(ad.slice(-1).toLocaleLowerCase("tr")); return `${ad}'${sert ? "t" : "d"}${kalin(ad) ? "a" : "e"}`; }
function iyelik(ad) {
  const u = { a: "ı", ı: "ı", e: "i", i: "i", o: "u", u: "u", ö: "ü", ü: "ü" }[sonUnlu(ad)];
  return "aıoueiöü".includes(ad.slice(-1).toLocaleLowerCase("tr")) ? `${ad}'n${u}n` : `${ad}'${u}n`;
}
function yonelme(ad) { const unlu = "aıoueiöü".includes(ad.slice(-1).toLocaleLowerCase("tr")); return `${ad}'${unlu ? "y" : ""}${kalin(ad) ? "a" : "e"}`; }
const kadinMi = st => st.cinsiyet === "kadin";
const yil = st => (st.dogumYili || AYAR.baslangicYili) + st.yas;


function log(metin, tur = "") { s.log.push({ yas: s.yas, metin, tur }); }

// ── Yeni hayat ───────────────────────────────────────────────
function yeniHayat(secim = {}) {
  const cinsiyet = secim.cinsiyet || sec(["erkek", "kadin"]);
  const sehir = SEHIRLER.find(x => x.ad === secim.sehir) || sec(SEHIRLER);
  const aile = AILE_DURUMLARI.find(x => x.id === secim.aile) || agirlikliSec(AILE_DURUMLARI);
  s = {
    ad: (secim.ad || "").trim() || sec(ISIMLER[cinsiyet]),
    soyad: sec(ISIMLER.soyad), cinsiyet, sehir, aile,
    yas: 0, saglik: rnd(70, 100), mutluluk: rnd(60, 90), zeka: rnd(20, 80),
    para: 0, altin: 0, yatirim: {}, endeks: 1, bolen: 1, enflasyon: AYAR.baslangicEnflasyonu,
    okul: null, diploma: "yok", lise: null, bolum: null, calisma: 0, yksTekrar: 0, kpss: false,
    is: null, hizmetYili: 0, emekli: false, emekliMaas: 0,
    konut: "aile", kira: 0, evDegeri: 0, kredi: null, araba: false,
    sevgili: null, es: null, cocuklar: [], eskiEsler: 0,
    askerlik: cinsiyet === "erkek" ? "yok" : "muaf", askerlikErteleme: 0,
    ebeveynFark: rnd(22, 36), anne: true, baba: true,
    yapilan: {}, tekler: {}, kuyruk: [], log: [], olu: false, olumNedeni: "",
    hukumet: sec(ITTIFAKLAR).id, emeklilikDuzeltme: 0, faturaCarpani: 1, arabaCarpani: 1,
    kusak: 1, soy: [], dogumYili: AYAR.baslangicYili, ehliyet: false, dil: false, yuksekLisans: false, evcil: null,
  };
  log(`${yil(s)} yılında ${bulunma(s.sehir.ad)} ${aile.ad.toLocaleLowerCase("tr")} bir ailenin ${kadinMi(s) ? "kızı" : "oğlu"} olarak dünyaya geldin. Adını ${s.ad} koydular.`, "onemli");
  log(sec(aile.ebeveyn));
  if (aile.saglik) deg(s, "saglik", aile.saglik);
  if (aile.zeka) deg(s, "zeka", aile.zeka);
  kaydet();
  ekranOyun();
}

// ── Bir yıl ilerlet ──────────────────────────────────────────
function yasIlerlet() {
  if (!s || s.olu || s.kuyruk.length) return;
  s.yas++;
  s.yapilan = {};
  ekonomi();
  siyasetYili(s);
  yasHalleri();
  hastalikYili();
  siyasiKariyerYili(s);
  okulIlerle();
  isYili();
  iliskiYili();
  ebeveynYili();
  cocukYili();
  if (s.yas >= 18) yilFinans();
  rastgeleOlaylar();
  olumKontrol(true);
  kaydet();
  ciz();
}

function ekonomi() {
  // Enflasyon yavaşça hedefe yaklaşır ama dalgalanır
  s.enflasyon = sinirla(s.enflasyon + (AYAR.hedefEnflasyon + hukumet(s).politika.enf - s.enflasyon) * 0.25 + rnd(-3, 3) / 100, 0.02, 1.2);
  s.endeks *= 1 + s.enflasyon;
  if (s.endeks / s.bolen >= 100) {
    s.bolen *= 1000;
    log("Paradan 3 sıfır atıldı! Cüzdanındaki banknotlar bir anda küçüldü ama alım gücün aynı.", "onemli");
  }
  // TL birikim reel olarak erir, altın dalgalanır
  if (s.para > 0) s.para *= 1 - rnd(0, 8) / 100;
  yatirimYili(s);
}

function yasHalleri() {
  const y = s.yas;
  if (y < 30) deg(s, "saglik", rnd(0, 2));
  else if (y < 45) deg(s, "saglik", rnd(-1, 1));
  else if (y < 60) deg(s, "saglik", -rnd(0, 1));
  else if (y < 75) deg(s, "saglik", -rnd(0, 2));
  else deg(s, "saglik", -rnd(1, 3));
  if (s.saglik < 50 && !(s.hastaliklar || []).length && y < 70) deg(s, "saglik", 1);
  if (s.sigara && y >= 30) deg(s, "saglik", -1);
  if (s.mutluluk < 55) deg(s, "mutluluk", 1); else if (s.mutluluk > 75) deg(s, "mutluluk", -1);
  if (y > 68) deg(s, "zeka", -rnd(0, 2));
  if (s.evcil) { deg(s, "mutluluk", 1); if (sans(0.06)) { log(`${s.evcil} yaşlandı ve aranızdan ayrıldı. Çok üzüldün.`, "kotu"); s.evcil = null; deg(s, "mutluluk", -8); } }
  if (s.konut === "aile" && y >= 27 && !s.okul) {
    deg(s, "mutluluk", -2);
    if (sans(0.3)) log("Annen hâlâ odanı topluyor ve 'Bu yaşta...' diye başlayan cümleler kuruyor.");
  }
  if (s.para < 0 && yatirimToplam(s) > 0) { yatirimlariBoz(s); log("Borcunu kapatmak için yatırımlarını bozdurdun.", "kotu"); }
  if (s.para < 0) {
    s.para *= 1.12; // kredi kartı faizi (enflasyonun üstü)
    deg(s, "mutluluk", -5);
    if (s.para < -AYAR.asgariUcret * 36) icra();
  }
}

function icra() {
  deg(s, "mutluluk", -10);
  const satilan = [];
  if (yatirimToplam(s) > 0) { yatirimlariBoz(s); satilan.push("yatırımların"); }
  if (s.araba) { s.araba = false; para(s, AYAR.arabaFiyati * 0.5); satilan.push("araban"); }
  if (s.para < 0 && s.konut === "evSahibi") {
    para(s, s.evDegeri * 0.85 - (s.kredi ? s.kredi.taksit * 12 * s.kredi.kalan : 0));
    s.kredi = null; s.evDegeri = 0; s.konut = "kira"; s.kira = AYAR.bazKira * s.sehir.kira;
    satilan.push("evin");
  }
  if (satilan.length) log(`İcra takibi başladı! Borçların yüzünden ${satilan.join(" ve ")} haczedilip satıldı.`, "kotu");
  else log("Borçların büyüdü, icra takibi başladı. Banka borcunu yapılandırdı ama kredi notun yerlerde.", "kotu");
  if (s.para < -AYAR.asgariUcret * 36) s.para = -AYAR.asgariUcret * 36;
}

function okulIlerle() {
  const y = s.yas;
  if (y === 6) { s.okul = { tur: "ilkokul", ad: "İlkokul", bitis: 10 }; log("İlkokula başladın. Önlüğün ve beslenme çantan hazır.", "onemli"); return; }
  if (!s.okul) return;
  if (s.okul.tur !== "universite") deg(s, "zeka", rnd(0, 2));
  if (y < s.okul.bitis) return;
  const tur = s.okul.tur;
  if (tur === "ilkokul") { s.diploma = "ilkokul"; s.okul = { tur: "ortaokul", ad: "Ortaokul", bitis: 14 }; log("İlkokulu bitirip ortaokula geçtin.", "onemli"); }
  else if (tur === "ortaokul") { s.diploma = "ortaokul"; s.okul = null; s.kuyruk.push({ ozel: "lgs" }); }
  else if (tur === "lise") {
    s.diploma = s.lise === "meslek" ? "meslek" : "lise"; s.okul = null;
    log(`${LISELER.find(l => l.id === s.lise).ad}'nden mezun oldun.`, "onemli");
    s.kuyruk.push({ ozel: "yks" });
  } else if (tur === "hazirlik") {
    // Mezuna kalan öğrenci yıl sonunda YKS'ye yeniden girer (eski kayıtlarda takılı kalanlar da buradan devam eder)
    s.okul = null; s.kuyruk.push({ ozel: "yks" });
  } else if (tur === "universite") {
    s.diploma = "universite"; s.bolum = s.okul.bolum; s.okul = null;
    if (s.konut === "yurt") s.konut = "aile";
    deg(s, "mutluluk", 10);
    log(`${BOLUMLER.find(b => b.id === s.bolum).ad} bölümünden mezun oldun! Kepini havaya attın.`, "iyi");
    const atama = { tip: ["Doktor", "Devlet hizmet yükümlülüğü kurasıyla {sehire} doktor olarak atandın. Beyaz önlüğünü giydin!"],
      polis: ["Polis", "Polis olarak ilk görev yerin {sehir} oldu."] }[s.bolum];
    if (atama && !s.is) {
      const m = MESLEKLER.find(x => x.ad === atama[0]);
      s.is = { ad: m.ad, maas: AYAR.asgariUcret * m.carpan * s.sehir.maas, kidem: 0, performans: 55, memur: true };
      const yer = sec(SEHIRLER).ad;
      log(atama[1].replace("{sehire}", yonelme(yer)).replace("{sehir}", yer), "onemli");
    }
  }
}

function isYili() {
  if (s.askerde) { s.askerde = false; s.askerlik = "tamam"; deg(s, "mutluluk", 8); log("Tezkereni aldın! Şafak bitti, eve döndün.", "iyi"); }
  if (s.askerlik === "yok" && s.yas >= 20 && !s.okul && !s.askerSoruldu) s.kuyruk.push({ ozel: "askerlik" });
  s.askerSoruldu = false;
  const pol = hukumet(s).politika;
  if (s.emekli) s.emekliMaas *= 1 + pol.maas + pol.sosyal + rnd(-2, 2) / 100;
  if (!s.is) return;
  const is = s.is;
  is.kidem++; s.hizmetYili++;
  if (is.kendi) {
    is.maas *= 1 + rnd(-25, 30) / 100;
    if (is.maas < AYAR.asgariUcret * 0.4 || sans(0.06 / (is.sube || 1) * (is.guvenli ? 0.6 : 1))) { log(`${is.ad} olarak işlettiğin yer battı. Dükkânı devretmek zorunda kaldın.`, "kotu"); isiBirak(s); deg(s, "mutluluk", -15); return; }
    if (sans(0.15)) log(`${is.ad}: bu yıl işler ${is.maas > AYAR.asgariUcret * 2 ? "çok iyi gitti, müşteri kapıdan taşıyor" : "durgundu, kira ve vergiyi zor çıkardın"}.`);
    return;
  }
  is.performans = sinirla(is.performans + rnd(-5, 5) + (s.zeka - 50) / 10);
  // maaş enflasyonu ancak yakalar; bazen geride kalır
  is.maas *= 1 + rnd(-4, 4) / 100 + pol.maas + (is.maas < AYAR.asgariUcret * 1.3 ? pol.sosyal : 0);
  if (!is.memur && sans(pol.issizlik)) { isiBirak(s); deg(s, "mutluluk", -10); log(`Ekonomideki daralma yüzünden şirket küçüldü, ${is.ad} olarak çalıştığın işten çıkarıldın.`, "kotu"); return; }
  if (is.performans > 70 && sans(0.35)) {
    is.maas *= 1 + rnd(10, 25) / 100; is.unvan = (is.unvan || 0) + 1; is.performans -= 20;
    deg(s, "mutluluk", 8);
    log(`Terfi aldın! Artık "Kıdemli ${is.ad}" olarak çalışıyorsun.`, "iyi");
  }
  const m = MESLEKLER.find(x => x.ad === is.ad) || {};
  if (m.saglik && sans(0.5)) deg(s, "saglik", m.saglik);
  if (m.mutluluk) deg(s, "mutluluk", m.mutluluk);
  if (is.performans < 15 && !is.memur && sans(0.5)) { isiBirak(s); deg(s, "mutluluk", -10); log("Performansın düşük bulundu, işten çıkarıldın.", "kotu"); }
}

function isiBirak(st) { if (st.is) st.sonMaas = st.is.maas; st.is = null; }

function iliskiYili() {
  if (s.sevgili) {
    s.sevgili.iliski = sinirla(s.sevgili.iliski + rnd(-10, 5));
    if (s.sevgili.iliski < 15) { log(`${s.sevgili.ad} ile ayrıldınız. "Sorun sende değil, bende" dedi.`, "kotu"); s.sevgili = null; deg(s, "mutluluk", -10); }
  }
  if (s.es) {
    s.es.iliski = sinirla(s.es.iliski + rnd(-6, 4));
    s.es.maas *= 1 + rnd(-3, 3) / 100 + hukumet(s).politika.maas;
    if (sans(olumOlasiligi(s.yas + (s.es.yasFark || 0), 60))) {
      log(`Eşin ${s.es.ad} ${s.yas + (s.es.yasFark || 0)} yaşında hayatını kaybetti. Yasın uzun sürdü.`, "kotu");
      deg(s, "mutluluk", -25); s.dul = true; s.es = null; return;
    }
    if (s.yas + (s.es.yasFark || 0) >= 62 && s.es.meslek !== "Emekli" && s.es.maas > 0) { s.es.meslek = "Emekli"; s.es.maas *= 0.7; log(`Eşin ${s.es.ad} emekli oldu.`); }
    if (s.es.iliski < 10) {
      log(`${s.es.ad} boşanmak istedi. Mahkeme kararıyla boşandınız.`, "kotu");
      para(s, -Math.max(0, s.para) * 0.4); s.es = null; s.eskiEsler++; deg(s, "mutluluk", -20);
    }
  }
}

function ebeveynYili() {
  const py = s.yas + s.ebeveynFark;
  for (const kim of ["anne", "baba"]) {
    if (!s[kim]) continue;
    const ek = kim === "baba" ? 3 : 0;
    if (olumOlasiligi(py + ek, 60) > Math.random()) {
      s[kim] = false; deg(s, "mutluluk", -20);
      log(`${kim === "anne" ? "Annen" : "Baban"} ${py + ek} yaşında hayatını kaybetti. Mekânı cennet olsun.`, "kotu");
      if (!s.anne && !s.baba) {
        const miras = s.aile.miras * rnd(50, 100) / 100;
        para(s, miras);
        if (miras > 0) log(`Ailenden sana ${tl(s, miras)} miras kaldı.`);
        if (s.konut === "aile" && s.aile.evSahibi) { s.konut = "evSahibi"; s.evDegeri = AYAR.bazEvFiyati * s.sehir.kira * 0.8; log("Ailenin evi sana kaldı, artık ev sahibisin."); }
        else if (s.konut === "aile") { s.konut = "kira"; s.kira = AYAR.bazKira * s.sehir.kira * 0.8; log("Ailenin kiradaki evinde yaşamaya devam ediyorsun, kirayı artık sen ödüyorsun."); }
      }
    }
  }
}


function aylikGelirGider() {
  let gelir = 0, gider = 0;
  if (s.is) gelir += s.is.maas;
  if (s.emekli) gelir += s.emekliMaas;
  if (s.siyaset) gelir += s.siyaset.maas || 0;
  if (s.faizCek && s.yatirim && s.yatirim.mevduat > 0) gelir += s.faizGeliri || s.yatirim.mevduat * (s.enflasyon + 0.02) / 12;
  if (s.es) gelir += s.es.maas;
  if (s.okul && s.okul.tur === "universite") gelir += AYAR.kykBurs;
  const kisi = (s.es ? 1.6 : 1) * (s.faturaCarpani || 1);
  if (s.konut === "aile") gider += gelir > 0 ? AYAR.ailedeHarclik : 0;
  else if (s.konut === "yurt") gider += AYAR.yurtUcreti + AYAR.ailedeHarclik;
  else if (s.konut === "kira") gider += s.kira + AYAR.yasamGideri * kisi;
  else if (s.konut === "evSahibi") gider += AYAR.yasamGideri * kisi + 1500;
  gider += s.cocuklar.filter(c => s.yas - c.dogum < 18).length * AYAR.cocukGideri;
  if (s.araba) gider += AYAR.arabaGideri;
  if (s.kredi) gider += s.kredi.taksit;
  return { gelir, gider };
}

function yilFinans() {
  if (s.yas === 18 && s.aile.destek18) {
    para(s, s.aile.destek18);
    log(`18 yaşına girdin! Ailen sana ${tl(s, s.aile.destek18)} destek verdi.`, "iyi");
  }
  const { gelir, gider } = aylikGelirGider();
  if (gelir === 0 && gider === 0) return;
  const net = (gelir - gider) * 12;
  para(s, net);
  if (s.kredi) { s.kredi.kalan--; if (s.kredi.kalan <= 0) { s.kredi = null; deg(s, "mutluluk", 10); log("Konut kredisinin son taksitini ödedin! Ev artık tamamen senin.", "iyi"); } }
  if (net < 0 && s.para < 0) log(`Bu yıl ${tl(s, -net)} açık verdin. Kredi kartıyla idare ediyorsun.`, "kotu");
}

function rastgeleOlaylar() {
  const adaylar = OLAYLAR.filter(o =>
    s.yas >= o.yas[0] && s.yas <= o.yas[1] && !(o.tek && s.tekler[o.id]) && (!o.kosul || o.kosul(s)));
  adaylar.sort(() => Math.random() - 0.5);
  let otomatik = 0, secimli = s.kuyruk.length ? 1 : 0;
  for (const o of adaylar) {
    if (!sans(o.p) || (o.kosul && !o.kosul(s))) continue;
    if (o.secenekler) { if (secimli >= 1) continue; secimli++; s.kuyruk.push({ olay: o.id }); }
    else { if (otomatik >= 2) continue; otomatik++; log(o.f(s), "olay"); }
    if (o.tek) s.tekler[o.id] = true;
  }
}

function olumKontrol(yilSonu = false) {
  if (s.olu) return;
  let neden = "";
  if (s.saglik <= 0) neden = "Sağlığın tükendi, hastalığına yenik düştün.";
  else if (yilSonu && sans(olumOlasiligi(s.yas, s.saglik))) neden = s.yas >= 70 ? sec(["Uykunda, huzur içinde hayata gözlerini yumdun.", "Yaşlılığa bağlı organ yetmezliğinden hayatını kaybettin.", "Zatürre oldun ve yaşlı bedenin dayanamadı."]) : s.yas < 1 ? "Bebekken ağır bir enfeksiyon geçirdin ve kurtarılamadın." : sec(["Ani bir kalp krizi geçirdin.", "Talihsiz bir trafik kazasında hayatını kaybettin.", "Bir iş kazasında hayatını kaybettin.", "Beyin kanaması geçirdin."]);
  if (neden) { s.olu = true; s.olumNedeni = neden; s.kuyruk = []; log(neden, "kotu"); }
}

// ── Özel (zorunlu) karar anları ──────────────────────────────
const OZEL = {
  lgs: k => {
    if (k.puan == null) k.puan = sinirla(Math.round(s.zeka * 0.9 + s.calisma / 2 + rnd(-10, 12)));
    const puan = k.puan;
    const secenekler = LISELER.filter(l => puan >= l.min).map(l => ({
      t: l.ad, f: () => { s.lise = l.id; s.okul = { tur: "lise", ad: l.ad, bitis: 18 }; deg(s, "mutluluk", l.id === "fen" ? 10 : 3); return `${l.ad}'ne kayıt oldun.`; },
    }));
    secenekler.push({ t: "Okulu bırak, çırak ol", f: () => { s.calisma = 0; deg(s, "mutluluk", -3); s.diploma = "ortaokul"; return "Okulu bıraktın. Bir sanayi dükkânında çıraklığa başladın."; } });
    return { baslik: "LGS sonuçları açıklandı!", metin: `LGS puanın: ${puan} / 100. Hangi liseye gitmek istersin?`, secenekler };
  },
  yks: k => {
    const lise = LISELER.find(l => l.id === s.lise) || { yksBonus: 0 };
    if (k.puan == null) k.puan = Math.round(sinirla(s.zeka * 4.2 + lise.yksBonus + s.calisma + s.yksTekrar * 25 + rnd(-40, 40), 100, 560));
    const puan = k.puan;
    const uygun = BOLUMLER.filter(b => puan >= b.min);
    const gosterilen = uygun.filter(b => !b.aof).slice(0, 4).concat(uygun.filter(b => b.aof));
    const secenekler = gosterilen.map(b => ({
      t: b.ad, f: () => {
        s.okul = { tur: "universite", ad: b.ad, bitis: s.yas + b.yil, bolum: b.id }; s.calisma = 0;
        if (b.aof) return "Açıköğretime kayıt oldun. Hem okuyup hem çalışabilirsin.";
        const sehir = sans(0.5) ? s.sehir.ad : sec(SEHIRLER).ad;
        if (sehir !== s.sehir.ad) s.konut = "yurt";
        deg(s, "mutluluk", 10);
        return `${bulunma(sehir)} bir devlet üniversitesinin ${b.ad} bölümünü kazandın!${s.konut === "yurt" ? " KYK yurduna yerleştin." : ""}`;
      },
    }));
    if (s.yksTekrar < 2) secenekler.push({ t: "Bir yıl daha hazırlan", f: () => { s.yksTekrar++; s.okul = { tur: "hazirlik", ad: "YKS hazırlık", bitis: s.yas + 1 }; deg(s, "mutluluk", -6); return "Mezuna kaldın. Bu yıl tek işin test çözmek."; } });
    secenekler.push({ t: "Okumayı bırak, çalış", f: () => "Üniversite yerine iş hayatına atılmaya karar verdin." });
    return { baslik: "YKS sonuçları açıklandı!", metin: `YKS puanın: ${puan}. ${uygun.length > 1 ? "Tercihini yap:" : "Puanın sadece açıköğretime yetiyor."}`, secenekler };
  },
  askerlik: () => {
    const sec2 = [
      { t: "Askere git", f: () => { if (s.is) { isiBirak(s); } s.askerde = true; s.askerlik = "gidiyor"; deg(s, "saglik", 5); deg(s, "mutluluk", -6); return `${sec(["Burdur'a", "Kars'a", "Tokat'a", "Çanakkale'ye", "Hakkari'ye"])} acemi birliğine teslim oldun. Annen arkandan su döktü.`; } },
    ];
    if (s.para >= AYAR.bedelliUcret) sec2.push({ t: `Bedelli yap (${tl(s, AYAR.bedelliUcret)})`, f: () => { para(s, -AYAR.bedelliUcret); s.askerlik = "tamam"; return "Bedelli askerlik yaptın, 21 günlük eğitimin ardından evine döndün."; } });
    sec2.push({ t: "Ertele", f: () => { s.askerlikErteleme++; s.askerSoruldu = true; if (s.askerlikErteleme > 2) { para(s, -20000); return "Yoklama kaçağı durumuna düştün, idari para cezası yedin."; } return "Askerliği bir yıl erteledin."; } });
    return { baslik: "Askerlik vakti", metin: "Askerlik şubesinden celp kâğıdın geldi.", secenekler: sec2 };
  },
  isIlanlari: () => {
    const secenekler = (s.ilanlar || []).map(ad => {
      const m = MESLEKLER.find(x => x.ad === ad);
      const maas = AYAR.asgariUcret * m.carpan * s.sehir.maas;
      return { t: `${m.ad} · ${tl(s, maas)}/ay`, f: () => {
        const olas = sinirla(80 - m.zorluk + (s.zeka - 50) / 2 + (s.is ? 0 : 10) + (s.dil ? 8 : 0) + (s.yuksekLisans ? 8 : 0), 5, 95) / 100;
        if (!sans(olas)) { deg(s, "mutluluk", -3); return `${m.ad} başvurun olumsuz sonuçlandı. "Sizi arayacağız" dediler ama aramadılar.`; }
        s.is = { ad: m.ad, maas, kidem: 0, performans: 50, memur: !!m.kpss };
        deg(s, "mutluluk", 6);
        return `İşe alındın! Artık ${m.ad} olarak çalışıyorsun.`;
      } };
    });
    secenekler.push({ t: "Vazgeç", f: () => "Şimdilik başvuru yapmadın." });
    return { baslik: "İş ilanları", metin: secenekler.length > 1 ? "Kariyer sitesinde sana uygun ilanlar:" : "Şu an sana uygun ilan yok.", secenekler };
  },
  kendiIs: () => {
    const isler = [
      { ad: "Kafe sahibi", bedel: 600000, maas: 1.7, metin: "Mahallede küçük bir kafe açtın. Tabelanı astın, ilk çayları ikram ettin." },
      { ad: "Kuaför", bedel: 300000, maas: 1.4, metin: "Kendi kuaför salonunu açtın." },
      { ad: "Bakkal sahibi", bedel: 450000, maas: 1.4, metin: "Köşedeki bakkalı devraldın. Veresiye defteri de seninle geldi." },
      { ad: "Yazılım şirketi kurucusu", bedel: 800000, maas: 3, metin: "Arkadaşlarınla bir yazılım şirketi kurdun.", kosul: () => s.bolum === "bilgisayar" },
      { ad: "Nakliyeci", bedel: 900000, maas: 1.8, metin: "Bir kamyonet alıp nakliye işine girdin.", kosul: () => s.ehliyet },
    ].filter(x => !x.kosul || x.kosul());
    return { baslik: "Kendi işini kur", metin: `Elindeki para: ${tl(s, s.para)}. Ne açmak istersin?`, secenekler: isler.map(x => ({
      t: `${x.ad} (${tl(s, x.bedel)})`, f: () => {
        if (s.para < x.bedel) return `${x.ad} olmak için ${tl(s, x.bedel)} sermaye lazım. Önce biraz biriktirmen gerek.`;
        para(s, -x.bedel); s.is = { ad: x.ad, maas: AYAR.asgariUcret * x.maas * rnd(70, 110) / 100, kidem: 0, performans: 50, kendi: true };
        deg(s, "mutluluk", 8); return x.metin;
      } })).concat([{ t: "Vazgeç", f: () => "Kendi işini kurmaktan şimdilik vazgeçtin." }]) };
  },
  flort: () => {
    const ilgiYazi = ["", "😐 pek ilgilenmiyor gibi", "🙂 sana sıcak bakıyor", "😍 gözü sende"];
    const yer = s.yas < 18 ? "Okulda" : sec(["Bir arkadaş doğum gününde", "Tanışma uygulamasında", "İş yerinde", "Bir düğünde", "Spor salonunda"]);
    return { baslik: "Biriyle tanış 💘", metin: `${yer} üç kişiyle tanıştın. Hangisine yazmak istersin?`, secenekler: (s.adaylar || []).map(k => ({
      t: `${k.ad}, ${kisiOzet(s, k)} · ${ilgiYazi[k.ilgi || 2]}`,
      f: () => {
        s.adaylar = null;
        if (!sans(0.15 + (k.ilgi || 2) * 0.22 + s.mutluluk / 500)) { deg(s, "mutluluk", -3); return `${k.ad} mesajını görüp cevap vermedi. Kalbin biraz kırıldı.`; }
        s.sevgili = k; k.iliski = 35 + (k.ilgi || 2) * 8; deg(s, "mutluluk", 8);
        return s.yas < 18 ? `${k.ad} ile çıkmaya başladınız!` : `${k.ad} ile buluştunuz ve sevgili oldunuz!`;
      } })).concat([{ t: "Hiçbiri, şimdilik yalnızım", f: () => { s.adaylar = null; return "Kimseye yazmadın. Bekârlığın tadını çıkarıyorsun."; } }]) };
  },
  tedavi: k => tedaviKarari(k),
  yatirim: () => yatirimKarari(),
  yatirimMiktar: k => yatirimMiktarKarari(k),
  skandal: () => skandalKarari(),
  partiyeKatil: () => ({ baslik: "Siyasete gir", metin: "Bir ittifakın il teşkilatına üye olabilir ya da bağımsız siyaset yapabilirsin.", secenekler: ITTIFAKLAR.map(x => ({
    t: `${x.ad}: ${x.vaat}`, f: () => { s.siyaset = { parti: x.id, itibar: 10, makam: "uye", maas: 0 }; deg(s, "mutluluk", 4); return `${x.ad} il teşkilatına üye oldun. Rozetini yakana taktın.`; } }))
    .concat([{ t: "Bağımsız siyasetçi ol (parti desteği yok, daha zor)", f: () => { const un = Math.round(s.zeka / 10 + (s.is && s.is.kendi ? (s.is.sube || 1) * 6 : 0) + (s.diploma === "universite" ? 5 : 0) + (s.para > AYAR.asgariUcret * 300 ? 10 : 0));
        s.siyaset = { parti: "bagimsiz", itibar: sinirla(un), makam: "uye", maas: 0 }; deg(s, "mutluluk", 4);
        return `Hiçbir partiye bağlanmadan bağımsız siyaset yapmaya karar verdin. Yolun zor ama kimseye hesap vermiyorsun. Tanınırlığın sayesinde ${s.siyaset.itibar} itibarla başlıyorsun.`; } },
      { t: "Vazgeç", f: () => "Siyasete girmekten vazgeçtin." }]) }),
  isBuyut: () => {
    const is = s.is, sube = is.sube || 1;
    const subeBedel = AYAR.asgariUcret * 25 * sube;
    return { baslik: "İşini büyüt", metin: `${is.ad}${sube > 1 ? ` (${sube} şube)` : ""} · aylık kazanç ${tl(s, is.maas)}. Ne yapmak istersin?`, secenekler: [
      { t: `Yeni şube aç (${tl(s, subeBedel)})`, f: () => {
        if (s.para < subeBedel) return "Yeni şube için paran yetmiyor. Bankadan kredi de çıkmadı.";
        para(s, -subeBedel);
        if (!sans(0.65)) { deg(s, "mutluluk", -8); return "Yeni şube tutmadı, birkaç ay sonra kapatmak zorunda kaldın. Yatırım boşa gitti."; }
        is.sube = sube + 1; is.maas *= 1.6; deg(s, "mutluluk", 10);
        return `${is.sube}. şubeni açtın! ${is.sube >= 5 ? "Artık bir zincirin sahibisin, gazeteler seninle röportaj yapıyor." : "İşler büyüyor."}`;
      } },
      { t: `Yeni çalışan al (${tl(s, AYAR.asgariUcret * 6)})`, f: () => { para(s, -AYAR.asgariUcret * 6); is.maas *= 1.12; is.guvenli = true; return "Yeni bir çalışan aldın. İşler daha düzenli, batma riskin azaldı."; } },
      { t: `Reklam ver (${tl(s, AYAR.asgariUcret * 2)})`, f: () => { para(s, -AYAR.asgariUcret * 2); if (sans(0.6)) { is.maas *= 1.15; return "Sosyal medya reklamın tuttu, müşterilerin arttı."; } return "Reklama para döktün ama kimse fark etmedi."; } },
      { t: `İşini sat (yaklaşık ${tl(s, is.maas * 30 * sube)})`, f: () => { const m = is.maas * 30 * sube * rnd(70, 120) / 100; para(s, m); isiBirak(s); deg(s, "mutluluk", 5); return `İşini ${tl(s, m)} karşılığında sattın.`; } },
      { t: "Vazgeç", f: () => "Şimdilik bir şey değiştirmedin." },
    ] };
  },
  evcil: () => ({ baslik: "Evcil hayvan", metin: "Hangisini sahipleneceksin?", secenekler: [
    { t: "Barınaktan bir köpek", f: () => { s.evcil = `Köpek (${sec(["Karabaş", "Paşa", "Zeytin", "Duman"])})`; deg(s, "mutluluk", 8); deg(s, "saglik", 2); return `${s.evcil} artık ailenin bir parçası. Her sabah yürüyüşe çıkıyorsunuz.`; } },
    { t: "Sokaktan bir kedi", f: () => { s.evcil = `Kedi (${sec(["Pamuk", "Tarçın", "Boncuk", "Duman"])})`; deg(s, "mutluluk", 8); return `${s.evcil} evin yeni patronu oldu.`; } },
    { t: "Muhabbet kuşu", f: () => { s.evcil = `Muhabbet kuşu (${sec(["Cıvıl", "Maviş", "Limon"])})`; deg(s, "mutluluk", 4); return "Kuşun sabahları seni cıvıltıyla uyandırıyor."; } },
    { t: "Vazgeç", f: () => "Şimdilik hayvan sahiplenmedin." },
  ] }),
  secim: () => ({ baslik: "Genel seçim günü 🗳️", metin: `${yil(s)} genel seçimi var. Şu an iktidarda ${hukumet(s).ad}. Kime oy vereceksin?`,
    secenekler: (cbAdayOlabilir(s) ? [{ t: `⭐ ${bagimsiz(s) ? "Bağımsız (100 bin imza ile)" : partiAdi(s.siyaset.parti) + " adayı olarak"} Cumhurbaşkanı adayı ol${s.siyaset.makam === "cb" ? " (ikinci dönem)" : ""}`, f: () => cbAdayligi(s) }] : [])
      .concat(s.siyaset && (s.siyaset.itibar >= (bagimsiz(s) ? 35 : 45) || ["vekil", "bakan"].includes(s.siyaset.makam)) ? [{ t: `🏛️ ${bagimsiz(s) ? "Bağımsız" : partiAdi(s.siyaset.parti) + " listesinden"} milletvekili adayı ol (itibar ${s.siyaset.itibar})`, f: () => genelSecimAdayligi(s) }] : [])
      .concat(ITTIFAKLAR.map(x => ({ t: `${x.ad}: ${x.vaat}`, f: () => { if (s.siyaset && ["vekil", "bakan", "cb"].includes(s.siyaset.makam)) { const ad = MAKAMLAR[s.siyaset.makam].ad; makamVer(s, "uye"); makamBitti(s); return secimSonucuYaz(s, x.id) + ` Bu dönem aday olmadığın için ${ad.toLocaleLowerCase("tr")} olarak görevin sona erdi.`; } return secimSonucuYaz(s, x.id); } })))
      .concat([{ t: "Sandığa gitme", f: () => { const bitti = s.siyaset && ["vekil", "bakan", "cb"].includes(s.siyaset.makam); if (bitti) { makamVer(s, "uye"); makamBitti(s); } return secimSonucuYaz(s, null) + " Sen bu sefer sandığa gitmedin." + (bitti ? " Aday olmadığın için görevin sona erdi." : ""); } }]) }),
  yerelSecim: () => {
    const proje = sec(["yeni bir metro hattı", "büyük bir park", "ücretsiz kreşler", "sahil düzenlemesi", "yeni bir spor salonu"]);
    const sonuc = (oy) => () => {
      const kazanan = Math.random() < 0.5 ? "mevcut" : "yeni";
      s.belediyeProjesi = kazanan === "yeni" ? proje : null;
      let m = kazanan === "mevcut" ? `Yerel seçimde ${bulunma(s.sehir.ad)} mevcut belediye başkanı yeniden seçildi.` : `Yerel seçimde ${bulunma(s.sehir.ad)} yeni aday kazandı. ${proje[0].toUpperCase() + proje.slice(1)} sözü verdi.`;
      if (oy) m += oy === kazanan ? " Senin adayın kazandı." : " Senin adayın kaybetti.";
      if (oy && oy === kazanan) deg(s, "mutluluk", 2);
      return m;
    };
    const sy = s.siyaset;
    const aday = sy && !["vekil", "bakan", "cb"].includes(sy.makam)
      ? [sy.itibar >= 50 && { t: `🏛️ Belediye başkanlığına aday ol (itibar ${sy.itibar})`, f: () => yerelAdaylik(s, "baskan") },
         sy.itibar >= 20 && { t: "🏛️ Belediye meclis üyeliğine aday ol", f: () => yerelAdaylik(s, "meclis") }].filter(Boolean) : [];
    const gorevBitir = f => () => { if (sy && MAKAMLAR[sy.makam].yerel) { makamVer(s, "uye"); makamBitti(s); return f() + " Aday olmadığın için belediyedeki görevin sona erdi."; } return f(); };
    return { baslik: "Yerel seçim 🗳️", metin: `${bulunma(s.sehir.ad)} belediye başkanlığı seçimi var. Yeni aday ${proje} sözü veriyor.`, secenekler: aday.concat([
      { t: "Mevcut başkana oy ver", f: gorevBitir(sonuc("mevcut")) },
      { t: "Yeni adaya oy ver", f: gorevBitir(sonuc("yeni")) },
      { t: "Sandığa gitme", f: gorevBitir(sonuc(null)) },
    ]) };
  },
  doktor: () => ({ baslik: "Doktor", metin: "Nereye gideceksin?", secenekler: [
    { t: "Devlet hastanesi (ücretsiz)", f: () => { deg(s, "saglik", rnd(2, 6)); return "MHRS'den randevu aldın, iki hafta bekledin ama tedavi oldun."; } },
    { t: s.yas < 18 ? "Özel hastane (ailen öder)" : `Özel hastane (${tl(s, 8000)})`, f: () => { if (s.yas >= 18) para(s, -8000); deg(s, "saglik", rnd(6, 12)); return "Özel hastanede hemen muayene oldun, kahve bile ikram ettiler."; } },
    { t: "Vazgeç", f: () => "Doktora gitmedin. 'Geçer' dedin." },
  ] }),
  dugun: () => {
    const d = AYAR.dugunMasrafi;
    const evlen = (tur, masraf, taki, metin) => () => {
      const destek = kisiAilesi(s.sevgili).seviye >= 3 ? masraf * 0.5 : 0;
      para(s, -masraf + taki + destek + (s.sevgili.birikim || 0)); s.es = s.sevgili; s.sevgili = null; s.es.iliski += 10;
      if (destek) log(`${s.es.ad} ailesi düğün masrafının yarısını üstlendi.`);
      if (s.es.birikim > 0) log(`${s.es.ad} ${tl(s, s.es.birikim)} birikimiyle ortak hesabınıza katıldı.`);
      s.es.birikim = 0;
      if (s.konut === "aile" || s.konut === "yurt") { s.konut = "kira"; s.kira = AYAR.bazKira * s.sehir.kira; }
      deg(s, "mutluluk", 15);
      return `${metin} ${s.es.ad} ile evlendiniz! Takılardan ${tl(s, taki)} toplandı.`;
    };
    return { baslik: "Düğün hazırlığı", metin: `${s.sevgili.ad} teklifini kabul etti! Nasıl bir düğün olsun?`, secenekler: [
      { t: `Sade nikâh (${tl(s, d.sade)})`, f: evlen("sade", d.sade, 30000, "Belediyede sade bir nikâhla") },
      { t: `Düğün salonu (${tl(s, d.salon)})`, f: evlen("salon", d.salon, rnd(150000, 400000), "Kına gecesi, gelin alma, salon düğünü... Her şey tamamdı.") },
      { t: `Köy düğünü (${tl(s, d.koy)})`, f: evlen("koy", d.koy, rnd(120000, 300000), "Davul zurnayla üç gün süren bir köy düğünüyle") },
    ] };
  },
  evAl: () => {
    const fiyat = AYAR.bazEvFiyati * s.sehir.kira;
    const se = [];
    if (s.para >= fiyat) se.push({ t: `Peşin al (${tl(s, fiyat)})`, f: () => { para(s, -fiyat); s.konut = "evSahibi"; s.evDegeri = fiyat; deg(s, "mutluluk", 20); return "Tapunu aldın! Artık kira derdi yok."; } });
    if (s.para >= fiyat * 0.25 && (s.is || s.emekli)) se.push({ t: `Kredi çek (peşinat ${tl(s, fiyat * 0.25)})`, f: () => {
      para(s, -fiyat * 0.25); s.konut = "evSahibi"; s.evDegeri = fiyat;
      s.kredi = { taksit: fiyat * 0.75 * 1.6 / 120, kalan: 10 };
      deg(s, "mutluluk", 12); return `10 yıl vadeli konut kredisiyle ev aldın. Aylık taksit: ${tl(s, s.kredi.taksit)}.`;
    } });
    se.push({ t: "Vazgeç", f: () => se.length > 1 ? "Ev almaktan şimdilik vazgeçtin." : "Ev fiyatlarına bakıp iç çektin." });
    return { baslik: "Ev almak", metin: `${bulunma(s.sehir.ad)} ortalama bir 2+1 daire ${tl(s, fiyat)}.${se.length === 1 ? " Şu an buna gücün yetmiyor (en az %25 peşinat ve düzenli gelir lazım)." : ""}`, secenekler: se };
  },
  bosan: () => ({ baslik: "Boşanma", metin: `${s.es.ad} ile boşanmak istediğine emin misin?`, secenekler: [
    { t: "Evet, boşan", f: () => { const ad = s.es.ad; para(s, -Math.max(0, s.para) * 0.4); s.es = null; s.eskiEsler++; deg(s, "mutluluk", -10); return `${ad} ile boşandınız. Mal paylaşımı canını yaktı.`; } },
    { t: "Hayır, bir şans daha", f: () => { s.es.iliski += 10; return "Evlilik danışmanına gitmeye karar verdiniz."; } },
  ] }),
};

function kararGetir(k) {
  if (k.ozel) return OZEL[k.ozel](k);
  const o = OLAYLAR.find(x => x.id === k.olay);
  return { baslik: "Bir şey oldu", metin: o.metin, secenekler: o.secenekler.map(x => ({ t: x.t, f: () => x.f(s) })) };
}

function gecersizKararlariAt() {
  while (s.kuyruk.length) {
    const k = s.kuyruk[0];
    const o = k.olay && OLAYLAR.find(x => x.id === k.olay);
    if (k.olay && (!o || (o.kosul && !o.kosul(s)))) { s.kuyruk.shift(); continue; }
    if (k.ozel === "dugun" && !s.sevgili) { s.kuyruk.shift(); continue; }
    if (k.ozel === "flort" && (!s.adaylar || s.sevgili || s.es)) { s.kuyruk.shift(); continue; }
    if ((k.ozel === "bosan") && !s.es) { s.kuyruk.shift(); continue; }
    break;
  }
}

function kararVer(i) {
  gecersizKararlariAt();
  const k = s.kuyruk[0];
  if (!k) return ciz();
  const karar = kararGetir(k);
  s.kuyruk.shift();
  const secilen = karar.secenekler[i];
  const sonuc = secilen.f();
  if (sonuc) log(k.olay ? `${karar.metin} » ${secilen.t}: ${sonuc}` : sonuc, k.ozel ? "onemli" : "olay");
  if (s.es) s.es.iliski = sinirla(s.es.iliski);
  olumKontrol();
  kaydet();
  ciz();
}

// ── Aktiviteler ──────────────────────────────────────────────
function egitimYeter(m) {
  if (m.bolum) return s.bolum === m.bolum;
  if (m.egitim === "meslek") return s.diploma === "meslek";
  return EGITIM_SIRASI[s.diploma] >= EGITIM_SIRASI[m.egitim];
}

const AKTIVITELER = [
  { id: "ders", ikon: "📚", ad: "Ders çalış", uygun: () => s.okul, f: () => { deg(s, "zeka", rnd(2, 5)); deg(s, "mutluluk", -2); s.calisma += 6; return "Kafa patlattın, soru bankası bitirdin."; } },
  { id: "kitap", ikon: "📖", ad: "Kitap oku", uygun: () => s.yas >= 7, f: () => { deg(s, "zeka", rnd(1, 3)); deg(s, "mutluluk", 1); const k = KITAPLAR.filter(x => s.yas >= x.yas).pop(); return `${sec(k.liste)} okudun.`; } },
  { id: "spor", ikon: "🏃", ad: "Spor yap", uygun: () => s.yas >= 6, f: () => { deg(s, "saglik", rnd(2, 6)); deg(s, "mutluluk", 2); return sec(s.yas < 13 ? ["Bisikletle mahalleyi turladın.", "Yüzme kursuna başladın.", "Okulun futbol takımına girdin.", "İp atlamada sınıf birincisi oldun."]
    : s.yas < 18 ? ["Okulun voleybol takımında oynadın.", "Halı sahaya gittin.", "Basketbol kursuna yazıldın."]
    : s.yas < 60 ? ["Sahilde koştun.", "Halı sahaya gittin.", "Spor salonuna yazıldın.", "Akşam yürüyüşlerine başladın."]
    : ["Parkta sabah yürüyüşü yaptın.", "Su jimnastiğine başladın.", "Parktaki spor aletlerinde egzersiz yaptın."]); } },
  { id: "doktor", ikon: "🩺", ad: "Doktora git", uygun: () => s.yas >= 1, karar: "doktor" },
  { id: "arkadas", ikon: "🎉", ad: "Arkadaşlarla takıl", uygun: () => s.yas >= 8, f: () => { if (s.yas >= 18) para(s, -2000); deg(s, "mutluluk", rnd(3, 8)); return sec(s.yas < 13 ? ["Sokakta saklambaç oynadınız.", "Mahallede top oynadınız.", "Arkadaşının doğum gününe gittin.", "Bilye ve misket oynadınız."]
    : s.yas < 18 ? ["Okul çıkışı simit yiyip sohbet ettiniz.", "Arkadaşının evinde oyun oynadınız.", "Birlikte sinemaya gittiniz."]
    : s.yas < 60 ? ["Çay bahçesinde saatlerce sohbet ettiniz.", "Gece boyu okey oynadınız.", "Sahilde çekirdek çitlediniz.", "Kafede oyun oynadınız."]
    : ["Kahvehanede tavla oynadınız.", "Parkta bankta oturup eski günleri andınız.", "Komşularla çay içtiniz."]); } },
  { id: "isAra", ikon: "💼", ad: "İş ara", uygun: () => s.yas >= 16 && !s.is && !s.emekli && !s.askerde && (!s.okul || s.okul.bolum === "aof"), f: () => {
    const alimYok = s.alimDonduYil === yil(s);
    const uygun = MESLEKLER.filter(m => egitimYeter(m) && (!m.kpss || (s.kpss && !alimYok)));
    const karistir = d => d.sort(() => Math.random() - 0.5);
    // Önce kendi alanındaki ve memurluk ilanları, sonra bir iki genel ilan
    const alan = uygun.filter(m => m.bolum || m.kpss || m.egitim === "meslek");
    const genel = karistir(uygun.filter(m => !alan.includes(m)));
    s.ilanlar = alan.concat(genel.slice(0, alan.length ? 1 : 4)).map(m => m.ad);
    if (alimYok && s.kpss) log("Kamuda alım dondurulduğu için bu yıl memurluk ilanı yok.");
    s.kuyruk.unshift({ ozel: "isIlanlari" });
  } },
  { id: "kpss", ikon: "📝", ad: "KPSS'ye gir", uygun: () => s.yas >= 18 && !s.kpss && !s.okul && EGITIM_SIRASI[s.diploma] >= 3, f: () => {
    const puan = sinirla(Math.round(s.zeka * 0.8 + rnd(0, 30)));
    if (puan >= 70) { s.kpss = true; deg(s, "mutluluk", 8); return `KPSS'den ${puan} aldın! Artık memurluk ilanlarına başvurabilirsin.`; }
    deg(s, "mutluluk", -4); return `KPSS'den ${puan} aldın, atanmak için yetmedi. Seneye tekrar dene.`;
  } },
  { id: "istifa", ikon: "🚪", ad: "İşi bırak", uygun: () => s.is, f: () => { const ad = s.is.ad, kendi = s.is.kendi; isiBirak(s); deg(s, "mutluluk", 3); return kendi ? `İşletmeni devrettin, artık ${ad} değilsin.` : `${ad} işinden istifa ettin. Patronun yüzüne kapıyı çarptın.`; } },
  { id: "flort", ikon: "💘", ad: "Biriyle tanış", uygun: () => s.yas >= 18 && !s.es && !s.sevgili, f: () => {
    s.adaylar = [yeniKisi(s), yeniKisi(s), yeniKisi(s)];
    for (const k of s.adaylar) k.ilgi = rnd(1, 3); // karşı tarafın sana ilgisi: 1 az, 3 çok
    s.kuyruk.unshift({ ozel: "flort" });
  } },
  { id: "bulus", ikon: "🌹", ad: "Sevdiğinle vakit geçir", uygun: () => s.sevgili || s.es, f: () => { const k = s.es || s.sevgili; k.iliski = sinirla(k.iliski + rnd(5, 12)); deg(s, "mutluluk", 4); return `${k.ad} ile ${sec(["Boğaz'da çay içtiniz.", "sinemaya gittiniz.", "sahilde yürüdünüz.", "kahvaltıya gittiniz.", "evde film izlediniz."])}`; } },
  { id: "teklif", ikon: "💍", ad: "Evlenme teklif et", uygun: () => s.sevgili && s.yas >= 18, f: () => {
    if (s.sevgili.iliski < 55 || !sans(0.4 + s.sevgili.iliski / 200)) { s.sevgili.iliski -= 10; deg(s, "mutluluk", -6); return `${s.sevgili.ad}: "Daha erken, biraz bekleyelim."`; }
    s.kuyruk.unshift({ ozel: "dugun" });
  } },
  { id: "ayril", ikon: "💔", ad: "Ayrıl", uygun: () => s.sevgili, f: () => { const ad = s.sevgili.ad; s.sevgili = null; deg(s, "mutluluk", -4); return `${ad} ile ayrıldın.`; } },
  { id: "cocuk", ikon: "👶", ad: "Çocuk sahibi ol", uygun: () => (s.es || s.sevgili) && s.yas >= 18 && s.yas <= 46 && s.cocuklar.length < 8, f: () => {
    if (!sans(0.6 / (1 + s.cocuklar.length * 0.4) * (s.yas > 38 ? 0.5 : 1))) return "Bu yıl olmadı. Belki seneye.";
    const c = yeniCocuk(s.zeka, s.yas, s.aile.seviye);
    s.cocuklar.push(c); deg(s, "mutluluk", 15);
    let m = `${c.cinsiyet === "kadin" ? "Kızın" : "Oğlun"} ${c.ad} dünyaya geldi! Hoş geldin bebek.`;
    if (!s.es && s.sevgili) {
      if (sans(0.55)) { s.sevgili.iliski = sinirla(s.sevgili.iliski + 10); m += ` Evli değilsiniz ama ${s.sevgili.ad} ile çocuğu birlikte büyütmeye karar verdiniz. Mahallede biraz dedikodu oldu.`; }
      else { m += ` ${s.sevgili.ad} sorumluluğu kaldıramadı ve ayrıldı. Çocuğunu tek başına büyüteceksin.`; s.sevgili = null; deg(s, "mutluluk", -8); }
    }
    return m;
  } },
  { id: "evlatEdin", ikon: "🤱", ad: "Evlat edin", uygun: () => s.yas >= 25 && s.yas <= 55 && s.para > 60000 && s.cocuklar.length < 8, f: () => {
    if (!sans(0.5)) { para(s, -10000); return "Sosyal hizmetlere başvurdun. İnceleme sürüyor, bu yıl sonuç çıkmadı."; }
    const yas = rnd(0, 6); const c = yeniCocuk(rnd(30, 70), s.yas - yas, s.aile.seviye); c.evlatlik = true;
    if (yas >= 6) c.okul = { tur: "ilkokul", ad: "İlkokul", bitis: 10 };
    para(s, -30000); s.cocuklar.push(c); deg(s, "mutluluk", 15);
    return `Uzun bir sürecin ardından ${yas} yaşındaki ${c.ad} ailene katıldı. Artık evin neşesi o.`;
  } },
  { id: "bosan", ikon: "⚖️", ad: "Boşan", uygun: () => s.es, karar: "bosan" },
  { id: "kirala", ikon: "🔑", ad: "Ev kirala", uygun: () => s.yas >= 18 && (s.konut === "aile" || s.konut === "yurt"), f: () => {
    s.kira = AYAR.bazKira * s.sehir.kira * rnd(85, 115) / 100; s.konut = "kira";
    para(s, -s.kira * 2); deg(s, "mutluluk", 6);
    return `${bulunma(s.sehir.ad)} aylık ${tl(s, s.kira)} kirası olan bir eve çıktın. Depozito ve komisyonla ${tl(s, s.kira * 2)} gitti.`;
  } },
  { id: "aileyeDon", ikon: "🏡", ad: "Aile evine dön", uygun: () => s.konut === "kira" && !s.es && (s.anne || s.baba), f: () => { s.konut = "aile"; s.kira = 0; deg(s, "mutluluk", -3); return "Aile evine geri döndün. Annen odanı aynen bırakmış."; } },
  { id: "evAl", ikon: "🏠", ad: "Ev satın al", uygun: () => s.yas >= 20 && s.konut !== "evSahibi", karar: "evAl" },
  { id: "ehliyet", ikon: "🪪", ad: "Ehliyet al", uygun: () => s.yas >= 18 && !s.ehliyet, f: () => {
    para(s, -25000);
    if (!sans(0.65 + s.zeka / 400)) { deg(s, "mutluluk", -4); return "Direksiyon sınavında yokuşta kaldın, motoru stop ettirdin. Seneye tekrar."; }
    s.ehliyet = true; deg(s, "mutluluk", 5); return "Sürücü kursunu bitirdin, ehliyetini aldın!";
  } },
  { id: "dil", ikon: "🗣️", ad: "İngilizce kursu", uygun: () => s.yas >= 14 && !s.dil && !s.askerde, f: () => {
    if (s.yas >= 18) para(s, -20000);
    deg(s, "zeka", 3);
    if (!sans(0.5 + s.zeka / 200)) return "Kursa gittin ama \"present perfect\" bir türlü oturmadı. Seneye devam.";
    s.dil = true; return "İngilizce sertifikanı aldın. İş başvurularında artık bir adım öndesin.";
  } },
  { id: "yl", ikon: "🎓", ad: "Yüksek lisans yap", uygun: () => s.diploma === "universite" && !s.yuksekLisans && !s.okul && !s.askerde, f: () => {
    para(s, -40000); deg(s, "mutluluk", -3); deg(s, "zeka", 4); s.yuksekLisans = true;
    if (s.is) { s.is.maas *= 1.1; return "Akşamları derslere gidip yüksek lisansını bitirdin. Maaşına %10 artış geldi."; }
    return "Yüksek lisansını bitirdin. Tez savunmasında elin ayağın titredi ama geçtin.";
  } },
  { id: "kendiIs", ikon: "🏪", ad: "Kendi işini kur", uygun: () => s.yas >= 21 && !s.is && !s.emekli && !s.okul && !s.askerde, karar: "kendiIs" },
  { id: "isBuyut", ikon: "📈", ad: "İşini büyüt", uygun: () => s.is && s.is.kendi, karar: "isBuyut" },
  { id: "siyaset", ikon: "🏛️", ad: "Siyasete gir", uygun: () => s.yas >= 21 && !s.siyaset, karar: "partiyeKatil" },
  { id: "siyasiCalisma", ikon: "📣", ad: "Siyasi çalışma yap", uygun: () => s.siyaset, f: () => {
    para(s, -5000); deg(s, "mutluluk", -1);
    const art = rnd(4, 10) + Math.round((s.zeka - 50) / 10) + (s.dil ? 1 : 0);
    s.siyaset.itibar = sinirla(s.siyaset.itibar + art);
    return `${sec(["Mahalle mahalle dolaşıp esnafla çay içtin.", "Bir televizyon programında konuştun.", "Teşkilat kongresinde kürsüye çıktın.", "Pazar yerinde vatandaşları dinledin.", "Bir yardım kampanyası düzenledin."])} İtibarın ${art} puan arttı (${s.siyaset.itibar}).`;
  } },
  { id: "siyasettenCekil", ikon: "🚪", ad: "Siyaseti bırak", uygun: () => s.siyaset, f: () => { const ad = MAKAMLAR[s.siyaset.makam].ad; makamBitti(s); s.siyaset = null; return `Siyaseti bıraktın. ${ad !== "Parti üyesi" ? ad + " olarak son günündü." : ""}`; } },
  { id: "sigaraBirak", ikon: "🚭", ad: "Sigarayı bırak", uygun: () => s.sigara, f: () => { if (sans(0.4)) { s.sigara = false; deg(s, "saglik", 5); return "Sigarayı bıraktın! Merdiven çıkarken artık nefes nefese kalmıyorsun."; } deg(s, "mutluluk", -3); return "Üç gün dayandın, sonra bir çayın yanında yine yaktın."; } },
  { id: "evcil", ikon: "🐾", ad: "Evcil hayvan sahiplen", uygun: () => s.yas >= 8 && !s.evcil, karar: "evcil" },
  { id: "cocukZaman", ikon: "🧸", ad: "Çocuklarınla vakit geçir", uygun: () => s.cocuklar.some(c => !c.olu && s.yas - c.dogum < 18), f: () => {
    for (const c of s.cocuklar) if (!c.olu && s.yas - c.dogum < 18) c.zeka = sinirla(c.zeka + 1);
    deg(s, "mutluluk", 6); return sec(["Çocuklarınla parkta uçurtma uçurdunuz.", "Hafta sonu hep birlikte piknik yaptınız.", "Çocuklarına ödevlerinde yardım ettin.", "Birlikte hayvanat bahçesine gittiniz."]);
  } },
  { id: "ozelDers", ikon: "✏️", ad: "Çocuğuna özel ders aldır", uygun: () => s.yas >= 18 && s.cocuklar.some(c => !c.olu && s.yas - c.dogum >= 10 && s.yas - c.dogum < 18), f: () => {
    const liste = s.cocuklar.filter(c => !c.olu && s.yas - c.dogum >= 10 && s.yas - c.dogum < 18);
    para(s, -30000 * liste.length);
    for (const c of liste) c.zeka = sinirla(c.zeka + rnd(2, 4));
    return `${liste.map(c => c.ad).join(" ve ")} için özel öğretmen tuttun. Netler artmaya başladı.`;
  } },
  { id: "bagis", ikon: "🤲", ad: "Bağış yap", uygun: () => s.yas >= 18 && s.para > 50000, f: () => { para(s, -10000); deg(s, "mutluluk", 5); return sec(["Bir köy okuluna kitap ve mont bağışladın.", "Hayvan barınağına mama bağışladın.", "Deprem bölgesindeki bir aileye yardım gönderdin.", "Bir öğrenciye burs vermeye başladın."]); } },
  { id: "araba", ikon: "🚗", ad: "Araba al", uygun: () => s.yas >= 18 && !s.araba && s.ehliyet, f: () => {
    const fiyat = AYAR.arabaFiyati * (s.arabaCarpani || 1);
    if (s.para < fiyat) return `Sıfır araba ${tl(s, fiyat)}. Biraz daha biriktirmen lazım.`;
    para(s, -fiyat); s.araba = true; deg(s, "mutluluk", 10); return "Arabanı aldın! İlk iş göbeğine nazar boncuğu taktın.";
  } },
  { id: "yatirim", ikon: "💼", ad: "Yatırım yap", uygun: () => s.yas >= 18 && (s.para > 1000 || yatirimToplam(s) > 0), karar: "yatirim" },
  { id: "tatil", ikon: "🏖️", ad: "Tatile git", uygun: () => s.yas >= 18, f: () => { para(s, -35000); deg(s, "mutluluk", rnd(8, 14)); deg(s, "saglik", 2); return sec(["Bodrum'da bir hafta geçirdin.", "Kapadokya'da balona bindin.", "Karadeniz yaylalarını gezdin.", "Kaş'ta denize girdin."]); } },
  { id: "emekli", ikon: "👴", ad: "Emekli ol", uygun: () => !s.emekli && s.yas >= AYAR.emeklilikYasi[s.cinsiyet] + (s.emeklilikDuzeltme || 0) && s.hizmetYili >= AYAR.emeklilikHizmetYili, f: () => {
    const sonMaas = s.is ? s.is.maas : (s.sonMaas || AYAR.asgariUcret);
    s.emekliMaas = Math.max(AYAR.asgariUcret * 0.6, sonMaas * 0.7);
    const ikramiye = sonMaas * s.hizmetYili * 0.8;
    para(s, ikramiye); isiBirak(s); s.emekli = true; deg(s, "mutluluk", 12);
    return `Emekli oldun! ${tl(s, ikramiye)} ikramiye aldın. Aylık emekli maaşın: ${tl(s, s.emekliMaas)}.`;
  } },
];

function aktiviteYap(id) {
  const a = AKTIVITELER.find(x => x.id === id);
  if (!a || !a.uygun() || s.yapilan[id] || s.kuyruk.length || s.olu) return;
  s.yapilan[id] = true;
  panelKapat();
  if (a.karar) s.kuyruk.unshift({ ozel: a.karar });
  else { const sonuc = a.f(); if (sonuc) log(sonuc); }
  olumKontrol();
  kaydet();
  ciz();
}

// ── Kayıt ────────────────────────────────────────────────────
function kaydet() {
  try {
    const kopya = { ...s, sehir: s.sehir.ad, aile: s.aile.id };
    localStorage.setItem(KAYIT_ANAHTARI, JSON.stringify(kopya));
  } catch (e) { /* kayıt yapılamazsa oyun devam eder */ }
}
function yukle() {
  try {
    const v = JSON.parse(localStorage.getItem(KAYIT_ANAHTARI));
    if (!v) return null;
    v.sehir = SEHIRLER.find(x => x.ad === v.sehir) || SEHIRLER[0];
    v.aile = AILE_DURUMLARI.find(x => x.id === (ESKI_AILE[v.aile] || v.aile)) || AILE_DURUMLARI[3];
    // Eski kayıtlar için yeni alanlar
    v.hukumet = v.hukumet || sec(ITTIFAKLAR).id;
    v.emeklilikDuzeltme = v.emeklilikDuzeltme || 0;
    v.faturaCarpani = v.faturaCarpani || 1;
    v.arabaCarpani = v.arabaCarpani || 1;
    yatirimHazirla(v);
    v.hastaliklar = v.hastaliklar || []; v.siyaset = v.siyaset || null;
    v.kusak = v.kusak || 1; v.soy = v.soy || []; v.dogumYili = v.dogumYili || AYAR.baslangicYili;
    kisiTamamla(v, v.es); kisiTamamla(v, v.sevgili);
    (v.cocuklar || []).forEach(cocukTamamla);
    return v;
  } catch (e) { return null; }
}

// ── Arayüz ───────────────────────────────────────────────────
const $ = id => document.getElementById(id);
function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

const EGITIM_ADI = { yok: "Okula gitmedi", ilkokul: "İlkokul", ortaokul: "Ortaokul", lise: "Lise", meslek: "Meslek lisesi", universite: "Üniversite" };

function avatar() {
  const k = kadinMi(s), y = s.yas;
  if (s.olu) return "🪦";
  if (y < 3) return "👶";
  if (y < 13) return k ? "👧" : "👦";
  if (y < 60) return k ? "👩" : "👨";
  return k ? "👵" : "👴";
}

function durumSatiri() {
  if (s.askerde) return "Askerde 🪖";
  if (s.kuyruk.some(k => k.ozel === "lgs" || k.ozel === "yks")) return "Sınav sonucunu bekliyor";
  if (s.siyaset && s.siyaset.makam !== "uye") return `${MAKAMLAR[s.siyaset.makam].ad} · ${partiAdi(s.siyaset.parti)}`;
  if (s.okul) return s.okul.tur === "universite" ? `Üniversite öğrencisi · ${s.okul.ad}` : s.okul.ad;
  if (s.is && s.is.vekalet) return `${s.is.ad} (müdüre emanet)`;
  if (s.is) return `${s.is.unvan ? "Kıdemli " : ""}${s.is.ad}${s.is.sube > 1 ? ` (${s.is.sube} şube)` : ""} · ${tl(s, s.is.maas)}/ay`;
  if (s.emekli) return `Emekli · ${tl(s, s.emekliMaas)}/ay`;
  if (s.yas < 6) return "Çocuk";
  return s.yas < 18 ? "Okulu bıraktı" : "İşsiz";
}

function ciz() {
  $("avatar").textContent = avatar();
  $("isim").textContent = `${s.ad} ${s.soyad}`;
  $("altBilgi").textContent = `${s.yas} yaşında · ${s.sehir.ad} · ${yil(s)}`;
  $("durum").textContent = durumSatiri();
  $("para").textContent = tl(s, s.para);
  $("para").className = s.para < 0 ? "para eksi" : "para";
  for (const st of ["saglik", "mutluluk", "zeka"]) {
    $(`bar-${st}`).style.width = s[st] + "%";
    $(`bar-${st}`).className = "dolgu " + (s[st] < 30 ? "dusuk" : s[st] < 60 ? "orta" : "iyi");
    $(`deger-${st}`).textContent = s[st];
  }
  // Günlük
  let html = "", sonYas = -1;
  for (const g of s.log.slice(-250)) {
    if (g.yas !== sonYas) { html += `<div class="yasBaslik">Yaş ${g.yas}</div>`; sonYas = g.yas; }
    html += `<div class="satir ${g.tur}">${esc(g.metin)}</div>`;
  }
  $("gunluk").innerHTML = html;
  $("gunluk").scrollTop = $("gunluk").scrollHeight;
  $("ilerle").disabled = s.olu;
  $("ilerle").textContent = s.olu ? "Hayat sona erdi" : "＋ Yaş";
  // Karar ya da son
  gecersizKararlariAt();
  if (s.olu) sonEkrani();
  else if (s.kuyruk.length) kararGoster();
  else $("modal").hidden = true;
}

function kararGoster() {
  const k = kararGetir(s.kuyruk[0]);
  $("modalBaslik").textContent = k.baslik;
  $("modalMetin").textContent = k.metin;
  $("modalSecenekler").innerHTML = k.secenekler.map((x, i) => `<button class="secenek" data-i="${i}">${esc(x.t)}</button>`).join("");
  $("modal").hidden = false;
}

function sonEkrani() {
  const net = servet(s);
  const ozet = [
    `${s.yas} yıl yaşadın (${s.dogumYili || AYAR.baslangicYili}–${yil(s)})${s.kusak > 1 ? `, ailenin ${s.kusak}. kuşağıydın` : ""}.`,
    `Eğitim: ${EGITIM_ADI[s.diploma]}${s.bolum ? " (" + BOLUMLER.find(b => b.id === s.bolum).ad + ")" : ""}`,
    `Çalışma hayatı: ${s.hizmetYili} yıl${s.emekli ? ", emekli oldu" : ""}`,
    `Aile: ${s.es ? s.es.ad + " ile evli" : s.dul ? "Dul" : s.eskiEsler ? "Boşanmış" : "Bekâr"}, ${s.cocuklar.length} çocuk`,
    `Geride bıraktığı servet: ${tl(s, net)}`,
  ];
  const puan = Math.round(s.yas * 2 + s.cocuklar.length * 15 + (s.es ? 20 : 0) + s.hizmetYili + Math.max(0, Math.log10(Math.max(1, net)) * 8) + s.mutluluk);
  $("modalBaslik").textContent = "Hayat sona erdi";
  $("modalMetin").innerHTML = `<div class="mezar"><span class="tas">🪦</span><br><b>${esc(s.ad)} ${esc(s.soyad)}</b><br>${s.dogumYili || AYAR.baslangicYili} – ${yil(s)}<br><i>"${esc(mezarYazisi())}"</i></div>
    <p>${esc(s.olumNedeni)}</p><ul>${ozet.map(o => `<li>${esc(o)}</li>`).join("")}</ul><p class="puan">Hayat puanın: <b>${puan}</b></p>`;
  const devam = devamEdilebilir(s);
  if (devam.length) {
    $("modalMetin").innerHTML += `<h3>Çocukların</h3><p class="ipucu">Birini seçip hayata onunla devam edebilirsin. Miras, çocuklar${s.es ? " ve eşin" : ""} arasında eşit paylaşılır.</p>`;
  }
  $("modalSecenekler").innerHTML = devam.map((c, i) => `<button class="secenek cocukSec" data-c="${i}"><b>${esc(c.ad)} olarak devam et</b><br><small>${s.yas - c.dogum} yaşında · ${esc(cocukDurum(c, s.yas - c.dogum) || "-")} · zekâ ${c.zeka} · birikimi ${tl(s, c.para)}</small></button>`).join("")
    + `<button class="secenek ana" id="yeniden">Yeni bir hayata başla</button>`;
  $("modal").hidden = false;
  for (const b of document.querySelectorAll(".cocukSec")) b.onclick = e => { e.stopPropagation(); cocuklaDevam(+b.dataset.c); };
  $("yeniden").onclick = () => { try { localStorage.removeItem(KAYIT_ANAHTARI); } catch (e) { /* yok say */ } ekranBaslangic(); };
}

function mezarYazisi() {
  if (s.cocuklar.length >= 3) return "Kalabalık bir aile bıraktı, sofrası hep dolu olurdu.";
  if (s.para < 0) return "Borçlarını ödeyemeden gitti. Alacaklılar üzgün.";
  if (s.diploma === "universite" && s.bolum === "tip") return "Nice hayat kurtardı.";
  if (s.emekli) return "Emekliliğinin tadını çıkardı, tavlada yenilmezdi.";
  if (s.mutluluk > 70) return "Güler yüzlü, iyi bir insandı.";
  return "Her şeye rağmen yaşadı.";
}

function panelAc(tur) {
  if (s.olu || s.kuyruk.length) return;
  let html = "";
  if (tur === "aktivite") {
    $("panelBaslik").textContent = "Bu yıl ne yapmak istersin?";
    const liste = AKTIVITELER.filter(a => a.uygun());
    html = `<div class="aktiviteler">${liste.map(a => `<button class="aktivite" data-a="${a.id}" ${s.yapilan[a.id] ? "disabled" : ""}><span>${a.ikon}</span>${a.ad}</button>`).join("")}</div>
      <p class="ipucu">Her aktivite yılda bir kez yapılabilir.</p>`;
  } else {
    $("panelBaslik").textContent = "Hayatım";
    const { gelir, gider } = aylikGelirGider();
    const konut = { aile: "Ailesinin yanında", yurt: "KYK yurdunda", kira: `Kirada (${tl(s, s.kira)}/ay)`, evSahibi: "Kendi evinde" }[s.konut];
    const satirlar = [
      ...(s.kusak > 1 ? [["Kuşak", `${s.kusak}. kuşak · ${s.soy.map(x => x.ad.split(" ")[0]).join(" → ")} → ${s.ad}`]] : []),
      ["Aile", `${s.aile.ad} · Anne ${s.anne ? "hayatta" : "vefat etti"}, baba ${s.baba ? "hayatta" : "vefat etti"}`],
      ["Durum", durumSatiri()],
      ["Eğitim", EGITIM_ADI[s.diploma] + (s.bolum ? " · " + BOLUMLER.find(b => b.id === s.bolum).ad : "")],
      ["Askerlik", { yok: "Yapılmadı", tamam: "Yapıldı", muaf: "-", gidiyor: "Askerde" }[s.askerlik]],
      ["KPSS", s.kpss ? "Geçti" : "-"],
      ["Sağlık durumu", (s.hastaliklar || []).length ? s.hastaliklar.map(x => `${hastalikBul(x.id).ad}${x.kontrol ? " (kontrol altında)" : ""}`).join(", ") : "Kronik hastalık yok"],
      ["Sigara", s.sigara ? "İçiyor" : "İçmiyor"],
      ...(s.is && s.is.vekalet ? [["Şirketin", `${s.is.ad}${s.is.sube > 1 ? ` (${s.is.sube} şube)` : ""} · müdüre emanet · ${tl(s, s.is.maas)}/ay kâr payı`]] : []),
      ...(s.siyaset ? [["Siyaset", `${partiAdi(s.siyaset.parti)} · ${MAKAMLAR[s.siyaset.makam].ad} · itibar ${s.siyaset.itibar}`]] : []),
      ["Konut", konut],
      ["Araba / ehliyet", `${s.araba ? "Araba var" : "Araba yok"} · ${s.ehliyet ? "ehliyet var" : "ehliyet yok"}`],
      ["Beceriler", [s.dil && "İngilizce", s.yuksekLisans && "Yüksek lisans"].filter(Boolean).join(", ") || "-"],
      ...(s.evcil ? [["Evcil hayvan", s.evcil]] : []),
      ["İlişki", s.es ? `${s.es.ad} (${s.yas + (s.es.yasFark || 0)}) ile evli · uyum %${s.es.iliski}` : s.sevgili ? `${s.sevgili.ad} (${s.yas + (s.sevgili.yasFark || 0)}) ile sevgili · uyum %${s.sevgili.iliski}` : s.dul ? "Dul" : "Bekâr"],
      ...(s.es || s.sevgili ? [[s.es ? "Eşin" : "Sevgilin", kisiOzet(s, s.es || s.sevgili)]] : []),
      ["Çocuklar", s.cocuklar.length ? "" : "-"],
      ...s.cocuklar.map(c => [`· ${c.ad} (${s.yas - c.dogum})`, cocukDurum(c, s.yas - c.dogum) || "-"]),
      ["Nakit", tl(s, s.para)],
      ...YATIRIM_ARACLARI.filter(a => (s.yatirim || {})[a.id] > 0).map(a => [`${a.ikon} ${a.ad}`, tl(s, s.yatirim[a.id]) + (a.id === "mevduat" && s.faizCek ? ` · faiz geliri ayda ${tl(s, s.faizGeliri || s.yatirim.mevduat * (s.enflasyon + 0.02) / 12)}` : "")]),
      ["Aylık gelir / gider", s.yas >= 18 ? `${tl(s, gelir)} / ${tl(s, gider)}` : "-"],
      ["Yıllık enflasyon", `%${Math.round(s.enflasyon * 100)}`],
      ["Hükümet", `${hukumet(s).ad} (${hukumet(s).vaat.split(":")[0]})`],
      ["Sonraki genel seçim", String(GENEL_SECIM_ILK + Math.max(0, Math.ceil((yil(s) + 1 - GENEL_SECIM_ILK) / 5)) * 5)],
      ["Emeklilik yaşı", String(AYAR.emeklilikYasi[s.cinsiyet] + (s.emeklilikDuzeltme || 0))],
    ];
    html = `<table class="hayatim">${satirlar.map(([a, b]) => `<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join("")}</table>`;
  }
  $("panelIcerik").innerHTML = html;
  $("panel").hidden = false;
}
function panelKapat() { $("panel").hidden = true; }

function ekranBaslangic() {
  $("oyun").hidden = true; $("modal").hidden = true; $("panel").hidden = true;
  $("baslangic").hidden = false;
  const kayit = yukle();
  $("devam").hidden = !kayit || kayit.olu;
  $("aileSec").innerHTML = `<option value="">Rastgele</option>` + AILE_DURUMLARI.map(x => `<option value="${x.id}">${x.ad} aile</option>`).join("");
  $("sehirSec").innerHTML = `<option value="">Rastgele</option>` + SEHIRLER.map(x => `<option>${x.ad}</option>`).join("");
}
function ekranOyun() {
  $("baslangic").hidden = true; $("oyun").hidden = false;
  ciz();
}

function baslat() {
  $("dog").onclick = () => yeniHayat({ ad: $("adGir").value, cinsiyet: $("cinsiyetSec").value, sehir: $("sehirSec").value, aile: $("aileSec").value });
  $("devam").onclick = () => { s = yukle(); ekranOyun(); };
  $("ilerle").onclick = yasIlerlet;
  $("aktiviteBtn").onclick = () => panelAc("aktivite");
  $("hayatimBtn").onclick = () => panelAc("hayatim");
  $("panelKapat").onclick = panelKapat;
  $("panelIcerik").onclick = e => { const b = e.target.closest("[data-a]"); if (b) aktiviteYap(b.dataset.a); };
  $("modalSecenekler").onclick = e => { const b = e.target.closest("[data-i]"); if (b) kararVer(+b.dataset.i); };
  $("menuBtn").onclick = () => { kaydet(); ekranBaslangic(); };
  ekranBaslangic();
}

document.addEventListener("DOMContentLoaded", baslat);
