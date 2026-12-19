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
    giftBtn.classList.add("is-open");
    $("#giftHint").textContent = T("gift.opened");
    playMusic();
    burst();
    setTimeout(() => {
      document.body.classList.remove("locked");
      $("#greeting").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }, reduceMotion ? 200 : 1100);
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
    const g1 = el("radialGradient", { id: "flameGrad", cx: "50%", cy: "70%", r: "60%" }, defs);
    el("stop", { offset: "0%", "stop-color": "#FFF7D6" }, g1);
    el("stop", { offset: "55%", "stop-color": "#F4C95D" }, g1);
    el("stop", { offset: "100%", "stop-color": "#F08A3C" }, g1);
    const g2 = el("radialGradient", { id: "glowGrad" }, defs);
    el("stop", { offset: "0%", "stop-color": "#F4C95D", "stop-opacity": ".55" }, g2);
    el("stop", { offset: "100%", "stop-color": "#F4C95D", "stop-opacity": "0" }, g2);

    // Đĩa
    el("ellipse", { cx: 160, cy: 262, rx: 150, ry: 14, fill: "#EADDE6" }, svg);
    el("ellipse", { cx: 160, cy: 258, rx: 140, ry: 12, fill: "#FFFFFF" }, svg);
    // Tầng dưới
    el("rect", { x: 40, y: 170, width: 240, height: 88, rx: 18, fill: "#F7A6BB" }, svg);
    el("rect", { x: 40, y: 222, width: 240, height: 10, fill: "#FFFDF9", opacity: ".7" }, svg);
    el("path", { d: "M40 188 q0-18 18-18 h204 q18 0 18 18 v6 q-10 14-20 0 q-10 16-22 0 q-12 18-24 0 q-12 14-24 0 q-12 18-24 0 q-12 14-24 0 q-12 18-24 0 q-12 14-24 0 q-12 16-22 0 q-10 14-22 0z", fill: "#FFFDF9" }, svg);
    // Tầng trên
    el("rect", { x: 76, y: 108, width: 168, height: 68, rx: 16, fill: "#C9B3F2" }, svg);
    el("path", { d: "M76 124 q0-16 16-16 h136 q16 0 16 16 v4 q-10 14-20 0 q-12 16-24 0 q-12 14-24 0 q-12 16-24 0 q-12 14-24 0 q-12 16-24 0 q-10 14-16 0z", fill: "#FFFDF9" }, svg);
    // Hạt trang trí
    const dots = [[70, 240, "#E0567A"], [110, 246, "#F4C95D"], [150, 238, "#B79CED"], [190, 246, "#E0567A"], [230, 240, "#F4C95D"], [262, 246, "#B79CED"], [100, 160, "#E0567A"], [160, 166, "#F4C95D"], [220, 160, "#E0567A"]];
    dots.forEach(([x, y, c]) => el("circle", { cx: x, cy: y, r: 4, fill: c }, svg));

    // Nến
    const digits = age > 10 ? String(age).split("") : null;
    const n = digits ? digits.length : age;
    const span = digits ? 70 : Math.min(140, n * 20);
    const startX = 160 - span / 2 + (n > 1 ? 0 : span / 2);
    const step = n > 1 ? span / (n - 1) : 0;
    const candles = [];
    for (let i = 0; i < n; i++) {
      const x = startX + i * step;
      const g = el("g", { class: "candle", tabindex: 0, role: "button", "aria-label": `Ngọn nến ${i + 1}` }, svg);
      let topY;
      if (digits) {
        const t = el("text", { x, y: 112, "text-anchor": "middle", "font-family": "Nunito, sans-serif", "font-weight": 800, "font-size": 64, fill: "#F4C95D", stroke: "#C2385F", "stroke-width": 3, "paint-order": "stroke" }, g);
        t.textContent = digits[i];
        el("rect", { x: x - 1, y: 54, width: 2, height: 10, fill: "#3D2C3E" }, g);
        topY = 54;
      } else {
        const colors = ["#E0567A", "#F4C95D", "#8D5BD6", "#5BB6D6"];
        el("rect", { x: x - 5, y: 74, width: 10, height: 38, rx: 3, fill: colors[i % colors.length] }, g);
        el("rect", { x: x - 5, y: 82, width: 10, height: 5, fill: "#fff", opacity: ".6" }, g);
        el("rect", { x: x - 5, y: 96, width: 10, height: 5, fill: "#fff", opacity: ".6" }, g);
        el("rect", { x: x - 1, y: 66, width: 2, height: 8, fill: "#3D2C3E" }, g);
        topY = 66;
      }
      el("circle", { class: "flame-glow", cx: x, cy: topY - 10, r: 22, fill: "url(#glowGrad)" }, g);
      el("path", { class: "flame", d: `M${x} ${topY - 26} C ${x + 8} ${topY - 14}, ${x + 7} ${topY - 2}, ${x} ${topY} C ${x - 7} ${topY - 2}, ${x - 8} ${topY - 14}, ${x} ${topY - 26} Z`, fill: "url(#flameGrad)" }, g);
      el("circle", { class: "smoke", cx: x, cy: topY - 8, r: 6, fill: "#B8A9B6" }, g);
      // vùng chạm lớn (≥ 44px)
      el("rect", { class: "candle-hit", x: x - 22, y: topY - 34, width: 44, height: 56, fill: "transparent" }, g);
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
