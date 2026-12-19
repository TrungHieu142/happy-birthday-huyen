(() => {
  "use strict";

  const C = window.BIRTHDAY_CONFIG || {};
  const name = C.name || "em";
  const age = Number(C.age) || 1;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s) => document.querySelector(s);
  const fill = (s) => String(s ?? "")
    .replaceAll("{name}", name)
    .replaceAll("{age}", age)
    .replaceAll("{birthday}", C.birthday || "")
    .replaceAll("{sender}", C.sender || "");
  // Lấy chữ theo đường dẫn, ví dụ T("cake.title")
  const T = (path) => fill(path.split(".").reduce((o, k) => (o == null ? o : o[k]), C));

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-in");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-in"), 2600);
  }

  /* ---------- Confetti (tối đa 2 lần) ---------- */
  let confettiCount = 0;
  function burst() {
    if (reduceMotion || confettiCount >= 2 || typeof window.confetti !== "function") return;
    confettiCount++;
    const colors = ["#E0567A", "#F4C95D", "#B79CED", "#FFD6E0", "#ffffff"];
    window.confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 }, colors, scalar: 0.9 });
    setTimeout(() => window.confetti({ particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors }), 200);
    setTimeout(() => window.confetti({ particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors }), 350);
  }

  /* ---------- Nội dung từ config ---------- */
  document.title = T("pageTitle");
  document.querySelectorAll("[data-name]").forEach((el) => (el.textContent = name));
  document.querySelectorAll("[data-text]").forEach((el) => (el.textContent = T(el.dataset.text)));
  $("#ribbonText").textContent = T("greeting.ribbon");
  $("#ribbonSvg").setAttribute("aria-label", T("greeting.ribbon"));
  $("#paperSign").textContent = T("letter.signature");
  $("#endingSign").textContent = T("ending.signature");
  $("#wishesTitle").textContent = T("wishesTitle");
  $("#giftBtn").setAttribute("aria-label", T("gift.hint"));
  $("#envelope").setAttribute("aria-label", T("letter.hint"));

  // Nhãn tuổi: chèn ô số đếm vào chỗ {age}
  const chip = $("#ageChip");
  const ageTpl = String(C.greeting?.ageChip ?? "🎂 Tròn {age} tuổi").split("{age}");
  ageTpl.forEach((part, i) => {
    chip.append(fill(part));
    if (i < ageTpl.length - 1) {
      const n = document.createElement("span");
      n.className = "age-number";
      n.textContent = "0";
      if (!$("#ageNumber")) n.id = "ageNumber";
      chip.append(n);
    }
  });

  // Tiêu đề tách từng chữ để hiện dần
  const headline = $("#headline");
  const titleText = T("greeting.title");
  headline.setAttribute("aria-label", `${titleText} ${name}!`);
  function splitWords(el, text, startDelay) {
    let i = 0;
    text.split(" ").forEach((w) => {
      const s = document.createElement("span");
      s.className = "word";
      s.textContent = w;
      s.style.transitionDelay = `${startDelay + i++ * 120}ms`;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
    });
    return startDelay + i * 120;
  }
  const d = splitWords($("#headlineTop"), titleText, 0);
  // Tên dài (vd "Khánh Huyền") thì thu nhỏ chữ cho nằm gọn một dòng
  if (name.length > 7) document.querySelectorAll(".headline-name, .gift-name").forEach((n) => n.classList.add("is-long"));
  splitWords($("#headlineName"), `${name}!`, d + 100);

  /* ---------- Họa tiết nền ---------- */
  if (!reduceMotion) {
    const glyphs = ["✦", "♥", "✧", "★", "♡"];
    const decor = $("#bgDecor");
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      s.textContent = glyphs[i % glyphs.length];
      s.style.left = `${Math.random() * 100}%`;
      s.style.fontSize = `${12 + Math.random() * 16}px`;
      s.style.color = i % 2 ? "#E0567A" : "#6E8FD9";
      s.style.animationDuration = `${18 + Math.random() * 16}s`;
      s.style.animationDelay = `${-Math.random() * 30}s`;
      decor.appendChild(s);
    }
  }

  /* ---------- Loader ---------- */
  const hideLoader = () => $("#loader").classList.add("is-done");
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : null, new Promise((r) => window.addEventListener("load", r))]),
    new Promise((r) => setTimeout(r, 3000)),
  ]).then(hideLoader);

  /* ---------- Nhạc ---------- */
  const audio = $("#bgm");
  const musicBtn = $("#musicBtn");
  let musicAvailable = false;
  if (C.music) {
    audio.addEventListener("loadedmetadata", () => { musicAvailable = true; });
    audio.addEventListener("error", () => { musicAvailable = false; musicBtn.hidden = true; });
    audio.src = C.music;
  }
  function setMusicUI(playing) {
    musicBtn.classList.toggle("is-playing", playing);
    musicBtn.classList.toggle("is-muted", !playing);
    musicBtn.setAttribute("aria-label", playing ? "Tắt nhạc" : "Bật nhạc");
  }
  function playMusic() {
    if (!musicAvailable) return;
    audio.volume = 0.6;
    audio.play().then(() => { musicBtn.hidden = false; setMusicUI(true); }).catch(() => {});
  }
  musicBtn.addEventListener("click", () => {
    // Khi bài hát YouTube đã bắt đầu, nút nhạc điều khiển bài hát đó
    if (songStarted && !songDone && yt && ytReady) {
      if (songPlaying) yt.pauseVideo(); else yt.playVideo();
      return;
    }
    if (audio.paused) audio.play().then(() => setMusicUI(true)).catch(() => {});
    else { audio.pause(); setMusicUI(false); }
  });

  /* ---------- Bài hát YouTube khi thổi nến ---------- */
  // Phát ẩn (không hiện khung video), tự nhỏ dần rồi tắt sau `duration` giây.
  const song = C.song || {};
  const songStart = Number(song.start) || 0;
  const songLength = Number(song.duration) || 30;
  let yt = null, ytReady = false, songStarted = false, songPlaying = false, songDone = false, songTimer = null;
  if (song.youtubeId) {
    window.onYouTubeIframeAPIReady = () => {
      yt = new window.YT.Player("ytPlayer", {
        width: 200, height: 113, videoId: song.youtubeId,
        playerVars: { playsinline: 1, rel: 0, start: songStart, controls: 0, disablekb: 1 },
        events: {
          onReady: () => { ytReady = true; if (songStarted && !songDone) yt.playVideo(); },
          onStateChange: (e) => {
            songPlaying = e.data === window.YT.PlayerState.PLAYING;
            if (songStarted && !songDone) setMusicUI(songPlaying);
          },
          onError: () => { songDone = true; musicBtn.hidden = true; },
        },
      });
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }
  function startSong() {
    if (!song.youtubeId || songStarted) return;
    songStarted = true;
    audio.pause();
    musicBtn.hidden = false;
    if (ytReady) { yt.setVolume(100); yt.playVideo(); }
    // Theo dõi thời gian phát thật (không tính lúc tạm dừng)
    songTimer = setInterval(() => {
      if (!ytReady || songDone) return;
      const played = yt.getCurrentTime() - songStart;
      if (played >= songLength - 3) {
        const left = Math.max(0, songLength - played);
        yt.setVolume(Math.round((left / 3) * 100));   // nhỏ dần trong 3 giây cuối
      }
      if (played >= songLength) stopSong();
    }, 250);
  }
  function stopSong() {
    songDone = true;
    clearInterval(songTimer);
    if (yt && ytReady) yt.stopVideo();
    musicBtn.hidden = true;
  }

  /* ---------- Chương 1: mở quà ---------- */
  const giftBtn = $("#giftBtn");
  let opened = false;
  giftBtn.addEventListener("click", () => {
    if (opened) return;
    opened = true;
    playMusic();
    // Nhịp 1: hộp rung lắc dồn dập; nhịp 2: nắp bật tung, ánh sáng toả ra
    giftBtn.classList.add("is-opening");
    const shake = reduceMotion ? 0 : 750;
    setTimeout(() => {
      giftBtn.classList.remove("is-opening");
      giftBtn.classList.add("is-open");
      $("#giftHint").textContent = T("gift.opened");
      burst();
    }, shake);
    setTimeout(() => {
      document.body.classList.remove("locked");
      $("#greeting").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }, reduceMotion ? 200 : shake + 1700);
  });

  /* ---------- Hiện dần khi cuộn tới ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

  // Đếm tuổi khi tới chương 2
  let counted = false;
  new IntersectionObserver((entries, obs) => {
    if (!entries[0].isIntersecting || counted) return;
    counted = true;
    obs.disconnect();
    headline.classList.add("is-in");
    const el = $("#ageNumber");
    if (reduceMotion) { el.textContent = age; return; }
    const start = performance.now(), dur = 1400;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(age * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, { threshold: 0.4 }).observe($("#greeting"));

  /* ---------- Thanh tiến trình ---------- */
  const chapters = ["gift", "greeting", "cake", "memories", "letter"];
  const progBtns = [...document.querySelectorAll("#progress button")];
  progBtns.forEach((b) => b.addEventListener("click", () => {
    if (!opened) return;
    $("#" + b.dataset.target).scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }));
  const progObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const idx = chapters.indexOf(e.target.id);
      progBtns.forEach((b, i) => {
        b.classList.toggle("is-active", i === idx);
        b.classList.toggle("is-done", i < idx);
        if (i === idx) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  chapters.forEach((id) => progObs.observe(document.getElementById(id)));

  /* ---------- Chương 3: bánh kem ---------- */
  const svg = $("#cakeSvg");
  const NS = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  function drawCake() {
    const defs = el("defs", {}, svg);
    const grad = (type, id, attrs, stops) => {
      const g = el(type, { id, ...attrs }, defs);
      stops.forEach(([o, c, op = 1]) => el("stop", { offset: o, "stop-color": c, "stop-opacity": op }, g));
    };
    const H = { x1: 0, y1: 0, x2: 1, y2: 0 }, V = { x1: 0, y1: 0, x2: 0, y2: 1 };
    grad("linearGradient", "ckPink", H, [[0, "#E98AA6"], [.2, "#FFC2D3"], [.45, "#F9A9BF"], [1, "#D9708F"]]);
    grad("linearGradient", "ckLav", H, [[0, "#A98DDC"], [.2, "#DCCBFA"], [.45, "#C6AEF0"], [1, "#9478CC"]]);
    grad("linearGradient", "ckCream", V, [[0, "#FFFFFF"], [1, "#FFEFE6"]]);
    grad("linearGradient", "ckDrip", V, [[0, "#FFE3EC"], [1, "#FFC4D6"]]);
    grad("linearGradient", "ckPlate", V, [[0, "#FFFFFF"], [1, "#E9DDE6"]]);
    grad("linearGradient", "ckNum", V, [[0, "#FFF1C4"], [.5, "#FFD36E"], [1, "#F2A93B"]]);
    grad("linearGradient", "ckStick", H, [[0, "#F7B6C8"], [.4, "#FFF"], [1, "#E58AA5"]]);
    grad("radialGradient", "flOuter", { cx: .5, cy: .8, r: .7 }, [[0, "#FFE27A"], [.6, "#FFAA3C"], [1, "#FF6A2B", .85]]);
    grad("radialGradient", "flInner", { cx: .5, cy: .75, r: .7 }, [[0, "#FFFFFF"], [.5, "#FFF6C8"], [1, "#FFD86A"]]);
    grad("radialGradient", "flGlow", {}, [[0, "#FFD36E", .6], [.5, "#FFD36E", .18], [1, "#FFD36E", 0]]);
    grad("radialGradient", "berry", { cx: .35, cy: .3, r: .8 }, [[0, "#FF8A9E"], [.6, "#E5304F"], [1, "#B0173A"]]);
    const stripes = el("pattern", { id: "ckStripes", width: 12, height: 12, patternUnits: "userSpaceOnUse", patternTransform: "rotate(35)" }, defs);
    el("rect", { width: 5, height: 12, fill: "#FF7FA2", opacity: ".55" }, stripes);

    // Đế bánh
    el("ellipse", { cx: 160, cy: 268, rx: 128, ry: 8, fill: "#C2385F", opacity: ".14" }, svg);
    el("ellipse", { cx: 160, cy: 256, rx: 140, ry: 16, fill: "#E2D2DD" }, svg);
    el("ellipse", { cx: 160, cy: 252, rx: 140, ry: 15, fill: "url(#ckPlate)" }, svg);

    // Tầng dưới: thân hình trụ có đổ bóng hai bên
    el("path", { d: "M44 178 V244 A116 12 0 0 0 276 244 V178 Z", fill: "url(#ckPink)" }, svg);
    el("path", { d: "M44 214 A116 12 0 0 0 276 214 V222 A116 12 0 0 1 44 222 Z", fill: "#FFF5EE", opacity: ".85" }, svg);
    // kem phủ chảy xuống
    el("path", { d: "M44 178 A116 13 0 0 0 276 178 V190 q-6 10-12 0 q-4 20-14 0 q-8 8-14 2 q-6 24-16 0 q-8 10-16 2 q-6 18-14 0 q-8 10-16 0 q-6 22-16 2 q-8 8-14 0 q-6 14-14 0 q-8 12-16 0 q-6 20-14 0 q-8 8-14 0 q-6 16-16 0 q-6 10-12 0 Z", fill: "url(#ckCream)" }, svg);
    el("ellipse", { cx: 160, cy: 178, rx: 116, ry: 13, fill: "#FFFDFB" }, svg);
    // rắc cốm
    [[64, 232, "#8D5BD6", 20], [92, 240, "#F4C95D", -30], [126, 234, "#5BB6D6", 40], [196, 240, "#8D5BD6", -20], [232, 232, "#F4C95D", 30], [258, 226, "#5BB6D6", -40], [150, 246, "#E0567A", 10], [210, 210, "#5BB6D6", 60], [74, 206, "#E0567A", -50]]
      .forEach(([x, y, c, r]) => el("rect", { x: x - 4, y: y - 1.5, width: 8, height: 3, rx: 1.5, fill: c, transform: `rotate(${r} ${x} ${y})` }, svg));

    // Tầng trên
    el("path", { d: "M86 114 V172 A74 9 0 0 0 234 172 V114 Z", fill: "url(#ckLav)" }, svg);
    el("path", { d: "M86 114 A74 10 0 0 0 234 114 V124 q-6 8-10 0 q-4 16-12 0 q-6 6-10 0 q-6 18-14 0 q-6 8-12 0 q-4 14-12 0 q-6 8-12 0 q-6 20-14 2 q-6 6-12 0 q-4 12-12 0 q-6 8-10 0 q-6 14-12 0 q-4 6-8 0 Z", fill: "url(#ckDrip)" }, svg);
    el("ellipse", { cx: 160, cy: 114, rx: 74, ry: 10, fill: "#FFF0F5" }, svg);
    el("path", { d: "M96 128 q2 24 0 38", stroke: "#fff", "stroke-width": 4, "stroke-linecap": "round", fill: "none", opacity: ".45" }, svg);
    el("path", { d: "M54 196 q2 26 0 44", stroke: "#fff", "stroke-width": 5, "stroke-linecap": "round", fill: "none", opacity: ".4" }, svg);

    // Hoa kem + dâu quanh mép tầng dưới
    const rosette = (x, y, s = 1) => {
      el("circle", { cx: x, cy: y, r: 9 * s, fill: "#FFF7F2" }, svg);
      el("path", { d: `M${x - 6 * s} ${y} a6 6 0 1 1 6 6 a4 4 0 1 1 -4 -4`, stroke: "#F0D5DC", "stroke-width": 1.6, fill: "none" }, svg);
    };
    const berry = (x, y) => {
      el("path", { d: `M${x} ${y + 9} C ${x - 9} ${y + 2}, ${x - 8} ${y - 7}, ${x} ${y - 6} C ${x + 8} ${y - 7}, ${x + 9} ${y + 2}, ${x} ${y + 9} Z`, fill: "url(#berry)" }, svg);
      el("path", { d: `M${x - 5} ${y - 6} l3 -4 l2 3 l2 -4 l2 4 l3 -2 l-2 4 Z`, fill: "#4CAF6A" }, svg);
      [[-3, 0], [2, -2], [0, 4], [3, 3]].forEach(([dx, dy]) => el("circle", { cx: x + dx, cy: y + dy, r: .9, fill: "#FFE7A0" }, svg));
    };
    [[60, 182], [84, 187], [108, 190], [134, 191], [186, 191], [212, 190], [236, 187], [260, 182]].forEach(([x, y], i) => (i % 2 ? berry(x, y - 4) : rosette(x, y, .9)));
    [[100, 117], [120, 121], [200, 121], [220, 117]].forEach(([x, y], i) => (i % 2 ? rosette(x, y, .7) : berry(x, y - 3)));

    // Nến
    const digits = age >= 10 ? String(age).split("") : null;
    const n = digits ? digits.length : age;
    const span = digits ? 62 * (n - 1) : Math.min(120, (n - 1) * 20);
    const startX = 160 - span / 2;
    const step = n > 1 ? span / (n - 1) : 0;
    const candles = [];
    for (let i = 0; i < n; i++) {
      const x = startX + i * step;
      const g = el("g", { class: "candle", tabindex: 0, role: "button", "aria-label": `Ngọn nến ${i + 1}` }, svg);
      let topY;
      if (digits) {
        const font = { x, y: 122, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 900, "font-size": 72 };
        const clip = el("clipPath", { id: `numClip${i}` }, defs);
        el("text", font, clip).textContent = digits[i];
        el("text", { ...font, fill: "url(#ckNum)", stroke: "#E39A35", "stroke-width": 1.2, "paint-order": "stroke" }, g).textContent = digits[i];
        el("rect", { x: x - 40, y: 50, width: 80, height: 80, fill: "url(#ckStripes)", "clip-path": `url(#numClip${i})` }, g);
        el("text", { ...font, x: x - 1.5, y: 120.5, fill: "none", stroke: "#fff", "stroke-width": 1, opacity: ".55" }, g).textContent = digits[i];
        topY = 64;
        el("rect", { x: x - 1.2, y: topY, width: 2.4, height: 8, rx: 1, fill: "#3D2C3E" }, g);
      } else {
        el("rect", { x: x - 5, y: 74, width: 10, height: 42, rx: 3, fill: "url(#ckStick)" }, g);
        for (let k = 0; k < 4; k++) el("path", { d: `M${x - 5} ${80 + k * 10} l10 -5 v4 l-10 5 Z`, fill: "#E0567A", opacity: ".7" }, g);
        topY = 66;
        el("rect", { x: x - 1, y: topY, width: 2, height: 8, rx: 1, fill: "#3D2C3E" }, g);
      }
      el("circle", { class: "flame-glow", cx: x, cy: topY - 12, r: 26, fill: "url(#flGlow)" }, g);
      const f = el("g", { class: "flame-wrap" }, g);
      el("path", { d: `M${x} ${topY - 30} C ${x + 3} ${topY - 22}, ${x + 9} ${topY - 14}, ${x + 8} ${topY - 6} C ${x + 7} ${topY + 1}, ${x - 7} ${topY + 1}, ${x - 8} ${topY - 6} C ${x - 9} ${topY - 14}, ${x - 3} ${topY - 22}, ${x} ${topY - 30} Z`, fill: "url(#flOuter)" }, f);
      el("path", { d: `M${x} ${topY - 20} C ${x + 2} ${topY - 15}, ${x + 5} ${topY - 10}, ${x + 4.5} ${topY - 5} C ${x + 4} ${topY - 1}, ${x - 4} ${topY - 1}, ${x - 4.5} ${topY - 5} C ${x - 5} ${topY - 10}, ${x - 2} ${topY - 15}, ${x} ${topY - 20} Z`, fill: "url(#flInner)" }, f);
      el("ellipse", { cx: x, cy: topY - 1.5, rx: 3.2, ry: 2.2, fill: "#7FA8FF", opacity: ".55" }, f);
      el("circle", { class: "ember", cx: x, cy: topY, r: 1.8, fill: "#FF6A2B" }, g);
      el("path", { class: "smoke", d: `M${x} ${topY - 2} c -6 -8, 6 -14, 0 -22 s 6 -14, 0 -22`, stroke: "#BFB2BD", "stroke-width": 2.4, "stroke-linecap": "round", fill: "none" }, g);
      el("path", { class: "smoke smoke--2", d: `M${x + 1} ${topY - 4} c 5 -7, -5 -12, 1 -19 s -4 -12, 2 -18`, stroke: "#D4C9D2", "stroke-width": 1.6, "stroke-linecap": "round", fill: "none" }, g);
      // vùng chạm lớn (≥ 44px)
      el("rect", { class: "candle-hit", x: x - 24, y: topY - 38, width: 48, height: digits ? 96 : 84, rx: 12, fill: "transparent" }, g);
      candles.push(g);
    }
    return candles;
  }

  const candles = drawCake();
  let litCount = candles.length;
  function blowOut(c) {
    if (c.classList.contains("is-out")) return;
    c.classList.add("is-out");
    c.setAttribute("aria-label", "Nến đã tắt");
    litCount--;
    if (litCount === 0) onAllOut();
  }
  candles.forEach((c) => {
    c.addEventListener("click", () => blowOut(c));
    c.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); blowOut(c); } });
  });
  function blowAll() {
    candles.filter((c) => !c.classList.contains("is-out")).forEach((c, i) => setTimeout(() => blowOut(c), reduceMotion ? 0 : i * 140));
  }
  $("#blowBtn").addEventListener("click", () => { startSong(); blowAll(); });

  function onAllOut() {
    startSong();
    stopMic();
    $("#wishDone").textContent = T("cake.done");
    $("#wishDone").classList.add("is-in");
    $("#cakeSub").textContent = T("cake.afterSubtitle");
    $("#blowBtn").hidden = true;
    $("#micBtn").hidden = true;
    burst();
  }

  // Thổi bằng micro (tùy chọn – chỉ xin quyền khi bấm)
  let micStream, micCtx, micRaf;
  const micBtn = $("#micBtn");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) micBtn.hidden = true;
  micBtn.addEventListener("click", async () => {
    if (micStream) { stopMic(); return; }
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast(T("cake.micError"));
      return;
    }
    micBtn.textContent = T("cake.micListening");
    micCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = micCtx.createMediaStreamSource(micStream);
    const an = micCtx.createAnalyser();
    an.fftSize = 512;
    src.connect(an);
    const buf = new Uint8Array(an.fftSize);
    let loud = 0;
    const loop = () => {
      an.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) { const x = (v - 128) / 128; sum += x * x; }
      const rms = Math.sqrt(sum / buf.length);
      loud = rms > 0.18 ? loud + 1 : Math.max(0, loud - 1);
      if (loud > 6) {
        loud = 0;
        const next = candles.find((c) => !c.classList.contains("is-out"));
        if (next) blowOut(next);
      }
      if (micStream) micRaf = requestAnimationFrame(loop);
    };
    loop();
  });
  function stopMic() {
    if (!micStream) return;
    micStream.getTracks().forEach((t) => t.stop());
    micStream = null;
    cancelAnimationFrame(micRaf);
    if (micCtx) micCtx.close();
    micBtn.textContent = T("cake.micButton");
  }

  /* ---------- Chương 4: ảnh ---------- */
  const carousel = $("#carousel");
  const dotsWrap = $("#dots");
  const photos = Array.isArray(C.photos) ? C.photos : [];
  function photoNode(p, eager) {
    const box = document.createElement("div");
    box.className = "polaroid-photo";
    const fallback = () => {
      box.innerHTML = "";
      const f = document.createElement("div");
      f.className = "photo-fallback";
      f.textContent = p.emoji || "📷";
      f.setAttribute("aria-hidden", "true");
      box.appendChild(f);
    };
    if (p.src) {
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.caption || "Ảnh kỷ niệm";
      img.loading = eager ? "eager" : "lazy";
      img.decoding = "async";
      img.onerror = fallback;
      box.appendChild(img);
    } else fallback();
    return box;
  }
  photos.forEach((p, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--tilt", `${i % 2 ? 2.5 : -2.5}deg`);
    fig.setAttribute("role", "button");
    fig.tabIndex = 0;
    fig.setAttribute("aria-label", `Phóng to ảnh: ${p.caption || ""}`);
    fig.appendChild(photoNode(p));
    const cap = document.createElement("figcaption");
    cap.textContent = p.caption || "";
    fig.appendChild(cap);
    fig.addEventListener("click", () => openLightbox(p));
    fig.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(p); } });
    carousel.appendChild(fig);
    dotsWrap.appendChild(document.createElement("span"));
  });
  const dotEls = [...dotsWrap.children];
  if (dotEls[0]) dotEls[0].classList.add("is-active");
  const slideObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const i = [...carousel.children].indexOf(e.target);
      dotEls.forEach((d, j) => d.classList.toggle("is-active", i === j));
    });
  }, { root: carousel, threshold: 0.6 });
  [...carousel.children].forEach((c) => slideObs.observe(c));

  const lightbox = $("#lightbox");
  function openLightbox(p) {
    const fig = $("#lightboxFigure");
    fig.innerHTML = "";
    fig.appendChild(photoNode(p, true));
    const cap = document.createElement("figcaption");
    cap.textContent = p.caption || "";
    fig.appendChild(cap);
    if (typeof lightbox.showModal === "function") lightbox.showModal();
  }
  $("#lightboxClose").addEventListener("click", () => lightbox.close());
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) lightbox.close(); });

  /* ---------- Chương 5: thư ---------- */
  const envelope = $("#envelope");
  const paper = $("#paper");
  const body = $("#paperBody");
  const letterText = T("letter.body");
  let typing = null, letterDone = false;

  envelope.addEventListener("click", () => {
    if (envelope.classList.contains("is-open")) return;
    envelope.classList.add("is-open");
    envelope.setAttribute("aria-label", "Thư đã mở");
    $("#envHint").hidden = true;
    setTimeout(() => {
      envelope.hidden = true;
      paper.hidden = false;
      paper.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (reduceMotion) finishLetter(); else typeLetter();
    }, reduceMotion ? 0 : 650);
  });

  function typeLetter() {
    let i = 0;
    const caret = document.createElement("span");
    caret.className = "caret";
    const textNode = document.createTextNode("");
    body.append(textNode, caret);
    const next = () => {
      if (i >= letterText.length) return finishLetter();
      const ch = letterText[i++];
      textNode.data += ch;
      const delay = ch === "\n" ? 260 : /[.,!?]/.test(ch) ? 180 : 28;
      typing = setTimeout(next, delay);
    };
    next();
  }
  function finishLetter() {
    if (letterDone) return;
    letterDone = true;
    clearTimeout(typing);
    body.textContent = letterText;
    body.setAttribute("aria-live", "off");
    $("#skipBtn").hidden = true;
    $("#paperSign").classList.add("is-in");
    showWishes();
  }
  $("#skipBtn").addEventListener("click", finishLetter);

  function showWishes() {
    const grid = $("#wishGrid");
    const list = Array.isArray(C.wishes) ? C.wishes : [];
    list.forEach((w, i) => {
      const card = document.createElement("button");
      card.className = "wish-card";
      card.setAttribute("aria-label", `${fill(w.front)}. ${T("flipHint")}`);
      card.innerHTML = `
        ${i === 0 ? '<span class="wish-hint" aria-hidden="true"></span>' : ""}
        <span class="wish-inner">
          <span class="wish-face wish-front"><span class="wish-icon" aria-hidden="true"></span><span class="wish-label"></span></span>
          <span class="wish-face wish-back"></span>
        </span>`;
      card.querySelector(".wish-icon").textContent = w.icon || "💖";
      card.querySelector(".wish-label").textContent = fill(w.front);
      if (i === 0) card.querySelector(".wish-hint").textContent = T("flipHint");
      card.querySelector(".wish-back").textContent = fill(w.back);
      card.addEventListener("click", () => {
        const f = card.classList.toggle("is-flipped");
        grid.classList.add("has-flipped");
        card.setAttribute("aria-label", f ? fill(w.back) : `${fill(w.front)}. ${T("flipHint")}`);
      });
      grid.appendChild(card);
    });
    $("#wishesBlock").hidden = false;
    const ending = $("#ending");
    ending.hidden = false;
    let launched = false;
    new IntersectionObserver((entries, obs) => {
      if (entries[0].isIntersecting && !launched) { launched = true; obs.disconnect(); launchBalloons(); }
    }, { threshold: 0.4 }).observe(ending);
  }

  function launchBalloons() {
    if (reduceMotion) return;
    const wrap = $("#balloons");
    const colors = ["#E0567A", "#F4C95D", "#B79CED", "#F7A6BB", "#8D5BD6", "#5BB6D6"];
    for (let i = 0; i < 16; i++) {
      const b = document.createElement("div");
      b.className = "balloon";
      const c = colors[i % colors.length];
      b.style.background = c;
      b.style.color = c;
      b.style.left = `${Math.random() * 92}%`;
      b.style.animationDuration = `${6 + Math.random() * 4}s`;
      b.style.animationDelay = `${Math.random() * 2.5}s`;
      b.style.transform = `scale(${0.7 + Math.random() * 0.5})`;
      b.appendChild(document.createElement("i"));
      wrap.appendChild(b);
      b.addEventListener("animationend", () => b.remove());
    }
  }

  /* ---------- Nút kết ---------- */
  $("#thanksBtn").addEventListener("click", async () => {
    const msg = T("ending.thankYouMessage");
    if (navigator.share) {
      try { await navigator.share({ text: msg }); return; } catch { /* người dùng đóng hộp chia sẻ */ }
    }
    try { await navigator.clipboard.writeText(msg); toast(T("ending.copiedToast")); }
    catch { toast(msg); }
    const link = C.ending?.contactLink; if (link) setTimeout(() => window.open(link, "_blank", "noopener"), 700);
  });

  $("#replayBtn").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "auto" });
    location.reload();
  });
})();
