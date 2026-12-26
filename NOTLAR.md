# Popeye River v0.01

720×1280 dikey, tek oyunculu. Popeye uçağını iki kıyının arasında tut. Adanın iki tarafı da geçilir. Kırmızı şamandıranın üzerinden geçmek depoyu doldurur. Ateş edersen şamandıra patlar ve 50 puan alırsın. Yeşil kutu 5 saniye boyunca hız ve üçlü atış verir. Köprü yaklaşınca ortadaki kirişe ateş et. Sağlam köprüye veya ayaklarına çarpmak bir can götürür.

## Kontroller

- Telefonda iki ok veya Ayarlar → Sürükle. Hız için + ve −, seri atış için Ateş düğmesini basılı tut. Aynı anda kullanılabilir.
- Tarayıcıda oklar veya WASD, boşluk, P ile duraklatma, O ile tam ekran. Portre kilidi desteklenmeyen yatay tarayıcıda oyun dikey çerçevede kalır.
- Ses düğmesi önce müziği, sonra efektleri kapatır. Üçüncü dokunuş ikisini açar. Dil, kontrol, ses ve rekor cihazda saklanır.
- Android geri tuşu oyunu duraklatır, ara ekrandan menüye döner. Ana menüde iki saniyede iki basış çıkar.

## Denge

- 3 can. Kaza sonrası aynı rotanın başına tam depoyla dönülür. Yıkılan köprüden sonraki bölüm yeni kontrol noktasıdır. Kontrol noktası o oyun için geçerlidir.
- 30 sabit rota, sonra son altı haritanın rastgele düşman ve konumlarla çeşitlendiği sonsuz akış. Her rota noktası 420 piksel aralıklı. 12. bölümden itibaren kıyı topları ateş eder.
- Normal hız 153–261 piksel/sn. Hız tuşları ±%37. Hızlı gitmek mesafe başına puanı artırır. Atış aralığı 180 ms, güçlendirmeyle 115 ms.
- Depo 100 birim. İlk üç bölüm saniyede 2,3, devamında 3,45 birim tüketir. 23 altında uyarı başlar. Bölüm geçişinde kalan yakıt en az 65'e tamamlanır.
- Mayın 80, diğer düşmanlar 150, köprü 500 puan. Sabit 60 Hz simülasyon, 48 mermi, 20 patlama ve beş geri dönüşümlü nehir şeridi. Sürekli 36 FPS altında parçacık ve ışık azaltılır.

## AdMob

| Tür | Kimlik | Kural |
|---|---|---|
| Uygulama | ca-app-pub-7983529419004158~5390302594 | Teen, 13+, isTestMode false |
| Geçiş | ca-app-pub-7983529419004158/3362584251 | Her 3 bölüm, en az 60 sn aralık ve ödül sonrası 45 sn bekleme |
| Ödüllü | ca-app-pub-7983529419004158/2286819071 | Oyun sonunda bir defa +1 Can |
| Ödüllü geçiş | ca-app-pub-7983529419004158/9973737401 | Her 5 bölüm sonunda isteğe bağlı dolu depo |

Tarayıcıda reklam gösterilmez ve ödül doğrudan verilir. Android'de izin ve reklam yüklemesi gerekir. Kimliklerin kaynağı js/config.js. Manifest hazırlık sırasında güncellenir.

## Geliştirme

Node 22.12+ ile npm ci, ardından npx playwright install chromium. Yerel Chromium için CHROME_PATH kullanılabilir. Atlas ve kapak için node tools/sprites.mjs, testler için npm test. Yerel sunucu örneği `python3 -m http.server 8000`. Android iş akışı yalnız GitHub Actions üzerinden elle başlatılır. İmza bilgisi yoksa release paketi imzasızdır.
