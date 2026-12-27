/* Don't Touch — 12-Language Localization & Translated Story Voiceover Engine
 * Covers every Google Play Store listing language:
 * en-US, id, es-419, pt-BR, ja-JP, ko-KR, zh-CN, ms, th, vi, fr-FR, de-DE
 */
(function () {
  const STORAGE_LANG_KEY = 'dont_touch_lang_v1';

  const LANGS = [
    { code: 'en-US', short: 'EN', flag: '🇺🇸', name: 'English' },
    { code: 'id', short: 'ID', flag: '🇮🇩', name: 'Bahasa Indonesia' },
    { code: 'es-419', short: 'ES', flag: '🇪🇸', name: 'Español' },
    { code: 'pt-BR', short: 'PT', flag: '🇧🇷', name: 'Português' },
    { code: 'ja-JP', short: 'JA', flag: '🇯🇵', name: '日本語' },
    { code: 'ko-KR', short: 'KO', flag: '🇰🇷', name: '한국어' },
    { code: 'zh-CN', short: 'ZH', flag: '🇨🇳', name: '简体中文' },
    { code: 'ms', short: 'MS', flag: '🇲🇾', name: 'Bahasa Melayu' },
    { code: 'th', short: 'TH', flag: '🇹🇭', name: 'ไทย' },
    { code: 'vi', short: 'VI', flag: '🇻🇳', name: 'Tiếng Việt' },
    { code: 'fr-FR', short: 'FR', flag: '🇫🇷', name: 'Français' },
    { code: 'de-DE', short: 'DE', flag: '🇩🇪', name: 'Deutsch' },
  ];

  // Full UI translation table across all 12 languages
  const STR = {
    'en-US': {
      nav_play: 'Play Web',
      hero_sub: 'Guide your cute glowing orb through a cozy pastel sky! Dodge cheeky monsters, trigger awesome power-ups, and beat the global leaderboard.',
      hero_dl: 'Download APK (Android)',
      hero_play: 'Play in Browser',
      sec_dress_title: 'Dress Up Pip & Clash Live',
      sec_dress_sub: 'Tap Pip or try every color, hat, outfit & eye right here — no download needed!',
      tab_color: '🎨 Color', tab_hat: '👑 Hat', tab_outfit: '🧣 Outfit', tab_eyes: '😊 Eyes',
      pet_hint: 'Tap to call · Rub to pet · Drag Pip!',
      btn_surprise: '🎲 Surprise Me', btn_reset: 'Reset',
      btn_play_pip: 'Play with Pip →',
      vs_card_title: '⚔️ 4-Player Versus',
      vs_card_cap: 'Invite friends by username, shove rivals for +10 KO, respawn in 1.5s!',
      vs_try: 'Try Versus →',
      cloud_card_title: '☁️ Cloud Save',
      cloud_card_cap: 'Auto-syncs worlds, stories, coins, looks & friends!',
      sec_worlds_title: '11 Worlds to Explore',
      sec_worlds_sub: 'Each floating 3D realm brings its own camera route, weather, creatures & story!',
      btn_explore: 'Explore →',
      sec_pow_title: 'Collectible Power-Ups',
      sec_pow_sub: 'Grab glowing bonuses mid-flight to smash right through obstacles and monsters for +2 points each!',
      pow1_t: 'Rainbow Star', pow1_p: 'Shimmering rainbow glow inspired by classic arcade stars — smash straight through every shape and monster on contact.',
      pow2_t: 'Giant Ghost', pow2_p: 'Phase translucent and grow huge! Bowl across the arena breaking every obstacle in your path with a dreamy halo.',
      pow3_t: 'Sparkle Laser', pow3_p: 'Fire a glowing upward cyan beam that automatically zaps and breaks falling obstacles before they reach you.',
      sec_fun_title: 'Cute & Simple Fun',
      fun1_t: 'Expressive Monsters', fun1_p: 'Dodge squishy Blobs, spinning Puffers, flapping Candy Bats, and orb-tracking Cyclops — they pout, wobble & sweat when missed!',
      fun2_t: 'Global Leaderboard', fun2_p: 'Compete on the live Global Leaderboard or check your Top and Recent runs right on the Game Over card and trophy button.',
      fun3_t: 'Fair Monetization', fun3_p: 'No points ever awarded for ads. Ready for Google AdMob between runs, plus a one-time Buy a Coffee ad-free option.',
      coffee_kicker: 'Support Indie Game',
      coffee_title: 'Buy a Coffee · Remove Ads ☕',
      coffee_desc: "Enjoy Don't Touch completely ad-free on the web with a secure one-time Stripe payment — or scan the QR code from your phone!",
      coffee_btn: 'Pay with Stripe',
      install_title: 'How to Install on Your Android Phone',
      // Game UI
      btn_play: 'PLAY', btn_versus: 'VERSUS',
      btn_coffee_start: 'Buy Coffee · Remove Ads',
      btn_save_progress: 'Save Progress',
      start_tip: 'Touch & drag anywhere to move',
      story_skip: 'Skip', story_next: 'NEXT', story_start: 'START', story_auto: '🔊 Auto',
      go_title: 'Oops!', go_score: 'SCORE', go_best: 'BEST', go_time: 'Time', go_bonus: 'Bonus',
      go_save: 'Save', go_save_online: '☁️ Save your journey online',
      go_watch_ad: 'Watch Ad to Continue', go_again: 'PLAY AGAIN', go_home: 'Home',
      lb_title: 'Leaderboard', lb_global: 'Global', lb_top: 'Top', lb_recent: 'Recent',
      closet_title: "Pip's Closet", closet_sub: 'Customize colors, hats, outfits & eyes!', closet_done: 'SAVE & BACK',
      cloud_title: '☁️ Cloud Save', cloud_signup: 'Create Account', cloud_login: 'Log In',
      cloud_user: 'Username', cloud_pw: 'Simple Password', cloud_create_btn: 'CREATE & SAVE',
      cloud_login_btn: 'LOG IN & RESTORE', cloud_sync_btn: 'SYNC NOW', cloud_logout: 'Log Out', cloud_close: 'Close',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Match Time Limit', vs_worlds_lbl: 'Completed Worlds',
      vs_start_btn: 'START MATCH', vs_invite_btn: 'Invite', vs_rematch: 'REMATCH', vs_back_home: 'BACK HOME',
      story_wrap_intro: 'Pip begins a shimmering new adventure across the skies!',
    },
    'id': {
      nav_play: 'Main Web',
      hero_sub: 'Pandu bola bercahaya imut melewati langit pastel! Hindari monster nakal, aktifkan power-up seru, dan raih puncak papan peringkat global.',
      hero_dl: 'Unduh APK (Android)',
      hero_play: 'Main di Browser',
      sec_dress_title: 'Dandani Pip & Tanding Live',
      sec_dress_sub: 'Sentuh Pip atau coba semua warna, topi, baju & mata langsung di sini — tanpa unduh!',
      tab_color: '🎨 Warna', tab_hat: '👑 Topi', tab_outfit: '🧣 Baju', tab_eyes: '😊 Mata',
      pet_hint: 'Ketuk panggil · Usap sayang · Seret Pip!',
      btn_surprise: '🎲 Acak Lucu', btn_reset: 'Reset',
      btn_play_pip: 'Main bareng Pip →',
      vs_card_title: '⚔️ Versus 4 Pemain',
      vs_card_cap: 'Undang teman pakai username, dorong lawan untuk +10 KO, hidup lagi 1,5d!',
      vs_try: 'Coba Versus →',
      cloud_card_title: '☁️ Simpan Cloud',
      cloud_card_cap: 'Sinkron otomatis dunia, cerita, koin, kostum & teman!',
      sec_worlds_title: '11 Dunia untuk Dijelajahi',
      sec_worlds_sub: 'Setiap planet 3D punya kamera, cuaca, monster & cerita unik!',
      btn_explore: 'Jelajahi →',
      sec_pow_title: 'Bonus Power-Up Seru',
      sec_pow_sub: 'Ambil bonus bercahaya untuk menghancurkan rintangan dan monster (+2 poin)!',
      pow1_t: 'Bintang Pelangi', pow1_p: 'Cahaya pelangi klasik — hancurkan semua rintangan dan monster saat bersentuhan.',
      pow2_t: 'Hantu Raksasa', pow2_p: 'Jadi raksasa tembus pandang dan tabrak semua rintangan di jalurmu!',
      pow3_t: 'Laser Kilau', pow3_p: 'Tembakkan sinar biru ke atas yang otomatis menghancurkan rintangan.',
      sec_fun_title: 'Lucu & Mudah Dimainkan',
      fun1_t: 'Monster Ekspresif', fun1_p: 'Hindari Blob, Puffer, Kelelawar Permen, dan Cyclops yang bereaksi lucu saat gagal menangkapmu!',
      fun2_t: 'Papan Peringkat Global', fun2_p: 'Bersaing di papan peringkat dunia atau lihat skor Terbaik & Terbaru.',
      fun3_t: 'Monetisasi Adil', fun3_p: 'Iklan tidak pernah memberi poin. Tersedia opsi Beli Kopi bebas iklan selamanya.',
      coffee_kicker: 'Dukung Developer Indie',
      coffee_title: 'Beli Kopi · Hapus Iklan ☕',
      coffee_desc: "Nikmati Don't Touch bebas iklan di web dengan pembayaran Stripe sekali bayar — atau scan QR dari HP!",
      coffee_btn: 'Bayar dengan Stripe',
      install_title: 'Cara Pasang di HP Android',
      btn_play: 'MAIN', btn_versus: 'VERSUS',
      btn_coffee_start: 'Beli Kopi · Hapus Iklan',
      btn_save_progress: 'Simpan Progres',
      start_tip: 'Sentuh & geser di mana saja',
      story_skip: 'Lewati', story_next: 'LANJUT', story_start: 'MULAI', story_auto: '🔊 Otomatis',
      go_title: 'Ups!', go_score: 'SKOR', go_best: 'TERBAIK', go_time: 'Waktu', go_bonus: 'Bonus',
      go_save: 'Simpan', go_save_online: '☁️ Simpan perjalananmu online',
      go_watch_ad: 'Tonton Iklan untuk Lanjut', go_again: 'MAIN LAGI', go_home: 'Beranda',
      lb_title: 'Peringkat', lb_global: 'Global', lb_top: 'Teratas', lb_recent: 'Terbaru',
      closet_title: 'Lemari Pip', closet_sub: 'Ubah warna, topi, baju & mata!', closet_done: 'SIMPAN & KEMBALI',
      cloud_title: '☁️ Simpan Cloud', cloud_signup: 'Buat Akun', cloud_login: 'Masuk',
      cloud_user: 'Username', cloud_pw: 'Password Sederhana', cloud_create_btn: 'BUAT & SIMPAN',
      cloud_login_btn: 'MASUK & PULIHKAN', cloud_sync_btn: 'SINKRON SEKARANG', cloud_logout: 'Keluar', cloud_close: 'Tutup',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Batas Waktu', vs_worlds_lbl: 'Dunia Selesai',
      vs_start_btn: 'MULAI TANDING', vs_invite_btn: 'Undang', vs_rematch: 'TANDING LAGI', vs_back_home: 'BERANDA',
      story_wrap_intro: 'Pip memulai petualangan baru yang berkilau di angkasa!',
    },
    'es-419': {
      nav_play: 'Jugar Web',
      hero_sub: '¡Guía a tu linda esfera brillante por un cielo pastel! Esquiva monstruos, usa poderes geniales y lidera el ranking global.',
      hero_dl: 'Descargar APK (Android)', hero_play: 'Jugar en Navegador',
      sec_dress_title: 'Viste a Pip y Compite en Vivo',
      sec_dress_sub: '¡Toca a Pip o prueba colores, gorros, ropa y ojos aquí mismo sin descargar!',
      tab_color: '🎨 Color', tab_hat: '👑 Gorro', tab_outfit: '🧣 Ropa', tab_eyes: '😊 Ojos',
      pet_hint: '¡Toca llamar · Acaricia · Arrastra!', btn_surprise: '🎲 Sorpresa', btn_reset: 'Reiniciar',
      btn_play_pip: 'Jugar con Pip →', vs_card_title: '⚔️ Versus 4 Jugadores',
      vs_card_cap: '¡Invita amigos, empuja rivales para +10 KO y reaparece en 1.5s!',
      vs_try: 'Probar Versus →', cloud_card_title: '☁️ Guardado en la Nube',
      cloud_card_cap: '¡Sincroniza mundos, historias, monedas, estilos y amigos!',
      sec_worlds_title: '11 Mundos por Explorar', sec_worlds_sub: '¡Cada planeta 3D tiene cámara, clima, criaturas e historia únicas!',
      btn_explore: 'Explorar →', sec_pow_title: 'Poderes Coleccionables',
      sec_pow_sub: '¡Toma bonos brillantes para destruir obstáculos y sumar +2 puntos!',
      pow1_t: 'Estrella Arcoíris', pow1_p: 'Brillo arcoíris clásico: rompe obstáculos y monstruos al tocarlos.',
      pow2_t: 'Fantasma Gigante', pow2_p: 'Vuélvete enorme y arrasa con todo a tu paso.',
      pow3_t: 'Láser Brillante', pow3_p: 'Un rayo cian destruye automáticamente los obstáculos.',
      sec_fun_title: 'Diversión Linda y Simple',
      fun1_t: 'Monstruos Expresivos', fun1_p: '¡Esquiva criaturas divertidas que reaccionan cuando fallan!',
      fun2_t: 'Ranking Global', fun2_p: 'Compite con jugadores de todo el mundo.',
      fun3_t: 'Monetización Justa', fun3_p: 'Los anuncios nunca dan puntos. Opción de quitar anuncios para siempre.',
      coffee_kicker: 'Apoya al Creador', coffee_title: 'Invita un Café · Sin Anuncios ☕',
      coffee_desc: "Disfruta Don't Touch sin anuncios en la web con Stripe o escanea el QR.",
      coffee_btn: 'Pagar con Stripe', install_title: 'Cómo Instalar en Android',
      btn_play: 'JUGAR', btn_versus: 'VERSUS', btn_coffee_start: 'Café · Sin Anuncios',
      btn_save_progress: 'Guardar Progreso', start_tip: 'Toca y arrastra donde quieras',
      story_skip: 'Saltar', story_next: 'SIGUIENTE', story_start: 'INICIAR', story_auto: '🔊 Auto',
      go_title: '¡Ups!', go_score: 'PUNTOS', go_best: 'RÉCORD', go_time: 'Tiempo', go_bonus: 'Bono',
      go_save: 'Guardar', go_save_online: '☁️ Guarda tu progreso en línea',
      go_watch_ad: 'Ver Anuncio y Seguir', go_again: 'JUGAR DE NUEVO', go_home: 'Inicio',
      lb_title: 'Ranking', lb_global: 'Global', lb_top: 'Top', lb_recent: 'Reciente',
      closet_title: 'Armario de Pip', closet_sub: '¡Elige colores, gorros, ropa y ojos!', closet_done: 'GUARDAR Y VOLVER',
      cloud_title: '☁️ Nube', cloud_signup: 'Crear Cuenta', cloud_login: 'Entrar',
      cloud_user: 'Usuario', cloud_pw: 'Clave Simple', cloud_create_btn: 'CREAR Y GUARDAR',
      cloud_login_btn: 'ENTRAR Y RESTAURAR', cloud_sync_btn: 'SINCRONIZAR', cloud_logout: 'Salir', cloud_close: 'Cerrar',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Tiempo', vs_worlds_lbl: 'Mundos Completos',
      vs_start_btn: 'INICIAR', vs_invite_btn: 'Invitar', vs_rematch: 'REVANCHA', vs_back_home: 'INICIO',
      story_wrap_intro: '¡Pip comienza una nueva aventura brillante por el cielo!',
    },
    'pt-BR': {
      nav_play: 'Jogar Web',
      hero_sub: 'Guie sua esfera fofa e brilhante por um céu pastel! Desvie de monstros, use poderes incríveis e lidere o ranking global.',
      hero_dl: 'Baixar APK (Android)', hero_play: 'Jogar no Navegador',
      sec_dress_title: 'Vista Pip & Dispute ao Vivo',
      sec_dress_sub: 'Toque em Pip ou teste cores, chapéus, roupas e olhos aqui mesmo!',
      tab_color: '🎨 Cor', tab_hat: '👑 Chapéu', tab_outfit: '🧣 Roupa', tab_eyes: '😊 Olhos',
      pet_hint: 'Toque chamar · Afague · Arraste!', btn_surprise: '🎲 Surpresa', btn_reset: 'Resetar',
      btn_play_pip: 'Jogar com Pip →', vs_card_title: '⚔️ Versus 4 Jogadores',
      vs_card_cap: 'Convide amigos, empurre rivais (+10 KO) e renasça em 1.5s!',
      vs_try: 'Testar Versus →', cloud_card_title: '☁️ Salvar na Nuvem',
      cloud_card_cap: 'Sincronize mundos, histórias, moedas, visuais e amigos!',
      sec_worlds_title: '11 Mundos para Explorar', sec_worlds_sub: 'Cada planeta 3D tem câmera, clima, monstros e história próprios!',
      btn_explore: 'Explorar →', sec_pow_title: 'Poderes Colecionáveis',
      sec_pow_sub: 'Pegue bônus brilhantes para quebrar obstáculos (+2 pontos)!',
      pow1_t: 'Estrela Arco-Íris', pow1_p: 'Brilho arco-íris que destrói obstáculos ao tocar.',
      pow2_t: 'Fantasma Gigante', pow2_p: 'Fique gigante e derrube tudo pela frente.',
      pow3_t: 'Laser Cintilante', pow3_p: 'Raio ciano que quebra obstáculos automaticamente.',
      sec_fun_title: 'Fofo e Simples',
      fun1_t: 'Monstros Expressivos', fun1_p: 'Criaturas fofas que reagem quando você desvia!',
      fun2_t: 'Ranking Global', fun2_p: 'Dispute com jogadores do mundo todo.',
      fun3_t: 'Monetização Justa', fun3_p: 'Sem pontos por anúncios. Opção sem anúncios para sempre.',
      coffee_kicker: 'Apoie o Jogo', coffee_title: 'Pague um Café · Sem Anúncios ☕',
      coffee_desc: "Curta Don't Touch sem anúncios na web com Stripe ou QR Code.",
      coffee_btn: 'Pagar com Stripe', install_title: 'Como Instalar no Android',
      btn_play: 'JOGAR', btn_versus: 'VERSUS', btn_coffee_start: 'Café · Sem Anúncios',
      btn_save_progress: 'Salvar Progresso', start_tip: 'Toque e arraste em qualquer lugar',
      story_skip: 'Pular', story_next: 'PRÓXIMO', story_start: 'COMEÇAR', story_auto: '🔊 Auto',
      go_title: 'Ops!', go_score: 'PONTOS', go_best: 'RECORDE', go_time: 'Tempo', go_bonus: 'Bônus',
      go_save: 'Salvar', go_save_online: '☁️ Salvar jornada online',
      go_watch_ad: 'Ver Anúncio e Continuar', go_again: 'JOGAR DE NOVO', go_home: 'Início',
      lb_title: 'Ranking', lb_global: 'Global', lb_top: 'Top', lb_recent: 'Recente',
      closet_title: 'Guarda-Roupa', closet_sub: 'Personalize cores, chapéus, roupas e olhos!', closet_done: 'SALVAR E VOLTAR',
      cloud_title: '☁️ Nuvem', cloud_signup: 'Criar Conta', cloud_login: 'Entrar',
      cloud_user: 'Usuário', cloud_pw: 'Senha Simples', cloud_create_btn: 'CRIAR E SALVAR',
      cloud_login_btn: 'ENTRAR E RESTAURAR', cloud_sync_btn: 'SINCRONIZAR', cloud_logout: 'Sair', cloud_close: 'Fechar',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Tempo', vs_worlds_lbl: 'Mundos Completos',
      vs_start_btn: 'INICIAR', vs_invite_btn: 'Convidar', vs_rematch: 'REVANCHE', vs_back_home: 'INÍCIO',
      story_wrap_intro: 'Pip inicia uma nova aventura brilhante pelos céus!',
    },
    'ja-JP': {
      nav_play: 'Webで遊ぶ',
      hero_sub: 'かわいい光るオーブ「ピップ」をパステルの空で操作しよう！モンスターを避けてパワーアップし、世界ランキングを目指そう。',
      hero_dl: 'APKダウンロード (Android)', hero_play: 'ブラウザで遊ぶ',
      sec_dress_title: '着せ替え＆ライブ対戦',
      sec_dress_sub: 'ダウンロード不要！ここでピップのカラー・帽子・服・目を全部試せます。',
      tab_color: '🎨 カラー', tab_hat: '👑 帽子', tab_outfit: '🧣 衣装', tab_eyes: '😊 目',
      pet_hint: 'タップで呼ぶ・なでて遊ぶ・ドラッグ！', btn_surprise: '🎲 おまかせ', btn_reset: 'リセット',
      btn_play_pip: 'ピップと遊ぶ →', vs_card_title: '⚔️ 4人対戦モード',
      vs_card_cap: 'フレンドを招待！押し出して+10 KO、1.5秒で復活！',
      vs_try: '対戦を試す →', cloud_card_title: '☁️ クラウドセーブ',
      cloud_card_cap: 'ワールド・物語・コイン・衣装・フレンドを自動同期！',
      sec_worlds_title: '11のワールドを冒険', sec_worlds_sub: '3Dのミニ惑星ごとにカメラ・天気・モンスター・物語が変化！',
      btn_explore: '冒険する →', sec_pow_title: 'パワーアップ',
      sec_pow_sub: 'ボーナスを集めて障害物やモンスターを破壊 (+2点)！',
      pow1_t: 'レインボースター', pow1_p: '虹色の輝きで接触した障害物をすべて破壊！',
      pow2_t: 'ジャイアントゴースト', pow2_p: '巨大化して障害物をどんどん吹き飛ばそう！',
      pow3_t: 'スパークルレーザー', pow3_p: '上向きのレーザーが障害物を自動破壊！',
      sec_fun_title: 'かわいくてシンプル',
      fun1_t: '表情豊かなモンスター', fun1_p: 'かわすと悔しがるユニークなモンスターたち！',
      fun2_t: '世界ランキング', fun2_p: '世界中のプレイヤーとハイスコアを競おう。',
      fun3_t: 'フェアな広告設計', fun3_p: '広告でスコアは増えません。買い切り広告オフ対応。',
      coffee_kicker: '開発者を応援', coffee_title: 'コーヒーを奢る・広告オフ ☕',
      coffee_desc: 'Stripeの1回払いでWeb版の広告をずっとオフ！QRコードでもOK。',
      coffee_btn: 'Stripeで支払う', install_title: 'Androidでのインストール方法',
      btn_play: 'プレイ', btn_versus: '対戦', btn_coffee_start: 'コーヒー・広告オフ',
      btn_save_progress: 'セーブ保存', start_tip: '画面をドラッグして移動',
      story_skip: 'スキップ', story_next: 'つぎへ', story_start: 'スタート', story_auto: '🔊 自動',
      go_title: 'おっと！', go_score: 'スコア', go_best: 'ベスト', go_time: '時間', go_bonus: 'ボーナス',
      go_save: '保存', go_save_online: '☁️ 進行状況をクラウド保存',
      go_watch_ad: '広告を見てコンティニュー', go_again: 'もういちど', go_home: 'ホーム',
      lb_title: 'ランキング', lb_global: '世界', lb_top: 'トップ', lb_recent: '最近',
      closet_title: 'ピップのクローゼット', closet_sub: 'カラー・帽子・衣装・目をカスタマイズ！', closet_done: '保存して戻る',
      cloud_title: '☁️ クラウドセーブ', cloud_signup: '新規登録', cloud_login: 'ログイン',
      cloud_user: 'ユーザー名', cloud_pw: 'かんたんパスワード', cloud_create_btn: '登録して保存',
      cloud_login_btn: 'ログインして復元', cloud_sync_btn: '今すぐ同期', cloud_logout: 'ログアウト', cloud_close: '閉じる',
      vs_title: '⚔️ 対戦', vs_time_lbl: '制限時間', vs_worlds_lbl: 'クリア済みワールド',
      vs_start_btn: '対戦開始', vs_invite_btn: '招待', vs_rematch: '再戦', vs_back_home: 'ホームへ',
      story_wrap_intro: 'ピップのきらめく新しい空の冒険が始まります！',
    },
    'ko-KR': {
      nav_play: '웹 플레이',
      hero_sub: '파스텔 하늘 속 귀여운 빛의 구슬 핍을 움직여 보세요! 몬스터를 피하고 파워업으로 세계 랭킹에 도전하세요.',
      hero_dl: 'APK 다운로드 (Android)', hero_play: '브라우저에서 플레이',
      sec_dress_title: '핍 꾸미기 & 실시간 대전',
      sec_dress_sub: '다운로드 없이 지금 바로 모든 색상·모자·옷·눈을 입혀 보세요!',
      tab_color: '🎨 색상', tab_hat: '👑 모자', tab_outfit: '🧣 의상', tab_eyes: '😊 눈',
      pet_hint: '톡 눌러 부르기 · 쓰다듬기 · 드래그!', btn_surprise: '🎲 랜덤', btn_reset: '초기화',
      btn_play_pip: '핍과 플레이 →', vs_card_title: '⚔️ 4인 대전',
      vs_card_cap: '친구 초대 후 밀어내기 +10 KO, 1.5초 후 부활!',
      vs_try: '대전 해보기 →', cloud_card_title: '☁️ 클라우드 저장',
      cloud_card_cap: '월드·스토리·코인·코스튬·친구 자동 동기화!',
      sec_worlds_title: '11개의 월드 탐험', sec_worlds_sub: '3D 행성마다 카메라·날씨·몬스터·스토리가 달라요!',
      btn_explore: '탐험하기 →', sec_pow_title: '파워업 아이템',
      sec_pow_sub: '보너스를 모아 장애물과 몬스터를 부수세요 (+2점)!',
      pow1_t: '무지개 스타', pow1_p: '무지개 빛으로 닿는 모든 장애물을 파괴!',
      pow2_t: '자이언트 고스트', pow2_p: '거대해져 장애물을 시원하게 날려 버려요!',
      pow3_t: '스파클 레이저', pow3_p: '시안 빔이 위쪽 장애물을 자동으로 파괴!',
      sec_fun_title: '귀엽고 간편한 재미',
      fun1_t: '귀여운 몬스터', fun1_p: '피하면 표정이 변하는 개성 있는 몬스터들!',
      fun2_t: '글로벌 랭킹', fun2_p: '전 세계 플레이어와 점수를 겨뤄 보세요.',
      fun3_t: '공정한 광고', fun3_p: '광고로 점수를 주지 않으며 광고 제거 옵션을 지원합니다.',
      coffee_kicker: '개발자 응원', coffee_title: '커피 한 잔 · 광고 제거 ☕',
      coffee_desc: 'Stripe 1회 결제로 웹 광고를 영구 제거하세요!',
      coffee_btn: 'Stripe 결제', install_title: 'Android 설치 방법',
      btn_play: '플레이', btn_versus: '대전', btn_coffee_start: '커피 · 광고 제거',
      btn_save_progress: '진행 저장', start_tip: '화면을 터치하고 드래그하세요',
      story_skip: '건너뛰기', story_next: '다음', story_start: '시작', story_auto: '🔊 자동',
      go_title: '앗!', go_score: '점수', go_best: '최고', go_time: '시간', go_bonus: '보너스',
      go_save: '저장', go_save_online: '☁️ 온라인으로 저장하기',
      go_watch_ad: '광고 보고 이어하기', go_again: '다시 하기', go_home: '홈',
      lb_title: '랭킹', lb_global: '글로벌', lb_top: '최고', lb_recent: '최근',
      closet_title: '핍의 옷장', closet_sub: '색상·모자·의상·눈을 꾸며 보세요!', closet_done: '저장 후 닫기',
      cloud_title: '☁️ 클라우드 저장', cloud_signup: '계정 만들기', cloud_login: '로그인',
      cloud_user: '아이디', cloud_pw: '간단 비밀번호', cloud_create_btn: '만들고 저장',
      cloud_login_btn: '로그인 및 복원', cloud_sync_btn: '지금 동기화', cloud_logout: '로그아웃', cloud_close: '닫기',
      vs_title: '⚔️ 대전', vs_time_lbl: '제한 시간', vs_worlds_lbl: '완료한 월드',
      vs_start_btn: '대전 시작', vs_invite_btn: '초대', vs_rematch: '재대결', vs_back_home: '홈으로',
      story_wrap_intro: '핍의 반짝이는 새로운 하늘 모험이 시작됩니다!',
    },
    'zh-CN': {
      nav_play: '网页畅玩',
      hero_sub: '在柔和粉彩天空中操控可爱发光球 Pip！躲避调皮怪物，收集强化道具，冲上全球排行榜！',
      hero_dl: '下载 APK (Android)', hero_play: '浏览器直接玩',
      sec_dress_title: '给 Pip 换装与实时对战',
      sec_dress_sub: '无需下载！在这里直接试穿全部配色、帽子、服饰和眼睛！',
      tab_color: '🎨 配色', tab_hat: '👑 帽子', tab_outfit: '🧣 服装', tab_eyes: '😊 眼睛',
      pet_hint: '点击召唤 · 轻抚摸头 · 拖动！', btn_surprise: '🎲 随机搭配', btn_reset: '重置',
      btn_play_pip: '和 Pip 一起玩 →', vs_card_title: '⚔️ 4人对战',
      vs_card_cap: '按用户名邀请好友，撞飞对手 +10 KO，1.5秒复活！',
      vs_try: '体验对战 →', cloud_card_title: '☁️ 云端存档',
      cloud_card_cap: '自动同步世界、故事、金币、装扮与好友！',
      sec_worlds_title: '11大奇幻世界', sec_worlds_sub: '每颗3D迷你星球都有独特视角、天气、怪物与故事！',
      btn_explore: '去探索 →', sec_pow_title: '炫酷强化道具',
      sec_pow_sub: '拾取发光奖励，击碎障碍物和怪物 (+2分)！',
      pow1_t: '彩虹之星', pow1_p: '闪耀彩虹光芒，触碰即可击碎所有障碍物！',
      pow2_t: '巨型幽灵', pow2_p: '变身巨大半透明球体，一路横扫障碍！',
      pow3_t: '闪耀激光', pow3_p: '发射青色光束自动击碎上方障碍！',
      sec_fun_title: '可爱又轻松',
      fun1_t: '表情怪物', fun1_p: '躲过它们时会摆出可爱生气的表情！',
      fun2_t: '全球排行榜', fun2_p: '与世界各地玩家比拼最高分。',
      fun3_t: '公平广告设计', fun3_p: '看广告不加分，支持一次买断永久去广告。',
      coffee_kicker: '支持独立开发', coffee_title: '请喝咖啡 · 去除广告 ☕',
      coffee_desc: '通过 Stripe 一次付费，网页版永久无广告！',
      coffee_btn: 'Stripe 支付', install_title: 'Android 安装步骤',
      btn_play: '开始', btn_versus: '对战', btn_coffee_start: '咖啡 · 去广告',
      btn_save_progress: '保存进度', start_tip: '拖动屏幕任意位置移动',
      story_skip: '跳过', story_next: '下一页', story_start: '出发', story_auto: '🔊 自动',
      go_title: '哎呀！', go_score: '得分', go_best: '最高', go_time: '时间', go_bonus: '奖励',
      go_save: '保存', go_save_online: '☁️ 在线保存冒险进度',
      go_watch_ad: '看广告继续', go_again: '再来一局', go_home: '主页',
      lb_title: '排行榜', lb_global: '全球', lb_top: '最高', lb_recent: '最近',
      closet_title: 'Pip 衣橱', closet_sub: '自由搭配配色、帽子、服装与眼睛！', closet_done: '保存并返回',
      cloud_title: '☁️ 云端存档', cloud_signup: '创建账号', cloud_login: '登录',
      cloud_user: '用户名', cloud_pw: '简单密码', cloud_create_btn: '创建并保存',
      cloud_login_btn: '登录并恢复', cloud_sync_btn: '立即同步', cloud_logout: '退出', cloud_close: '关闭',
      vs_title: '⚔️ 对战', vs_time_lbl: '比赛时长', vs_worlds_lbl: '已通关世界',
      vs_start_btn: '开始对战', vs_invite_btn: '邀请', vs_rematch: '再战一局', vs_back_home: '返回主页',
      story_wrap_intro: 'Pip 开启了闪闪发光的全新天空冒险！',
    },
    'ms': {
      nav_play: 'Main Web',
      hero_sub: 'Kawal bola bercahaya comel di langit pastel! Elak raksasa nakal, aktifkan power-up, dan capai carta teratas global.',
      hero_dl: 'Muat Turun APK (Android)', hero_play: 'Main di Pelayar',
      sec_dress_title: 'Hiaskan Pip & Lawan Live',
      sec_dress_sub: 'Sentuh Pip atau cuba semua warna, topi, baju & mata terus di sini!',
      tab_color: '🎨 Warna', tab_hat: '👑 Topi', tab_outfit: '🧣 Baju', tab_eyes: '😊 Mata',
      pet_hint: 'Ketik panggil · Usap manja · Seret!', btn_surprise: '🎲 Rawak', btn_reset: 'Set Semula',
      btn_play_pip: 'Main dengan Pip →', vs_card_title: '⚔️ Versus 4 Pemain',
      vs_card_cap: 'Jemput rakan, tolak lawan (+10 KO), bangkit semula 1.5s!',
      vs_try: 'Cuba Versus →', cloud_card_title: '☁️ Simpan Awan',
      cloud_card_cap: 'Segerak dunia, cerita, syiling, kostum & rakan!',
      sec_worlds_title: '11 Dunia untuk Diteroka', sec_worlds_sub: 'Setiap planet 3D ada kamera, cuaca, raksasa & cerita tersendiri!',
      btn_explore: 'Teroka →', sec_pow_title: 'Power-Up Hebat',
      sec_pow_sub: 'Ambil bonus bercahaya untuk pecahkan halangan (+2 mata)!',
      pow1_t: 'Bintang Pelangi', pow1_p: 'Pecahkan semua halangan dan raksasa apabila tersentuh.',
      pow2_t: 'Hantu Gergasi', pow2_p: 'Membesar dan langgar semua halangan di laluanmu!',
      pow3_t: 'Laser Kilau', pow3_p: 'Pancaran biru memusnahkan halangan secara automatik.',
      sec_fun_title: 'Comel & Mudah',
      fun1_t: 'Raksasa Ekspresif', fun1_p: 'Elak raksasa comel yang bereaksi bila terlepas!',
      fun2_t: 'Carta Global', fun2_p: 'Bersaing dengan pemain di seluruh dunia.',
      fun3_t: 'Iklan Adil', fun3_p: 'Tiada mata untuk iklan. Pilihan buang iklan selamanya.',
      coffee_kicker: 'Sokong Pembangun', coffee_title: 'Beli Kopi · Buang Iklan ☕',
      coffee_desc: "Nikmati Don't Touch tanpa iklan di web melalui Stripe atau QR.",
      coffee_btn: 'Bayar dengan Stripe', install_title: 'Cara Pasang di Android',
      btn_play: 'MAIN', btn_versus: 'VERSUS', btn_coffee_start: 'Kopi · Tanpa Iklan',
      btn_save_progress: 'Simpan Kemajuan', start_tip: 'Sentuh & seret di mana sahaja',
      story_skip: 'Langkau', story_next: 'SETERUSNYA', story_start: 'MULA', story_auto: '🔊 Auto',
      go_title: 'Alamak!', go_score: 'SKOR', go_best: 'TERBAIK', go_time: 'Masa', go_bonus: 'Bonus',
      go_save: 'Simpan', go_save_online: '☁️ Simpan perjalanan dalam talian',
      go_watch_ad: 'Tonton Iklan & Teruskan', go_again: 'MAIN LAGI', go_home: 'Utama',
      lb_title: 'Carta', lb_global: 'Global', lb_top: 'Teratas', lb_recent: 'Terkini',
      closet_title: 'Almari Pip', closet_sub: 'Tukar warna, topi, baju & mata!', closet_done: 'SIMPAN & KEMBALI',
      cloud_title: '☁️ Simpan Awan', cloud_signup: 'Daftar Akaun', cloud_login: 'Log Masuk',
      cloud_user: 'Nama Pengguna', cloud_pw: 'Kata Laluan Ringkas', cloud_create_btn: 'DAFTAR & SIMPAN',
      cloud_login_btn: 'MASUK & PULIH', cloud_sync_btn: 'SEGERAK', cloud_logout: 'Keluar', cloud_close: 'Tutup',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Had Masa', vs_worlds_lbl: 'Dunia Selesai',
      vs_start_btn: 'MULA', vs_invite_btn: 'Jemput', vs_rematch: 'ULANG', vs_back_home: 'UTAMA',
      story_wrap_intro: 'Pip memulakan pengembaraan baharu yang berkilau!',
    },
    'th': {
      nav_play: 'เล่นบนเว็บ',
      hero_sub: 'บังคับลูกบอลเรืองแสงสุดน่ารักผ่านท้องฟ้าพาสเทล! หลบมอนสเตอร์ เก็บพลังพิเศษ และขึ้นอันดับโลก',
      hero_dl: 'ดาวน์โหลด APK (Android)', hero_play: 'เล่นในเบราว์เซอร์',
      sec_dress_title: 'แต่งตัว Pip และประลองสด',
      sec_dress_sub: 'แตะ Pip หรือลองสี หมวก ชุด และดวงตาทั้งหมดได้ที่นี่เลย!',
      tab_color: '🎨 สี', tab_hat: '👑 หมวก', tab_outfit: '🧣 ชุด', tab_eyes: '😊 ตา',
      pet_hint: 'แตะเรียก · ลูบหัว · ลาก Pip!', btn_surprise: '🎲 สุ่มลุค', btn_reset: 'รีเซ็ต',
      btn_play_pip: 'เล่นกับ Pip →', vs_card_title: '⚔️ ดวล 4 ผู้เล่น',
      vs_card_cap: 'ชวนเพื่อนด้วยชื่อ ผลักคู่แข่ง +10 KO เกิดใหม่ใน 1.5 วิ!',
      vs_try: 'ลองโหมดดวล →', cloud_card_title: '☁️ บันทึกคลาวด์',
      cloud_card_cap: 'ซิงค์โลก เรื่องราว เหรียญ ชุด และเพื่อนอัตโนมัติ!',
      sec_worlds_title: '11 โลกให้สำรวจ', sec_worlds_sub: 'ดาว 3D แต่ละดวงมีมุมกล้อง อากาศ มอนสเตอร์ และเรื่องราวต่างกัน!',
      btn_explore: 'สำรวจ →', sec_pow_title: 'ไอเทมพลังพิเศษ',
      sec_pow_sub: 'เก็บโบนัสเรืองแสงเพื่อทำลายสิ่งกีดขวาง (+2 คะแนน)!',
      pow1_t: 'ดาวสายรุ้ง', pow1_p: 'เรืองแสงสายรุ้ง ชนทำลายสิ่งกีดขวางทั้งหมด!',
      pow2_t: 'ผียักษ์', pow2_p: 'ขยายร่างยักษ์ ชนทะลุทุกสิ่งกีดขวาง!',
      pow3_t: 'เลเซอร์ประกาย', pow3_p: 'ยิงลำแสงฟ้าทำลายสิ่งกีดขวางอัตโนมัติ!',
      sec_fun_title: 'น่ารักและเล่นง่าย',
      fun1_t: 'มอนสเตอร์สุดกวน', fun1_p: 'หลบมอนสเตอร์ที่ทำหน้าตลกเวลาพลาด!',
      fun2_t: 'อันดับโลก', fun2_p: 'แข่งขันคะแนนกับผู้เล่นทั่วโลก',
      fun3_t: 'โฆษณาที่เป็นธรรม', fun3_p: 'ดูโฆษณาไม่ได้คะแนนเพิ่ม ปิดโฆษณาถาวรได้',
      coffee_kicker: 'สนับสนุนผู้พัฒนา', coffee_title: 'เลี้ยงกาแฟ · ลบโฆษณา ☕',
      coffee_desc: 'จ่ายครั้งเดียวผ่าน Stripe เพื่อเล่นบนเว็บไร้โฆษณาถาวร!',
      coffee_btn: 'จ่ายผ่าน Stripe', install_title: 'วิธีติดตั้งบน Android',
      btn_play: 'เล่น', btn_versus: 'ดวล', btn_coffee_start: 'กาแฟ · ลบโฆษณา',
      btn_save_progress: 'บันทึกเกม', start_tip: 'แตะและลากตรงไหนก็ได้',
      story_skip: 'ข้าม', story_next: 'ถัดไป', story_start: 'เริ่ม', story_auto: '🔊 อัตโนมัติ',
      go_title: 'โอ๊ะ!', go_score: 'คะแนน', go_best: 'สูงสุด', go_time: 'เวลา', go_bonus: 'โบนัส',
      go_save: 'บันทึก', go_save_online: '☁️ บันทึกการเดินทางออนไลน์',
      go_watch_ad: 'ดูโฆษณาเพื่อเล่นต่อ', go_again: 'เล่นอีกครั้ง', go_home: 'หน้าแรก',
      lb_title: 'อันดับ', lb_global: 'โลก', lb_top: 'สูงสุด', lb_recent: 'ล่าสุด',
      closet_title: 'ตู้เสื้อผ้า Pip', closet_sub: 'เลือกสี หมวก ชุด และดวงตา!', closet_done: 'บันทึกและกลับ',
      cloud_title: '☁️ บันทึกคลาวด์', cloud_signup: 'สร้างบัญชี', cloud_login: 'เข้าสู่ระบบ',
      cloud_user: 'ชื่อผู้ใช้', cloud_pw: 'รหัสผ่านง่ายๆ', cloud_create_btn: 'สร้างและบันทึก',
      cloud_login_btn: 'เข้าสู่ระบบและกู้คืน', cloud_sync_btn: 'ซิงค์ตอนนี้', cloud_logout: 'ออก', cloud_close: 'ปิด',
      vs_title: '⚔️ ดวล', vs_time_lbl: 'เวลาแข่ง', vs_worlds_lbl: 'โลกที่ผ่านแล้ว',
      vs_start_btn: 'เริ่มแข่ง', vs_invite_btn: 'ชวน', vs_rematch: 'แข่งใหม่', vs_back_home: 'หน้าแรก',
      story_wrap_intro: 'การผจญภัยครั้งใหม่สุดเปล่งประกายของ Pip เริ่มต้นขึ้นแล้ว!',
    },
    'vi': {
      nav_play: 'Chơi Web',
      hero_sub: 'Điều khiển quả cầu phát sáng dễ thương qua bầu trời pastel! Né quái vật, dùng sức mạnh và leo bảng xếp hạng thế giới.',
      hero_dl: 'Tải APK (Android)', hero_play: 'Chơi trên trình duyệt',
      sec_dress_title: 'Phối đồ Pip & Đấu trực tiếp',
      sec_dress_sub: 'Chạm Pip hoặc thử mọi màu sắc, mũ, trang phục & mắt ngay tại đây!',
      tab_color: '🎨 Màu', tab_hat: '👑 Mũ', tab_outfit: '🧣 Đồ', tab_eyes: '😊 Mắt',
      pet_hint: 'Chạm gọi · Xoa vuốt · Kéo Pip!', btn_surprise: '🎲 Ngẫu nhiên', btn_reset: 'Đặt lại',
      btn_play_pip: 'Chơi với Pip →', vs_card_title: '⚔️ Đấu 4 người',
      vs_card_cap: 'Mời bạn bè, đẩy đối thủ (+10 KO), hồi sinh sau 1.5s!',
      vs_try: 'Thử Đấu →', cloud_card_title: '☁️ Lưu đám mây',
      cloud_card_cap: 'Tự đồng bộ thế giới, truyện, xu, đồ & bạn bè!',
      sec_worlds_title: '11 Thế giới để khám phá', sec_worlds_sub: 'Mỗi hành tinh 3D có góc quay, thời tiết, quái & cốt truyện riêng!',
      btn_explore: 'Khám phá →', sec_pow_title: 'Vật phẩm tăng sức mạnh',
      sec_pow_sub: 'Nhặt thưởng phát sáng để phá chướng ngại vật (+2 điểm)!',
      pow1_t: 'Sao Cầu Vồng', pow1_p: 'Ánh sáng cầu vồng phá hủy mọi vật cản khi chạm.',
      pow2_t: 'Ma Khổng Lồ', pow2_p: 'Hóa khổng lồ và húc bay mọi chướng ngại vật!',
      pow3_t: 'Tia Laser Lấp Lánh', pow3_p: 'Tia sáng xanh tự động phá vật cản phía trên.',
      sec_fun_title: 'Dễ thương & Đơn giản',
      fun1_t: 'Quái vật biểu cảm', fun1_p: 'Quái vật đáng yêu sẽ cau có khi bạn né thoát!',
      fun2_t: 'Bảng xếp hạng Toàn cầu', fun2_p: 'Đua điểm với người chơi khắp thế giới.',
      fun3_t: 'Quảng cáo công bằng', fun3_p: 'Không cộng điểm khi xem quảng cáo. Gỡ quảng cáo vĩnh viễn.',
      coffee_kicker: 'Ủng hộ tác giả', coffee_title: 'Mua cà phê · Tắt quảng cáo ☕',
      coffee_desc: 'Thanh toán một lần qua Stripe để chơi web không quảng cáo!',
      coffee_btn: 'Thanh toán Stripe', install_title: 'Cách cài trên Android',
      btn_play: 'CHƠI', btn_versus: 'ĐẤU', btn_coffee_start: 'Cà phê · Gỡ QC',
      btn_save_progress: 'Lưu tiến độ', start_tip: 'Chạm & kéo bất cứ đâu',
      story_skip: 'Bỏ qua', story_next: 'TIẾP', story_start: 'BẮT ĐẦU', story_auto: '🔊 Tự động',
      go_title: 'Ối!', go_score: 'ĐIỂM', go_best: 'KỶ LỤC', go_time: 'Giờ', go_bonus: 'Thưởng',
      go_save: 'Lưu', go_save_online: '☁️ Lưu hành trình trực tuyến',
      go_watch_ad: 'Xem QC để tiếp tục', go_again: 'CHƠI LẠI', go_home: 'Trang chủ',
      lb_title: 'Xếp hạng', lb_global: 'Toàn cầu', lb_top: 'Cao nhất', lb_recent: 'Gần đây',
      closet_title: 'Tủ đồ của Pip', closet_sub: 'Tùy chỉnh màu, mũ, áo & mắt!', closet_done: 'LƯU & QUAY LẠI',
      cloud_title: '☁️ Lưu đám mây', cloud_signup: 'Tạo tài khoản', cloud_login: 'Đăng nhập',
      cloud_user: 'Tên đăng nhập', cloud_pw: 'Mật khẩu đơn giản', cloud_create_btn: 'TẠO & LƯU',
      cloud_login_btn: 'ĐĂNG NHẬP', cloud_sync_btn: 'ĐỒNG BỘ', cloud_logout: 'Đăng xuất', cloud_close: 'Đóng',
      vs_title: '⚔️ Đấu', vs_time_lbl: 'Thời gian', vs_worlds_lbl: 'Thế giới hoàn thành',
      vs_start_btn: 'BẮT ĐẦU', vs_invite_btn: 'Mời', vs_rematch: 'ĐẤU LẠI', vs_back_home: 'TRANG CHỦ',
      story_wrap_intro: 'Pip bắt đầu chuyến phiêu lưu rực rỡ mới giữa bầu trời!',
    },
    'fr-FR': {
      nav_play: 'Jouer Web',
      hero_sub: 'Guide ton adorable orbe lumineux dans un ciel pastel ! Esquive les monstres, active des bonus et grimpe au classement mondial.',
      hero_dl: 'Télécharger APK (Android)', hero_play: 'Jouer dans le navigateur',
      sec_dress_title: 'Habille Pip & Affronte tes Amis',
      sec_dress_sub: 'Touche Pip ou essaie toutes les couleurs, chapeaux, tenues et yeux ici !',
      tab_color: '🎨 Couleur', tab_hat: '👑 Chapeau', tab_outfit: '🧣 Tenue', tab_eyes: '😊 Yeux',
      pet_hint: 'Touche appeler · Caresse · Glisse !', btn_surprise: '🎲 Surprise', btn_reset: 'Reset',
      btn_play_pip: 'Jouer avec Pip →', vs_card_title: '⚔️ Versus 4 Joueurs',
      vs_card_cap: 'Invite tes amis, pousse-les (+10 KO), réapparition 1,5s !',
      vs_try: 'Essayer Versus →', cloud_card_title: '☁️ Sauvegarde Cloud',
      cloud_card_cap: 'Synchronise mondes, histoires, pièces, tenues & amis !',
      sec_worlds_title: '11 Mondes à Explorer', sec_worlds_sub: 'Chaque planète 3D a sa caméra, météo, créatures & histoire !',
      btn_explore: 'Explorer →', sec_pow_title: 'Bonus à Collectionner',
      sec_pow_sub: 'Attrape les bonus pour briser obstacles et monstres (+2 pts) !',
      pow1_t: 'Étoile Arc-en-ciel', pow1_p: 'Brise tous les obstacles et monstres au contact.',
      pow2_t: 'Fantôme Géant', pow2_p: 'Deviens énorme et traverse tout sur ton passage !',
      pow3_t: 'Laser Étincelant', pow3_p: 'Un rayon cyan détruit automatiquement les obstacles.',
      sec_fun_title: 'Mignon & Simple',
      fun1_t: 'Monstres Expressifs', fun1_p: 'Des créatures drôles qui boudent quand tu esquives !',
      fun2_t: 'Classement Mondial', fun2_p: 'Affronte les joueurs du monde entier.',
      fun3_t: 'Monétisation Juste', fun3_p: 'Zéro point pour les pubs. Option sans pub à vie.',
      coffee_kicker: 'Soutenir le jeu', coffee_title: 'Offrir un Café · Sans Pub ☕',
      coffee_desc: "Profite de Don't Touch sans pub sur le web via Stripe ou QR.",
      coffee_btn: 'Payer avec Stripe', install_title: 'Installer sur Android',
      btn_play: 'JOUER', btn_versus: 'VERSUS', btn_coffee_start: 'Café · Sans Pub',
      btn_save_progress: 'Sauvegarder', start_tip: 'Touche et glisse partout',
      story_skip: 'Passer', story_next: 'SUIVANT', story_start: 'PARTIR', story_auto: '🔊 Auto',
      go_title: 'Oups !', go_score: 'SCORE', go_best: 'RECORD', go_time: 'Temps', go_bonus: 'Bonus',
      go_save: 'OK', go_save_online: '☁️ Sauvegarder en ligne',
      go_watch_ad: 'Pub pour continuer', go_again: 'REJOUER', go_home: 'Accueil',
      lb_title: 'Classement', lb_global: 'Global', lb_top: 'Top', lb_recent: 'Récent',
      closet_title: 'Dressing de Pip', closet_sub: 'Choisis couleurs, chapeaux, tenues & yeux !', closet_done: 'ENREGISTRER',
      cloud_title: '☁️ Cloud', cloud_signup: 'Créer un compte', cloud_login: 'Connexion',
      cloud_user: 'Pseudo', cloud_pw: 'Mot de passe simple', cloud_create_btn: 'CRÉER & SAUVER',
      cloud_login_btn: 'CONNECTER', cloud_sync_btn: 'SYNCHRONISER', cloud_logout: 'Déconnexion', cloud_close: 'Fermer',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Durée', vs_worlds_lbl: 'Mondes finis',
      vs_start_btn: 'DÉMARRER', vs_invite_btn: 'Inviter', vs_rematch: 'REVANCHE', vs_back_home: 'ACCUEIL',
      story_wrap_intro: 'Pip commence une nouvelle aventure étincelante dans les nuages !',
    },
    'de-DE': {
      nav_play: 'Im Web spielen',
      hero_sub: 'Steuere deine süße leuchtende Kugel durch den Pastellhimmel! Weiche Monstern aus und erobere die Weltrangliste.',
      hero_dl: 'APK laden (Android)', hero_play: 'Im Browser spielen',
      sec_dress_title: 'Pip stylen & Live-Duell',
      sec_dress_sub: 'Tippe auf Pip oder probiere alle Farben, Hüte, Outfits & Augen direkt hier!',
      tab_color: '🎨 Farbe', tab_hat: '👑 Hut', tab_outfit: '🧣 Outfit', tab_eyes: '😊 Augen',
      pet_hint: 'Tippen · Streicheln · Ziehen!', btn_surprise: '🎲 Zufall', btn_reset: 'Reset',
      btn_play_pip: 'Mit Pip spielen →', vs_card_title: '⚔️ 4-Spieler Versus',
      vs_card_cap: 'Freunde einladen, Gegner schubsen (+10 KO), 1,5s Respawn!',
      vs_try: 'Versus testen →', cloud_card_title: '☁️ Cloud-Speicher',
      cloud_card_cap: 'Synchronisiert Welten, Storys, Münzen, Looks & Freunde!',
      sec_worlds_title: '11 Welten entdecken', sec_worlds_sub: 'Jeder 3D-Planet bietet Kamera, Wetter, Monster & Story!',
      btn_explore: 'Entdecken →', sec_pow_title: 'Power-Ups sammeln',
      sec_pow_sub: 'Sammle Boni und zerbrich Hindernisse & Monster (+2 Pkt)!',
      pow1_t: 'Regenbogen-Stern', pow1_p: 'Zertrümmert jedes Hindernis bei Berührung.',
      pow2_t: 'Riesengeist', pow2_p: 'Werde riesig und fege alle Hindernisse weg!',
      pow3_t: 'Funkel-Laser', pow3_p: 'Ein Cyan-Strahl zerstört Hindernisse automatisch.',
      sec_fun_title: 'Süß & Einfach',
      fun1_t: 'Ausdrucksstarke Monster', fun1_p: 'Witzige Monster reagieren, wenn du ausweichst!',
      fun2_t: 'Globale Rangliste', fun2_p: 'Miss dich mit Spielern weltweit.',
      fun3_t: 'Faire Werbung', fun3_p: 'Keine Punkte für Werbung. Werbefrei für immer.',
      coffee_kicker: 'Indie unterstützen', coffee_title: 'Kaffee ausgeben · Werbefrei ☕',
      coffee_desc: "Genieße Don't Touch werbefrei im Web via Stripe oder QR.",
      coffee_btn: 'Mit Stripe zahlen', install_title: 'Installation auf Android',
      btn_play: 'SPIELEN', btn_versus: 'VERSUS', btn_coffee_start: 'Kaffee · Werbefrei',
      btn_save_progress: 'Speichern', start_tip: 'Überall tippen & ziehen',
      story_skip: 'Überspringen', story_next: 'WEITER', story_start: 'START', story_auto: '🔊 Auto',
      go_title: 'Ups!', go_score: 'PUNKTE', go_best: 'REKORD', go_time: 'Zeit', go_bonus: 'Bonus',
      go_save: 'OK', go_save_online: '☁️ Reise online speichern',
      go_watch_ad: 'Werbung für Weiter', go_again: 'NOCHMAL', go_home: 'Start',
      lb_title: 'Rangliste', lb_global: 'Global', lb_top: 'Top', lb_recent: 'Neu',
      closet_title: 'Pips Kleiderschrank', closet_sub: 'Farben, Hüte, Outfits & Augen!', closet_done: 'SPEICHERN',
      cloud_title: '☁️ Cloud-Speicher', cloud_signup: 'Konto erstellen', cloud_login: 'Anmelden',
      cloud_user: 'Benutzername', cloud_pw: 'Einfaches Passwort', cloud_create_btn: 'ERSTELLEN & SPEICHERN',
      cloud_login_btn: 'ANMELDEN', cloud_sync_btn: 'SYNCHRONISIEREN', cloud_logout: 'Abmelden', cloud_close: 'Schließen',
      vs_title: '⚔️ Versus', vs_time_lbl: 'Spielzeit', vs_worlds_lbl: 'Fertige Welten',
      vs_start_btn: 'STARTEN', vs_invite_btn: 'Einladen', vs_rematch: 'REVANCHE', vs_back_home: 'START',
      story_wrap_intro: 'Pip beginnt ein neues funkelndes Abenteuer am Himmel!',
    },
  };

  const STORAGE_TR_CACHE_KEY = 'dt_story_tr_cache_v1';
  const TR_LANG_MAP = {
    'en-US': 'en',
    'id': 'id',
    'es-419': 'es',
    'pt-BR': 'pt',
    'ja-JP': 'ja',
    'ko-KR': 'ko',
    'zh-CN': 'zh-CN',
    'ms': 'ms',
    'th': 'th',
    'vi': 'vi',
    'fr-FR': 'fr',
    'de-DE': 'de',
  };

  let trCache = {};
  try {
    const rawCache = localStorage.getItem(STORAGE_TR_CACHE_KEY);
    if (rawCache) trCache = JSON.parse(rawCache) || {};
  } catch (_) { trCache = {}; }

  function saveTrCache() {
    try {
      const keys = Object.keys(trCache);
      if (keys.length > 260) {
        keys.slice(0, keys.length - 200).forEach((k) => { delete trCache[k]; });
      }
      localStorage.setItem(STORAGE_TR_CACHE_KEY, JSON.stringify(trCache));
    } catch (_) {}
  }

  // Localized story lines matching exact English titles in game.js across all 12 languages (instant 0ms offline!)
  const STORY_LINES = {
    'en-US': null, // Uses native English + recorded soft Ava MP3 files!
    'id': {
      'Meet Pip, the Glow-Orb': ['Kenalkan Pip, Bola Bercahaya', 'Lahir di Langit Pastel yang tenang, Pip membawa gelembung bintang kecil yang makin terang semakin jauh ia terbang.'],
      'Too Fragile to Bump!': ['Terlalu Rapuh untuk Tersentuh!', 'Gelembung Pip sangat lembut — satu sentuhan monster nakal bisa memecahkannya. Itulah sebabnya semua berbisik: Jangan Sentuh!'],
      'Reach the Heartlight Star': ['Raih Bintang Cahaya Hati', 'Terbanglah melewati 999 level dan 7 kota awan menuju Kastil Cahaya Hati. Setiap checkpoint menyimpan perjalananmu selamanya!'],
      'You Did It!': ['Kamu Berhasil!', 'Di puncak langit, Pip meraih Bintang Cahaya Hati dan memeluknya erat dengan bahagia!'],
      'Pip Wasn\'t Weak': ['Pip Tidak Lemah', 'Perjalanan lembut ini membuat Pip kuat dan pemberani. Cahaya hangatnya kini menerangi seluruh langit.'],
      'Guardian of the Sky': ['Penjaga Langit', 'Kini setiap awan dan bintang tersenyum damai di bawah cahaya lembut Pip selamanya.'],
      'The Last Page': ['Halaman Terakhir', 'Buku cerita perlahan menutup dengan cahaya hangat. Terima kasih telah menjaga Pip!'],
      'Thank You for Flying!': ['Terima Kasih Sudah Terbang!', 'Dunia-dunia baru masih menanti — sampai jumpa di petualangan berikutnya bersama Pip!'],
    },
    'es-419': {
      'Meet Pip, the Glow-Orb': ['Conoce a Pip', 'Nacida en el tranquilo Cielo Pastel, Pip lleva un pequeño corazón de luz que brilla más cuanto más lejos vuela.'],
      'Too Fragile to Bump!': ['¡Demasiado Frágil para Chocar!', 'Su burbuja es muy suave: un solo toque puede romperla. ¡Por eso todos susurran: No Toques!'],
      'Reach the Heartlight Star': ['Alcanza la Estrella del Corazón', 'Vuela por 999 niveles y 7 pueblos en las nubes hasta el Castillo de Luz. ¡Cada punto de control guarda tu avance!'],
      'You Did It!': ['¡Lo Lograste!', 'En lo más alto del cielo, Pip alcanzó la Estrella del Corazón llena de alegría.'],
      'Pip Wasn\'t Weak': ['Pip No Era Débil', 'El largo viaje volvió a Pip fuerte y valiente. Ahora su luz abraza todo el cielo.'],
      'Guardian of the Sky': ['Guardiana del Cielo', 'Cada nube y cada estrella descansan en paz bajo el suave brillo de Pip.'],
      'The Last Page': ['La Última Página', 'El libro se cierra suavemente con un cálido resplandor. ¡Gracias por cuidar de Pip!'],
      'Thank You for Flying!': ['¡Gracias por Volar!', '¡Aún te esperan nuevos mundos mágicos junto a Pip!'],
    },
    'pt-BR': {
      'Meet Pip, the Glow-Orb': ['Conheça Pip', 'Nascida no calmo Céu Pastel, Pip carrega um coração de luz que brilha mais a cada voo.'],
      'Too Fragile to Bump!': ['Frágil Demais para Encostar!', 'Sua bolha é delicada — um único toque pode estourá-la. Por isso todos dizem: Não Toque!'],
      'Reach the Heartlight Star': ['Alcance a Estrela da Luz', 'Voe por 999 níveis e 7 vilas nas nuvens até o Castelo da Luz. Cada checkpoint salva sua jornada!'],
      'You Did It!': ['Você Conseguiu!', 'No alto do céu, Pip alcançou a Estrela da Luz cheia de alegria!'],
      'Pip Wasn\'t Weak': ['Pip Não Era Fraca', 'Cada desafio deixou Pip mais corajosa e brilhante.'],
      'Guardian of the Sky': ['Guardiã do Céu', 'Agora todas as nuvens e estrelas brilham em paz com a luz gentil de Pip.'],
      'The Last Page': ['A Última Página', 'O livro se fecha devagar em um brilho acolhedor. Obrigado por cuidar de Pip!'],
      'Thank You for Flying!': ['Obrigado por Voar!', 'Novos mundos mágicos continuam esperando por você e Pip!'],
    },
    'ja-JP': {
      'Meet Pip, the Glow-Orb': ['光るオーブ「ピップ」', '静かなパステルの空に生まれたピップは、飛ぶほどに輝く小さな星の心を持っています。'],
      'Too Fragile to Bump!': ['ぶつかるとこわれちゃう！', 'ピップの泡はとても繊細。モンスターに触れると割れてしまうので、みんな「さわらないで！」とささやきます。'],
      'Reach the Heartlight Star': ['ハートライトの星へ', '999レベルと7つの雲の町を越えて光のお城へ。チェックポイントで進行状況はしっかり保存されます！'],
      'You Did It!': ['やったね！', '空のてっぺんで、ピップはついにハートライトの星にたどり着きました！'],
      'Pip Wasn\'t Weak': ['ピップは弱くなかった', '長い旅がピップを強くやさしくしてくれました。その光が空いっぱいに広がります。'],
      'Guardian of the Sky': ['空の守り人', 'これからは雲も星も、ピップのあたたかな光に見守られて眠ります。'],
      'The Last Page': ['最後のページ', '物語の本はやさしく閉じられました。ピップと一緒に旅をしてくれてありがとう！'],
      'Thank You for Flying!': ['飛んでくれてありがとう！', 'まだまだ新しいワールドがピップとあなたを待っています！'],
    },
    'ko-KR': {
      'Meet Pip, the Glow-Orb': ['빛의 구슬 핍을 만나요', '고요한 파스텔 하늘에서 태어난 핍은 멀리 날수록 더 밝게 빛나는 작은 별의 마음을 품고 있어요.'],
      'Too Fragile to Bump!': ['부딪히면 깨져요!', '핍의 비눗방울은 아주 여려서 한 번만 닿아도 터질 수 있어요. 그래서 모두가 속삭입니다: 만지지 마!'],
      'Reach the Heartlight Star': ['하트라이트 별을 향해', '999레벨과 7개의 구름 마을을 지나 빛의 성으로! 체크포인트마다 여행이 안전하게 저장됩니다!'],
      'You Did It!': ['해냈어요!', '하늘 가장 높은 곳에서 핍은 마침내 하트라이트 별을 만났어요!'],
      'Pip Wasn\'t Weak': ['핍은 약하지 않았어요', '긴 여정이 핍을 더 강하고 용감하게 만들어 주었어요.'],
      'Guardian of the Sky': ['하늘의 수호자', '이제 모든 구름과 별이 핍의 따뜻한 빛 아래 평화롭게 반짝입니다.'],
      'The Last Page': ['마지막 페이지', '동화책이 따뜻한 빛과 함께 천천히 덮입니다. 핍을 지켜 주어 고마워요!'],
      'Thank You for Flying!': ['함께 날아 주어 고마워요!', '새로운 월드와 모험이 아직 핍을 기다리고 있어요!'],
    },
    'zh-CN': {
      'Meet Pip, the Glow-Orb': ['遇见发光球 Pip', '诞生于宁静粉彩天空的 Pip，怀揣一颗越飞越明亮的小小星光之心。'],
      'Too Fragile to Bump!': ['太脆弱，不能碰！', 'Pip 的泡泡非常柔软，轻轻一碰就可能破裂。所以大家都在轻声说：别碰！'],
      'Reach the Heartlight Star': ['抵达心光之星', '飞越999关和7座云端小镇前往心光城堡，每个检查点都会永久保存你的进度！'],
      'You Did It!': ['你做到了！', '在天空之巅，Pip 终于拥抱了梦寐以求的心光之星！'],
      'Pip Wasn\'t Weak': ['Pip 并不脆弱', '这段温柔的旅程让 Pip 变得勇敢又坚强，光芒照亮整片天空。'],
      'Guardian of the Sky': ['天空守护者', '从此每一朵云和每一颗星，都在 Pip 温暖的守护下安静闪耀。'],
      'The Last Page': ['最后一页', '故事书在暖光中缓缓合上，谢谢你一路守护 Pip！'],
      'Thank You for Flying!': ['谢谢你陪我飞翔！', '更多奇妙新世界正等待着你和 Pip 一起探索！'],
    },
    'ms': {
      'Meet Pip, the Glow-Orb': ['Kenali Pip, Bola Bercahaya', 'Lahir di Langit Pastel yang tenang, Pip membawa cahaya bintang kecil yang makin terang apabila terbang jauh.'],
      'Too Fragile to Bump!': ['Terlalu Halus untuk Disentuh!', 'Buih Pip sangat lembut — satu sentuhan boleh memecahkannya. Sebab itu semua berbisik: Jangan Sentuh!'],
      'Reach the Heartlight Star': ['Capai Bintang Cahaya Hati', 'Terbang melepasi 999 tahap dan 7 pekan awan ke Istana Cahaya Hati. Setiap checkpoint menyimpan kemajuanmu!'],
      'You Did It!': ['Tahniah, Berjaya!', 'Di puncak langit, Pip akhirnya mencapai Bintang Cahaya Hati dengan penuh gembira!'],
      'Pip Wasn\'t Weak': ['Pip Tidak Lemah', 'Perjalanan ini menjadikan Pip lebih kuat dan berani.'],
      'Guardian of the Sky': ['Penjaga Langit', 'Kini setiap awan dan bintang bersinar damai di bawah cahaya lembut Pip.'],
      'The Last Page': ['Muka Surat Terakhir', 'Buku cerita ditutup perlahan dengan cahaya hangat. Terima kasih kerana menjaga Pip!'],
      'Thank You for Flying!': ['Terima Kasih Kerana Terbang!', 'Dunia baharu masih menanti pengembaraan seterusnya bersama Pip!'],
    },
    'th': {
      'Meet Pip, the Glow-Orb': ['รู้จักกับ Pip ลูกบอลเรืองแสง', 'Pip เกิดในท้องฟ้าพาสเทลอันเงียบสงบ พร้อมหัวใจดวงดาวดวงน้อยที่ยิ่งบินไกลยิ่งสว่างไสว'],
      'Too Fragile to Bump!': ['บอบบางเกินกว่าจะชน!', 'ฟองของ Pip อ่อนโยนมาก แตะเพียงครั้งเดียวก็อาจแตกได้ ทุกคนจึงกระซิบว่า: อย่าแตะ!'],
      'Reach the Heartlight Star': ['ไปให้ถึงดวงดาวแสงหัวใจ', 'บินผ่าน 999 ด่านและ 7 เมืองเมฆสู่ปราสาทแสงหัวใจ ทุกจุดเช็คพอยท์บันทึกการเดินทางของคุณเสมอ!'],
      'You Did It!': ['คุณทำสำเร็จแล้ว!', 'บนยอดฟ้าสูง Pip ก็ได้สัมผัสกับดวงดาวแสงหัวใจอย่างมีความสุข!'],
      'Pip Wasn\'t Weak': ['Pip ไม่ได้อ่อนแอ', 'การเดินทางครั้งนี้ทำให้ Pip แข็งแกร่งและกล้าหาญขึ้นมาก'],
      'Guardian of the Sky': ['ผู้พิทักษ์แห่งท้องฟ้า', 'นับจากนี้เมฆและดวงดาวทุกดวงจะส่องแสงอย่างสงบภายใต้แสงอ่อนโยนของ Pip'],
      'The Last Page': ['หน้าสุดท้าย', 'หนังสือนิทานค่อย ๆ ปิดลงพร้อมแสงอบอุ่น ขอบคุณที่ดูแล Pip นะ!'],
      'Thank You for Flying!': ['ขอบคุณที่บินไปด้วยกัน!', 'โลกใบใหม่มากมายยังคงรอ Pip และคุณอยู่!'],
    },
    'vi': {
      'Meet Pip, the Glow-Orb': ['Gặp gỡ Pip, Quả Cầu Phát Sáng', 'Sinh ra trên bầu trời Pastel yên bình, Pip mang trái tim ánh sao càng bay xa càng rực rỡ.'],
      'Too Fragile to Bump!': ['Mong Manh Quá, Đừng Chạm!', 'Bong bóng của Pip rất dịu dàng — chỉ một cú chạm cũng có thể vỡ. Vì vậy mọi người đều thì thầm: Đừng Chạm!'],
      'Reach the Heartlight Star': ['Chạm Tới Ngôi Sao Ánh Tim', 'Bay qua 999 cấp độ và 7 thị trấn mây tới Lâu Đài Ánh Sáng. Mỗi điểm lưu giữ vững hành trình của bạn!'],
      'You Did It!': ['Bạn Đã Làm Được!', 'Trên đỉnh bầu trời, Pip cuối cùng đã ôm trọn Ngôi Sao Ánh Tim!'],
      'Pip Wasn\'t Weak': ['Pip Không Hề Yếu Đuối', 'Hành trình dịu dàng này đã giúp Pip trở nên mạnh mẽ và dũng cảm hơn.'],
      'Guardian of the Sky': ['Người Bảo Vệ Bầu Trời', 'Từ nay mọi đám mây và ngôi sao đều tỏa sáng bình yên dưới ánh sáng ấm áp của Pip.'],
      'The Last Page': ['Trang Cuối Cùng', 'Cuốn truyện nhẹ nhàng khép lại trong ánh sáng ấm áp. Cảm ơn bạn đã đồng hành cùng Pip!'],
      'Thank You for Flying!': ['Cảm Ơn Đã Cùng Bay!', 'Nhiều thế giới mới vẫn đang chờ đợi bạn và Pip khám phá!'],
    },
    'fr-FR': {
      'Meet Pip, the Glow-Orb': ['Voici Pip, la Bulle de Lumière', 'Née dans le calme Ciel Pastel, Pip porte un cœur d’étoile qui brille plus fort à chaque vol.'],
      'Too Fragile to Bump!': ['Trop Fragile pour Toucher !', 'Sa bulle est si douce qu’un seul contact peut la briser. C’est pourquoi tout le monde murmure : Ne Touche Pas !'],
      'Reach the Heartlight Star': ['Atteins l’Étoile de Lumière', 'Survole 999 niveaux et 7 villages célestes jusqu’au Château de Lumière. Chaque étape sauvegarde ta route !'],
      'You Did It!': ['Tu as Réussi !', 'Tout en haut du ciel, Pip a enfin rejoint l’Étoile de Lumière !'],
      'Pip Wasn\'t Weak': ['Pip N’était Pas Fragile', 'Ce voyage a rendu Pip courageuse et lumineuse pour toujours.'],
      'Guardian of the Sky': ['Gardienne du Ciel', 'Chaque nuage et chaque étoile brillent désormais paisiblement sous la douce lumière de Pip.'],
      'The Last Page': ['La Dernière Page', 'Le livre se referme doucement dans une lueur chaleureuse. Merci d’avoir veillé sur Pip !'],
      'Thank You for Flying!': ['Merci d’Avoir Volé !', 'De nouveaux mondes magiques t’attendent encore avec Pip !'],
    },
    'de-DE': {
      'Meet Pip, the Glow-Orb': ['Triff Pip, die Leuchtkugel', 'Im ruhigen Pastellhimmel geboren, trägt Pip ein kleines Sternenherz, das immer heller strahlt.'],
      'Too Fragile to Bump!': ['Zu Zerbrechlich zum Anstoßen!', 'Pips Hülle ist sehr zart — eine einzige Berührung genügt. Deshalb flüstern alle: Nicht berühren!'],
      'Reach the Heartlight Star': ['Erreiche den Herzlicht-Stern', 'Fliege über 999 Level und 7 Wolkendörfer bis zum Lichtschloss. Jeder Checkpoint speichert deinen Weg!'],
      'You Did It!': ['Geschafft!', 'Ganz oben am Himmel hat Pip endlich den Herzlicht-Stern erreicht!'],
      'Pip Wasn\'t Weak': ['Pip War Nicht Schwach', 'Diese lange Reise hat Pip mutig und stark gemacht.'],
      'Guardian of the Sky': ['Hüterin des Himmels', 'Nun leuchten alle Wolken und Sterne friedlich in Pips sanftem Glanz.'],
      'The Last Page': ['Die Letzte Seite', 'Das Geschichtenbuch schließt sich sanft in warmem Licht. Danke, dass du Pip beschützt hast!'],
      'Thank You for Flying!': ['Danke fürs Mitfliegen!', 'Viele neue Welten warten noch auf dich und Pip!'],
    },
  };

  function detectLang() {
    try {
      const saved = localStorage.getItem(STORAGE_LANG_KEY);
      if (saved && LANGS.some((l) => l.code === saved)) return saved;
    } catch (_) {}
    const nav = String((navigator.languages && navigator.languages[0]) || navigator.language || 'en-US').toLowerCase();
    const match = LANGS.find((l) => nav === l.code.toLowerCase()) ||
                  LANGS.find((l) => nav.startsWith(l.code.split('-')[0].toLowerCase()));
    return match ? match.code : 'en-US';
  }

  let currentLang = detectLang();
  const listeners = new Set();

  function getLang() {
    return currentLang;
  }

  function getLangMeta(code) {
    return LANGS.find((l) => l.code === (code || currentLang)) || LANGS[0];
  }

  function t(key, fallback) {
    const pack = STR[currentLang] || STR['en-US'];
    if (pack && pack[key]) return pack[key];
    if (STR['en-US'] && STR['en-US'][key]) return STR['en-US'][key];
    return fallback !== undefined ? fallback : key;
  }

  function translateStoryPage(page) {
    if (!page) return page;
    if (currentLang === 'en-US') return page;
    const map = STORY_LINES[currentLang];
    if (map && map[page.title]) {
      return { ...page, title: map[page.title][0], text: map[page.title][1] };
    }
    const cacheKey = `${currentLang}::${page.title}::${page.text}`;
    if (trCache[cacheKey]) {
      return { ...page, ...trCache[cacheKey] };
    }
    return page;
  }

  async function translateBatchAsync(lines, targetLang) {
    const tl = TR_LANG_MAP[targetLang];
    if (!tl || tl === 'en') return lines;
    const SEP = '\n[[[DT]]]\n';
    const joined = lines.join(SEP);
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(joined)}`;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 2600) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) return null;
      const data = await res.json();
      const raw = Array.isArray(data && data[0]) ? data[0].map((part) => (part && part[0]) || '').join('') : '';
      if (!raw) return null;
      const parts = raw.split(/\s*\[\[\[DT\]\]\]\s*/);
      if (parts.length !== lines.length) return null;
      return parts.map((p) => String(p || '').trim());
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  // Translates badge, title & text FIRST (cached permanently in localStorage!) so voiceover ALWAYS reads translated text!
  async function translateStoryPageAsync(page, langCode) {
    const lang = langCode || currentLang;
    if (!page || lang === 'en-US') return page;

    const map = STORY_LINES[lang];
    const cacheKey = `${lang}::${page.title}::${page.text}`;
    if (trCache[cacheKey]) {
      return { ...page, ...trCache[cacheKey] };
    }
    if (map && map[page.title]) {
      const res = { badge: page.badge, title: map[page.title][0], text: map[page.title][1] };
      // Also translate badge if dynamic
      const trBadge = await translateBatchAsync([page.badge], lang);
      if (trBadge && trBadge[0]) res.badge = trBadge[0];
      trCache[cacheKey] = res;
      saveTrCache();
      return { ...page, ...res };
    }

    const translated = await translateBatchAsync([page.badge || '', page.title || '', page.text || ''], lang);
    if (translated && translated[1] && translated[2]) {
      const res = {
        badge: translated[0] || page.badge,
        title: translated[1],
        text: translated[2],
      };
      trCache[cacheKey] = res;
      saveTrCache();
      return { ...page, ...res };
    }
    return page;
  }

  function fitButtonEl(el) {
    if (!el || !el.isConnected) return;
    if (el.offsetParent === null && (!el.getClientRects || el.getClientRects().length === 0)) return;
    // Reset to natural stylesheet size first so switching back to a shorter language restores full crisp size
    if (!el.dataset.dtBaseFont) {
      const cs = window.getComputedStyle(el);
      const px = parseFloat(cs.fontSize);
      if (Number.isFinite(px) && px > 0) el.dataset.dtBaseFont = String(px);
    }
    const basePx = parseFloat(el.dataset.dtBaseFont || '0');
    if (!Number.isFinite(basePx) || basePx <= 0) return;

    el.style.fontSize = '';
    el.style.letterSpacing = '';
    el.style.whiteSpace = '';

    // Check overflow on both the button itself and its inner span text
    const maxW = el.clientWidth;
    if (maxW <= 12) return;
    const minPx = Math.max(10, Math.round(basePx * 0.68 * 10) / 10);
    let curPx = basePx;
    let guard = 0;

    const isOverflowing = () => el.scrollWidth > el.clientWidth + 1;

    if (!isOverflowing()) return;
    el.style.letterSpacing = '0.01em';
    while (isOverflowing() && curPx > minPx && guard < 18) {
      curPx = Math.max(minPx, Math.round((curPx - 0.6) * 10) / 10);
      el.style.fontSize = `${curPx}px`;
      guard += 1;
    }
    // If still slightly wider than a narrow button even at minPx, wrap cleanly inside instead of spilling over
    if (isOverflowing()) {
      el.style.whiteSpace = 'normal';
      el.style.lineHeight = '1.12';
    }
  }

  function fitButtons() {
    if (typeof document === 'undefined') return;
    const sel = [
      '.start-main-btns .primary-btn',
      '.gameover-card .continue-btn',
      '.gameover-card .btn-again',
      '.coffee-btn',
      '.cloud-save-pill',
      '.music-pill',
      '.story-skip-btn',
      '.story-next-btn',
      '.web-home-btn',
      '.nav-play',
      '.hero-actions .btn',
      '.hc-tab',
      '.studio-chip-btn',
      '.studio-cta',
      '.vs-start-btn',
      '.map-play-btn',
      '.wardrobe-buy-btn',
      '.wardrobe-done-btn',
    ].join(',');
    try {
      document.querySelectorAll(sel).forEach((el) => fitButtonEl(el));
    } catch (_) {}
  }

  function applyDomTranslations() {
    try { document.documentElement.lang = currentLang; } catch (_) {}
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key, el.textContent);
    });
    // Keep picker labels updated
    document.querySelectorAll('.dt-lang-btn').forEach((btn) => {
      const meta = getLangMeta(currentLang);
      const codeEl = btn.querySelector('.dt-lang-code');
      if (codeEl) codeEl.textContent = meta.short;
      btn.title = `${meta.flag} ${meta.name}`;
    });
    document.querySelectorAll('.dt-lang-opt').forEach((opt) => {
      opt.classList.toggle('is-active', opt.getAttribute('data-lang') === currentLang);
    });
    // Auto-fit button text sizes after DOM updates paint
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => fitButtons());
    } else {
      setTimeout(fitButtons, 0);
    }
  }

  // Re-fit buttons whenever the viewport resizes or webfonts finish loading
  if (typeof window !== 'undefined') {
    let dtFitTimer = null;
    window.addEventListener('resize', () => {
      if (dtFitTimer) clearTimeout(dtFitTimer);
      dtFitTimer = setTimeout(fitButtons, 140);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => fitButtons()).catch(() => {});
    }
    if (typeof MutationObserver === 'function') {
      const watchOverlays = () => {
        if (!document.body) return;
        const obs = new MutationObserver((muts) => {
          for (let i = 0; i < muts.length; i++) {
            const t = muts[i].target;
            if (t && t.classList && !t.classList.contains('hidden')) {
              requestAnimationFrame(() => fitButtons());
              break;
            }
          }
        });
        document.querySelectorAll('.overlay').forEach((ov) => {
          obs.observe(ov, { attributes: true, attributeFilter: ['class'] });
        });
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', watchOverlays, { once: true });
      } else {
        watchOverlays();
      }
    }
  }

  function setLang(code) {
    if (!LANGS.some((l) => l.code === code)) return;
    currentLang = code;
    try { localStorage.setItem(STORAGE_LANG_KEY, code); } catch (_) {}
    applyDomTranslations();
    listeners.forEach((fn) => {
      try { fn(code); } catch (_) {}
    });
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
  }

  function injectStyles() {
    if (document.getElementById('dt-i18n-styles')) return;
    const style = document.createElement('style');
    style.id = 'dt-i18n-styles';
    style.textContent = `
      .dt-lang-wrap { position: relative; display: inline-flex; z-index: 60; pointer-events: auto; }
      .dt-lang-btn {
        appearance: none;
        border: 2px solid #ffffff;
        background: rgba(255, 255, 255, 0.92);
        color: #493b5c;
        font-family: inherit;
        font-size: 12px;
        font-weight: 700;
        height: 38px;
        padding: 0 11px;
        border-radius: 999px;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        cursor: pointer;
        box-shadow: 0 5px 14px rgba(105, 81, 138, 0.14);
        transition: transform 0.14s ease, background 0.15s ease;
        white-space: nowrap;
      }
      .dt-lang-btn:hover { transform: translateY(-1px); background: #ffffff; }
      .dt-lang-btn:active { transform: scale(0.95); }
      .dt-lang-btn.is-compact { height: 40px; padding: 0 9px; font-size: 11px; }
      .dt-lang-menu {
        position: absolute;
        top: calc(100% + 7px);
        right: 0;
        width: 196px;
        max-height: 280px;
        overflow-y: auto;
        padding: 6px;
        border-radius: 18px;
        background: rgba(255, 252, 249, 0.98);
        border: 2px solid #ffffff;
        box-shadow: 0 14px 36px rgba(73, 59, 92, 0.22);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 999;
        scrollbar-width: thin;
        scrollbar-color: rgba(167,146,242,0.35) transparent;
      }
      .dt-lang-menu.hidden { display: none !important; }
      .dt-lang-opt {
        appearance: none;
        border: none;
        background: transparent;
        color: #493b5c;
        font-family: inherit;
        font-size: 12.5px;
        font-weight: 600;
        text-align: left;
        padding: 7px 10px;
        border-radius: 11px;
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }
      .dt-lang-opt:hover { background: #f4eeff; }
      .dt-lang-opt.is-active { background: linear-gradient(90deg, #ffe3ed, #f2ecff); color: #c43663; font-weight: 700; }
    `;
    document.head.appendChild(style);
  }

  function mountPicker(container, opts = {}) {
    if (!container) return null;
    injectStyles();
    const wrap = document.createElement('div');
    wrap.className = 'dt-lang-wrap';
    const meta = getLangMeta(currentLang);
    wrap.innerHTML = `
      <button type="button" class="dt-lang-btn${opts.compact ? ' is-compact' : ''}" aria-haspopup="listbox" aria-expanded="false" title="${meta.flag} ${meta.name}">
        <span aria-hidden="true">🌐</span>
        <span class="dt-lang-code">${meta.short}</span>
      </button>
      <div class="dt-lang-menu hidden" role="listbox" aria-label="Language">
        ${LANGS.map((l) => `<button type="button" class="dt-lang-opt${l.code === currentLang ? ' is-active' : ''}" data-lang="${l.code}" role="option"><span>${l.flag}</span><span>${l.name}</span></button>`).join('')}
      </div>
    `;
    const btn = wrap.querySelector('.dt-lang-btn');
    const menu = wrap.querySelector('.dt-lang-menu');
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = menu.classList.contains('hidden');
      document.querySelectorAll('.dt-lang-menu').forEach((m) => m.classList.add('hidden'));
      menu.classList.toggle('hidden', !willOpen);
      btn.setAttribute('aria-expanded', String(willOpen));
    });
    wrap.querySelectorAll('.dt-lang-opt').forEach((opt) => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        const code = opt.getAttribute('data-lang');
        setLang(code);
        menu.classList.add('hidden');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
    document.addEventListener('click', () => {
      menu.classList.add('hidden');
      btn.setAttribute('aria-expanded', 'false');
    });
    container.appendChild(wrap);
    return wrap;
  }

  window.DT_I18n = {
    LANGS,
    getLang,
    getLangMeta,
    setLang,
    t,
    translateStoryPage,
    translateStoryPageAsync,
    applyDomTranslations,
    fitButtons,
    onChange,
    mountPicker,
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyDomTranslations);
  } else {
    applyDomTranslations();
  }
})();
