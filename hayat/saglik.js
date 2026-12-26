// Hayat: Türkiye — hastalıklar, tedavi ve ölüm olasılığı.
// Her yıl yaşa, sigaraya ve genel sağlığa göre hastalık çıkabilir. Hastalıklar her yıl
// sağlığı düşürür ve ölüm riski taşır; tedavi kanseri yenebilir, diğerlerini kontrol altına alır.

const HASTALIKLAR = [
  { id: "kanser", ad: "Kanser", risk: y => y < 25 ? 0.0003 : 0.0004 * Math.exp((y - 25) * 0.065), sigara: 2.5,
    hasar: 14, olum: 0.22, iyilesir: true, tedavi: { devlet: 0.45, ozel: 0.62, ucret: 450000 },
    metin: "Kontrollerde kötü bir haber aldın: kanser teşhisi kondu." },
  { id: "kalp", ad: "Kalp hastalığı", risk: y => y < 35 ? 0.0002 : 0.0007 * Math.exp((y - 35) * 0.06), sigara: 2,
    hasar: 7, olum: 0.07, tedavi: { devlet: 0.7, ozel: 0.85, ucret: 250000 },
    metin: "Göğsündeki ağrı geçmedi. Doktor damarlarında tıkanıklık buldu." },
  { id: "diyabet", ad: "Şeker hastalığı", risk: y => y < 30 ? 0.0004 : 0.0015 * Math.exp((y - 30) * 0.035), sigara: 1.2,
    hasar: 3, olum: 0.012, tedavi: { devlet: 0.85, ozel: 0.95, ucret: 30000 },
    metin: "Sürekli susuyordun. Kan tahlilinde şekerin çok yüksek çıktı: diyabet." },
  { id: "felc", ad: "Felç (inme)", risk: y => y < 50 ? 0.0002 : 0.001 * Math.exp((y - 50) * 0.07), sigara: 1.8,
    hasar: 12, olum: 0.06, ani: 0.2, tedavi: { devlet: 0.5, ozel: 0.7, ucret: 150000 },
    metin: "Bir sabah konuşmakta zorlandın, kolun uyuştu. Felç geçirdin." },
  { id: "alzheimer", ad: "Alzheimer", risk: y => y < 62 ? 0 : 0.002 * Math.exp((y - 62) * 0.1), sigara: 1,
    hasar: 4, zeka: -6, olum: 0.05, tedavi: { devlet: 0.5, ozel: 0.6, ucret: 60000 },
    metin: "Anahtarlarını, isimleri, yolları unutmaya başladın. Teşhis: Alzheimer." },
  { id: "depresyon", ad: "Depresyon", risk: y => y < 15 ? 0 : 0.004, sigara: 1, mutsuzluk: true,
    hasar: 2, mutluluk: -8, olum: 0.004, iyilesir: true, tedavi: { devlet: 0.55, ozel: 0.75, ucret: 40000 },
    metin: "Uzun zamandır hiçbir şeyden keyif almıyorsun. Doktor depresyon teşhisi koydu." },
];

const hastalikBul = id => HASTALIKLAR.find(h => h.id === id);

// Bebeklik dışında, hastalıktan bağımsız "doğal" ölüm olasılığı (Gompertz eğrisi)
function olumOlasiligi(yas, saglik) {
  const temel = yas < 1 ? 0.004 : yas < 15 ? 0.0003 : 0.0002 * Math.exp(0.088 * (yas - 20));
  return Math.min(0.6, temel * (1.6 - saglik / 100));
}

function hastalikYili() {
  if (!s.hastaliklar) s.hastaliklar = [];
  // Yeni teşhisler
  for (const h of HASTALIKLAR) {
    if (s.hastaliklar.some(x => x.id === h.id)) continue;
    let r = h.risk(s.yas) * (s.sigara ? h.sigara : 1) * (s.saglik < 40 ? 1.6 : s.saglik > 80 ? 0.7 : 1);
    if (h.mutsuzluk) r *= s.mutluluk < 30 ? 5 : s.mutluluk < 50 ? 2 : 0.5;
    if (!sans(r)) continue;
    s.hastaliklar.push({ id: h.id, kontrol: false, yil: 0 });
    deg(s, "mutluluk", -10);
    log(h.metin, "kotu");
    if (h.ani && sans(h.ani)) { olumKaydet(`${h.ad} geçirdin ve kurtarılamadın.`); return; }
    s.kuyruk.push({ ozel: "tedavi", hastalik: h.id });
  }
  // Süren hastalıklar
  for (const x of [...s.hastaliklar]) {
    const h = hastalikBul(x.id);
    x.yil++;
    const k = x.kontrol ? 0.3 : 1;
    deg(s, "saglik", -h.hasar * k);
    if (h.zeka) deg(s, "zeka", h.zeka * k);
    if (h.mutluluk) deg(s, "mutluluk", h.mutluluk * k);
    if (h.iyilesir && !x.kontrol && x.yil > 1 && sans(0.15)) { s.hastaliklar = s.hastaliklar.filter(y => y !== x); log(`${h.ad} kendiliğinden geriledi. Doktorun bile şaşırdı.`, "iyi"); continue; }
    if (sans(h.olum * k)) { olumKaydet(`${h.ad} yüzünden hayatını kaybettin.`); return; }
    if (!x.kontrol && x.yil % 2 === 0 && !s.kuyruk.some(q => q.hastalik === x.id)) s.kuyruk.push({ ozel: "tedavi", hastalik: x.id });
  }
}

function olumKaydet(neden) {
  if (s.olu) return;
  s.olu = true; s.olumNedeni = neden; s.kuyruk = []; log(neden, "kotu");
}

function tedaviKarari(k) {
  const h = hastalikBul(k.hastalik);
  const x = (s.hastaliklar || []).find(y => y.id === h.id);
  const sonuc = (olas, ucret, yer) => () => {
    if (ucret) para(s, -ucret);
    if (!x) return "Tedaviye gerek kalmadı.";
    if (!sans(olas)) { deg(s, "mutluluk", -6); return `${yer} tedavi oldun ama ${h.ad.toLocaleLowerCase("tr")} ilerlemeye devam ediyor.`; }
    if (h.iyilesir) { s.hastaliklar = s.hastaliklar.filter(y => y !== x); deg(s, "mutluluk", 15); deg(s, "saglik", 10); return `${yer} tedavi oldun ve ${h.ad.toLocaleLowerCase("tr")} hastalığını yendin!`; }
    x.kontrol = true; deg(s, "saglik", 6);
    return `${yer} tedavi oldun. ${h.ad} artık ilaçlarla kontrol altında.`;
  };
  return { baslik: `${h.ad} tedavisi`, metin: "Nasıl tedavi olmak istersin?", secenekler: [
    { t: "Devlet hastanesi (ücretsiz, sıra uzun)", f: sonuc(h.tedavi.devlet, 0, "Devlet hastanesinde") },
    { t: `Özel hastane (${tl(s, h.tedavi.ucret)})`, f: sonuc(h.tedavi.ozel, h.tedavi.ucret, "Özel hastanede") },
    { t: "Tedavi olma", f: () => { deg(s, "mutluluk", -3); return "Tedaviyi reddettin. 'Kısmet neyse o olur' dedin."; } },
  ] };
}
