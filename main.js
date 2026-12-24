// アトリエ トップページ 動作
// 第1段階: 素材の読み込み / メニューボタン配置 / 引出線描画
// 第2段階: 人物の2コマアニメーション / 虫眼鏡
// 設定はすべて config.js にあります。

(function () {
  "use strict";

  var config = window.ATELIER_CONFIG;
  var canvas = config.canvas;

  var scene = document.getElementById("scene");
  scene.style.setProperty("--mobile-btn-ratio", config.layout.mobileButtonWidthRatio);
  scene.style.setProperty("--mobile-btn-gap", config.layout.mobileButtonGapPx + "px");
  scene.style.setProperty("--mobile-art-overlap", config.layout.mobileArtOverlapPx + "px");
  // スマホ表示の切り取り範囲（CSSと引出線の座標変換で使う）
  scene.style.setProperty("--crop-scale", canvas.width / config.layout.mobileCropWidth);
  scene.style.setProperty(
    "--crop-offset", -(config.layout.mobileCropX / config.layout.mobileCropWidth * 100) + "%"
  );
  scene.style.setProperty(
    "--crop-aspect", config.layout.mobileCropWidth + " / " + canvas.height
  );
  var mobileQuery = window.matchMedia("(max-width: 720px)");
  scene.style.setProperty("--flame-x", config.flameMask.xPercent + "%");
  scene.style.setProperty("--flame-y", config.flameMask.yPercent + "%");
  scene.style.setProperty("--flame-r0", config.flameMask.transparentPercent + "%");
  scene.style.setProperty("--flame-r1", config.flameMask.opaquePercent + "%");
  var art = document.getElementById("art");
  var menusEl = document.getElementById("menus");
  var leadersEl = document.getElementById("leaders");

  // ---- レイヤー画像を設定 ----
  document.getElementById("layer-background").src = "images/" + config.images.backgroundDay;
  document.getElementById("layer-base").src = "images/" + config.images.base;
  document.getElementById("layer-motion-a").src = "images/" + config.images.motionA;
  document.getElementById("layer-motion-b").src = "images/" + config.images.motionB;
  document.getElementById("layer-light").src = "images/" + config.images.light;
  document.getElementById("layer-clock-hand").src = "images/" + config.images.clockHand;
  scene.style.setProperty(
    "--clock-origin-x", (config.clock.centerX / canvas.width * 100) + "%"
  );
  scene.style.setProperty(
    "--clock-origin-y", (config.clock.centerY / canvas.height * 100) + "%"
  );
  scene.style.setProperty("--clock-mask-x", config.clock.maskXPercent + "%");
  scene.style.setProperty("--clock-mask-y", config.clock.maskYPercent + "%");
  scene.style.setProperty("--clock-mask-r0", config.clock.maskTransparentPercent + "%");
  scene.style.setProperty("--clock-mask-r1", config.clock.maskOpaquePercent + "%");

  // ---- メニューボタンを生成 ----
  // top-button2.webp の中から各ボタンの範囲だけをCSSで切り取って表示する。
  // 画像ファイル自体はトリミングしない。
  var buttons = config.menus.map(function (menu) {
    var a = document.createElement("a");
    a.className = "menu-btn row-" + menu.mobileRow;
    a.href = menu.href;
    a.target = config.linkTarget;
    if (config.linkTarget === "_blank") a.rel = "noopener";
    a.setAttribute("aria-label", menu.label + "（" + menu.labelJa + "）");

    var s = menu.sprite;
    a.style.backgroundImage = "url(images/" + config.images.buttons + ")";
    a.style.backgroundSize =
      (canvas.width / s.width * 100) + "% " + (canvas.height / s.height * 100) + "%";
    a.style.backgroundPosition =
      (s.x / (canvas.width - s.width) * 100) + "% " +
      (s.y / (canvas.height - s.height) * 100) + "%";

    // パソコン配置: 素材に描かれた位置そのまま（キャンバスに対する割合）
    a.style.setProperty("--x", (s.x / canvas.width * 100) + "%");
    a.style.setProperty("--y", (s.y / canvas.height * 100) + "%");
    a.style.setProperty("--w", (s.width / canvas.width * 100) + "%");
    a.style.setProperty("--ar", s.width + " / " + s.height);

    // スマホ配置: 上段/下段の何番目か（CSSのグリッドで使う）
    a.style.gridRow = menu.mobileRow === "top" ? "1" : "3";
    a.style.gridColumn = String(menu.mobileOrder);

    menusEl.appendChild(a);
    return { menu: menu, el: a };
  });

  // ---- 引出線を描画 ----
  var SVG_NS = "http://www.w3.org/2000/svg";
  // フチの色はCSS変数で持つ（第3段階で背景色が変わったらここを切り替える）
  scene.style.setProperty("--leader-outline", config.leaderLine.outlineColor);

  var leaderEls = buttons.map(function () {
    // フチは線と丸を一体化させて全体に付ける:
    // 下層に背景色で「太い線＋大きな丸」、上層に茶色で「線＋丸」を重ねる。
    // こうすると線と丸の間にフチが入らない。
    var outline = document.createElementNS(SVG_NS, "path");
    outline.setAttribute("fill", "none");
    outline.style.stroke = "var(--leader-outline)";
    outline.setAttribute("stroke-linecap", "round");
    var outlineDot = document.createElementNS(SVG_NS, "circle");
    outlineDot.style.fill = "var(--leader-outline)";
    var line = document.createElementNS(SVG_NS, "path");
    line.setAttribute("fill", "none");
    line.setAttribute("stroke", config.leaderLine.color);
    line.setAttribute("stroke-linecap", "round");
    line.setAttribute("opacity", config.leaderLine.opacity);
    var dot = document.createElementNS(SVG_NS, "circle");
    dot.setAttribute("fill", config.leaderLine.color);
    leadersEl.appendChild(outline);
    leadersEl.appendChild(outlineDot);
    leadersEl.appendChild(line);
    leadersEl.appendChild(dot);
    return { outline: outline, outlineDot: outlineDot, line: line, dot: dot };
  });

  // 直線ではなく、手描きのようなふにゃっとした曲線のパスを作る。
  // 曲がる向きはメニューごとに交互にして、単調にならないようにする。
  function wobblyPath(x1, y1, x2, y2, index) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var px = -dy / len; // 線に直交する方向
    var py = dx / len;
    var sign = index % 2 === 0 ? 1 : -1;
    var amp = len * config.leaderLine.wobble * sign;
    var c1x = x1 + dx * 0.33 + px * amp;
    var c1y = y1 + dy * 0.33 + py * amp;
    var c2x = x1 + dx * 0.66 - px * amp * 0.7;
    var c2y = y1 + dy * 0.66 - py * amp * 0.7;
    return "M " + x1 + " " + y1 +
           " C " + c1x + " " + c1y + ", " + c2x + " " + c2y + ", " + x2 + " " + y2;
  }

  // ボタン中心から接続点へ向かう線が、ボタンの矩形の縁と交わる点
  function edgePoint(rect, tx, ty) {
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var dx = tx - cx;
    var dy = ty - cy;
    if (dx === 0 && dy === 0) return { x: cx, y: cy };
    var scaleX = dx !== 0 ? (rect.width / 2) / Math.abs(dx) : Infinity;
    var scaleY = dy !== 0 ? (rect.height / 2) / Math.abs(dy) : Infinity;
    var scale = Math.min(scaleX, scaleY);
    return { x: cx + dx * scale, y: cy + dy * scale };
  }

  function drawLeaders() {
    var sceneRect = scene.getBoundingClientRect();
    var artRect = art.getBoundingClientRect();

    leadersEl.setAttribute(
      "viewBox", "0 0 " + sceneRect.width + " " + sceneRect.height
    );

    // 線の太さは画面幅に比例（パソコンでもスマホと同じくらい見える太さに）
    var lineWidth = Math.min(
      config.leaderLine.maxWidth,
      Math.max(config.leaderLine.minWidth, sceneRect.width * config.leaderLine.widthRatio)
    );
    var dotRadius = Math.max(config.leaderLine.dotRadius, lineWidth * 1.25);
    var outlineExtra = Math.max(2, lineWidth * config.leaderLine.outlineExtraRatio);

    buttons.forEach(function (item, i) {
      var btnRect = item.el.getBoundingClientRect();
      // 接続点: キャンバス上の割合位置 → シーン内座標
      // スマホでは左右の余白を切り取って表示するため、その分を換算する
      var cropX = mobileQuery.matches ? config.layout.mobileCropX : 0;
      var cropW = mobileQuery.matches ? config.layout.mobileCropWidth : canvas.width;
      var tx = artRect.left - sceneRect.left +
        (item.menu.target.x * canvas.width - cropX) / cropW * artRect.width;
      var ty = artRect.top - sceneRect.top + item.menu.target.y * artRect.height;
      var relBtn = {
        left: btnRect.left - sceneRect.left,
        top: btnRect.top - sceneRect.top,
        width: btnRect.width,
        height: btnRect.height
      };
      var anchor = edgePoint(relBtn, tx, ty);
      // ボタンは楕円形で矩形の角が透明なため、線の端をボタン中心寄りまで
      // 伸ばしてボタンの下に潜らせる（隙間なくくっついて見える）
      var btnCx = relBtn.left + relBtn.width / 2;
      var btnCy = relBtn.top + relBtn.height / 2;
      var startX = btnCx + (anchor.x - btnCx) * 0.45;
      var startY = btnCy + (anchor.y - btnCy) * 0.45;

      var els = leaderEls[i];
      var d = wobblyPath(startX, startY, tx, ty, i);
      els.outline.setAttribute("d", d);
      els.outline.setAttribute("stroke-width", lineWidth + outlineExtra);
      els.outlineDot.setAttribute("cx", tx);
      els.outlineDot.setAttribute("cy", ty);
      els.outlineDot.setAttribute("r", dotRadius + outlineExtra / 2);
      els.line.setAttribute("d", d);
      els.line.setAttribute("stroke-width", lineWidth);
      els.dot.setAttribute("cx", tx);
      els.dot.setAttribute("cy", ty);
      els.dot.setAttribute("r", dotRadius);
    });
  }

  drawLeaders();
  window.addEventListener("resize", drawLeaders);
  window.addEventListener("orientationchange", drawLeaders);
  if (window.ResizeObserver) {
    new ResizeObserver(drawLeaders).observe(scene);
  }

  // ---- 虫眼鏡の中身（イラストのレイヤーを複製） ----
  var magnifierEl = document.getElementById("magnifier");
  var magnifierInner = document.getElementById("magnifier-inner");
  [
    { src: config.images.backgroundDay, className: "layer layer-background" },
    { className: "layer layer-weather", hidden: true },
    { src: config.images.base, kind: "base" },
    { src: config.images.motionA, motion: "a" },
    { src: config.images.motionB, motion: "b", hidden: true },
    { src: config.images.light, className: "layer layer-light" },
    { src: config.images.clockHand, className: "layer layer-clock-hand" }
  ].forEach(function (layer) {
    var img = document.createElement("img");
    img.className = layer.className || "layer";
    img.alt = "";
    if (layer.src) img.src = "images/" + layer.src;
    if (layer.kind) img.setAttribute("data-kind", layer.kind);
    if (layer.motion) img.setAttribute("data-motion", layer.motion);
    if (layer.hidden) img.hidden = true;
    magnifierInner.appendChild(img);
  });
  // ---- 人物の2コマアニメーション ----
  // 補間・フェードなしでA/Bを交互に表示する。虫眼鏡の中も同期する。
  var motionFrame = "a";
  function setMotionFrame(frame) {
    motionFrame = frame;
    document.querySelectorAll("[data-motion]").forEach(function (el) {
      el.hidden = el.getAttribute("data-motion") !== frame;
    });
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reduceMotion.matches) {
    setInterval(function () {
      if (document.hidden) return;
      setMotionFrame(motionFrame === "a" ? "b" : "a");
    }, config.animation.motionIntervalMs);
  }

  // ---- 時間帯（愛知県豊橋市の時刻に連動） ----
  // 開発用確認: URLに ?period=morning|day|evening|night または ?hour=0〜23
  // を付けると、その時間帯・時刻で表示できる（公開画面には何も出ない）
  var devParams = new URLSearchParams(window.location.search);

  function toyohashiHour() {
    var devHour = devParams.get("hour");
    if (devHour !== null && devHour !== "") {
      var h = parseInt(devHour, 10);
      if (!isNaN(h)) return ((h % 24) + 24) % 24;
    }
    try {
      var parts = new Intl.DateTimeFormat("ja-JP", {
        timeZone: "Asia/Tokyo", hour: "numeric", hourCycle: "h23"
      }).formatToParts(new Date());
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === "hour") return parseInt(parts[i].value, 10) % 24;
      }
    } catch (e) { /* 古いブラウザでは端末の時刻を使う */ }
    return new Date().getHours();
  }

  function periodForHour(hour) {
    var t = config.timeOfDay;
    if (hour >= t.nightStart || hour < t.morningStart) return "night";
    if (hour >= t.eveningStart) return "evening";
    if (hour >= t.dayStart) return "day";
    return "morning";
  }

  // 現在の時間帯と天候（背景はこの組み合わせで決まる）
  var currentPeriod = "day";
  var currentWeather = "sunny"; // sunny / cloudy / rain / snow
  var weatherFrame = "a";

  function applyBackground() {
    var period = currentPeriod;
    var weather = currentWeather;
    var bgSrc = null;   // 背景素材（nullなら色だけ）
    var bgColor;
    if (period === "night") {
      bgColor = config.timeOfDay.colors.night;
    } else if (period === "evening") {
      if (weather === "sunny") {
        bgSrc = config.images.backSunset;
        bgColor = config.timeOfDay.colors.evening;
      } else {
        bgColor = config.weather.eveningCloudyColor;
      }
    } else if (weather === "sunny") {
      bgSrc = config.images.backgroundDay;
      bgColor = config.timeOfDay.colors[period];
    } else {
      bgSrc = config.images.backCloud;
      bgColor = "#8696a1"; // 曇り背景素材の色
    }
    document.querySelectorAll(".layer-background").forEach(function (el) {
      el.hidden = !bgSrc;
      if (bgSrc && el.getAttribute("src") !== "images/" + bgSrc) {
        el.src = "images/" + bgSrc;
      }
    });
    scene.style.backgroundColor = bgColor;
    document.body.style.backgroundColor = bgColor;

    // 雨・雪の2コマ（アトリエの背後に表示。窓からも見える）
    var weatherSrc = null;
    if (weather === "rain") {
      weatherSrc = weatherFrame === "a" ? config.images.rainA : config.images.rainB;
    } else if (weather === "snow") {
      weatherSrc = weatherFrame === "a" ? config.images.snowA : config.images.snowB;
    }
    document.querySelectorAll(".layer-weather").forEach(function (el) {
      el.hidden = !weatherSrc;
      if (weatherSrc && el.getAttribute("src") !== "images/" + weatherSrc) {
        el.src = "images/" + weatherSrc;
      }
    });
    scene.dataset.weather = weather;
  }

  // ---- 天候（気象庁の公開データ、愛知県東部） ----
  // 開発用確認: URLに ?weather=sunny|cloudy|rain|snow を付けると固定できる
  function weatherFromCode(code) {
    var head = String(code || "").charAt(0);
    if (head === "2") return "cloudy";
    if (head === "3") return "rain";
    if (head === "4") return "snow";
    return "sunny";
  }

  function setWeather(weather) {
    if (["sunny", "cloudy", "rain", "snow"].indexOf(weather) < 0) return;
    currentWeather = weather;
    applyBackground();
  }

  function fetchWeather() {
    var devWeather = devParams.get("weather");
    if (devWeather) {
      setWeather(devWeather);
      return;
    }
    // 1時間以内のキャッシュがあれば通信しない
    try {
      var cached = JSON.parse(localStorage.getItem("atelier-weather") || "null");
      if (cached && Date.now() - cached.fetchedAt < config.weather.cacheMs &&
          (!cached.validUntil || Date.now() < cached.validUntil)) {
        setWeather(cached.weather);
        return;
      }
    } catch (e) { /* キャッシュが使えなくても続行 */ }
    fetch(config.weather.apiUrl)
      .then(function (res) {
        if (!res.ok) throw new Error("weather fetch failed");
        return res.json();
      })
      .then(function (data) {
        var series = data[0].timeSeries[0];
        var areas = series.areas;
        var area = areas.filter(function (a) {
          return a.area.code === config.weather.areaCode;
        })[0] || areas[0];
        // timeDefines は各予報の開始時刻。現在時刻を含む期間の予報を選ぶ
        // （深夜に前日夕方の予報を拾わないため）
        var now = Date.now();
        var index = 0;
        (series.timeDefines || []).forEach(function (t, i) {
          if (now >= Date.parse(t)) index = i;
        });
        if (index >= area.weatherCodes.length) index = area.weatherCodes.length - 1;
        var weather = weatherFromCode(area.weatherCodes[index]);
        var validUntil = series.timeDefines && series.timeDefines[index + 1]
          ? Date.parse(series.timeDefines[index + 1]) : null;
        setWeather(weather);
        try {
          localStorage.setItem("atelier-weather", JSON.stringify({
            weather: weather, fetchedAt: Date.now(), validUntil: validUntil
          }));
        } catch (e) { /* 保存できなくても表示は続行 */ }
      })
      .catch(function () {
        // 取得に失敗してもイラスト等はそのまま表示する（晴れ扱い）
      });
  }

  function applyTimeOfDay() {
    var hour = toyohashiHour();
    var period = devParams.get("period") || periodForHour(hour);
    if (["morning", "day", "evening", "night"].indexOf(period) < 0) {
      period = periodForHour(hour);
    }
    scene.dataset.period = period;
    scene.dataset.night = period === "night" ? "true" : "false";

    currentPeriod = period;
    applyBackground();
    // 引出線のフチは時間帯によらず昼と同じ色（config.leaderLine.outlineColor）

    // 時計の短針: 切り抜き素材は3時位置なので、1時間ごとに30度回す
    // （長針は基本イラストに12時位置で固定）
    var angle = (hour % 12) * 30 - 90;
    scene.style.setProperty("--clock-angle", angle + "deg");
  }
  applyTimeOfDay();
  setInterval(applyTimeOfDay, 60 * 1000);
  fetchWeather();
  setInterval(fetchWeather, config.weather.updateIntervalMs);

  // 雨・雪の2コマ切り替え
  if (!reduceMotion.matches) {
    setInterval(function () {
      if (document.hidden) return;
      if (currentWeather !== "rain" && currentWeather !== "snow") return;
      weatherFrame = weatherFrame === "a" ? "b" : "a";
      applyBackground();
    }, config.weather.animationIntervalMs);
  }

  // ---- 虫眼鏡 ----
  var magnifierOn = config.magnifier.defaultOn !== false;
  var magnifierToggle = document.getElementById("magnifier-toggle");
  function updateMagnifierToggle() {
    magnifierToggle.setAttribute("aria-pressed", magnifierOn ? "true" : "false");
    magnifierToggle.textContent = magnifierOn ? "虫眼鏡 ON" : "虫眼鏡 OFF";
    if (!magnifierOn) hideMagnifier();
  }
  magnifierToggle.addEventListener("click", function () {
    magnifierOn = !magnifierOn;
    updateMagnifierToggle();
  });
  updateMagnifierToggle();

  function lensSize() {
    var sceneWidth = scene.getBoundingClientRect().width;
    return Math.min(
      config.magnifier.maxSize,
      Math.max(config.magnifier.minSize, sceneWidth * config.magnifier.sizeRatio)
    );
  }

  // レンズ中心をシーン内座標(cx, cy)に置き、中身を正確に対応させる
  function showMagnifier(cx, cy) {
    if (!magnifierOn) return;
    var sceneRect = scene.getBoundingClientRect();
    var artRect = art.getBoundingClientRect();
    var size = lensSize();
    var radius = size / 2;
    var zoom = config.magnifier.zoom;

    // レンズがシーンからはみ出さないよう中心を制限
    cx = Math.max(radius, Math.min(sceneRect.width - radius, cx));
    cy = Math.max(radius, Math.min(sceneRect.height - radius, cy));

    magnifierEl.hidden = false;
    magnifierEl.style.width = size + "px";
    magnifierEl.style.height = size + "px";
    magnifierEl.style.left = (cx - radius) + "px";
    magnifierEl.style.top = (cy - radius) + "px";

    // 中身はイラスト表示範囲をzoom倍したもの。レンズ中心の点が
    // 元のイラストの同じ点と一致するようずらす
    magnifierInner.style.width = (artRect.width * zoom) + "px";
    magnifierInner.style.height = (artRect.height * zoom) + "px";
    magnifierInner.style.left =
      (-((cx - (artRect.left - sceneRect.left)) * zoom - radius)) + "px";
    magnifierInner.style.top =
      (-((cy - (artRect.top - sceneRect.top)) * zoom - radius)) + "px";
  }

  function hideMagnifier() {
    magnifierEl.hidden = true;
  }

  function pointInArt(clientX, clientY) {
    var artRect = art.getBoundingClientRect();
    return clientX >= artRect.left && clientX <= artRect.right &&
           clientY >= artRect.top && clientY <= artRect.bottom;
  }

  // パソコン: マウス（ペン）移動でレンズがついてくる。ボタン上では隠す
  scene.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    if (e.target.closest && e.target.closest(".menu-btn")) {
      hideMagnifier();
      return;
    }
    if (!pointInArt(e.clientX, e.clientY)) {
      hideMagnifier();
      return;
    }
    var sceneRect = scene.getBoundingClientRect();
    showMagnifier(e.clientX - sceneRect.left, e.clientY - sceneRect.top);
  });
  scene.addEventListener("pointerleave", hideMagnifier);

  // スマホ・タブレット: イラストを少し長押しするとレンズが出て、
  // 指の上側に表示される。すぐ動かした場合は通常のスクロールになる。
  var touchState = null;
  art.addEventListener("touchstart", function (e) {
    if (!magnifierOn || e.touches.length !== 1) return;
    var t = e.touches[0];
    touchState = { x: t.clientX, y: t.clientY, active: false, timer: null };
    touchState.timer = setTimeout(function () {
      if (!touchState) return;
      touchState.active = true;
      updateTouchMagnifier(touchState.x, touchState.y);
    }, config.magnifier.longPressMs);
  }, { passive: true });

  art.addEventListener("touchmove", function (e) {
    if (!touchState || e.touches.length !== 1) return;
    var t = e.touches[0];
    if (!touchState.active) {
      // 長押し前に大きく動いたらスクロールとして扱う
      if (Math.hypot(t.clientX - touchState.x, t.clientY - touchState.y) > 12) {
        clearTimeout(touchState.timer);
        touchState = null;
      }
      return;
    }
    e.preventDefault();
    touchState.x = t.clientX;
    touchState.y = t.clientY;
    updateTouchMagnifier(t.clientX, t.clientY);
  }, { passive: false });

  function endTouch() {
    if (touchState) clearTimeout(touchState.timer);
    touchState = null;
    hideMagnifier();
  }
  art.addEventListener("touchend", endTouch);
  art.addEventListener("touchcancel", endTouch);

  function updateTouchMagnifier(clientX, clientY) {
    var sceneRect = scene.getBoundingClientRect();
    var radius = lensSize() / 2;
    // レンズの下端が指先より上に来るよう、中心を指より上へずらす
    var cy = clientY - sceneRect.top - radius - config.magnifier.touchOffsetGap;
    showMagnifier(clientX - sceneRect.left, cy);
  }
})();
