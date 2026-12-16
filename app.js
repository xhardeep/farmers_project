/* Farmers Project — lightweight PWA logic. No frameworks, no build step. */
(function () {
  "use strict";
  var CFG = window.FARMERS_CONFIG || {};
  var crop = localStorage.getItem("fp_crop") || "rice";
  var loc = CFG.defaultLocation || { name: "Punjab", lat: 30.9, lon: 75.85 };

  /* ---------- Crop calendar (Punjab: rice Kharif, wheat Rabi) ---------- */
  var CALENDAR = {
    rice: [
      ["ਮਈ–ਜੂਨ", "ਖੇਤ ਤਿਆਰ ਕਰੋ, ਪਨੀਰੀ (ਨਰਸਰੀ) ਬੀਜੋ।"],
      ["ਜੂਨ–ਜੁਲਾਈ", "ਪਨੀਰੀ ਲਾਓ। ਪਾਣੀ ਬਰਾਬਰ ਰੱਖੋ, ਵੱਧ ਪਾਣੀ ਨਾ ਖੜ੍ਹਾ ਕਰੋ।"],
      ["ਅਗਸਤ", "ਕੀੜੇ ਅਤੇ ਬਿਮਾਰੀ ਦੀ ਰੋਜ਼ ਜਾਂਚ ਕਰੋ — ਪੱਤੇ ਉਲਟਾ ਕੇ ਦੇਖੋ।"],
      ["ਸਤੰਬਰ", "ਦਾਣਾ ਭਰਨ ਦਾ ਸਮਾਂ। ਖੇਤ ਵਿੱਚ ਪਾਣੀ ਬਣਾਈ ਰੱਖੋ।"],
      ["ਅਕਤੂਬਰ–ਨਵੰਬਰ", "ਕਟਾਈ ਕਰੋ, ਦਾਣਾ ਸੁਕਾਓ, ਮੰਡੀ ਲਿਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਨਮੀ ਘਟਾਓ।"],
    ],
    wheat: [
      ["ਅਕਤੂਬਰ–ਨਵੰਬਰ", "ਸਹੀ ਸਮੇਂ ਬਿਜਾਈ ਕਰੋ — ਦੇਰ ਨਾਲ ਝਾੜ ਘਟਦਾ ਹੈ।"],
      ["ਦਸੰਬਰ", "ਪਹਿਲੀ ਸਿੰਚਾਈ ਅਤੇ ਖਾਦ ਦਾ ਧਿਆਨ ਰੱਖੋ।"],
      ["ਜਨਵਰੀ–ਫ਼ਰਵਰੀ", "ਨਦੀਨ ਕੱਢੋ, ਲੋੜ ਮੁਤਾਬਕ ਸਿੰਚਾਈ ਕਰੋ।"],
      ["ਮਾਰਚ", "ਆਖਰੀ ਸਿੰਚਾਈ, ਗਰਮ ਹਵਾ ਤੋਂ ਬਚਾਓ।"],
      ["ਅਪ੍ਰੈਲ–ਮਈ", "ਕਟਾਈ ਕਰੋ, ਦਾਣਾ ਸੁਕਾ ਕੇ ਸੰਭਾਲੋ / ਮੰਡੀ ਭੇਜੋ।"],
    ],
  };
  var MONTHS = {
    rice: [5, 6, 7, 8, 9, 10, 11],       // active months (1-indexed JS months +1)
    wheat: [10, 11, 12, 1, 2, 3, 4, 5],
  };

  /* ---------- Simple local symptom guide (safe, generic info) ---------- */
  var ADVICE = {
    yellow: {
      title: "ਪੱਤੇ ਪੀਲੇ — Yellow leaves",
      points: [
        "ਕਾਰਨ ਹੋ ਸਕਦਾ: ਖਾਦ ਦੀ ਕਮੀ (ਖਾਸ ਕਰਕੇ ਨਾਈਟ੍ਰੋਜਨ), ਪਾਣੀ ਦੀ ਘਾਟ/ਵੱਧ ਪਾਣੀ।",
        "ਸਿਰਫ਼ ਅੰਦਾਜ਼ੇ ਨਾਲ ਛਿੜਕਾਅ ਨਾ ਕਰੋ — ਪਹਿਲਾਂ ਮਿੱਟੀ/ਖੇਤ ਦੀ ਹਾਲਤ ਦੇਖੋ।",
        "ਨਜ਼ਦੀਕੀ ਡੀਲਰ ਜਾਂ KVK ਨਾਲ ਪੁਸ਼ਟੀ ਕਰਕੇ ਹੀ ਖਾਦ ਪਾਓ।",
      ],
    },
    holes: {
      title: "ਕੀੜਿਆਂ ਦੇ ਛੇਦ — Insect damage",
      points: [
        "ਰੋਜ਼ 5–10 ਪੌਦੇ ਚੰਗੀ ਤਰ੍ਹਾਂ ਦੇਖੋ, ਪੱਤਿਆਂ ਦੇ ਪਿੱਛੇ ਵੀ।",
        "ਸ਼ੁਰੂ ਵਿੱਚ ਹੱਥ ਨਾਲ ਕੀੜੇ ਚੁਣ ਕੇ ਨਾਸ਼ ਕਰ ਸਕਦੇ ਹੋ।",
        "ਦਵਾਈ ਲੋੜ ਪਵੇ ਤਾਂ ਸਿਰਫ਼ ਲੇਬਲ ਅਨੁਸਾਰ, ਦਸਤਾਨੇ ਪਾ ਕੇ। ਇੱਕੋ ਦਵਾਈ ਵਾਰ-ਵਾਰ ਨਾ ਵਰਤੋ।",
      ],
    },
    spots: {
      title: "ਪੱਤਿਆਂ ਤੇ ਧੱਬੇ — Spots / blight",
      points: [
        "ਨਮੀ ਵਾਲੇ ਮੌਸਮ ਵਿੱਚ ਇਹ ਵੱਧਦਾ ਹੈ। ਪ੍ਰਭਾਵਿਤ ਪੱਤੇ ਇਕੱਠੇ ਕਰਕੇ ਖੇਤ ਤੋਂ ਬਾਹਰ ਕਰੋ।",
        "ਖੇਤ ਵਿੱਚ ਵੱਧ ਪਾਣੀ ਖੜ੍ਹਾ ਨਾ ਹੋਣ ਦਿਓ।",
        "ਫੰਗੀਸਾਈਡ ਤੋਂ ਪਹਿਲਾਂ KVK/ਡੀਲਰ ਨਾਲ ਪੁਸ਼ਟੀ ਜ਼ਰੂਰ ਕਰੋ — ਗਲਤ ਦਵਾਈ ਪੈਸਾ ਬਰਬਾਦ ਕਰਦੀ ਹੈ।",
      ],
    },
    wilt: {
      title: "ਮੁਰਝਾਇਆ ਪੌਦਾ — Wilting plant",
      points: [
        "ਜੜ੍ਹਾਂ ਕੋਲ ਪਾਣੀ ਦੀ ਹਾਲਤ ਦੇਖੋ — ਸੁੱਕਾ ਹੈ ਜਾਂ ਵੱਧ ਪਾਣੀ?",
        "ਕੁਝ ਪੌਦੇ ਪੁੱਟ ਕੇ ਜੜ੍ਹ ਵੀ ਦੇਖੋ, ਫੋਟੋ ਮਾਹਿਰ ਨੂੰ ਭੇਜੋ।",
        "ਇੱਕੋ ਵਾਰ ਸਾਰੇ ਖੇਤ ਵਿੱਚ ਦਵਾਈ ਨਾ ਛਿੜਕੋ ਜਦੋਂ ਕਾਰਨ ਪਤਾ ਨਾ ਹੋਵੇ।",
      ],
    },
    slow: {
      title: "ਵਾਧਾ ਹੌਲੀ — Slow growth",
      points: [
        "ਬਿਜਾਈ/ਪਨੀਰੀ ਦੀ ਮਿਤੀ ਅਤੇ ਖਾਦ ਯਾਦ ਕਰੋ — ਕਮੀ ਕਿੱਥੇ ਹੈ?",
        "ਖੇਤ ਦੇ ਵੱਖ-ਵੱਖ ਹਿੱਸਿਆਂ ਵਿੱਚ ਫ਼ਰਕ ਦੇਖੋ (ਪਾਣੀ/ਮਿੱਟੀ ਦਾ ਫ਼ਰਕ ਦੱਸਦਾ ਹੈ)।",
        "ਅਗਲੀ ਸੀਜ਼ਨ ਲਈ ਮਿੱਟੀ ਜਾਂਚ (soil test) ਕਰਵਾਉਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਕਦਮ ਹੈ।",
      ],
    },
  };

  /* ---------- Helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    var d = document.createElement("div"); d.textContent = s; return d.innerHTML;
  }
  function monthIn(list) { return list.indexOf(new Date().getMonth() + 1) !== -1; }

  /* ---------- Crop + season ---------- */
  function renderCrop() {
    $$(".crop-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.crop === crop);
    });
    localStorage.setItem("fp_crop", crop);
    var cal = CALENDAR[crop];
    var now = new Date().getMonth() + 1;
    var idx = monthIn(MONTHS[crop]) ? Math.min(cal.length - 1, Math.floor(Math.random() * 0) + findCalIndex(crop, now)) : -1;
    $("#seasonText").textContent = idx >= 0 ? cal[idx][1] : defaultSeasonText();
    $("#seasonMonth").textContent = idx >= 0 ? cal[idx][0] : seasonOutsideText();
    $("#seasonTitle").textContent = (crop === "rice" ? "🌾 ਝੋਨਾ — " : "🌾 ਕਣਕ — ") + "ਇਸ ਮਹੀਨੇ ਦਾ ਕੰਮ";
    $("#calCropLabel").textContent = crop === "rice" ? "ਝੋਨਾ (Rice)" : "ਕਣਕ (Wheat)";
    renderCalendar(now);
  }
  function findCalIndex(c, m) {
    var map = {
      rice: [[5, 6], [6, 7], [8, 8], [9, 9], [10, 11]],
      wheat: [[10, 11], [12, 12], [1, 2], [3, 3], [4, 5]],
    }[c];
    for (var i = 0; i < map.length; i++) if (m >= map[i][0] && m <= map[i][1]) return i;
    return 0;
  }
  function defaultSeasonText() {
    return crop === "rice"
      ? "ਝੋਨਾ ਇਸ ਮੌਸਮ ਵਿੱਚ ਨਹੀਂ। ਕਣਕ ਦੀ ਤਿਆਰੀ ਜਾਂ ਖੇਤ ਦੀ ਸੰਭਾਲ ਕਰੋ।"
      : "ਕਣਕ ਇਸ ਮੌਸਮ ਵਿੱਚ ਨਹੀਂ। ਝੋਨਾ ਚੁਣ ਕੇ ਇਸ ਖੇਤ ਦੀ ਸਲਾਹ ਦੇਖੋ।";
  }
  function seasonOutsideText() { return "ਦੂਜੀ ਫ਼ਸਲ ਦਾ ਮੌਸਮ — ਉੱਪਰ ਫ਼ਸਲ ਬਦਲੋ।"; }

  function renderCalendar(now) {
    var cal = CALENDAR[crop];
    $("#calendar").innerHTML = cal.map(function (r) {
      var parts = r[0].split("–");
      var isNow = parts.some(function (p) { return parseInt(p, 10) === now; });
      return '<div class="cal-row' + (isNow ? " now" : "") + '">' +
        '<span class="cal-month">' + esc(r[0]) + (isNow ? " ●" : "") + "</span>" +
        "<span>" + esc(r[1]) + "</span></div>";
    }).join("");
  }

  /* ---------- Navigation ---------- */
  function go(view) {
    $$(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + view); });
    $$(".nav-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.view === view); });
    window.scrollTo(0, 0);
  }
  $$(".nav-btn").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.view); }); });
  $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.go); }); });
  $$(".crop-btn").forEach(function (b) {
    b.addEventListener("click", function () { crop = b.dataset.crop; renderCrop(); });
  });

  /* ---------- Weather (Open-Meteo, no key, cached for offline) ---------- */
  var WX_CODES = {
    0: "ਸਾਫ਼", 1: "ਜ਼ਿਆਦਾਤਰ ਸਾਫ਼", 2: "ਕੁਝ ਬੱਦਲ", 3: "ਬੱਦਲਵਾਈ",
    45: "ਧੁੰਦ", 48: "ਧੁੰਦ", 51: "ਹਲਕੀ ਬੂੰਦਾਬਾਂਦੀ", 53: "ਬੂੰਦਾਬਾਂਦੀ", 55: "ਬੂੰਦਾਬਾਂਦੀ",
    61: "ਹਲਕਾ ਮੀਂਹ", 63: "ਮੀਂਹ", 65: "ਤੇਜ਼ ਮੀਂਹ", 66: "ਮੀਂਹ", 67: "ਮੀਂਹ",
    71: "ਬਰਫ਼", 73: "ਬਰਫ਼", 75: "ਬਰਫ਼",
    80: "ਹਲਕਾ ਮੀਂਹ", 81: "ਮੀਂਹ", 82: "ਤੇਜ਼ ਮੀਂਹ",
    95: "ਤੂਫ਼ਾਨ", 96: "ਤੂਫ਼ਾਨ", 99: "ਤੂਫ਼ਾਨ",
  };
  function wxLabel(code) { return WX_CODES[code] || "—"; }

  function loadWeather(lat, lon) {
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
      "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m" +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,weather_code" +
      "&timezone=Asia%2FKolkata&forecast_days=4";
    fetch(url).then(function (r) { return r.json(); }).then(function (d) {
      try { localStorage.setItem("fp_wx", JSON.stringify(d)); } catch (e) {}
      renderWeather(d, false);
    }).catch(function () {
      var cached = null;
      try { cached = JSON.parse(localStorage.getItem("fp_wx")); } catch (e) {}
      if (cached) renderWeather(cached, true);
      else {
        $("#weatherMini").textContent = "ਮੌਸਮ ਨਹੀਂ ਮਿਲਿਆ — ਇੰਟਰਨੈੱਟ ਚੈੱਕ ਕਰੋ।";
        $("#weatherFull").textContent = "ਮੌਸਮ ਨਹੀਂ ਮਿਲਿਆ — ਇੰਟਰਨੈੱਟ ਚੈੱਕ ਕਰੋ।";
      }
    });
  }

  function renderWeather(d, stale) {
    var c = d.current, days = d.daily;
    var dateStrs = days.time.map(function (t) {
      return new Date(t + "T00:00:00").toLocaleDateString("pa-IN", { weekday: "short", day: "numeric", month: "short" });
    });
    $("#weatherMini").innerHTML =
      '<div class="wx-row"><span class="wx-temp">' + Math.round(c.temperature_2m) + "°C</span>" +
      "<span>" + esc(wxLabel(c.weather_code)) + "<br><small>ਨਮੀ " + Math.round(c.relative_humidity_2m) +
      "% · ਹਵਾ " + Math.round(c.wind_speed_10m) + " ਕਿਮੀ/ਘੰ</small></span></div>" +
      (stale ? '<p class="small">⚠️ ਪੁਰਾਣੀ (cached) ਜਾਣਕਾਰੀ।</p>' : "");

    var html = "";
    for (var i = 0; i < days.time.length; i++) {
      html += '<div class="wx-row"><span><strong>' + esc(dateStrs[i]) + "</strong><br><small>" +
        esc(wxLabel(days.weather_code[i])) + "</small></span>" +
        "<span>" + Math.round(days.temperature_2m_min[i]) + "° – " + Math.round(days.temperature_2m_max[i]) + "°C" +
        "<br><small>🌧️ " + (days.precipitation_probability_max[i] == null ? "—" : days.precipitation_probability_max[i] + "%") +
        " · ਹਵਾ " + Math.round(days.wind_speed_10m_max[i]) + " ਕਿਮੀ/ਘੰ</small></span></div>";
    }
    $("#weatherFull").innerHTML = html + (stale ? '<p class="small">⚠️ ਪੁਰਾਣੀ (cached) ਜਾਣਕਾਰੀ — ਇੰਟਰਨੈੱਟ ਮਿਲਦਿਆਂ ਹੀ ਤਾਜ਼ਾ ਹੋਵੇਗੀ।</p>' : "");

    // Spray advice: rain likely today/tomorrow or strong wind -> wait
    var rainToday = days.precipitation_probability_max[0] || 0;
    var rainTomorrow = days.precipitation_probability_max[1] || 0;
    var windToday = days.wind_speed_10m_max[0] || 0;
    var tips = [];
    var showAdv = false, advText = "";
    if (rainToday >= 60) { advText = "🌧️ ਅੱਜ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਜ਼ਿਆਦਾ ਹੈ — ਛਿੜਕਾਅ ਅੱਜ ਨਾ ਕਰੋ, ਮੀਂਹ ਨਾਲ ਦਵਾਈ ਧੋ ਜਾਵੇਗੀ।"; showAdv = true; tips.push(advText); }
    else if (windToday >= 20) { advText = "💨 ਅੱਜ ਹਵਾ ਤੇਜ਼ ਹੈ — ਛਿੜਕਾਅ ਕੱਲ੍ਹ ਕਰੋ, ਦਵਾਈ ਭਟਕੇਗੀ।"; showAdv = true; tips.push(advText); }
    else { advText = "☀️ ਅੱਜ ਛਿੜਕਾਅ ਲਈ ਮੌਸਮ ਠੀਕ ਲੱਗਦਾ ਹੈ (ਮੀਂਹ/ਹਵਾ ਘੱਟ)।"; showAdv = true; tips.push(advText); }
    if (rainTomorrow >= 60) tips.push("🌧️ ਕੱਲ੍ਹ ਮੀਂਹ ਹੋ ਸਕਦਾ ਹੈ — ਕੰਮ ਦੀ ਯੋਜਨਾ ਉਸ ਅਨੁਸਾਰ ਬਣਾਓ।");
    tips.push("🧤 ਛਿੜਕਾਅ ਵੇਲੇ ਦਸਤਾਨੇ ਅਤੇ ਮਾਸਕ ਜ਼ਰੂਰ ਪਾਓ, ਲੇਬਲ ਪੜ੍ਹੋ।");
    var advEl = $("#sprayAdvice");
    advEl.textContent = advText; advEl.classList.toggle("show", showAdv);
    $("#wxTips").innerHTML = tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }

  $("#locateBtn").addEventListener("click", function () {
    if (!navigator.geolocation) return;
    $("#weatherMini").textContent = "ਤੁਹਾਡੀ ਥਾਂ ਲੱਭ ਰਹੇ ਹਾਂ…";
    navigator.geolocation.getCurrentPosition(function (pos) {
      loc = { name: "ਤੁਹਾਡੀ ਥਾਂ", lat: pos.coords.latitude, lon: pos.coords.longitude };
      loadWeather(loc.lat, loc.lon);
    }, function () { loadWeather(loc.lat, loc.lon); }, { timeout: 8000 });
  });

  /* ---------- Photo + symptom guide ---------- */
  var chosenPhoto = null;
  $("#photoInput").addEventListener("change", function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    chosenPhoto = f;
    var img = $("#photoPreview");
    img.src = URL.createObjectURL(f); img.hidden = false;
    $("#photoLabel").textContent = "📷 " + f.name;
  });

  $("#diagnoseBtn").addEventListener("click", function () {
    var picked = $$("#symptoms input:checked").map(function (i) { return i.value; });
    var out = $("#diagResult");
    if (!picked.length && !chosenPhoto) {
      out.hidden = false;
      out.innerHTML = "<h3>ਪਹਿਲਾਂ ਦੱਸੋ ਕੀ ਦਿਖਦਾ ਹੈ</h3><p>ਉੱਪਰੋਂ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਨਿਸ਼ਾਨ ਚੁਣੋ — ਜਾਂ ਫੋਟੋ ਲਓ।</p>";
      return;
    }
    var html = "<h3>🌾 " + (crop === "rice" ? "ਝੋਨੇ" : "ਕਣਕ") + " ਲਈ ਆਮ ਸਲਾਹ</h3>";
    if (!picked.length) {
      html += "<p>ਫੋਟੋ ਮਿਲ ਗਈ। ਸਭ ਤੋਂ ਵਧੀਆ ਸਲਾਹ ਲਈ ਉੱਪਰ ਨਿਸ਼ਾਨ ਵੀ ਚੁਣੋ:</p><ul>" +
        "<li>ਪੱਤੇ ਪੀਲੇ → ਖਾਦ/ਪਾਣੀ ਦੀ ਕਮੀ ਹੋ ਸਕਦੀ ਹੈ।</li>" +
        "<li>ਛੇਦ ਵਾਲੇ ਪੱਤੇ → ਕੀੜੇ ਹੋ ਸਕਦੇ ਹਨ।</li>" +
        "<li>ਧੱਬੇ → ਬਿਮਾਰੀ ਹੋ ਸਕਦੀ ਹੈ, ਨਮੀ ਵਿੱਚ ਵੱਧਦੀ ਹੈ।</li></ul>";
    }
    picked.forEach(function (k) {
      var a = ADVICE[k]; if (!a) return;
      html += "<h3>" + esc(a.title) + "</h3><ul>" +
        a.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
    });
    out.innerHTML = html; out.hidden = false;
    out.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ---------- WhatsApp expert help (config-driven) ---------- */
  var waMsg = encodeURIComponent("ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਨੂੰ ਫ਼ਸਲ ਬਾਰੇ ਸਲਾਹ ਚਾਹੀਦੀ ਹੈ। (Farmers Project ਐਪ ਤੋਂ)");
  [$("#waHelp1"), $("#waHelp2")].forEach(function (a) {
    if (!a) return;
    if (CFG.whatsappNumber) {
      a.href = "https://wa.me/" + CFG.whatsappNumber + "?text=" + waMsg;
    } else {
      a.href = "https://wa.me/?text=" + waMsg; // share fallback until a number is configured
      a.textContent = a.id === "waHelp1" ? "💬" : "💬 ਮਾਹਿਰ ਨੂੰ WhatsApp ਕਰੋ";
    }
  });

  /* ---------- Install prompt (Android Chrome / PWA) ---------- */
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferred = e; $("#installBtn").hidden = false;
  });
  $("#installBtn").addEventListener("click", function () {
    if (deferred) { deferred.prompt(); }
    else { alert("Android: ⋮ ਮੀਨੂੰ → 'Add to Home screen'\niPhone: Share → 'Add to Home Screen'"); }
  });

  /* ---------- Offline: service worker ---------- */
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(function () {});
  }

  /* ---------- Init ---------- */
  renderCrop();
  loadWeather(loc.lat, loc.lon);
})();
