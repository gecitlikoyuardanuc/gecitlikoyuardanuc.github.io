/* KAPAK GÖRÜNTÜSÜ: site kendi adresinde yayınlanınca location.arcgis.com'dan alınan anahtarı tırnakların arasına yapıştırın.
   Boşken yüksek çözünürlüklü görüntü yalnızca bu bilgisayardaki denemede açılır. */
const ESRI_ANAHTAR='AAPTaP1NAuJE3F2k2Cj0h4MVEYg..79gkCwifSczmG6-lCyk0Ae1nKdoApf8aUU9hWImG-t_hk8LQ1yuWptTxnVAQTaUM13yQzIdaM403Jxnl4wsc0K9UJ9MYrOCGmqUkC1oYj5vp3JdTq5HGzkKCX0yMMGSEY5-8wo27bRdaIjNrrsFt5CV4NzyQQGWGv-e4BBEv7YS3YxKj8xOeGjOk5Blv_ivVeBy2FaQoQtJY4bwSIBE6XIUy-j9kU1wtL9HHMQAL1FMNfzZEYwjC64K3AT1_9TTvXtZY';

/* SİTENİN İÇERİĞİ: haber, fotoğraf ve video eklemek için yalnızca bu dosyayı düzenleyin. */

/* YOL DURUMU: yol açılınca kapali:false yapıp yazıyı ve tarihi değiştirin. */
const YOL={kapali:true,baslik:'Ardahan yolu kapalı.',yazi:'Ardanuç-Ardahan kara yolu, Geçitli mevkisinde kar ve tipi nedeniyle bahara kadar kapatıldı.',tarih:'20 Kasım 2026'};

/* İLANLAR: sitede görünecek vefat, duyuru ve etkinlikler: [tür, tarih, başlık, açıklama]. Tür: vefat, duyuru veya etkinlik.
   Örnek: ['duyuru','2026-12-20','Köy toplantısı','Saat 14.00, köy konağı.'], Vefat ilanını ailenin onayıyla girin. */
const ILAN=[];

/* TELEFONLAR: [numara, ad, ne için]. Muhtarın veya veterinerin numarasını kendisinden izin alarak ekleyin. */
const TELEFON=[
['112','Acil çağrı','Ambulans, jandarma, itfaiye, orman yangını, kaybolma ve çığ'],
['159','Karayolları','Yol açık mı, kapalı mı'],
['186','Elektrik arıza','Kesinti ve kopan tel bildirimi'],
['182','Hastane randevusu','Devlet hastaneleri için MHRS'],
['144','Sosyal yardım','Yardım başvurusu ve bilgi'],
['150','CİMER','Devlet kurumlarına istek ve şikâyet']];

/* WHATSAPP: mesajların gideceği numara, 905xxxxxxxxx biçiminde. Boşken WhatsApp kime gönderileceğini sorar. */
const WHATSAPP='';

/* YER ADLARI: haritada görünecek yerler: [ad, enlem, boylam, açıklama]. Haritaya dokununca enlem ve boylam yazar. */
const YERLER=[
['Karataş',41.04007, 42.26671,'Dere kıyısındaki büyük kaya. Vikipedi’deki adı Şeytan Kale.'],
['Zalhev',41.05989,42.23100,'Altunel sülalesinin en büyük çayırları burada yer alır.']];

/* HABER: [tarih, başlık, özet, kaynak, bağlantı]. En yeni en üstte. */
const HABER=[
['20 Kasım 2026','Ardanuç-Ardahan yolu bahara kadar kapandı','Geçitli mevkisinde yola toprak set çekildi. Sürücülerden başka güzergâh kullanmaları isteniyor.','Bayburt Haber','https://www.bayburthaber.com/ardanuc-ardahan-yolu-bahara-kadar-ulasima-kapatildi/9153'],
['26 Ekim 2026','Geçitli Boğazı sonbahar foto safarisinde','İçerik üreticileri 23-25 Ekim’deki gezide boğazın sonbahar renklerini görüntüledi.','Haber61','https://www.haber61.net/artvin/ardanuc-un-sonbahar-guzelliklerini-tanitmak-icin-bir-araya-geldiler/647397'],
['11 Haziran 2026','Yayla yolları haziranda kardan açıldı','İl Özel İdaresi, göçten önce 2.500 metredeki yaylada yer yer 1 metreyi aşan karı temizledi.','DHA','https://www.haberler.com/guncel/artvin-de-yayla-yollari-karla-mucadeleyle-aciliyor-19936913-haberi/'],
['31 Mart 2026','Eski muhtar: “Geçmişi özledik”','Hakan Öztürk, gençlerin göçünü ve köyün yaşlanan nüfusunu anlattı.','Turgut Topal, YouTube','https://www.youtube.com/watch?v=hztOIMPBHX8'],
['13 Ocak 2026','10. Kar Festivali çığ faciası nedeniyle iptal','Muhtarlık ve İhtiyar Heyeti, komşu Zekeriya köyünün yaylasındaki can kayıpları üzerine ortak karar aldı.','Gündem Artvin','https://www.gundemartvin.com/kar-festivali-iptal-edildi']];

/* FOTOĞRAF: dosyayı foto/ klasörüne koyup satır ekleyin.
   [dosya adı (.jpg olmadan), başlık, açıklama, çeken, lisans, Commons dosya adı veya ''] */
const FOTO=[
['koy','Geçitli köyü','Eski adıyla Heva. Bahar yeşilinin içinde teneke çatılı evler.','Facebook paylaşımı','sahibinin izniyle',''],
['gol','Karagöl','Köyün yaylasındaki göl, çevresinde erimemiş kar.','@ardanuc, Instagram','sahibinin izniyle',''],
['guz','Sonbaharda yamaçlar','Sararan ağaçlar, çam ormanı ve aradaki çayırlar.','Google Görseller','sahibinin izniyle','']];

/* VİDEO: [tür, büyük yazı, başlık, kaynak, bağlantı, renk, 1 = geniş kart] */
const VIDEO=[
['Köy','Havadan Heva','Drone ile Geçitli köyü','Ardanucum, Facebook','https://www.facebook.com/Ardanucum/videos/10156520561429628/','#9cc9a2',1],
['Yayla','Yayla ve göl','Geçitli yaylası ve gölü','Ardanuç, 2022, 1 dk','https://www.youtube.com/watch?v=_zpe-l8BMHI','#b9d9e6',1],
['Festival','9. festival','Horon, kızak ve halat çekme','ATÜRKİYE, Şubat 2025, 6 dk','https://www.youtube.com/watch?v=U3WetHL8TJM','#e8c95c'],
['Köy','İlkbahar','Geçitli (Heva) köyü','Doğa Sağlıktır, Nisan 2021, 4 dk','https://www.youtube.com/watch?v=DXTJAAMtS3w','#c9dfae'],
['Kış','1 m kar','Gece gündüz çatı temizliği','İHA, Kasım 2024, 1 dk','https://www.youtube.com/watch?v=cGmbuDZYJ4s','#d5e4ea'],
['Kış','−22 °C','Şubatın en soğuk gecesi','Cumhuriyet, Şubat 2025, 2 dk','https://www.youtube.com/watch?v=TCoJIFv6yYg','#8fb8cc'],
['Festival','Tulum ve horon','6. Geleneksel Kar Festivali','Aşure TV, Mart 2022, 20 dk','https://www.youtube.com/watch?v=ifDKUw9zNP8','#f0a58c',1],
['Köy','Halk Sofrası','Geçitli köyünde program çekimi','Egeden Haber, Ekim 2020, 43 dk','https://www.youtube.com/watch?v=ZJqnaYymhYQ','#e3d3b4'],
['Köy','10 Haziran','Yaz başında Heva','Doğa Sağlıktır, 2022, 2 dk','https://www.youtube.com/watch?v=U391wZGfFRo','#9cc9a2']];

const TARIH=[
[1574,'“Defter-i Mufassal-i Vilayet-i Gürcistan” adlı tahrir defterinde “Hevi”, Ardanuç nahiyesine bağlı 12 hanelik bir köy. Altı hane Müslüman olmuş, altısı Hristiyan kalmıştı. Kaydın Longothevi adlı yerleşime ait olma ihtimali de var.'],
[1595,'“Defter-i Mufassal-i Liva-i Ardanuç” adlı defterde köy boşalmış olarak yazılı.'],
[1835,'Vergi ve askerlik için yalnızca erkeklerin sayıldığı defterde “Hive”: 45 hane, 138 erkek, tamamı Müslüman. Köy, Çıldır Eyaleti’nin Ardanuç livasına bağlıydı.'],
[1878,'1877-1878 Osmanlı-Rus Savaşı’nın ardından Berlin Antlaşması’yla Rusya’ya bırakıldı.'],
[1886,'Rus sayımında 24 hanede 87 erkek, 80 kadın. 8 kişilik bir hane Ermeni, diğerleri Türk olarak yazılmış. Heva, Longothevi nahiyesinin yedi köyünden biriydi.'],
[1920,'Ruslar çekildikten sonra köy bir süre Gürcistan sınırları içinde kaldı. 7 Mayıs tarihli Moskova Antlaşması’yla Sovyet Rusya da bu durumu tanıdı.'],
[1921,'Kızıl Ordu’nun Gürcistan’ı işgali sırasında, 16 Mart’ta imzalanan ikinci Moskova Antlaşması’yla Artvin bölgesi ve Heva Türkiye’ye bırakıldı.'],
[1922,'Artvin livasındaki nüfus tespitinde 9 hane ve 28 kişi. Tamamı Türk olarak yazılmış.'],
[1925,'Türkçe olmadığı için Heva adı değiştirildi, köy Geçitli oldu.'],
[1940,'Genel nüfus sayımında 315 kişi. Köy, Çoruh vilayetinin merkez kazasında, Ardanuç nahiyesine bağlıydı.'],
[1965,'Köyde 533 kişi yaşıyor, 235’i okuma yazma biliyordu. Eldeki sayımların en kalabalığı.']];
/* KÖYÜN ADI: [yıl, yazılış, özgün yazı veya '', yazı dili, nerede geçtiği] */
const ADLAR=[
['1574','Hevi','','','Osmanlı tahrir defteri'],
['1835','Hive','خیوە','ota','Osmanlı nüfus defteri'],
['1886','Heva','Хева','ru','Rus nüfus tespiti'],
['1927','Heva','خەوا','ota','Artvin vilayeti üzerine Osmanlıca kitap'],
['1925’ten beri','Geçitli','','','Resmî ad']];
const NUFUS=[[1835,276],[1886,167],[1922,28],[1940,315],[1965,533],[1990,400],[2000,287],[2012,185],[2021,217]];
/* Aylık ortalama en düşük ve en yüksek sıcaklık, 2016-2025 (Open-Meteo) */
const MIN=[-8.4,-7.7,-4,.6,5,9.7,12.4,13.3,9.5,4.4,-1,-6],MAX=[0,.9,4.6,10.6,14.8,19.2,21.1,22.9,18.4,13.1,7.5,2.4];

/* FOTOĞRAF KAYNAKLARI: [başlık, açıklama, kaynak ve tarih, bağlantı] */
const ALBUM=[
['Kar üstünde horon','5. Kar Şenliği: havadan horon, tahta kızak ve halat çekme kareleri.','İHA, CNN Türk, Ocak 2020','https://cnnturk.com/yasam/kar-ustunde-horon-keyfi-1475137'],
['9. Kar Festivali','Kızak yarışlarından ve festival alanından kareler.','İHA, Gazete Duvar, Şubat 2025','https://www.gazeteduvar.com.tr/artvinde-tahta-kizak-yarismasi-duzenlendi-haber-1754009'],
['Yaylada yaz','Geçitli yaylasında taş evler, sürüler ve günlük iş.','TGRT Haber, Temmuz 2020','https://www.tgrthaber.com/gundem/artvinde-asirlik-yaylacilik-gelenegi-yasatiliyor-2726059'],
['Haziranda kar','Kar altındaki yayla yolu ve yeşile dönen dağlar.','DHA, Haberler.com, Haziran 2026','https://www.haberler.com/guncel/artvin-de-yayla-yollari-karla-mucadeleyle-aciliyor-19936913-haberi/'],
['Sonbahar safarisi','Geçitli’nin de gezildiği foto safariden galeri.','DHA, Ekim 2026','https://www.dha.com.tr/foto-galeri/foto-safariyle-ilcenin-tarihi-ve-dogal-guzelliklerini-kesfettiler-2969624'],
['Köy ve Karagöl','Köyden, yayladan ve gölden sosyal medya paylaşımlarının tümü.','Google Görseller','https://www.google.com/search?udm=2&q=ardanu%C3%A7+ge%C3%A7itli+k%C3%B6y%C3%BC+karag%C3%B6l']];

/* SAYFADA GÖRÜNEN PAYLAŞIMLAR: [başlık, kaynak, bağlantı]. Facebook, Instagram veya YouTube gönderisinin bağlantısını ekleyin.
   Görüntü kopyalanmaz, sahibinin sayfasından adıyla birlikte gösterilir. Sahibi izni kapattıysa görünmez. */
const PAYLASIM=[
['Geçitli yaylası ve Karagöl','Ardanuç, YouTube','https://www.youtube.com/watch?v=_zpe-l8BMHI'],
['Heva köyü','Murat Gedik, YouTube','https://www.youtube.com/watch?v=kU4jIX_CH6U'],
['10 Haziran 2022, Heva','Doğa Sağlıktır, YouTube','https://www.youtube.com/watch?v=U391wZGfFRo'],
['İlkbaharda Geçitli','Doğa Sağlıktır, YouTube','https://www.youtube.com/watch?v=DXTJAAMtS3w'],
['Yaylada asırlık gelenekler','Artvin Haber 08, Facebook','https://www.facebook.com/ArtvinHaber08/videos/290820402022939/'],
['Çatılarda 1 metre kar','İHA, YouTube','https://www.youtube.com/watch?v=cGmbuDZYJ4s']];
