# Hayat: Türkiye 🇹🇷

Türkiye'de geçen bir hayatı yıl yıl yaşadığın, basit ve eğlenceli bir tarayıcı oyunu.
Kurulum gerekmez: `index.html` dosyasını tarayıcıda açman yeterli (telefonda da çalışır).

## Nasıl oynanır

- **＋ Yaş**: Bir yıl ilerler. O yıl başına gelenler günlüğe yazılır, bazen senden karar istenir.
- **🎯 Aktivite**: Ders çalış, spor yap, iş ara, ehliyet al, İngilizce kursu, yüksek lisans, kendi işini kur, flört et, evcil hayvan sahiplen, çocuğuna özel ders aldır, ev kirala, altın al... Her aktivite yılda bir kez yapılabilir.
- **📋 Hayatım**: Eğitim, iş, konut, ilişki, çocuklar ve paranın özeti.

Göstergeler: ❤️ Sağlık, 😊 Mutluluk, 🧠 Zekâ ve para (₺). Sağlık sıfırlanırsa ya da yaşlılık gelirse hayat biter,
sonunda mezar taşın ve hayat puanın gösterilir. Oyun tarayıcına otomatik kaydedilir.

## Hayat evreleri

Doğum (rastgele ya da seçilen şehir ve aile: yoksul, çiftçi, işçi, memur, esnaf ya da zengin) → ilkokul → ortaokul → **LGS** → lise → **YKS** → üniversite ya da iş →
**askerlik** (erkekler: git, bedelli ya da ertele) → **KPSS**, iş, terfi → kira, ev ve araba → flört, görücü usulü,
**düğün** → çocuklar → **emeklilik** → yaşlılık.

Yol boyunca 40'tan fazla rastgele olay var: bayram harçlığı, karne günü, Milli Piyango, deprem, kira artışı,
dolar şoku, kayınvalide, düğün davetleri, dolandırıcılar, trafik cezası ve daha fazlası.

## Sağlık ve ölüm

Herkes 80-90 yaşında ölmez. Kanser, kalp hastalığı, şeker, felç, Alzheimer ve depresyon yaşa, sigaraya ve genel
sağlığa göre ortaya çıkabilir; devlet ya da özel hastanede tedavi olmayı seçersin. Kazalar ve ani ölümler de var.
Testlerde ortalama ömür 73 civarı, ölümlerin onda biri 52 yaşından önce, onda biri 90 yaşından sonra.

## Kendi işin ve siyaset

Kendi işini kurduktan sonra şube açabilir, çalışan alabilir, reklam verebilir ya da işini satabilirsin.
Siyasete girip bir ittifaka üye olabilir, itibar kazanıp belediye meclis üyeliğine, belediye başkanlığına ve
milletvekilliğine aday olabilir; iktidara gelen tarafta yeterince itibarın varsa bakan bile olabilirsin. 40 yaşını geçmiş bir üniversite mezunuysan ve itibarın yüksekse Cumhurbaşkanlığına aday olabilirsin (en fazla iki dönem). Partisiz, bağımsız siyaset de mümkün ama daha zor. Görevdeyken kendi şirketin elinde kalır, yönetimini bir müdüre bırakırsın.

## Aile ve kuşaklar

Sevgilinin ve eşinin yaşı, mesleği, maaşı, ailesi ve birikimi görünür; evlenince birikimler birleşir. Tanışma ekranında üç yetişkin aday arasından seçersin; akranlar en olasıdır ama büyük yaş farkları da olur, paran ya da makamın varsa daha da sık. Evlenmeden de çocuk sahibi olabilir ya da evlat edinebilirsin. Çocukların
kendi hayatlarını yaşar: okula gider, LGS ve YKS'ye girer, meslek edinir, evlenir ve torun verir. Öldüğünde son
ekranda çocuklarının durumunu görürsün ve birini seçip oyuna onunla devam edebilirsin; miras çocuklar ve eş
arasında paylaşılır, torunlar yeni karakterin çocukları olur.

## Seçimler ve hükümet

Her 5 yılda bir genel seçim (2028, 2033, ...) ve yerel seçim (2029, 2034, ...) yapılır. 18 yaşından sonra oy
kullanabilirsin ama sonucu tek başına belirleyemezsin. Kazanan ittifakın politikası enflasyonu, maaş artışlarını ve
işsizliği etkiler; hükümet yıl içinde senin kontrolünde olmayan kararlar da alır (emeklilik yaşı, kira sınırı,
zamlar, memur alımı...). İttifaklar tamamen kurgusaldır, gerçek parti ya da kişileri temsil etmez.

## Ekonomi

Bütün paralar oyunun içinde 2026 lirası cinsinden tutulur, ekranda o yılın enflasyonuyla gösterilir.
Enflasyon her yıl değişir ve nakit TL zamanla erir. Paranı vadeli mevduata (faiz), altına, dövize, borsaya, kriptoya ya da arsaya yatırabilirsin; her birinin riski ve getirisi farklıdır, faiz getirisi hükümetin politikasına bağlıdır. Fiyatlar 100 katına çıkınca paradan
3 sıfır atılır. Borç büyürse icra gelir.

## Dosyalar

- `veri.js`: Asgari ücret, kira, ev fiyatı, şehirler, meslekler, bölümler gibi bütün rakamlar. Güncellemek için burayı düzenle.
- `olaylar.js`: Rastgele olaylar. Yeni olay eklemek için listeye bir satır eklemen yeterli.
- `siyaset.js`: Seçimler ve hükümet kararları.
- `saglik.js`: Hastalıklar, tedavi ve ölüm olasılığı.
- `yatirim.js`: Yatırım araçları ve getirileri.
- `nesil.js`: Sevgili ve eş bilgileri, çocukların hayatı ve çocukla devam etme.
- `oyun.js`: Oyun motoru ve arayüz.
- `index.html`: Sayfa ve görünüm.

Rakamlar gerçeğe yakın tutulmaya çalışıldı ama yaklaşıktır.
