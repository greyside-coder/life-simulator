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
    ? `Genel seçim sonuçlandı: ${k.ad} oyların %${oran}'ini alarak iktidarda kaldı.`
    : `Genel seçim sonuçlandı: ${k.ad} oyların %${oran}'ini alarak yeni hükümeti kurdu. Vaadi: ${k.vaat}.`;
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
