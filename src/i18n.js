import {COMMON,LANGS} from "./i18n-common.js";
export {LANGS};
export const RTL=new Set(["ar","ur"]);
// Labels: blocks, captain board, win, loss, ball, launch, left, right, balls, combo.
// Powers ordered as POWERS in config.js. Skills and worlds use the same data-table order.
const rows={
en:{
 labels:["BLOCKS","CAPTAIN BOARD","Cargo cleared!","Out of balls","Ball","Launch","Left","Right","Balls","Combo"],
 powers:["Wide plank","Multiball","Slow ball","Extra heart","Anchor catch","Fire ball","Safety net","Extra spinach","Sea spray"],
 skills:["Extra heart","Drop magnet","Spinach stock","Wide plank","Extra time","Safety net"],
 desc:["Every stage starts with +1 heart","Attracts nearby falling gifts","+1 spinach at the start","Increases starting plank width","+15 seconds per level","Starts with one rescue net"],
 worlds:["Sunny Dock","Sunset Cove","Ice Hold","Jungle Cargo","Ocean Bay","Treasure Fleet"],
 tips:["Drag anywhere on the deck or hold the left/right arrows. Tap Launch to serve.","Hit with the middle or edge of the plank to aim. Clear every crate; metal takes several hits.","Catch gifts. Anchor catches the next bounce, net saves one missed ball, fire pierces crates, sea spray clears a path.","Spinach makes the ball pierce and the plank wider. Every stage is beatable without watching ads."]
},
tr:{
 labels:["SANDIKLAR","KAPTAN BÖLÜMÜ","Kargo temizlendi!","Topların bitti","Top","Fırlat","Sol","Sağ","Top","Seri"],
 powers:["Geniş tahta","Çoklu top","Yavaş top","Ekstra kalp","Çapa yakalama","Ateşli top","Güvenlik ağı","Ekstra ıspanak","Deniz köpüğü"],
 skills:["Ekstra kalp","Hediye mıknatısı","Ispanak deposu","Geniş tahta","Ek süre","Güvenlik ağı"],
 desc:["Her bölüme +1 kalple başla","Yakındaki düşen hediyeleri çeker","Başlangıçta +1 ıspanak","Başlangıç tahtasını genişletir","Her seviye +15 saniye","Bir kurtarma ağıyla başla"],
 worlds:["Güneşli Liman","Gün Batımı Koyu","Buz Ambarı","Orman Kargosu","Okyanus Koyu","Hazine Filosu"],
 tips:["Güvertede sürükle veya sağ/sol oklarına basılı tut. Fırlat ile topu başlat.","Tahtanın ortası veya kenarıyla sekme açısını ayarla. Tüm sandıkları kır; metal birkaç vuruş ister.","Hediyeleri yakala. Çapa sonraki sektirmede topu tutar; ağ bir düşüşü kurtarır; ateşli top sandıkları deler; deniz köpüğü yol açar.","Ispanak topu delici, tahtayı geniş yapar. Her bölüm reklam izlemeden bitirilebilir."]
},
es:{
 labels:["CAJAS","RETO DEL CAPITÁN","¡Carga despejada!","Sin bolas","Bola","Lanzar","Izquierda","Derecha","Bolas","Combo"],
 powers:["Tabla ancha","Multibola","Bola lenta","Corazón extra","Ancla","Bola de fuego","Red de seguridad","Espinaca extra","Espuma marina"],
 skills:["Corazón extra","Imán de regalos","Reserva de espinaca","Tabla ancha","Tiempo extra","Red de seguridad"],
 desc:["+1 corazón al inicio de cada nivel","Atrae regalos que caen cerca","+1 espinaca inicial","Amplía la tabla inicial","+15 segundos por mejora","Empieza con una red de rescate"],
 worlds:["Muelle soleado","Cala del atardecer","Bodega helada","Carga de la selva","Bahía oceánica","Flota del tesoro"],
 tips:["Arrastra por la cubierta o mantén las flechas. Pulsa Lanzar para servir.","Apunta con el centro o el borde de la tabla. Rompe todas las cajas; el metal requiere varios golpes.","Recoge regalos. El ancla atrapa la bola, la red evita una caída, el fuego atraviesa cajas y la espuma despeja el camino.","La espinaca perfora cajas y ensancha la tabla. Puedes superar todos los niveles sin anuncios."]
},
fr:{
 labels:["CAISSES","DÉFI DU CAPITAINE","Cargaison dégagée !","Plus de balles","Balle","Lancer","Gauche","Droite","Balles","Combo"],
 powers:["Planche large","Multiballe","Balle lente","Cœur bonus","Ancre","Balle en feu","Filet de sécurité","Épinards bonus","Écume marine"],
 skills:["Cœur bonus","Aimant à cadeaux","Réserve d’épinards","Planche large","Temps bonus","Filet de sécurité"],
 desc:["+1 cœur au début de chaque niveau","Attire les cadeaux proches","+1 épinard au départ","Élargit la planche initiale","+15 secondes par amélioration","Commence avec un filet de secours"],
 worlds:["Quai ensoleillé","Crique du couchant","Cale glacée","Cargaison de la jungle","Baie océanique","Flotte du trésor"],
 tips:["Fais glisser sur le pont ou maintiens les flèches. Appuie sur Lancer.","Vise avec le centre ou le bord de la planche. Brise toutes les caisses ; le métal demande plusieurs coups.","Attrape les cadeaux. L’ancre retient la balle, le filet sauve une chute, le feu perce les caisses et l’écume ouvre la voie.","Les épinards rendent la balle perforante et élargissent la planche. Tous les niveaux sont réalisables sans publicité."]
},
de:{
 labels:["KISTEN","KAPITÄNSRUNDE","Fracht geräumt!","Keine Bälle mehr","Ball","Start","Links","Rechts","Bälle","Serie"],
 powers:["Breites Brett","Multiball","Langsamer Ball","Extra-Herz","Ankerfang","Feuerball","Sicherheitsnetz","Extra-Spinat","Meerschaum"],
 skills:["Extra-Herz","Geschenkmagnet","Spinatvorrat","Breites Brett","Extra-Zeit","Sicherheitsnetz"],
 desc:["+1 Herz beim Start jedes Levels","Zieht nahe fallende Geschenke an","+1 Spinat zum Start","Verbreitert das Startbrett","+15 Sekunden je Stufe","Start mit einem Rettungsnetz"],
 worlds:["Sonniger Kai","Abendbucht","Eislager","Dschungelfracht","Ozeanbucht","Schatzflotte"],
 tips:["Ziehe über das Deck oder halte die Pfeile. Starte mit der Starttaste.","Ziele mit Mitte oder Kante des Bretts. Brich alle Kisten; Metall braucht mehrere Treffer.","Fange Geschenke. Anker fängt den Ball, Netz rettet einen Fehlwurf, Feuer durchbricht Kisten, Schaum räumt den Weg.","Spinat verbreitert das Brett und macht den Ball durchdringend. Jedes Level ist ohne Werbung lösbar."]
},
pt:{
 labels:["CAIXAS","DESAFIO DO CAPITÃO","Carga liberada!","Sem bolas","Bola","Lançar","Esquerda","Direita","Bolas","Combo"],
 powers:["Prancha larga","Multibola","Bola lenta","Coração extra","Âncora","Bola de fogo","Rede de segurança","Espinafre extra","Espuma do mar"],
 skills:["Coração extra","Ímã de presentes","Reserva de espinafre","Prancha larga","Tempo extra","Rede de segurança"],
 desc:["+1 coração no início de cada fase","Atrai presentes próximos","+1 espinafre inicial","Alarga a prancha inicial","+15 segundos por melhoria","Comece com uma rede de resgate"],
 worlds:["Cais ensolarado","Enseada do pôr do sol","Porão gelado","Carga da selva","Baía oceânica","Frota do tesouro"],
 tips:["Arraste pelo convés ou segure as setas. Toque em Lançar.","Mire pelo centro ou pela ponta da prancha. Quebre todas as caixas; metal precisa de vários golpes.","Pegue presentes. A âncora segura a bola, a rede salva uma queda, o fogo atravessa caixas e a espuma abre caminho.","O espinafre perfura caixas e alarga a prancha. Todas as fases podem ser vencidas sem anúncios."]
},
ru:{
 labels:["ЯЩИКИ","ИСПЫТАНИЕ КАПИТАНА","Груз убран!","Мячи закончились","Мяч","Пуск","Влево","Вправо","Мячи","Серия"],
 powers:["Широкая доска","Мультимяч","Медленный мяч","Доп. сердце","Якорь","Огненный мяч","Страховочная сеть","Доп. шпинат","Морская пена"],
 skills:["Доп. сердце","Магнит подарков","Запас шпината","Широкая доска","Доп. время","Страховочная сеть"],
 desc:["+1 сердце в начале уровня","Притягивает падающие подарки","+1 шпинат в начале","Увеличивает начальную ширину","+15 секунд за улучшение","Старт с одной спасательной сетью"],
 worlds:["Солнечный причал","Бухта заката","Ледяной трюм","Груз джунглей","Океанская бухта","Флот сокровищ"],
 tips:["Веди пальцем по палубе или удерживай стрелки. Нажми «Пуск».","Целься центром или краем доски. Разбей все ящики; металл требует нескольких ударов.","Лови подарки. Якорь ловит мяч, сеть спасает при падении, огонь пробивает ящики, пена расчищает путь.","Шпинат делает мяч пробивающим и расширяет доску. Любой уровень проходится без рекламы."]
},
id:{
 labels:["PETI","TANTANGAN KAPTEN","Kargo dibersihkan!","Bola habis","Bola","Luncur","Kiri","Kanan","Bola","Kombo"],
 powers:["Papan lebar","Multibola","Bola lambat","Nyawa ekstra","Jangkar","Bola api","Jaring pengaman","Bayam ekstra","Busa laut"],
 skills:["Nyawa ekstra","Magnet hadiah","Stok bayam","Papan lebar","Waktu ekstra","Jaring pengaman"],
 desc:["+1 nyawa di awal level","Menarik hadiah jatuh di dekatmu","+1 bayam di awal","Memperlebar papan awal","+15 detik per peningkatan","Mulai dengan satu jaring penyelamat"],
 worlds:["Dermaga cerah","Teluk senja","Palka es","Kargo rimba","Teluk samudra","Armada harta"],
 tips:["Geser di geladak atau tahan tombol panah. Ketuk Luncur.","Bidik dengan tengah atau tepi papan. Pecahkan semua peti; logam perlu beberapa pukulan.","Tangkap hadiah. Jangkar menahan bola, jaring menyelamatkan bola jatuh, api menembus peti, busa membuka jalan.","Bayam membuat bola menembus peti dan papan lebih lebar. Semua level bisa diselesaikan tanpa iklan."]
},
vi:{
 labels:["THÙNG","THỬ THÁCH THUYỀN TRƯỞNG","Đã dọn hàng!","Hết bóng","Bóng","Phóng","Trái","Phải","Bóng","Chuỗi"],
 powers:["Ván rộng","Nhiều bóng","Bóng chậm","Thêm tim","Mỏ neo","Bóng lửa","Lưới an toàn","Thêm rau chân vịt","Bọt biển"],
 skills:["Thêm tim","Nam châm quà","Dự trữ rau","Ván rộng","Thêm thời gian","Lưới an toàn"],
 desc:["+1 tim đầu mỗi màn","Hút quà rơi gần đó","+1 rau khi bắt đầu","Tăng độ rộng ván ban đầu","+15 giây mỗi nâng cấp","Bắt đầu với một lưới cứu bóng"],
 worlds:["Bến nắng","Vịnh hoàng hôn","Kho băng","Hàng rừng","Vịnh đại dương","Hạm đội kho báu"],
 tips:["Kéo trên boong hoặc giữ phím mũi tên. Nhấn Phóng để phát bóng.","Ngắm bằng giữa hoặc mép ván. Phá mọi thùng; kim loại cần nhiều lần chạm.","Bắt quà. Mỏ neo giữ bóng, lưới cứu bóng rơi, lửa xuyên thùng và bọt biển dọn đường.","Rau chân vịt giúp bóng xuyên thùng và ván rộng hơn. Mọi màn đều có thể thắng mà không xem quảng cáo."]
},
ja:{
 labels:["木箱","船長チャレンジ","積荷クリア！","ボール切れ","ボール","発射","左","右","ボール","コンボ"],
 powers:["幅広パドル","マルチボール","スローボール","ハート追加","アンカー","火の玉","セーフティネット","ほうれん草追加","波しぶき"],
 skills:["ハート追加","ギフト磁石","ほうれん草ストック","幅広パドル","時間追加","セーフティネット"],
 desc:["各ステージ開始時にハート+1","近くの落下ギフトを引き寄せる","開始時にほうれん草+1","開始時のパドル幅を広げる","強化ごとに+15秒","救助ネット1回で開始"],
 worlds:["日なたの桟橋","夕焼けの入り江","氷の船倉","ジャングルの貨物","大海の湾","宝の艦隊"],
 tips:["甲板をドラッグするか矢印を長押し。発射を押してボールを出す。","パドルの中央や端で狙いを変える。木箱をすべて壊そう。金属箱は数回当てる。","落ちるギフトを取ろう。アンカーはボールを止め、ネットは落下を救い、火の玉は箱を貫通、波しぶきは道を開く。","ほうれん草で貫通と幅広パドルを使える。全ステージは広告なしでクリア可能。"]
},
zh:{
 labels:["木箱","船长挑战","货物清除！","球已用尽","球","发射","左","右","球","连击"],
 powers:["加宽木板","多球","减速球","额外爱心","船锚接球","火焰球","安全网","额外菠菜","海浪喷雾"],
 skills:["额外爱心","礼物磁铁","菠菜储备","加宽木板","额外时间","安全网"],
 desc:["每关开始时+1爱心","吸引附近掉落的礼物","开始时+1菠菜","增加初始木板宽度","每级+15秒","开始时带一个救球网"],
 worlds:["晴朗码头","落日海湾","冰冻货舱","丛林货物","大洋海湾","宝藏船队"],
 tips:["在甲板上拖动或按住方向键。点击发射开球。","用木板中央或边缘改变方向。打破所有木箱，金属箱需要多次击中。","接住礼物：船锚接球，安全网救球，火焰球穿透木箱，海浪喷雾开路。","菠菜让球穿透木箱并加宽木板。每关都可以不看广告通关。"]
},
ko:{
 labels:["상자","선장 도전","화물 정리 완료!","공이 없습니다","공","발사","왼쪽","오른쪽","공","콤보"],
 powers:["넓은 판자","멀티볼","느린 공","추가 하트","닻 잡기","불꽃 공","안전망","추가 시금치","바다 물보라"],
 skills:["추가 하트","선물 자석","시금치 보유","넓은 판자","추가 시간","안전망"],
 desc:["각 스테이지 시작 시 하트 +1","근처 떨어지는 선물을 끌어당김","시작 시 시금치 +1","시작 판자의 폭 증가","강화마다 +15초","구조망 1개로 시작"],
 worlds:["햇살 부두","노을 만","얼음 선창","정글 화물","바다 만","보물 함대"],
 tips:["갑판을 드래그하거나 화살표를 길게 누르세요. 발사를 눌러 공을 시작하세요.","판자의 중앙 또는 가장자리로 방향을 조절하세요. 모든 상자를 부수고 금속 상자는 여러 번 맞히세요.","선물을 잡으세요. 닻은 공을 잡고, 안전망은 놓친 공을 구하고, 불꽃 공은 상자를 관통하며 물보라는 길을 엽니다.","시금치는 공을 관통하게 하고 판자를 넓힙니다. 모든 스테이지는 광고 없이 클리어할 수 있습니다."]
},
hi:{
 labels:["बक्से","कप्तान चुनौती","माल साफ़!","गेंदें समाप्त","गेंद","छोड़ें","बाएँ","दाएँ","गेंदें","कॉम्बो"],
 powers:["चौड़ा तख्ता","कई गेंदें","धीमी गेंद","अतिरिक्त दिल","लंगर पकड़","आग की गेंद","सुरक्षा जाल","अतिरिक्त पालक","समुद्री झाग"],
 skills:["अतिरिक्त दिल","उपहार चुंबक","पालक भंडार","चौड़ा तख्ता","अतिरिक्त समय","सुरक्षा जाल"],
 desc:["हर स्तर की शुरुआत में +1 दिल","पास गिरते उपहार खींचता है","शुरुआत में +1 पालक","शुरुआती तख्ता चौड़ा करता है","हर सुधार पर +15 सेकंड","एक बचाव जाल से शुरू करें"],
 worlds:["धूप वाला घाट","सूर्यास्त खाड़ी","बर्फ़ की कोठरी","जंगल का माल","समुद्री खाड़ी","ख़ज़ाने का बेड़ा"],
 tips:["डेक पर खींचें या तीर दबाए रखें। गेंद छोड़ने के लिए बटन दबाएँ।","तख्ते के बीच या किनारे से निशाना बदलें। सारे बक्से तोड़ें; धातु पर कई बार मारें।","उपहार पकड़ें। लंगर गेंद रोकता है, जाल गिरी गेंद बचाता है, आग बक्से भेदती है, झाग रास्ता साफ़ करता है।","पालक से गेंद बक्से भेदती है और तख्ता चौड़ा होता है। सभी स्तर बिना विज्ञापन जीते जा सकते हैं।"]
},
ar:{
 labels:["الصناديق","تحدي القبطان","تم تفريغ الحمولة!","نفدت الكرات","كرة","إطلاق","يسار","يمين","كرات","سلسلة"],
 powers:["لوح عريض","كرات متعددة","كرة بطيئة","قلب إضافي","مرساة","كرة نارية","شبكة أمان","سبانخ إضافية","رذاذ البحر"],
 skills:["قلب إضافي","مغناطيس الهدايا","مخزون السبانخ","لوح عريض","وقت إضافي","شبكة أمان"],
 desc:["+1 قلب في بداية كل مرحلة","يجذب الهدايا الساقطة القريبة","+1 سبانخ في البداية","يزيد عرض اللوح عند البداية","+15 ثانية لكل ترقية","ابدأ بشبكة إنقاذ واحدة"],
 worlds:["رصيف مشمس","خليج الغروب","عنبر جليدي","حمولة الغابة","خليج المحيط","أسطول الكنز"],
 tips:["اسحب على سطح السفينة أو اضغط الأسهم باستمرار. اضغط إطلاق لبدء الكرة.","صوّب بوسط اللوح أو حافته. حطّم كل الصناديق؛ المعدن يحتاج عدة ضربات.","التقط الهدايا. المرساة تمسك الكرة، والشبكة تنقذ كرة ساقطة، والنار تخترق الصناديق والرذاذ يفتح الطريق.","السبانخ تجعل الكرة تخترق الصناديق وتوسع اللوح. يمكن إنهاء كل مرحلة دون إعلانات."]
},
bn:{
 labels:["বাক্স","ক্যাপ্টেন চ্যালেঞ্জ","মালপত্র সাফ!","বল শেষ","বল","ছুড়ুন","বাম","ডান","বল","কম্বো"],
 powers:["চওড়া তক্তা","একাধিক বল","ধীর বল","বাড়তি হৃদয়","নোঙর","আগুনের বল","নিরাপত্তা জাল","বাড়তি পালং","সমুদ্রের ফেনা"],
 skills:["বাড়তি হৃদয়","উপহার চুম্বক","পালং মজুত","চওড়া তক্তা","বাড়তি সময়","নিরাপত্তা জাল"],
 desc:["প্রতি ধাপ শুরুতে +1 হৃদয়","কাছের পড়ন্ত উপহার টানে","শুরুতে +1 পালং","শুরুর তক্তা চওড়া করে","প্রতি উন্নতিতে +15 সেকেন্ড","একটি উদ্ধার জাল দিয়ে শুরু"],
 worlds:["রোদেলা ঘাট","সূর্যাস্ত উপসাগর","বরফের গুদাম","জঙ্গলের মালপত্র","মহাসাগরের উপসাগর","ধনরত্নের বহর"],
 tips:["ডেকে টানুন বা তীর ধরে রাখুন। বল ছাড়তে বোতাম চাপুন।","তক্তার মাঝ বা প্রান্ত দিয়ে লক্ষ্য ঠিক করুন। সব বাক্স ভাঙুন; ধাতুতে কয়েকবার আঘাত লাগবে।","উপহার ধরুন। নোঙর বল ধরে, জাল পড়ন্ত বল বাঁচায়, আগুন বাক্স ভেদ করে, ফেনা পথ খুলে দেয়।","পালং বলকে বাক্স ভেদ করতে দেয় ও তক্তা চওড়া করে। সব ধাপ বিজ্ঞাপন ছাড়াই জেতা যায়।"]
},
ur:{
 labels:["صندوق","کپتان چیلنج","کارگو صاف!","گیندیں ختم","گیند","چھوڑیں","بائیں","دائیں","گیندیں","سلسلہ"],
 powers:["چوڑا تختہ","کئی گیندیں","آہستہ گیند","اضافی دل","لنگر پکڑ","آگ کی گیند","حفاظتی جال","اضافی پالک","سمندری جھاگ"],
 skills:["اضافی دل","تحفے کا مقناطیس","پالک ذخیرہ","چوڑا تختہ","اضافی وقت","حفاظتی جال"],
 desc:["ہر مرحلے کے شروع میں +1 دل","قریب گرتے تحفے کھینچتا ہے","شروع میں +1 پالک","ابتدائی تختہ چوڑا کرتا ہے","ہر اپ گریڈ پر +15 سیکنڈ","ایک بچاؤ جال سے شروع کریں"],
 worlds:["دھوپ والی گودی","غروب کی خلیج","برف کا گودام","جنگل کا کارگو","سمندری خلیج","خزانے کا بیڑا"],
 tips:["ڈیک پر گھسیٹیں یا تیر دبا کر رکھیں۔ گیند چھوڑنے کا بٹن دبائیں۔","تختے کے وسط یا کنارے سے نشانہ بدلیں۔ تمام صندوق توڑیں؛ دھات کئی ضربیں لیتی ہے۔","تحفے پکڑیں۔ لنگر گیند پکڑتا ہے، جال گرتی گیند بچاتا ہے، آگ صندوقوں کو پار کرتی ہے اور جھاگ راستہ کھولتا ہے۔","پالک سے گیند صندوقوں کو پار کرتی اور تختہ چوڑا ہوتا ہے۔ ہر مرحلہ بغیر اشتہار مکمل ہوسکتا ہے۔"]
}
};
const labels=["paint","boss","victory","lost","ball","launch","left","right","balls","combo"];
const powers=["wide","multi","slow","life","anchor","fire","net","spinach","spray"];
export const L=Object.fromEntries(Object.entries(rows).map(([code,o])=>[code,{
 ...COMMON.en,...COMMON[code],...Object.fromEntries(labels.map((k,i)=>[k,o.labels[i]])),
 sk:o.skills,sd:o.desc,worlds:o.worlds,powers:Object.fromEntries(powers.map((k,i)=>[k,o.powers[i]])),
 tips:[...o.tips,COMMON[code]?.tip6||COMMON.en.tip6],
 hint:"A / D · ← → · Z "+o.labels[5]+" · SPACE "+(COMMON[code]?.spinach||"SPINACH")
}]));
export function deviceLanguage(){for(const x of [...(globalThis.navigator?.languages||[]),globalThis.navigator?.language||""]){const c=String(x).toLowerCase().slice(0,2);if(L[c])return c}return "en"}
