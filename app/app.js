/* Farmers Project — lightweight PWA logic. No frameworks, no build step.
   Features: crop calendar, field map (tap-to-pin), weather+soil+elevation
   for the pinned field, symptom guide, mandi info. */
(function () {
  "use strict";
  var CFG = window.FARMERS_CONFIG || {};
  var crop = localStorage.getItem("fp_crop") || "rice";

  var savedField = null;
  try { savedField = JSON.parse(localStorage.getItem("fp_field")); } catch (e) {}
  var field = savedField && savedField.lat != null
    ? { lat: savedField.lat, lon: savedField.lon, zoom: savedField.zoom || 15 }
    : null;
  var startLoc = field || CFG.defaultLocation || { lat: 30.9010, lon: 75.8573 };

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
    rice: [5, 6, 7, 8, 9, 10, 11],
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
        "ਕੁਝ ਪੌਦੇ ਪੁੱਟ ਕੇ ਜੜ੍ਹ ਵੀ ਦੇਖੋ, ਨੇੜਲੇ ਮਾਹਿਰ ਨੂੰ ਦਿਖਾਓ।",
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
  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }
  function setText(id, v) { var el = $(id); if (el) el.textContent = v; }
  function inSeason(c) { return MONTHS[c].indexOf(new Date().getMonth() + 1) !== -1; }
  function findCalIndex(c, m) {
    var map = {
      rice: [[5, 6], [6, 7], [8, 8], [9, 9], [10, 11]],
      wheat: [[10, 11], [12, 12], [1, 2], [3, 3], [4, 5]],
    }[c];
    for (var i = 0; i < map.length; i++) if (m >= map[i][0] && m <= map[i][1]) return i;
    return 0;
  }

  /* ---------- Crop + season + vegetation ---------- */
  function renderCrop() {
    $$(".crop-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.crop === crop); });
    localStorage.setItem("fp_crop", crop);
    var cal = CALENDAR[crop];
    var now = new Date().getMonth() + 1;
    var idx = inSeason(crop) ? findCalIndex(crop, now) : -1;
    $("#seasonText").textContent = idx >= 0 ? cal[idx][1]
      : (crop === "rice" ? "ਝੋਨਾ ਇਸ ਮੌਸਮ ਵਿੱਚ ਨਹੀਂ। ਕਣਕ ਦੀ ਤਿਆਰੀ ਜਾਂ ਖੇਤ ਦੀ ਸੰਭਾਲ ਕਰੋ।"
                         : "ਕਣਕ ਇਸ ਮੌਸਮ ਵਿੱਚ ਨਹੀਂ। ਝੋਨਾ ਚੁਣ ਕੇ ਇਸ ਖੇਤ ਦੀ ਸਲਾਹ ਦੇਖੋ।");
    $("#seasonMonth").textContent = idx >= 0 ? cal[idx][0] : "ਦੂਜੀ ਫ਼ਸਲ ਦਾ ਮੌਸਮ — ਉੱਪਰ ਫ਼ਸਲ ਬਦਲੋ।";
    $("#seasonTitle").textContent = (crop === "rice" ? "🌾 ਝੋਨਾ — " : "🌾 ਕਣਕ — ") + "ਇਸ ਮਹੀਨੇ ਦਾ ਕੰਮ";
    $("#calCropLabel").textContent = crop === "rice" ? "ਝੋਨਾ (Rice)" : "ਕਣਕ (Wheat)";
    renderCalendar(now);
    renderVeg();
  }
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
  function renderVeg() {
    var el = $("#vegTip"); if (!el) return;
    if (!inSeason(crop)) {
      el.innerHTML = "ਇਸ ਮੌਸਮ ਵਿੱਚ <strong>" + (crop === "rice" ? "ਝੋਨਾ" : "ਕਣਕ") +
        "</strong> ਨਹੀਂ ਹੈ। ਘਰ ਵਿੱਚ ਫ਼ਸਲ ਬਦਲੋ ਤਾਂ ਉਸ ਮਹੀਨੇ ਸਿਹਤਮੰਦ ਫ਼ਸਲ ਕেমন ਦਿਸਣੀ ਚਾਹੀਦੀ ਹੈ, ਇੱਥੇ ਦਿਖੇਗਾ।";
      return;
    }
    var row = CALENDAR[crop][findCalIndex(crop, new Date().getMonth() + 1)];
    el.innerHTML = "ਇਸ ਮਹੀਨੇ (" + esc(row[0]) + ") ਸਿਹਤਮੰਦ ਫ਼ਸਲ: <strong>" + esc(row[1]) +
      "</strong><br>👀 ਉੱਪਰ <strong>🛰️ ਸੈਟੇਲਾਈਟ</strong> ਦਬਾ ਕੇ ਆਪਣੇ ਖੇਤ ਦਾ ਰੰਗ ਦੇਖੋ — ਹਰਾ ਭਰਾ ਹਿੱਸਾ ਚੰਗਾ, ਫਿੱਕਾ/ਪੀਲਾ ਧੱਬਾ ਸਮੱਸਿਆ ਵਾਲੀ ਥਾਂ ਹੈ।";
  }

  /* ---------- Navigation ---------- */
  function go(view) {
    $$(".view").forEach(function (v) { v.classList.toggle("active", v.id === "view-" + view); });
    $$(".nav-btn").forEach(function (b) { b.classList.toggle("active", b.dataset.view === view); });
    window.scrollTo(0, 0);
    if (view === "field") requestAnimationFrame(renderMap);
  }
  $$(".nav-btn").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.view); }); });
  $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { go(b.dataset.go); }); });
  $$(".crop-btn").forEach(function (b) {
    b.addEventListener("click", function () { crop = b.dataset.crop; renderCrop(); });
  });

  /* ---------- Weather + soil (Open-Meteo, no key, cached for offline) ---------- */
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
      "&hourly=soil_moisture_0_to_1cm,soil_temperature_0cm" +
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
        setText("#fiWx", "— (offline)");
      }
    });
  }

  function nearestHourIdx(times) {
    var now = Date.now(), best = 0, bestDiff = Infinity;
    times.forEach(function (t, i) {
      var diff = Math.abs(new Date(t).getTime() - now);
      if (diff < bestDiff) { bestDiff = diff; best = i; }
    });
    return best;
  }

  function renderWeather(d, stale) {
    var c = d.current, days = d.daily;
    var dateStrs = days.time.map(function (t) {
      return new Date(t + "T00:00:00").toLocaleDateString("pa-IN", { weekday: "short", day: "numeric", month: "short" });
    });
    var mini = '<div class="wx-row"><span class="wx-temp">' + Math.round(c.temperature_2m) + "°C</span>" +
      "<span>" + esc(wxLabel(c.weather_code)) + "<br><small>ਨਮੀ " + Math.round(c.relative_humidity_2m) +
      "% · ਹਵਾ " + Math.round(c.wind_speed_10m) + " ਕਿਮੀ/ਘੰ</small></span></div>" +
      (stale ? '<p class="small">⚠️ ਪੁਰਾਣੀ (cached) ਜਾਣਕਾਰੀ।</p>' : "");
    $("#weatherMini").innerHTML = mini;
    setText("#fiWx", Math.round(c.temperature_2m) + "°C · " + wxLabel(c.weather_code));
    if (d.hourly && d.hourly.soil_moisture_0_to_1cm) {
      var i = nearestHourIdx(d.hourly.time);
      var sm = d.hourly.soil_moisture_0_to_1cm[i], st = d.hourly.soil_temperature_0cm[i];
      if (sm != null) setText("#fiSoilM", Math.round(sm * 100) + "%");
      if (st != null) setText("#fiSoilT", Math.round(st) + "°C");
    }

    var html = "";
    for (var k = 0; k < days.time.length; k++) {
      html += '<div class="wx-row"><span><strong>' + esc(dateStrs[k]) + "</strong><br><small>" +
        esc(wxLabel(days.weather_code[k])) + "</small></span>" +
        "<span>" + Math.round(days.temperature_2m_min[k]) + "° – " + Math.round(days.temperature_2m_max[k]) + "°C" +
        "<br><small>🌧️ " + (days.precipitation_probability_max[k] == null ? "—" : days.precipitation_probability_max[k] + "%") +
        " · ਹਵਾ " + Math.round(days.wind_speed_10m_max[k]) + " ਕਿਮੀ/ਘੰ</small></span></div>";
    }
    $("#weatherFull").innerHTML = html + (stale ? '<p class="small">⚠️ ਪੁਰਾਣੀ (cached) ਜਾਣਕਾਰੀ — ਇੰਟਰਨੈੱਟ ਮਿਲਦਿਆਂ ਹੀ ਤਾਜ਼ਾ ਹੋਵੇਗੀ।</p>' : "");

    var rainToday = days.precipitation_probability_max[0] || 0;
    var rainTomorrow = days.precipitation_probability_max[1] || 0;
    var windToday = days.wind_speed_10m_max[0] || 0;
    var tips = [];
    var advText;
    if (rainToday >= 60) { advText = "🌧️ ਅੱਜ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ ਜ਼ਿਆਦਾ ਹੈ — ਛਿੜਕਾਅ ਅੱਜ ਨਾ ਕਰੋ, ਮੀਂਹ ਨਾਲ ਦਵਾਈ ਧੋ ਜਾਵੇਗੀ।"; tips.push(advText); }
    else if (windToday >= 20) { advText = "💨 ਅੱਜ ਹਵਾ ਤੇਜ਼ ਹੈ — ਛਿੜਕਾਅ ਕੱਲ੍ਹ ਕਰੋ, ਦਵਾਈ ਭਟਕੇਗੀ।"; tips.push(advText); }
    else { advText = "☀️ ਅੱਜ ਛਿੜਕਾਅ ਲਈ ਮੌਸਮ ਠੀਕ ਲੱਗਦਾ ਹੈ (ਮੀਂਹ/ਹਵਾ ਘੱਟ)।"; tips.push(advText); }
    if (rainTomorrow >= 60) tips.push("🌧️ ਕੱਲ੍ਹ ਮੀਂਹ ਹੋ ਸਕਦਾ ਹੈ — ਕੰਮ ਦੀ ਯੋਜਨਾ ਉਸ ਅਨੁਸਾਰ ਬਣਾਓ।");
    tips.push("🧤 ਛਿੜਕਾਅ ਵੇਲੇ ਦਸਤਾਨੇ ਅਤੇ ਮਾਸਕ ਜ਼ਰੂਰ ਪਾਓ, ਲੇਬਲ ਪੜ੍ਹੋ।");
    var advEl = $("#sprayAdvice");
    advEl.textContent = advText; advEl.classList.add("show");
    $("#wxTips").innerHTML = tips.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }

  /* ---------- Field info: elevation + place name (Nominatim) ---------- */
  function loadFieldInfo(lat, lon) {
    setText("#fiPlace", "ਲੱਭ ਰਹੇ ਹਾਂ…");
    fetch("https://api.open-meteo.com/v1/elevation?latitude=" + lat + "&longitude=" + lon)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        setText("#fiElev", d.elevation && d.elevation[0] != null ? Math.round(d.elevation[0]) + " ਮੀਟਰ" : "—");
      }).catch(function () { setText("#fiElev", "—"); });

    fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=" + lat + "&lon=" + lon +
        "&zoom=14&addressdetails=1&accept-language=pa")
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var a = d.address || {};
        var place = a.village || a.town || a.city || a.suburb || a.hamlet || d.name || "—";
        var district = a.county || a.state_district || "";
        setText("#fiPlace", place);
        var rows = [];
        function row(label, val) { if (val) rows.push("<li><strong>" + esc(label) + ":</strong> " + esc(val) + "</li>"); }
        row("ਪਿੰਡ / ਇਲਾਕਾ", place);
        row("ਜਿ਼ਲ੍ਹਾ", district);
        row("ਰਾਜ", a.state);
        row("ਪਿੰਨ ਕੋਡ", a.postcode);
        if (d.display_name) row("ਪੂਰੀ ਥਾਂ", d.display_name.split(",").slice(0, 3).join(","));
        $("#nearbyList").innerHTML = rows.length ? rows.join("")
          : "<li>ਇਸ ਥਾਂ ਦਾ ਨਾਂ ਨਕਸ਼ੇ ਵਿੱਚ ਨਹੀਂ ਮਿਲਿਆ — ਖੇਤ ਖੁੱਲ੍ਹਾ ਇਲਾਕਾ ਹੋ ਸਕਦਾ ਹੈ।</li>";
      }).catch(function () {
        setText("#fiPlace", "—");
        $("#nearbyList").innerHTML = "<li>ਇੰਟਰਨੈੱਟ ਨਹੀਂ — ਥਾਂ ਦੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਮਿਲੀ। ਔਨਲਾਈਨ ਹੋ ਕੇ ਦੁਬਾਰਾ ਥਾਂ ਚੁਣੋ।</li>";
      });
  }

  /* ---------- Field map: vanilla slippy-map, tap-to-pin, pan, zoom, layers ---------- */
  var mapEl = $("#map"), tilesEl = $("#tiles"), pinEl = $("#mapPin");
  var mapState = { lat: startLoc.lat, lon: startLoc.lon, zoom: field ? field.zoom : 15, layer: "map" };
  var fieldCoords = { lat: startLoc.lat, lon: startLoc.lon };
  var curOrigin = { x: 0, y: 0 };

  function worldPx(lat, lon, z) {
    var n = Math.pow(2, z);
    var x = (lon + 180) / 360 * n * 256;
    var rad = lat * Math.PI / 180;
    var y = (1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2 * n * 256;
    return { x: x, y: y };
  }
  function latLonFromPx(px, py, z) {
    var n = Math.pow(2, z);
    var lon = px / (256 * n) * 360 - 180;
    var lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * py / (256 * n)))) * 180 / Math.PI;
    return { lat: lat, lon: lon };
  }
  function tileUrl(x, y, z) {
    var n = Math.pow(2, z);
    var wx = ((x % n) + n) % n;
    return mapState.layer === "sat"
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/" + z + "/" + y + "/" + wx
      : "https://tile.openstreetmap.org/" + z + "/" + wx + "/" + y + ".png";
  }
  function renderMap() {
    if (!mapEl || !tilesEl) return;
    var w = mapEl.clientWidth || 600, h = mapEl.clientHeight || 340;
    if (w < 50) return; /* view hidden — rendered again when opened */
    var z = mapState.zoom, n = Math.pow(2, z);
    var c = worldPx(mapState.lat, mapState.lon, z);
    curOrigin = { x: c.x - w / 2, y: c.y - h / 2 };
    var x0 = Math.floor(curOrigin.x / 256), x1 = Math.floor((curOrigin.x + w) / 256);
    var y0 = Math.floor(curOrigin.y / 256), y1 = Math.floor((curOrigin.y + h) / 256);
    tilesEl.innerHTML = "";
    var frag = document.createDocumentFragment();
    for (var tx = x0; tx <= x1; tx++) {
      for (var ty = y0; ty <= y1; ty++) {
        if (ty < 0 || ty >= n) continue;
        var img = document.createElement("img");
        img.src = tileUrl(tx, ty, z);
        img.alt = ""; img.draggable = false; img.loading = "eager";
        img.style.left = (tx * 256 - curOrigin.x) + "px";
        img.style.top = (ty * 256 - curOrigin.y) + "px";
        frag.appendChild(img);
      }
    }
    tilesEl.appendChild(frag);
    var p = worldPx(fieldCoords.lat, fieldCoords.lon, z);
    pinEl.style.left = (p.x - curOrigin.x) + "px";
    pinEl.style.top = (p.y - curOrigin.y) + "px";
    setText("#mapAttr", mapState.layer === "sat"
      ? "Satellite: Esri, Maxar, Earthstar Geographics"
      : "© OpenStreetMap contributors");
  }
  function scheduleRender() {
    if (scheduleRender._pending) return;
    scheduleRender._pending = true;
    requestAnimationFrame(function () { scheduleRender._pending = false; renderMap(); });
  }

  function setField(lat, lon, fetchInfo) {
    fieldCoords = { lat: lat, lon: lon };
    mapState.lat = lat; mapState.lon = lon;
    try { localStorage.setItem("fp_field", JSON.stringify({ lat: lat, lon: lon, zoom: mapState.zoom })); } catch (e) {}
    setText("#fieldPlace", "📍 ਖੇਤ: " + lat.toFixed(5) + ", " + lon.toFixed(5));
    renderMap();
    loadWeather(lat, lon);
    if (fetchInfo !== false) loadFieldInfo(lat, lon);
  }

  /* Drag to pan; tap (no drag) to pin the field */
  var drag = null;
  mapEl.addEventListener("pointerdown", function (e) {
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false,
             center0: worldPx(mapState.lat, mapState.lon, mapState.zoom) };
    try { mapEl.setPointerCapture(e.pointerId); } catch (err) {}
  });
  mapEl.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    if (!drag.moved) return;
    var ll = latLonFromPx(drag.center0.x - dx, drag.center0.y - dy, mapState.zoom);
    mapState.lat = ll.lat; mapState.lon = ll.lon;
    scheduleRender();
  });
  function endDrag(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var wasDrag = drag.moved;
    drag = null;
    if (wasDrag) return;
    var rect = mapEl.getBoundingClientRect();
    var ll = latLonFromPx(curOrigin.x + (e.clientX - rect.left),
                          curOrigin.y + (e.clientY - rect.top), mapState.zoom);
    setField(ll.lat, ll.lon, true);
  }
  mapEl.addEventListener("pointerup", endDrag);
  mapEl.addEventListener("pointercancel", function () { drag = null; });

  $("#zoomIn").addEventListener("click", function () {
    mapState.zoom = Math.min(18, mapState.zoom + 1); renderMap();
  });
  $("#zoomOut").addEventListener("click", function () {
    mapState.zoom = Math.max(10, mapState.zoom - 1); renderMap();
  });
  $("#layerMap").addEventListener("click", function () {
    mapState.layer = "map";
    $("#layerMap").classList.add("active"); $("#layerSat").classList.remove("active");
    renderMap();
  });
  $("#layerSat").addEventListener("click", function () {
    mapState.layer = "sat";
    $("#layerSat").classList.add("active"); $("#layerMap").classList.remove("active");
    renderMap();
  });
  $("#gpsBtn").addEventListener("click", function () {
    if (!navigator.geolocation) { alert("ਇਸ ਫ਼ੋਨ ਵਿੱਚ GPS ਨਹੀਂ ਹੈ — ਨਕਸ਼ੇ ਤੇ ਟੈਪ ਕਰੋ।"); return; }
    setText("#fieldPlace", "🎯 ਤੁਹਾਡੀ ਥਾਂ ਲੱਭ ਰਹੇ ਹਾਂ…");
    navigator.geolocation.getCurrentPosition(function (pos) {
      mapState.zoom = 16;
      setField(pos.coords.latitude, pos.coords.longitude, true);
    }, function () {
      setText("#fieldPlace", "GPS ਥਾਂ ਨਹੀਂ ਮਿਲੀ — ਨਕਸ਼ੇ ਤੇ ਟੈਪ ਕਰਕੇ ਖੇਤ ਚੁਣੋ।");
    }, { timeout: 8000 });
  });
  window.addEventListener("resize", function () {
    if ($("#view-field").classList.contains("active")) renderMap();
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
  setText("#fieldPlace", field
    ? "📍 ਖੇਤ: " + field.lat.toFixed(5) + ", " + field.lon.toFixed(5)
    : "ਡਿਫੌਲਟ ਥਾਂ: ਲੁਧਿਆਣਾ — ਨਕਸ਼ੇ ਤੇ ਟੈਪ ਕਰਕੇ ਆਪਣਾ ਖੇਤ ਚੁਣੋ।");
  loadWeather(fieldCoords.lat, fieldCoords.lon);
  if (field) loadFieldInfo(fieldCoords.lat, fieldCoords.lon);
})();
