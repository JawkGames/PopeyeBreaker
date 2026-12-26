# Popeye Breaker — Harbor Breaker
Original 3D block-breaking arcade: 30 nautical boards, six themes and captain challenges. Move the paddle, serve the steel ball and aim its bounce. Durable reinforced crates require multiple hits. Catch falling wide-paddle, multiball, slow-ball and extra-life power-ups. Spinach breaks through bricks and widens the paddle. Full campaign, local progression, stars and wardrobe.

## Run
`npm ci` and `npm run build`; serve web/. `npx cap sync` updates included Android/iOS source projects. Separate native AdMob apps and three units per platform. Web rewards are simulated. Physical-device advertising, FPS and store submission are unverified.

## QA
`npm test`: 30 natural ball-physics complete clears; reinforced brick damage, multi/wide drops, continuation. `npm run check`: real touch drag and serve, keyboard steer, spinach, full board clear, seven stages and rewarded continuation.

## Jawk Games — UI / ses ve AAB öncesi kontrol
- Mevcut kapak yükleme ilerledikçe soldan sağa renklenir. Web: sağ üst tam ekran / O; destekleyen tarayıcıda portre kilidi. Native: sistem çubukları gizlenir, iOS ana ekran çizgisi otomatik gizlenir.
- Ses ayarı: müzik + efekt → yalnız efekt → sessiz → ilk durum. Seçim kayıtlıdır. Arka plana geçince, odak kaybolunca veya tam ekran reklamdayken ses üretilmez.
- **AAB almadan önce** tüm oyun içi arayüz, öğretici, mesaj ve açıklamalar şu 16 dile çevrilip test edilecek: en-US, tr-TR, es-ES, fr-FR, de-DE, pt-BR, ru-RU, id, vi, ja-JP, zh-CN, ko-KR, hi-IN, ar, bn-BD, ur. Bu güncellemede çeviri yapılmadı. Dil seçimi açılır liste; mevcut İngilizce/Türkçe korunur. Popeye adı değişmez.
- Sesler mevcut projedeki özgün prosedürel efekt ve müzik kodudur (`src/audio.js`); yeni ses/görsel varlığı eklenmedi. Mağaza yayını veya AAB işlemi yapılmadı.
