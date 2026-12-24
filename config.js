// ============================================================
// アトリエ トップページ 設定ファイル
// リンク先・ボタンの配置・引出線の接続座標・画像ファイル名は
// すべてここで変更できます。main.js / style.css は触らなくてOKです。
// ============================================================

window.ATELIER_CONFIG = {

  // 元イラストのキャンバスサイズ（全素材共通）
  canvas: { width: 3300, height: 2150 },

  // 画像ファイル名（images/ フォルダ内）
  images: {
    backgroundDay: "top-back-day.webp",
    base:          "top-base2.webp",
    motionA:       "top-motion-a2.webp",
    motionB:       "top-motion-b2.webp",
    light:         "top-light.webp",
    clockHand:     "top-clock-hand.webp", // コマAから切り抜いた短針（3時位置）
    buttons:       "top-button2.webp",
    backCloud:     "top-back-cloud.webp",
    backSunset:    "top-back-sunset.webp",
    rainA:         "top-back-rain-a.webp",
    rainB:         "top-back-rain-b.webp",
    snowA:         "top-back-snow-a.webp",
    snowB:         "top-back-snow-b.webp"
  },

  // リンクの開き方。"_top" = STUDIOの親ページで開く / "_blank" = 別タブ
  linkTarget: "_top",

  // 引出線の見た目
  // 太さは画面幅に比例させる（パソコンでもスマホと同じくらい見える太さに）
  leaderLine: {
    color: "#7a5230",
    widthRatio: 0.0038, // 線の太さ = 画面幅 × この割合
    minWidth: 2,        // 線の太さの下限(px)
    maxWidth: 6,        // 線の太さの上限(px)
    dotRadius: 4,       // 接続点の丸の半径の下限(px)
    opacity: 0.9,
    wobble: 0.07,       // ふにゃっとした曲がり具合（線の長さに対する割合。0で直線）
    // 線のフチ（イラストの主線と混ざらないよう、背景色で縁取る）
    // 背景が変わる第3段階以降は、背景色に合わせて自動で切り替える
    outlineColor: "#fffaf0",
    outlineExtraRatio: 1.1 // フチの太さ = 線の太さ × この割合を上乗せ
  },

  // レイアウト
  layout: {
    mobileButtonWidthRatio: 0.222, // スマホ: ボタン幅 = 画面幅 × この割合
    mobileButtonGapPx: 52,         // スマホ: ボタン同士の間隔(px)
    mobileArtOverlapPx: 16,        // スマホ: ボタンをイラストに近づける量(px)
    // スマホ: イラスト左右の余白を切り取って大きく表示する範囲（キャンバス座標px）
    // 画像ファイル自体は変更せず、表示範囲だけを絞る
    mobileCropX: 600,
    mobileCropWidth: 2110
  },

  // アニメーション
  animation: {
    motionIntervalMs: 650 // 人物のコマ切り替え間隔（ミリ秒）
  },

  // ロウソクの炎（コマ素材内に描かれているため、夜以外はマスクで隠す）
  flameMask: {
    xPercent: 65.97,       // 炎の中心位置（キャンバス幅に対する割合%）
    yPercent: 24.3,        // 炎の中心位置（キャンバス高さに対する割合%）
    transparentPercent: 1.6, // この範囲まで透明にする（グラデーション割合%）
    opaquePercent: 1.85      // この範囲から通常表示に戻る
  },

  // 時間帯（愛知県豊橋市の時刻に連動。閲覧者の時刻ではありません）
  // 切り替え時刻（時）と背景色はここで変更できます
  timeOfDay: {
    morningStart: 5,   // 朝のはじまり
    dayStart: 10,      // 昼のはじまり
    eveningStart: 16,  // 夕方のはじまり
    nightStart: 19,    // 夜のはじまり
    // 背景素材がない時間帯・天候の色（朝昼は背景素材のクリーム色）
    colors: {
      morning: "#fffaf0",
      day: "#fffaf0",
      evening: "#dc8955", // 夕焼け素材の色
      night: "#182248"    // 濃い紺色
    }
  },

  // 時計（長針は基本イラストに12時位置で固定。短針はコマAから切り抜いた
  // top-clock-hand.webp を1時間ごとに30度回す。切り抜き元は3時位置）
  clock: {
    centerX: 1616,      // 文字盤の中心（キャンバス座標px）
    centerY: 345,
    // コマA側に残る元の短針を隠すマスク位置（割合%）
    maskXPercent: 49.3,
    maskYPercent: 15.86,
    maskTransparentPercent: 1.3,
    maskOpaquePercent: 1.55
  },

  // 天候（愛知県豊橋市の実際の天候に連動）
  // 気象庁の公開データを使用。登録・APIキー・費用は不要。
  // 出典: 気象庁ホームページ（政府標準利用規約に基づき利用）
  weather: {
    apiUrl: "https://www.jma.go.jp/bosai/forecast/data/forecast/230000.json",
    areaCode: "230020",        // 愛知県東部（豊橋市を含む）
    updateIntervalMs: 60 * 60 * 1000, // 1時間ごとに更新
    cacheMs: 60 * 60 * 1000,          // 取得結果を1時間キャッシュ
    animationIntervalMs: 650,         // 雨・雪のコマ切り替え間隔
    // 曇り・雨・雪の夕方の背景色（昼のグレーより暗く）
    eveningCloudyColor: "#6f7d89"
  },

  // 虫眼鏡
  magnifier: {
    defaultOn: false,   // 虫眼鏡の初期状態（画面右上のボタンで切り替え可能）
    zoom: 2.5,          // 拡大率
    sizeRatio: 0.36,    // レンズ直径 = 画面幅 × この割合
    minSize: 170,       // レンズ直径の下限(px)
    maxSize: 320,       // レンズ直径の上限(px)
    touchOffsetGap: 30, // スマホ: 指先からレンズ下端までの距離(px)
    longPressMs: 220    // スマホ: 虫眼鏡が出るまでの長押し時間（スクロールと区別するため）
  },

  // メニュー6件
  //   href   : リンク先（仮設定。STUDIO側のページURLに差し替えてください）
  //   sprite : top-button2.webp の中で、そのボタンが描かれている範囲(px)
  //            パソコン表示ではこの位置にそのまま配置されます
  //   target : 引出線をつなぐイラスト内の位置（キャンバスに対する割合 0〜1）
  //   mobileRow / mobileOrder : スマホ表示で上段・下段のどちらに何番目に置くか
  menus: [
    {
      id: "news", label: "News", labelJa: "お知らせ",
      href: "/news/",
      sprite: { x: 31, y: 172, width: 503, height: 432 },
      target: { x: 0.248, y: 0.282 },          // 掲示板
      mobileRow: "top", mobileOrder: 1
    },
    {
      id: "works", label: "Works", labelJa: "作品",
      href: "/works/",
      sprite: { x: 2750, y: 134, width: 499, height: 414 },
      target: { x: 0.562, y: 0.142 },          // 壁に飾られた作品
      mobileRow: "top", mobileOrder: 2
    },
    {
      id: "profile", label: "Profile", labelJa: "プロフィール",
      href: "/profile/",
      sprite: { x: 2698, y: 872, width: 542, height: 439 },
      target: { x: 0.508, y: 0.540 },          // 人物の胸元
      mobileRow: "top", mobileOrder: 3
    },
    {
      id: "contact", label: "Contact", labelJa: "お問い合わせ",
      href: "/contact/",
      sprite: { x: 27, y: 824, width: 569, height: 445 },
      target: { x: 0.343, y: 0.378 },          // 郵便受け（ドアの投函口）
      mobileRow: "bottom", mobileOrder: 1
    },
    {
      id: "shop", label: "Shop", labelJa: "通販",
      href: "/shop/",
      sprite: { x: 46, y: 1510, width: 527, height: 446 },
      target: { x: 0.429, y: 0.483 },          // 紙袋・本棚付近
      mobileRow: "bottom", mobileOrder: 2
    },
    {
      id: "sns", label: "SNS", labelJa: "発信",
      href: "/sns/",
      sprite: { x: 2686, y: 1588, width: 540, height: 450 },
      target: { x: 0.506, y: 0.616 },          // スマートフォン
      mobileRow: "bottom", mobileOrder: 3
    }
  ]
};
