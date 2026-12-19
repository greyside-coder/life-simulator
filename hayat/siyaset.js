// Hayat: Türkiye — seçimler ve hükümet politikaları (kurgusal ve tarafsız).
// Oyuncu oy verebilir ama sonucu tek başına belirleyemez; kazanan hükümetin
// politikası maaşları, enflasyonu ve işsizliği etkiler.

const hukumet = st => ITTIFAKLAR.find(x => x.id === st.hukumet) || ITTIFAKLAR[0];

function secimYili(st, ilk) { return yil(st) >= ilk && (yil(st) - ilk) % 5 === 0; }

function secimSonucu(st, oy) {
  // Mevcut hükümetin hafif avantajı, ekonomi kötüyse dezavantajı var; tek bir oy neredeyse hiçbir şey değiştirmez
  const agirlik = ITTIFAKLAR.map(x => {
    let a = 1;
    if (x.id === st.hukumet) a += st.enflasyon > 0.3 ? -0.3 : 0.3;
    if (x.id === oy) a += 0.02;
    return a;
  });
  let r = Math.random() * agirlik.reduce((t, x) => t + x, 0);
  for (let i = 0; i < ITTIFAKLAR.length; i++) { r -= agirlik[i]; if (r <= 0) return ITTIFAKLAR[i]; }
  return ITTIFAKLAR[0];
}

function secimSonucuYaz(st, oy) {
  const eski = st.hukumet;
  const k = secimSonucu(st, oy);
  st.hukumet = k.id;
  const oran = rnd(38, 54);
  let metin = eski === k.id
    ? `Genel seçim sonuçlandı: ${k.ad} %${oran} oyla iktidarda kaldı.`
    : `Genel seçim sonuçlandı: ${k.ad} %${oran} oyla yeni hükümeti kurdu. Vaadi: ${k.vaat}.`;
  if (oy) {
    if (oy === k.id) { deg(st, "mutluluk", 4); metin += " Oy verdiğin taraf kazandı, keyfin yerinde."; }
    else { deg(st, "mutluluk", -4); metin += " Oy verdiğin taraf kaybetti, biraz bozuldun."; }
  }
  return metin;
}

// Her yıl çağrılır
function siyasetYili(st) {
  if (secimYili(st, GENEL_SECIM_ILK)) {
    if (st.yas >= 18) st.kuyruk.push({ ozel: "secim" });
    else log(secimSonucuYaz(st, null) + (st.yas >= 10 ? " Sen henüz oy kullanamıyorsun ama sınıfta herkes bunu konuşuyor." : ""), "siyaset");
  }
  if (secimYili(st, YEREL_SECIM_ILK) && st.yas >= 18) st.kuyruk.push({ ozel: "yerelSecim" });
  // Hükümet icraatı: oyuncunun kontrolünde olmayan kararlar
  if (sans(0.25)) {
    const adaylar = POLITIKA_OLAYLARI.filter(o => (!o.hukumet || o.hukumet === st.hukumet) && (!o.kosul || o.kosul(st)));
    if (adaylar.length) log(sec(adaylar).f(st), "siyaset");
  }
  if (st.belediyeProjesi && sans(0.3)) { deg(st, "mutluluk", 3); log(`Belediye ${st.belediyeProjesi} sözünü tuttu, ${bulunma(st.sehir.ad)} açılış yapıldı.`, "siyaset"); st.belediyeProjesi = null; }
}

const POLITIKA_OLAYLARI = [
  // Gök İttifakı (büyüme)
  { hukumet: "gok", f: st => { deg(st, "mutluluk", 2); return "Hükümet yeni bir otoyol ve havalimanı projesini hizmete açtı."; } },
  { hukumet: "gok", f: st => { st.endeks *= 1.06; return "Merkez Bankası faizi indirdi. Kredi ucuzladı ama kurlar yükseldi."; } },
  { hukumet: "gok", kosul: st => st.is, f: st => { st.is.maas *= 1.05; return "Ekonomi hızlı büyüdü, şirketler maaşları artırdı."; } },
  // Çınar İttifakı (istikrar)
  { hukumet: "cinar", f: st => { st.alimDonduYil = yil(st); return "Kemer sıkma kararı: bu yıl kamuya yeni memur alımı yapılmayacak."; } },
  { hukumet: "cinar", f: st => { st.enflasyon = Math.max(0.03, st.enflasyon - 0.05); return "Faizler yükseltildi. Enflasyon düşmeye başladı ama kredi bulmak zorlaştı."; } },
  { hukumet: "cinar", kosul: st => st.para < 0, f: st => { st.para *= 1.05; deg(st, "mutluluk", -3); return "Kredi kartı faizleri arttı, borcun daha da büyüdü."; } },
  // Martı İttifakı (sosyal)
  { hukumet: "marti", kosul: st => st.is && st.is.maas < AYAR.asgariUcret * 1.3, f: st => { st.is.maas *= 1.08; deg(st, "mutluluk", 4); return "Asgari ücrete ara zam yapıldı, maaşın arttı."; } },
  { hukumet: "marti", kosul: st => st.emekli, f: st => { st.emekliMaas *= 1.1; deg(st, "mutluluk", 4); return "Emekli maaşlarına ek zam geldi."; } },
  { hukumet: "marti", f: st => { st.endeks *= 1.04; return "Sosyal yardımlar artırıldı. Bütçe açığı büyüdü, fiyatlar biraz daha yükseldi."; } },
  // Her hükümette olabilecekler
  { f: st => { st.emeklilikDuzeltme = Math.min(5, (st.emeklilikDuzeltme || 0) + 2); return "Yeni yasa: emeklilik yaşı 2 yıl yükseltildi."; } },
  { kosul: st => (st.emeklilikDuzeltme || 0) > 0, f: st => { st.emeklilikDuzeltme -= 2; deg(st, "mutluluk", 2); return "Emeklilik düzenlemesi: yaşa takılanlar için emeklilik yaşı 2 yıl düşürüldü."; } },
  { f: st => { st.kiraSinirYil = yil(st) + 2; return "Kira artışlarına iki yıllığına %25 sınır getirildi."; } },
  { f: st => { st.faturaCarpani = Math.min(1.5, (st.faturaCarpani || 1) * 1.05); deg(st, "mutluluk", -2); return "Elektrik ve doğalgaza zam geldi."; } },
  { f: st => { st.arabaCarpani = Math.min(2, (st.arabaCarpani || 1) * 1.15); return "Araçlara yeni vergi düzenlemesi geldi, araba fiyatları arttı."; } },
  { kosul: st => st.askerlik === "yok", f: st => "Bedelli askerlik ücreti güncellendi." },
];

// ── Oyuncunun siyasi kariyeri ────────────────────────────────
// s.siyaset = { parti, itibar (0-100), makam: uye|meclis|baskan|vekil|bakan, maas }
const MAKAMLAR = {
  uye: { ad: "Parti üyesi", maas: 0 },
  meclis: { ad: "Belediye meclis üyesi", maas: 0.8, yerel: true },
  baskan: { ad: "Belediye başkanı", maas: 4.5, yerel: true, tamZaman: true },
  vekil: { ad: "Milletvekili", maas: 5.5, tamZaman: true },
  bakan: { ad: "Bakan", maas: 7, tamZaman: true },
  cb: { ad: "Cumhurbaşkanı", maas: 9, tamZaman: true },
};
const partiAdi = id => id === "bagimsiz" ? "Bağımsız" : (ITTIFAKLAR.find(x => x.id === id) || {}).ad || "?";
const bagimsiz = st => st.siyaset && st.siyaset.parti === "bagimsiz";

function makamVer(st, makam) {
  st.siyaset.makam = makam;
  st.siyaset.maas = AYAR.asgariUcret * MAKAMLAR[makam].maas;
  if (!MAKAMLAR[makam].tamZaman || !st.is) return;
  if (st.is.kendi) {
    // Kendi şirketin elinde kalır; yönetimi bir müdüre bırakırsın, kâr payın biraz azalır
    if (!st.is.vekalet) { st.is.vekalet = true; st.is.maas *= 0.75; log(`${MAKAMLAR[makam].ad} olduğun için şirketinin yönetimini bir müdüre bıraktın. Şirket senin, kâr payını almaya devam ediyorsun.`); }
  } else { log(`${MAKAMLAR[makam].ad} olduğun için ${st.is.ad} işinden istifa ettin.`); isiBirak(st); }
}

// Görev bitince şirketin başına dönersin
function makamBitti(st) {
  if (st.is && st.is.vekalet) { st.is.vekalet = false; st.is.maas /= 0.75; log("Şirketinin başına geri döndün."); }
}

function siyasiKariyerYili(st) {
  const sy = st.siyaset;
  if (!sy) return;
  sy.itibar = sinirla(sy.itibar - 2 + (sy.makam !== "uye" ? 1 : 0));
  if (sy.makam !== "uye") {
    if (MAKAMLAR[sy.makam].tamZaman) st.hizmetYili++;
    deg(st, "mutluluk", 2);
    if (sans(0.12)) st.kuyruk.push({ ozel: "skandal" });
    if (sy.makam === "baskan" && sans(0.35)) { sy.itibar = sinirla(sy.itibar + 5); log(`Belediye başkanı olarak ${sec(["yeni bir park", "bir kütüphane", "bisiklet yolları", "bir aşevi", "yeni otobüs hatları"])} açtın. Kurdeleyi sen kestin.`, "siyaset"); }
    if (sy.makam === "vekil" && sans(0.25)) log(sec(["Mecliste ilk konuşmanı yaptın, elin ayağın titredi.", "Seçim bölgendeki bir yol sorunu için bakanlığa önerge verdin.", "Bir komisyon toplantısı gece yarısına kadar sürdü."]), "siyaset");
    if (sy.makam === "cb" && sans(0.4)) { const iyi = sans(0.55); sy.itibar = sinirla(sy.itibar + (iyi ? 5 : -7)); log(iyi ? sec(["Yurt dışı ziyaretinde önemli bir anlaşma imzaladın.", "Deprem bölgesine gidip yaraları sardın, halk takdir etti.", "Büyük bir sanayi tesisinin açılışını yaptın."]) : sec(["Bir açıklaman tartışma yarattı, muhalefet tepki gösterdi.", "Ekonomi kötü gidince faturası sana kesildi."]), "siyaset"); }
    if (sy.makam === "bakan" && sans(0.3)) { const iyi = sans(0.5); sy.itibar = sinirla(sy.itibar + (iyi ? 6 : -8)); log(iyi ? "Bakanlığının hazırladığı yasa meclisten geçti, gazeteler övdü." : "Bakanlığın bir kararı sert eleştirildi, istifa çağrıları yapıldı.", "siyaset"); }
  }
}

function genelSecimAdayligi(st, k) {
  // Önce ülke çapındaki sonuç, sonra senin seçim bölgen
  const metin = secimSonucuYaz(st, bagimsiz(st) ? null : st.siyaset.parti);
  const kazandi = st.hukumet === st.siyaset.parti;
  if (bagimsiz(st)) {
    if (sans(sinirla(st.siyaset.itibar / 220, 0.02, 0.45))) { makamVer(st, "vekil"); st.siyaset.itibar = sinirla(st.siyaset.itibar + 15); deg(st, "mutluluk", 20); return `${metin} Ve sürpriz: bağımsız aday olarak meclise girdin! Gazeteler manşetten verdi.`; }
    makamVer(st, "uye"); makamBitti(st); deg(st, "mutluluk", -6);
    return `${metin} Bağımsız aday olarak iyi bir oy aldın ama meclise girmeye yetmedi.`;
  }
  if (sans(sinirla(st.siyaset.itibar / 120 * (kazandi ? 1.2 : 0.8), 0.05, 0.9))) {
    makamVer(st, "vekil"); st.siyaset.itibar = sinirla(st.siyaset.itibar + 10); deg(st, "mutluluk", 15);
    let m = `${metin} Sen de ${partiAdi(st.siyaset.parti)} listesinden milletvekili seçildin!`;
    if (kazandi && st.siyaset.itibar >= 70 && sans(0.4)) { makamVer(st, "bakan"); m += ` Kabine açıklandı: artık ${sec(["Çevre", "Eğitim", "Sağlık", "Ulaştırma", "Tarım", "Gençlik ve Spor", "Aile"])} Bakanısın!`; }
    return m;
  }
  makamVer(st, "uye"); makamBitti(st); deg(st, "mutluluk", -8);
  return `${metin} Ama senin seçim bölgende oylar yetmedi, meclise giremedin.`;
}

// Cumhurbaşkanlığı: 40 yaş ve yükseköğrenim şartı, en fazla iki dönem
const cbAdayOlabilir = st => st.siyaset && st.yas >= 40 && st.diploma === "universite" && (st.siyaset.cbDonem || 0) < 2
  && (st.siyaset.makam === "cb" || st.siyaset.itibar >= (bagimsiz(st) ? 75 : 70));

function cbAdayligi(st) {
  const sy = st.siyaset;
  const metin = secimSonucuYaz(st, bagimsiz(st) ? null : sy.parti);
  let olas;
  if (bagimsiz(st)) {
    const imza = AYAR.asgariUcret * 40;
    para(st, -imza);
    if (!sans(0.4 + sy.itibar / 250)) { makamVer(st, "uye"); makamBitti(st); return `${metin} Bağımsız adaylık için 100 bin imza toplamaya çalıştın (${tl(st, imza)} harcadın) ama süre yetmedi, aday olamadın.`; }
    olas = sy.itibar / 280;
  } else olas = sy.itibar / 220 + (st.hukumet === sy.parti ? 0.15 : 0);
  const ilkTur = rnd(18, 49);
  if (sans(sinirla(olas, 0.02, 0.7))) {
    makamVer(st, "cb"); sy.cbDonem = (sy.cbDonem || 0) + 1; sy.itibar = sinirla(sy.itibar + 10); deg(st, "mutluluk", 30);
    return `${metin} Cumhurbaşkanlığı seçimi ikinci tura kaldı ve ikinci turda %${rnd(50, 54)} oyla kazandın! Artık ${sy.cbDonem === 2 ? "ikinci kez " : ""}Cumhurbaşkanısın.`;
  }
  makamVer(st, "uye"); makamBitti(st); deg(st, "mutluluk", -10);
  return `${metin} Cumhurbaşkanlığı yarışında ilk turda %${ilkTur} oyda kaldın ve kaybettin.`;
}

function yerelAdaylik(st, makam) {
  const sans2 = (makam === "baskan" ? st.siyaset.itibar / 150 + (st.hukumet === st.siyaset.parti ? 0.05 : 0.1) : st.siyaset.itibar / 90) * (bagimsiz(st) ? 0.6 : 1);
  if (sans(sinirla(sans2, 0.05, 0.9))) {
    makamVer(st, makam); st.siyaset.itibar = sinirla(st.siyaset.itibar + 8); deg(st, "mutluluk", 12);
    return makam === "baskan" ? `Seçim gecesi sayım sabaha kadar sürdü ve kazandın! Artık ${bulunma(st.sehir.ad)} belediye başkanısın.` : `${bulunma(st.sehir.ad)} belediye meclis üyesi seçildin.`;
  }
  makamVer(st, "uye"); makamBitti(st); deg(st, "mutluluk", -6);
  return makam === "baskan" ? "Belediye başkanlığı seçimini kaybettin. Rakibini tebrik ettin." : "Meclis üyeliği için yeterli oyu alamadın.";
}

function skandalKarari() {
  return { baslik: "Zor bir teklif", metin: "Bir müteahhit, büyük bir ihaleyi ona vermen karşılığında 'hediye' teklif ediyor.", secenekler: [
    { t: "Kabul et", f: () => { para(s, AYAR.asgariUcret * 25); if (sans(0.35)) { s.siyaset.itibar = 0; makamVer(s, "uye"); makamBitti(s); para(s, -AYAR.asgariUcret * 30); deg(s, "mutluluk", -25); return "Rüşvet ortaya çıktı! Görevinden alındın, yargılandın ve ağır para cezası aldın."; } return "Hediye kabul edildi, ihale el değiştirdi. Kimse duymadı... şimdilik."; } },
    { t: "Kibarca reddet", f: () => { s.siyaset.itibar = sinirla(s.siyaset.itibar + 4); return "Teklifi reddettin. Vicdanın rahat."; } },
    { t: "Savcılığa bildir", f: () => { s.siyaset.itibar = sinirla(s.siyaset.itibar + 12); if (sans(0.3)) { deg(s, "mutluluk", -6); return "Müteahhit yakalandı ama güçlü düşmanlar edindin, hakkında karalama kampanyası başladı."; } deg(s, "mutluluk", 6); return "Müteahhit yakalandı. Gazeteler seni 'dürüst siyasetçi' diye yazdı."; } },
  ] };
}
