// Hayat: Türkiye — oyun verileri.
// Bütün paralar 2026 Türk lirası cinsinden (reel) tutulur; ekranda o yılın
// enflasyon endeksiyle çarpılarak gösterilir. Rakamları buradan güncelleyebilirsin.

const AYAR = {
  baslangicYili: 2026,
  asgariUcret: 28000,          // aylık net (2026, yaklaşık)
  yasamGideri: 12000,          // tek kişi aylık mutfak + fatura
  ailedeHarclik: 3000,         // aile evinde yaşarken aylık cep harcaması
  yurtUcreti: 3500,            // aylık KYK yurt ücreti
  kykBurs: 3500,               // aylık KYK burs/kredi
  bazKira: 15000,              // ortalama aylık kira (şehir çarpanıyla değişir)
  bazEvFiyati: 3200000,        // ortalama 2+1 daire
  arabaFiyati: 1300000,
  arabaGideri: 4000,           // aylık benzin, sigorta, bakım
  cocukGideri: 7000,           // çocuk başına aylık
  bedelliUcret: 300000,
  dugunMasrafi: { sade: 60000, salon: 450000, koy: 250000 },
  emeklilikYasi: { erkek: 60, kadin: 58 },
  emeklilikHizmetYili: 20,
  baslangicEnflasyonu: 0.30,
  hedefEnflasyon: 0.12,
};

const ISIMLER = {
  erkek: ["Mehmet", "Mustafa", "Ahmet", "Ali", "Hüseyin", "Hasan", "İbrahim", "Emre", "Burak", "Yusuf",
    "Eymen", "Ömer", "Mert", "Can", "Kerem", "Arda", "Murat", "Serkan", "Oğuz", "Kaan", "Baran", "Furkan"],
  kadin: ["Zeynep", "Elif", "Ayşe", "Fatma", "Emine", "Merve", "Esra", "Defne", "Asel", "Nehir",
    "Ecrin", "Büşra", "Selin", "Melike", "Hatice", "Sude", "Ebru", "Derya", "Gizem", "İrem", "Duru"],
  soyad: ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir",
    "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Polat", "Erdem", "Güneş", "Tekin"],
};

// kira: kira ve ev fiyatı çarpanı, maas: maaş çarpanı
const SEHIRLER = [
  { ad: "İstanbul", kira: 1.6, maas: 1.15 },
  { ad: "Ankara", kira: 1.1, maas: 1.05 },
  { ad: "İzmir", kira: 1.3, maas: 1.05 },
  { ad: "Bursa", kira: 1.0, maas: 1.0 },
  { ad: "Antalya", kira: 1.3, maas: 0.95 },
  { ad: "Konya", kira: 0.75, maas: 0.9 },
  { ad: "Eskişehir", kira: 0.85, maas: 0.95 },
  { ad: "Kayseri", kira: 0.75, maas: 0.92 },
  { ad: "Gaziantep", kira: 0.7, maas: 0.9 },
  { ad: "Trabzon", kira: 0.8, maas: 0.9 },
  { ad: "Samsun", kira: 0.75, maas: 0.9 },
  { ad: "Diyarbakır", kira: 0.65, maas: 0.85 },
  { ad: "Erzurum", kira: 0.6, maas: 0.85 },
  { ad: "Mersin", kira: 0.85, maas: 0.92 },
];

// seviye: 1 (en yoksul) – 5 (en zengin). ebeveyn: doğumda rastgele seçilen anne-baba durumu.
// evSahibi: anne babanın evi kendilerine mi ait (vefatta eve miras kalır mı)
const AILE_DURUMLARI = [
  { id: "yoksul", ad: "Yoksul", seviye: 1, agirlik: 2, harclik: 100, destek18: 0, miras: 0, evSahibi: false, saglik: -5,
    ebeveyn: ["Baban günlük işlerde çalışıyor, annen ev temizliğine gidiyor. Ev kirada, kış aylarında soba zor yanıyor.",
      "Baban uzun süredir işsiz, annen evde dikiş yaparak geçimi sağlıyor.", "Annen seni tek başına büyütüyor, temizlik işçisi olarak çalışıyor."] },
  { id: "ciftci", ad: "Çiftçi", seviye: 2, agirlik: 2, harclik: 300, destek18: 20000, miras: 900000, evSahibi: true, saglik: 5,
    ebeveyn: ["Ailenin köyde birkaç dönüm tarlası ve iki ineği var.", "Ailen fındık bahçesinden geçiniyor.", "Ailen seracılık yapıyor, yazın herkes tarlada."] },
  { id: "isci", ad: "İşçi", seviye: 2, agirlik: 3, harclik: 400, destek18: 15000, miras: 300000, evSahibi: false,
    ebeveyn: ["Baban tekstil fabrikasında vardiyalı çalışıyor, annen ev hanımı.", "Annen ve baban aynı fabrikada çalışıyor.", "Baban inşaatlarda usta, annen evde."] },
  { id: "memur", ad: "Memur", seviye: 3, agirlik: 3, harclik: 1000, destek18: 60000, miras: 1500000, evSahibi: true, zeka: 3,
    ebeveyn: ["Baban öğretmen, annen hemşire.", "Baban polis, annen ev hanımı.", "Annen öğretmen, baban vergi dairesinde memur.", "Baban imam, annen ev hanımı."] },
  { id: "esnaf", ad: "Esnaf", seviye: 3, agirlik: 2, harclik: 1500, destek18: 100000, miras: 2500000, evSahibi: true,
    ebeveyn: ["Babanın çarşıda bir bakkal dükkânı var.", "Ailen mahallede fırın işletiyor.", "Babanın küçük bir oto yedek parça dükkânı var.", "Annenle baban bir lokanta işletiyor."] },
  { id: "zengin", ad: "Zengin", seviye: 5, agirlik: 1, harclik: 6000, destek18: 800000, miras: 15000000, evSahibi: true, zeka: 5,
    ebeveyn: ["Babanın bir inşaat şirketi var, yazları Bodrum'daki yazlıkta geçiyor.", "Annen ve baban doktor, özel bir klinikleri var.", "Ailen tekstil ihracatı yapıyor."] },
];
// Eski kayıtlardaki aile türleri
const ESKI_AILE = { dar: "isci", orta: "memur", varlikli: "zengin" };

// Liseler LGS puanına (0-100) göre
const LISELER = [
  { id: "fen", ad: "Fen Lisesi", min: 85, yksBonus: 60 },
  { id: "anadolu", ad: "Anadolu Lisesi", min: 50, yksBonus: 30 },
  { id: "meslek", ad: "Meslek Lisesi", min: 0, yksBonus: 0, meslek: true },
  { id: "imam", ad: "İmam Hatip Lisesi", min: 30, yksBonus: 15 },
];

// YKS puanı 0-560
const BOLUMLER = [
  { id: "tip", ad: "Tıp", min: 500, yil: 6 },
  { id: "hukuk", ad: "Hukuk", min: 450, yil: 4 },
  { id: "bilgisayar", ad: "Bilgisayar Mühendisliği", min: 460, yil: 4 },
  { id: "muhendislik", ad: "İnşaat Mühendisliği", min: 400, yil: 4 },
  { id: "ogretmen", ad: "Sınıf Öğretmenliği", min: 360, yil: 4 },
  { id: "hemsire", ad: "Hemşirelik", min: 350, yil: 4 },
  { id: "isletme", ad: "İşletme", min: 320, yil: 4 },
  { id: "polis", ad: "Polis Meslek Yüksekokulu", min: 300, yil: 2 },
  { id: "iletisim", ad: "Gazetecilik", min: 290, yil: 4 },
  { id: "asci", ad: "Aşçılık (Önlisans)", min: 200, yil: 2 },
  { id: "aof", ad: "Açıköğretim İşletme", min: 150, yil: 4, aof: true },
];

// carpan: asgari ücretin katı. egitim: gereken diploma. bolum: gereken bölüm.
const MESLEKLER = [
  { ad: "Garson", carpan: 1.0, egitim: "yok", zorluk: 10 },
  { ad: "Kasiyer", carpan: 1.0, egitim: "yok", zorluk: 10 },
  { ad: "Motokurye", carpan: 1.25, egitim: "yok", zorluk: 15, saglik: -2 },
  { ad: "İnşaat İşçisi", carpan: 1.15, egitim: "yok", zorluk: 10, saglik: -3 },
  { ad: "Tekstil İşçisi", carpan: 1.0, egitim: "yok", zorluk: 10, saglik: -1 },
  { ad: "Çağrı Merkezi Temsilcisi", carpan: 1.05, egitim: "lise", zorluk: 20, mutluluk: -2 },
  { ad: "Satış Danışmanı", carpan: 1.1, egitim: "lise", zorluk: 20 },
  { ad: "Elektrik Teknisyeni", carpan: 1.5, egitim: "meslek", zorluk: 30 },
  { ad: "Oto Tamircisi", carpan: 1.45, egitim: "meslek", zorluk: 25 },
  { ad: "Memur (KPSS)", carpan: 1.6, egitim: "lise", zorluk: 60, kpss: true },
  { ad: "Aşçı", carpan: 1.4, egitim: "lise", bolum: "asci", zorluk: 25 },
  { ad: "Polis", carpan: 1.9, egitim: "universite", bolum: "polis", zorluk: 30 },
  { ad: "Muhabir", carpan: 1.3, egitim: "universite", bolum: "iletisim", zorluk: 40 },
  { ad: "Muhasebeci", carpan: 1.6, egitim: "universite", bolum: "isletme", zorluk: 35 },
  { ad: "Banka Memuru", carpan: 1.8, egitim: "universite", bolum: "isletme", zorluk: 45 },
  { ad: "Hemşire", carpan: 1.8, egitim: "universite", bolum: "hemsire", zorluk: 25 },
  { ad: "Öğretmen", carpan: 1.8, egitim: "universite", bolum: "ogretmen", zorluk: 55, kpss: true },
  { ad: "İnşaat Mühendisi", carpan: 2.2, egitim: "universite", bolum: "muhendislik", zorluk: 40 },
  { ad: "Yazılımcı", carpan: 2.8, egitim: "universite", bolum: "bilgisayar", zorluk: 45 },
  { ad: "Avukat", carpan: 2.5, egitim: "universite", bolum: "hukuk", zorluk: 40 },
  { ad: "Doktor", carpan: 3.5, egitim: "universite", bolum: "tip", zorluk: 30, saglik: -1 },
];

const EGITIM_SIRASI = { yok: 0, ilkokul: 1, ortaokul: 2, lise: 3, meslek: 3, universite: 4 };

// ── Siyaset (tamamen kurgusal; gerçek parti ya da kişi yoktur) ──
// Genel seçimler 5 yılda bir (2028, 2033, ...), yerel seçimler 2029, 2034, ...
// politika: enf = hedef enflasyona ek, maas = yıllık reel maaş değişimi,
// issizlik = özel sektörde yıllık işten çıkarılma olasılığı, sosyal = düşük ücret ve emekliye ek artış
const GENEL_SECIM_ILK = 2028;
const YEREL_SECIM_ILK = 2029;
const ITTIFAKLAR = [
  { id: "gok", ad: "Gök İttifakı", vaat: "büyüme ve yatırım: düşük faiz, yeni yollar ve fabrikalar",
    politika: { enf: 0.08, maas: 0.02, issizlik: 0.01, sosyal: 0 } },
  { id: "cinar", ad: "Çınar İttifakı", vaat: "fiyat istikrarı: sıkı bütçe ve enflasyonla mücadele",
    politika: { enf: -0.05, maas: -0.01, issizlik: 0.04, sosyal: 0 } },
  { id: "marti", ad: "Martı İttifakı", vaat: "sosyal devlet: asgari ücret, emekli ve öğrenci desteği",
    politika: { enf: 0.03, maas: 0.005, issizlik: 0.02, sosyal: 0.04 } },
];

// Yaşa göre kitaplar
const KITAPLAR = [
  { yas: 7, liste: ["Keloğlan masalları", "Nasreddin Hoca fıkraları", "Resimli bir hayvan ansiklopedisi", "Küçük Prens"] },
  { yas: 11, liste: ["Ömer Seyfettin hikâyeleri", "Define Adası", "Kaşağı", "Pal Sokağı Çocukları"] },
  { yas: 15, liste: ["Çalıkuşu", "Sefiller", "Kuyucaklı Yusuf", "Sait Faik'in öykülerini"] },
  { yas: 18, liste: ["Tutunamayanlar", "İnce Memed", "Kürk Mantolu Madonna", "Saatleri Ayarlama Enstitüsü", "Aziz Nesin'in öykülerini"] },
];
