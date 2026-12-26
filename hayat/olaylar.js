// Hayat: Türkiye — rastgele olaylar.
// yas: [en küçük, en büyük], p: o yıl olma olasılığı, kosul: ek şart,
// tek: hayatta bir kez olur. Seçenekli olaylarda her seçenek bir sonuç metni döndürür.
// Yardımcılar (deg, para, rnd, sans, tl, sec) oyun.js içinde tanımlı.

const OLAYLAR = [
  // ── Bebeklik ve çocukluk ──
  { id: "ates", yas: [0, 4], p: 0.25, f: s => { deg(s, "saglik", -6); return "Gece yarısı ateşlendin, ailen seni acile yetiştirdi. Neyse ki geçti."; } },
  { id: "ilkKelime", yas: [1, 2], p: 0.9, tek: true, f: s => { deg(s, "mutluluk", 5); return `İlk kelimen "${sec(["anne", "baba", "dede", "mama", "hayır"])}" oldu. Herkes çok sevindi.`; } },
  { id: "kedi", yas: [3, 9], p: 0.15, metin: "Mahalledeki sokak kedisi bacağına sürtünüyor.", secenekler: [
    { t: "Sev", f: s => sans(0.8) ? (deg(s, "mutluluk", 6), "Kedi mırlayarak kucağına kıvrıldı.") : (deg(s, "saglik", -3), deg(s, "mutluluk", -2), "Kedi seni tırmaladı, ağlayarak eve koştun.") },
    { t: "Eve mama getir", f: s => { deg(s, "mutluluk", 8); return "Artık kedi her gün kapında bekliyor. Adını Pamuk koydun."; } },
    { t: "Uzak dur", f: s => "Kediye yaklaşmadın. Kedi de sana aldırmadı." },
  ] },
  // Aileye özel
  { id: "ozelOkul", yas: [6, 6], p: 1, tek: true, kosul: s => s.aile.seviye >= 5, f: s => { deg(s, "zeka", 4); return "Ailen seni pahalı bir özel okula yazdırdı. Sınıfında sadece 15 kişi var."; } },
  { id: "hasat", yas: [9, 17], p: 0.5, kosul: s => s.aile.id === "ciftci", f: s => { deg(s, "saglik", 2); deg(s, "mutluluk", -1); para(s, 1500); return sec(["Yaz tatilinde tarlada hasada yardım ettin.", "Sabah erkenden kalkıp inekleri sağdın.", "Fındık toplama zamanı geldi, bütün aile bahçedeydi."]); } },
  { id: "dukkan", yas: [12, 22], p: 0.35, kosul: s => s.aile.id === "esnaf" && !s.is, metin: "Baban yaz tatilinde dükkâna yardıma gelmeni istiyor.", secenekler: [
    { t: "Dükkâna git", f: s => { para(s, 5000); deg(s, "zeka", 1); return "Bütün yaz tezgâhın arkasındaydın. Müşteriyle konuşmayı, hesap tutmayı öğrendin."; } },
    { t: "Arkadaşlarla gez", f: s => { deg(s, "mutluluk", 4); return "Baban biraz bozuldu: 'Bu dükkân bir gün sana kalacak!'"; } },
  ] },
  { id: "yoksulKis", yas: [3, 17], p: 0.3, kosul: s => s.aile.seviye <= 1, f: s => { deg(s, "saglik", -3); deg(s, "mutluluk", -2); return sec(["Kış soğuk geçti, kömür yetmedi, hepiniz tek odada yattınız.", "Okul ayakkabın yırtıldı, yenisini alamadınız.", "Mahalledeki bir hayırsever okul kırtasiyeni aldı."]); } },
  { id: "burs", yas: [14, 18], p: 0.3, tek: true, kosul: s => s.aile.seviye <= 2 && s.zeka >= 65 && s.okul, f: s => { para(s, 20000); deg(s, "mutluluk", 6); return "Notların iyi olduğu için bir vakıftan burs kazandın!"; } },
  { id: "anaokulu", yas: [4, 5], p: 0.5, tek: true, f: s => { deg(s, "mutluluk", 5); deg(s, "zeka", 2); return "Anaokulunda ilk en yakın arkadaşını edindin."; } },
  { id: "bayram", yas: [3, 15], p: 0.5, f: s => { const m = s.aile.harclik * rnd(1, 3); para(s, m); deg(s, "mutluluk", 4); return `Bayramda el öptün, ${tl(s, m)} harçlık topladın.`; } },
  { id: "karne", yas: [7, 17], p: 0.7, kosul: s => s.okul && s.okul.tur !== "universite", f: s => {
    if (s.zeka > 75) { deg(s, "mutluluk", 6); return "Karne günü: Takdir belgesi aldın! Ailen seninle gurur duyuyor."; }
    if (s.zeka > 50) { deg(s, "mutluluk", 2); return "Karne günü: Teşekkür belgesi aldın."; }
    deg(s, "mutluluk", -5); return "Karne günü: Zayıfların var. Eve gitmeye korkuyorsun.";
  } },
  { id: "kopya", yas: [9, 17], p: 0.15, kosul: s => s.okul, metin: "Sınavda yanındaki arkadaşın kâğıdını sana doğru kaydırdı.", secenekler: [
    { t: "Kopya çek", f: s => sans(0.35) ? (deg(s, "mutluluk", -8), "Öğretmen yakaladı! Kâğıdın yırtıldı, velin okula çağrıldı.") : (deg(s, "mutluluk", 3), "Kimse fark etmedi, iyi bir not aldın.") },
    { t: "Kendi bildiğini yaz", f: s => { deg(s, "zeka", 1); return "Kendi bildiğini yazdın. İçin rahat."; } },
  ] },
  { id: "kavga", yas: [8, 16], p: 0.12, kosul: s => s.okul, metin: "Teneffüste iki sınıf arkadaşın kavgaya tutuştu.", secenekler: [
    { t: "Kavgaya karış", f: s => { deg(s, "saglik", -5); deg(s, "mutluluk", -3); return "Gözün morardı, müdürün odasında buldun kendini."; } },
    { t: "Ayırmaya çalış", f: s => sans(0.6) ? (deg(s, "mutluluk", 5), "Onları ayırdın, herkes seni takdir etti.") : (deg(s, "saglik", -3), "Ayırırken bir yumruk da sen yedin.") },
    { t: "Nöbetçi öğretmene söyle", f: s => "Öğretmen geldi, kavga bitti. Bazıları sana 'ispiyoncu' dedi." },
  ] },
  { id: "cam", yas: [7, 13], p: 0.12, metin: "Mahalle maçında şut çektin, top komşunun camını kırdı!", secenekler: [
    { t: "Kaç", f: s => sans(0.5) ? "Kaçtın, kimse görmedi. Ama vicdanın sızlıyor." : (deg(s, "mutluluk", -6), "Komşu teyze seni pencereden gördü ve annene söyledi.") },
    { t: "Kapıyı çalıp özür dile", f: s => { deg(s, "mutluluk", 3); return "Komşu amca özrünü kabul etti, hatta sana lokum verdi."; } },
  ] },
  { id: "dershane", yas: [12, 17], p: 0.25, kosul: s => s.okul && s.aile.seviye >= 2, metin: "Ailen seni hafta sonu etüt merkezine yazdırmak istiyor.", secenekler: [
    { t: "Git", f: s => { deg(s, "zeka", rnd(4, 8)); deg(s, "mutluluk", -4); s.calisma += 10; return "Hafta sonların gitti ama netlerin arttı."; } },
    { t: "İstemiyorum de", f: s => { deg(s, "mutluluk", 3); return "Ailen ikna oldu, hafta sonları senin."; } },
  ] },
  { id: "telefon", yas: [10, 15], p: 0.2, tek: true, metin: "Sınıfta herkesin akıllı telefonu var, senin yok.", secenekler: [
    { t: "Ailene ısrar et", f: s => s.aile.seviye <= 2 && sans(0.6) ? (deg(s, "mutluluk", -5), "Ailen 'Şu an alamayız evladım' dedi. Biraz buruldun.") : (deg(s, "mutluluk", 8), deg(s, "zeka", -2), "Telefonun oldu! Gece geç saate kadar video izliyorsun.") },
    { t: "Boş ver", f: s => { deg(s, "zeka", 2); return "Telefon yerine kitap okudun."; } },
  ] },
  { id: "sigara", yas: [14, 30], p: 0.12, tek: true, kosul: s => !s.sigara, metin: "Arkadaşların sigara uzatıyor: 'Bir tane içmekle bir şey olmaz.'", secenekler: [
    { t: "Yak bir tane", f: s => { s.sigara = true; deg(s, "mutluluk", 2); return "Öksürerek de olsa içtin. Kısa sürede alışkanlık oldu."; } },
    { t: "Hayır, teşekkürler", f: s => { deg(s, "saglik", 1); return "Reddettin. Ciğerlerin sana teşekkür ediyor."; } },
  ] },
  { id: "ilkAsk", yas: [13, 17], p: 0.2, tek: true, metin: "Sınıftaki birine karşı kalbin pır pır ediyor.", secenekler: [
    { t: "Açıl", f: s => sans(0.5) ? (deg(s, "mutluluk", 12), "O da senden hoşlanıyormuş! Teneffüslerde birlikte simit yiyorsunuz.") : (deg(s, "mutluluk", -8), "'Seni arkadaş olarak görüyorum' dedi. Kalbin kırıldı.") },
    { t: "Sakla", f: s => "Kimseye söylemedin. Yıllar sonra hâlâ aklına geliyor." },
  ] },
  { id: "gezi", yas: [9, 16], p: 0.15, kosul: s => s.okul, f: s => { deg(s, "mutluluk", 6); deg(s, "zeka", 2); return `Okul gezisiyle ${sec(["Anıtkabir'e", "Çanakkale'ye", "Kapadokya'ya", "Efes'e", "Safranbolu'ya"])} gittin.`; } },
  { id: "baskan", yas: [8, 16], p: 0.1, tek: true, kosul: s => s.okul, metin: "Sınıf başkanlığı seçimi var.", secenekler: [
    { t: "Aday ol", f: s => sans(0.3 + s.zeka / 200) ? (deg(s, "mutluluk", 8), "Seçimi kazandın! Artık tahtaya konuşanları yazıyorsun.") : (deg(s, "mutluluk", -3), "Seçimi kıl payı kaybettin.") },
    { t: "Oy ver geç", f: s => "Arkadaşına oy verdin, o kazandı." },
  ] },

  // ── Gençlik ve yetişkinlik ──
  { id: "piyango", yas: [18, 90], p: 0.35, metin: "Yılbaşı yaklaşıyor. Milli Piyango bileti alır mısın?", secenekler: [
    { t: "Tam bilet al", f: s => { para(s, -2000); const z = Math.random(); if (z < 0.002) { para(s, 40000000); deg(s, "mutluluk", 40); return "BÜYÜK İKRAMİYE ÇIKTI! İnanamıyorsun!"; } if (z < 0.12) { para(s, 2000); return "Amorti çıktı, paranı geri aldın."; } return "Bilete hiçbir şey çıkmadı. Seneye artık."; } },
    { t: "Çeyrek al", f: s => { para(s, -500); if (sans(0.1)) { para(s, 500); return "Amorti çıktı."; } return "Çıkmadı."; } },
    { t: "Almam", f: s => "Bu yıl piyango almadın." },
  ] },
  { id: "deprem", yas: [0, 100], p: 0.04, f: s => {
    deg(s, "mutluluk", -10);
    if (s.konut === "evSahibi" && sans(0.25)) { para(s, -s.evDegeri * 0.1); deg(s, "saglik", -5); return "Şiddetli bir deprem oldu. Evinde hasar var, onarım için para harcadın."; }
    return "Gece deprem oldu. Sabaha kadar sokakta bekledin, çok korktun.";
  } },
  { id: "kiraArtis", yas: [18, 90], p: 0.35, kosul: s => s.konut === "kira" && !(s.kiraSinirYil >= yil(s)), metin: "Ev sahibi aradı: 'Kirayı artırmam lazım, piyasa böyle.'", secenekler: [
    { t: "Kabul et", f: s => { s.kira *= 1.15; deg(s, "mutluluk", -3); return "Kiran arttı. Ne yapalım, taşınmak daha pahalı."; } },
    { t: "Pazarlık yap", f: s => sans(0.5) ? (s.kira *= 1.05, "Pazarlık işe yaradı, kira az arttı.") : (s.kira *= 1.2, deg(s, "mutluluk", -6), "Ev sahibi sinirlendi, daha da fazla artırdı.") },
    { t: "Taşın", f: s => { para(s, -s.kira * 3); s.kira = AYAR.bazKira * s.sehir.kira * rnd(85, 110) / 100; deg(s, "mutluluk", -4); return "Nakliye, depozito, komisyon... Taşınmak pahalıya patladı ama yeni evin fena değil."; } },
  ] },
  { id: "mesai", yas: [18, 70], p: 0.3, kosul: s => s.is && !s.is.kendi, metin: "Patron hafta sonu fazla mesai istiyor.", secenekler: [
    { t: "Kabul et", f: s => { para(s, s.is.maas * 0.6); deg(s, "saglik", -3); deg(s, "mutluluk", -3); s.is.performans += 8; return "Hafta sonların gitti ama cebine ekstra para girdi."; } },
    { t: "Reddet", f: s => { s.is.performans -= 5; return "Reddettin. Patron biraz bozuldu."; } },
  ] },
  { id: "borcIste", yas: [18, 80], p: 0.15, metin: "Eski bir arkadaşın 'Ay sonu öderim' diyerek borç istiyor.", secenekler: [
    { t: "Ver", f: s => { const m = AYAR.asgariUcret * 0.5; para(s, -m); if (sans(0.5)) { para(s, m); deg(s, "mutluluk", 4); return "Arkadaşın sözünü tuttu, parayı geri verdi."; } deg(s, "mutluluk", -6); return "Aylar geçti, arkadaşın telefonlarını açmıyor."; } },
    { t: "Kibarca reddet", f: s => "Durumunun iyi olmadığını söyledin." },
  ] },
  { id: "dolandirici", yas: [20, 90], p: 0.08, metin: "Tanımadığın bir numara: 'Kripto yatırımıyla ayda %40 kazanç! Hemen yatır!'", secenekler: [
    { t: "Yatır", f: s => { const m = Math.max(0, s.para * 0.3); para(s, -m); deg(s, "mutluluk", -10); return `Dolandırıldın! ${tl(s, m)} buhar oldu.`; } },
    { t: "Telefonu kapat", f: s => { deg(s, "zeka", 1); return "Dolandırıcıya kanmadın, numarayı engelledin."; } },
  ] },
  { id: "dugunDaveti", yas: [18, 80], p: 0.3, metin: "Uzaktan bir akrabanın düğününe davetlisin.", secenekler: [
    { t: "Çeyrek altın tak", f: s => { para(s, -12000); deg(s, "mutluluk", 5); return "Halayda döktürdün, yemekte pilav güzeldi."; } },
    { t: "Zarf ver", f: s => { para(s, -3000); deg(s, "mutluluk", 3); return "Zarfı verip erkenden kaçtın."; } },
    { t: "Gitme", f: s => { deg(s, "mutluluk", -2); return "Gitmedin. Akrabalar arasında konuşuluyor."; } },
  ] },
  { id: "nezaman", yas: [25, 40], p: 0.3, kosul: s => !s.es, metin: "Bayram ziyaretinde teyzen soruyor: 'Ne zaman evleneceksin artık?'", secenekler: [
    { t: "Kısmetse, teyzeciğim", f: s => "Klasik cevabı verdin, konu kapandı." },
    { t: "Sana ne!", f: s => { deg(s, "mutluluk", 2); return "Herkes sustu. Annen sana kötü kötü baktı."; } },
  ] },
  { id: "gorucu", yas: [23, 38], p: 0.15, kosul: s => !s.es && !s.sevgili, metin: "Annen bir aileyle tanıştırmak istiyor: 'Görücü usulü bir görüşün, ne kaybedersin?'", secenekler: [
    { t: "Tamam, görüşelim", f: s => { const k = yeniKisi(s); k.iliski = rnd(40, 70); s.sevgili = k; deg(s, "mutluluk", 4);
      return (s.cinsiyet === "kadin" ? `${k.ad} ailesiyle seni istemeye geldi. Kahvesine tuz koydun, gülerek içti. Sohbet güzeldi.` : `${k.ad} ile tanıştın. Kahveni tuzlu getirdi ama sohbet güzeldi.`) + ` (${kisiOzet(s, k)})`; } },
    { t: "Asla", f: s => "Görücü usulüne karşı olduğunu söyledin." },
  ] },
  { id: "kayinvalide", yas: [20, 80], p: 0.2, kosul: s => s.es, metin: "Kayınvalide her hafta sonu habersiz geliyor.", secenekler: [
    { t: "Eşinle konuş", f: s => sans(0.5) ? (s.es.iliski += 5, "Eşin anlayışla karşıladı, durumu tatlılıkla çözdü.") : (s.es.iliski -= 10, "Eşin alındı: 'Annemi istemiyorsun!' Kavga çıktı.") },
    { t: "Ses etme", f: s => { deg(s, "mutluluk", -5); return "Sabırla çay demledin. İçin içini yiyor."; } },
  ] },
  { id: "tatilKampanya", yas: [20, 75], p: 0.15, metin: "Erken rezervasyon kampanyası çıktı.", secenekler: [
    { t: "Ege'de otel", f: s => { para(s, -50000); deg(s, "mutluluk", 12); deg(s, "saglik", 3); return "Denize girdin, güneşlendin, her şey dahilde tıkındın."; } },
    { t: "Memlekete git", f: s => { para(s, -10000); deg(s, "mutluluk", 7); return "Memlekette akrabalarla çay içtin, köy kahvaltısı yaptın."; } },
    { t: "Evde kal", f: s => "Bu yıl tatil yok." },
  ] },
  { id: "dogalgaz", yas: [18, 100], p: 0.25, kosul: s => s.konut !== "aile" && s.konut !== "yurt", f: s => { para(s, -8000); deg(s, "mutluluk", -3); return "Kış çok sert geçti, doğalgaz faturası el yaktı."; } },
  { id: "trafik", yas: [18, 90], p: 0.3, kosul: s => s.araba, f: s => { const m = sec([1500, 3000, 9000]); para(s, -m); return `Radara yakalandın, ${tl(s, m)} ceza yedin.`; } },
  { id: "kaza", yas: [18, 90], p: 0.06, kosul: s => s.araba, f: s => { deg(s, "saglik", -15); para(s, -60000); return "Trafik kazası geçirdin. Hem hastanelik oldun hem araba servislik."; } },
  { id: "takim", yas: [8, 90], p: 0.12, f: s => { deg(s, "mutluluk", 8); return "Tuttuğun takım şampiyon oldu! Gece boyu korna çaldınız."; } },
  { id: "halay", yas: [16, 80], p: 0.1, f: s => { deg(s, "mutluluk", 6); return "Mahalle düğününde halay başı oldun, mendili havada çevirdin."; } },
  { id: "komsu", yas: [18, 90], p: 0.12, metin: "Üst kattaki komşu gece yarısı mobilya sürüklüyor.", secenekler: [
    { t: "Kapısını çal", f: s => sans(0.6) ? "Komşu özür diledi, bir daha olmadı." : (deg(s, "mutluluk", -4), "Komşuyla tartıştınız, artık asansörde selamlaşmıyorsunuz.") },
    { t: "Süpürgeyle tavana vur", f: s => { deg(s, "mutluluk", 2); return "Klasik yöntem işe yaradı."; } },
    { t: "Kulaklık tak", f: s => { deg(s, "saglik", -1); return "Az uyudun ama olay çıkmadı."; } },
  ] },
  { id: "dolarSok", yas: [0, 100], p: 0.06, f: s => {
    s.enflasyon += 0.15; s.endeks *= 1.1;
    const y = s.yatirim || {};
    if ((y.altin || 0) + (y.doviz || 0) > 0) { y.altin = (y.altin || 0) * 1.2; y.doviz = (y.doviz || 0) * 1.25; return "Kurlar bir gecede fırladı! Neyse ki altının ve dövizin değer kazandı."; }
    if (s.yas < 12) return "Kurlar bir gecede fırladı. Akşam yemeğinde annenle baban hep bunu konuştu.";
    deg(s, "mutluluk", -4); return "Kurlar bir gecede fırladı! Market fiyatları yine değişti.";
  } },
  { id: "kurban", yas: [5, 90], p: 0.2, f: s => { deg(s, "mutluluk", 4); return "Bayramda büyükleri ziyaret ettin, baklavaya doydun."; } },
  { id: "isten", yas: [18, 70], p: 0.05, kosul: s => s.is && !s.is.memur && !s.is.kendi, f: s => { const ad = s.is.ad; isiBirak(s); deg(s, "mutluluk", -12); return `Şirket küçülmeye gitti, ${ad} olarak çalıştığın işten çıkarıldın.`; } },
  { id: "zam", yas: [18, 70], p: 0.25, kosul: s => s.is && !s.is.kendi, f: s => { s.is.maas *= 1.1; deg(s, "mutluluk", 5); return "Patron enflasyon farkının üstüne küçük bir zam yaptı."; } },
  { id: "gripSalgin", yas: [0, 100], p: 0.12, f: s => { deg(s, "saglik", -5); return "Grip salgınında sen de yattın. Ihlamur ve nane limonla atlattın."; } },
  { id: "belFitigi", yas: [30, 70], p: 0.06, tek: true, f: s => { deg(s, "saglik", -10); deg(s, "mutluluk", -4); return "Bel fıtığı oldun. Doktor 'Ağır kaldırma' dedi."; } },
  { id: "tansiyon", yas: [45, 100], p: 0.08, tek: true, f: s => { deg(s, "saglik", -8); return "Tansiyonun çıktı. Artık tuzu azaltman lazım."; } },
  { id: "tavla", yas: [55, 100], p: 0.25, kosul: s => s.emekli, f: s => { deg(s, "mutluluk", 5); return "Kahvehanede tavla turnuvasını kazandın. Mahallenin şampiyonusun."; } },
  { id: "baskaSehir", yas: [23, 55], p: 0.08, kosul: s => s.is && !s.is.kendi && s.konut !== "evSahibi", metin: "Başka bir şehirden %30 daha yüksek maaşla iş teklifi geldi.", secenekler: [
    { t: "Kabul et, taşın", f: s => { const yeni = sec(SEHIRLER.filter(x => x.ad !== s.sehir.ad)); s.sehir = yeni; s.is.maas *= 1.3; para(s, -60000); deg(s, "mutluluk", -2);
      if (s.konut !== "aile" && s.konut !== "yurt") s.kira = AYAR.bazKira * yeni.kira; return `Eşyaları toplayıp ${yonelme(yeni.ad)} taşındın. Yeni şehir, yeni maaş, yeni başlangıç.`; } },
    { t: "Reddet", f: s => "Memleketinden ayrılmak istemedin." },
  ] },
  { id: "usulsuzluk", yas: [22, 65], p: 0.06, kosul: s => s.is && !s.is.kendi, metin: "Müdürün bazı faturaları şişirmeni ve kimseye söylememeni istiyor.", secenekler: [
    { t: "Dediğini yap", f: s => { para(s, AYAR.asgariUcret * 3); if (sans(0.3)) { isiBirak(s); para(s, -AYAR.asgariUcret * 6); deg(s, "mutluluk", -15); return "Teftişte ortaya çıktı! İşten atıldın, üstüne bir de para cezası yedin."; } return "Müdür sana 'Sen bizdensin' dedi, cebine ekstra para girdi. Ama içine bir kurt düştü."; } },
    { t: "Reddet", f: s => { s.is.performans -= 10; return "Reddettin. Müdür sana soğuk davranmaya başladı."; } },
    { t: "Genel müdürlüğe şikâyet et", f: s => { if (sans(0.5)) { s.is.performans += 25; deg(s, "mutluluk", 6); return "Şikâyetin haklı bulundu, müdür görevden alındı. Herkes sana saygı duyuyor."; } isiBirak(s); deg(s, "mutluluk", -10); return "Şikâyetin örtbas edildi, bir bahaneyle işten çıkarıldın."; } },
  ] },
  { id: "cocukGezi", yas: [25, 70], p: 0.15, kosul: s => s.cocuklar.some(c => !c.olu && s.yas - c.dogum >= 8 && s.yas - c.dogum < 18), metin: "Çocuğun okul gezisine gitmek istiyor, ücreti biraz yüksek.", secenekler: [
    { t: "Ücreti öde", f: s => { para(s, -8000); deg(s, "mutluluk", 3); return "Çocuğun geziden gülümseyerek döndü, sana bir anahtarlık getirdi."; } },
    { t: "Bu sefer olmaz", f: s => { deg(s, "mutluluk", -3); return "Çocuğun boynunu bükerek odasına gitti."; } },
  ] },
  { id: "veteriner", yas: [8, 100], p: 0.12, kosul: s => s.evcil, metin: "Evcil hayvanın hastalandı. Veteriner ameliyat gerekiyor diyor.", secenekler: [
    { t: "Ameliyat ettir", f: s => { para(s, -15000); return `${s.evcil} ameliyattan sağ salim çıktı.`; } },
    { t: "Ödeyemem", f: s => { const ad = s.evcil; s.evcil = null; deg(s, "mutluluk", -10); return `${ad} kurtarılamadı. Günlerce ağladın.`; } },
  ] },
  { id: "eskiArkadas", yas: [30, 90], p: 0.08, f: s => { deg(s, "mutluluk", 6); return "Okuldan eski bir arkadaşın seni sosyal medyada buldu. Buluşup saatlerce eski günleri konuştunuz."; } },
];
