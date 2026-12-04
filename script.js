/* ==========================================================================
   Shahda-Dental — script.js  (تنها فایل JavaScript پروژه)
   ساختار تخت: تمام توابع مشترک این‌جاست و هر قابلیت فقط وقتی اجرا می‌شود
   که المان مربوطه در صفحه وجود داشته باشد.
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------ helpers ------------------------------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var body = document.body;
  var PAGE = body.dataset.page || "home";
  var isFile = location.protocol === "file:";

  var state = {
    lang: localStorage.getItem("sh_lang") === "en" ? "en" : "fa",
    cfg: null, tr: null, teeth: [], qs: [], svcs: [], cats: []
  };

  var MARK =
    '<svg class="brand-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C8.7 2 6.5 4 6.5 7c0 1.7.5 2.9 1 4.3.5 1.4.6 2.6.4 3.9-.2 1.3-.5 2.7-.2 3.6.4 1.1 1.7 1.2 2.4.3.6-.8.9-2 1.1-3.2.1-.7.4-1.2.8-1.2s.7.5.8 1.2c.2 1.2.5 2.4 1.1 3.2.7.9 2 .8 2.4-.3.3-.9 0-2.3-.2-3.6-.2-1.3-.1-2.5.4-3.9.5-1.4 1-2.6 1-4.3C17.5 4 15.3 2 12 2z"/></svg>';

  var NAV = [
    ["home", "index.html", "nav.home"],
    ["guide", "tooth-guide.html", "nav.guide"],
    ["quiz", "quiz.html", "nav.quiz"],
    ["services", "services.html", "nav.services"],
    ["contact", "contact.html", "nav.contact"]
  ];

  var LINKS = [
    ["index.html", "nav.home"], ["tooth-guide.html", "nav.guide"],
    ["quiz.html", "nav.quiz"], ["services.html", "nav.services"],
    ["contact.html", "nav.contact"]
  ];

  function t(key) {
    var pack = state.tr && state.tr[state.lang];
    if (pack && pack[key]) return pack[key];
    var fa = state.tr && state.tr.fa;
    if (fa && fa[key]) return fa[key];
    return key;
  }

  function digits(s) {
    if (state.lang === "en") return String(s);
    return String(s).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
  }
  function pad2(n) { return digits(n < 10 ? "0" + n : String(n)); }
  function faNum(n) {
    if (state.lang === "en") return String(n);
    try { return Number(n).toLocaleString("fa-IR"); } catch (e) { return String(n); }
  }
  function money(n) {
    if (!n) return t("svc.free");
    try { return Number(n).toLocaleString("fa-IR"); } catch (e) { return String(n); }
  }

  /* ------------------------------ notice -------------------------------- */
  function showNotice(msg) {
    var n = $("#notice");
    if (!n) return;
    n.innerHTML = msg;
    n.classList.add("show");
  }
  function fileNotice() {
    showNotice(t("file_notice") + ' <code>python -m http.server</code>');
  }

  /* ------------------------------ data ---------------------------------- */
  function loadJSON(file) {
    if (isFile) return Promise.reject(new Error("file://"));
    return fetch(file, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(file + " " + r.status);
      return r.json();
    });
  }

  var FB_CFG = {
    clinic: { name_fa: "کلینیک دندانپزشکی شاهدا", name_en: "Shahda Dental Clinic", tagline_fa: "طبیعتِ لبخند، با دقتِ علم", established_fa: "۱۳۹۴" },
    contact: { phone_fa: "۰۲۱ ۸۸۷۷ ۴۵۲۱", mobile_fa: "۰۹۱۲ ۳۴۵ ۶۷۸۹", email: "info@shahda-dental.ir", address_fa: "تهران، خیابان ولیعصر، پلاک ۴۲", emergency_fa: "اورژانس ۲۴ ساعته: ۰۹۱۲ ۳۴۵ ۶۷۸۹", instagram: "@shahda.dental" },
    hours: [], social: {}
  };
  var FB_QUESTIONS = [
    { id: 1, cat: "بهداشت", level: 1, points: 10, q_fa: "روزی چند بار باید مسواک زد؟", q_en: "How many times a day should you brush?", options_fa: ["روزی یک بار", "روزی دو بار", "بعد از هر وعده", "هفته‌ای سه‌بار"], options_en: ["Once", "Twice", "After every meal", "Three times a week"], answer: 1, explain_fa: "استاندارد، مسواک دو بار در روز است؛ مهم‌ترین زمان، شب‌ها پیش از خواب.", explain_en: "The standard is twice a day, the key one being before bed." },
    { id: 2, cat: "بهداشت", level: 1, points: 10, q_fa: "حداقل زمان مسواک چقدر است؟", q_en: "Minimum brushing time?", options_fa: ["۱۵ ثانیه", "یک دقیقه", "دو دقیقه", "ده دقیقه"], options_en: ["15 seconds", "One minute", "Two minutes", "Ten minutes"], answer: 2, explain_fa: "دو دقیقه برای تمیز شدن همه سطح‌ها لازم است.", explain_en: "Two minutes covers every surface." },
    { id: 3, cat: "دندان عقل", level: 2, points: 10, q_fa: "دندان عقل معمولاً کی می‌روید؟", q_en: "When do wisdom teeth erupt?", options_fa: ["۵ تا ۸ سالگی", "۱۷ تا ۲۵ سالگی", "۳۵ تا ۴۰ سالگی", "هرگز"], options_en: ["5–8", "17–25", "35–40", "Never"], answer: 1, explain_fa: "آخرین دندانی است که می‌روید و اغلب نیمه‌نهفته می‌ماند.", explain_en: "The last tooth to erupt, often impacted." },
    { id: 4, cat: "درمان", level: 2, points: 10, q_fa: "دندان پوسیده حتماً کشیده می‌شود؟", q_en: "Must a decayed tooth be extracted?", options_fa: ["بله همیشه", "خیر، در بیشتر موارد قابل نجات است", "فقط با مسواک خوب می‌شود", "خودش خوب می‌شود"], options_en: ["Always", "No, usually savable", "Brushing fixes it", "Heals alone"], answer: 1, explain_fa: "کشیدن آخرین گزینه است؛ پرکردن، روکش و عصب‌کشی دندان را نگه می‌دارند.", explain_en: "Extraction is the last option; fillings, crowns and root canals save it." },
    { id: 5, cat: "اورژانس", level: 3, points: 10, q_fa: "دندان کامل کنده شد چه کنیم؟", q_en: "A tooth is knocked out. What now?", options_fa: ["دندان را از ریشه بگیریم و خشک کنیم", "از تاج بگیریم، با شیر بشوریم و تا ۳۰ دقیقه مراجعه کنیم", "صبر کنیم تا فردا", "بچسبانیمش"], options_en: ["Hold by the root, let it dry", "Hold by the crown, rinse in milk, reach a dentist in 30 min", "Wait until tomorrow", "Glue it back"], answer: 1, explain_fa: "زمان طلایی حدود ۳۰ دقیقه است و لمس ریشه ممنوع.", explain_en: "The golden window is about 30 minutes; never touch the root." }
  ];

  /* واژه‌نامه پشتیبان: اگر translations.json بارگذاری نشد، رابط فارسی
     همچنان کامل بماند و هیچ کلید خامی (مثل nav.home) دیده نشود. */
  var FB_TR = {
    fa: {
      "nav.home": "خانه", "nav.guide": "راهنمای دندان", "nav.quiz": "آزمون سلامت",
      "nav.services": "خدمات و پرسش‌ها", "nav.contact": "تماس و نوبت",
      "cta.book": "رزرو نوبت", "cta.call": "تماس فوری", "cta.next": "سؤال بعدی",
      "cta.restart": "دوباره از نو", "cta.send": "ارسال درخواست", "lang": "English",
      "sec.services": "فهرست درمان‌ها", "sec.faq": "پرسش‌های پرتکرار",
      "sec.guide": "راهنمای ۳۲ دندان", "sec.quiz": "آزمون سلامت دهان و دندان",
      "clock.date": "تاریخ شمسی", "clock.time": "ساعت",
      "footer.nav": "دسترسی سریع", "footer.hours": "ساعات کاری",
      "footer.emergency": "اورژانس", "footer.contact": "راه‌های ارتباطی",
      "footer.rights": "تمامی حقوق محفوظ است.",
      "svc.free": "رایگان", "svc.duration": "مدت", "svc.toman": "تومان",
      "guide.select": "یک دندان را از نمودار انتخاب کنید", "guide.number": "شماره FDI",
      "guide.type": "دسته", "guide.roots": "تعداد ریشه", "guide.erupted": "سن رویش",
      "guide.care": "نکته مراقبتی", "guide.start": "شروع مسواک", "guide.pause": "توقف",
      "guide.reset": "بازنشانی", "guide.quadrant": "ربع فعال",
      "guide.timer": "تایمر مسواک (۲ دقیقه)",
      "guide.timer_sub": "هر ربع ۳۰ ثانیه — دندان‌های همان ربع در نمودار روشن می‌شوند",
      "quiz.q": "پرسش", "quiz.of": "از", "quiz.score": "امتیاز شما",
      "quiz.best": "بهترین امتیاز", "quiz.correct": "پاسخ درست", "quiz.wrong": "پاسخ نادرست",
      "quiz.review": "بازبینی پاسخ‌ها", "quiz.done": "نتیجه آزمون",
      "quiz.level0": "نیاز به مرور دارید", "quiz.level1": "خوب، اما جا برای بهتر شدن هست",
      "quiz.level2": "عالی — دانش شما قابل اتکاست", "quiz.level3": "قهرمان بهداشت دهان",
      "quiz.level0s": "این نمره پایین است؛ بخش پرسش‌های پرتکرار را بخوانید و دوباره تلاش کنید.",
      "quiz.level1s": "پایه‌های خوبی دارید؛ دندان عقل و مراقبت بعد از کشیدن را مرور کنید.",
      "quiz.level2s": "درک درستی از بهداشت و درمان دارید و می‌توانید تصمیم آگاهانه بگیرید.",
      "quiz.level3s": "امتیاز کامل یا نزدیک به کامل؛ شما می‌دانید چرا روزی دو بار مسواک و چه زمانی دندان عقل باید بررسی شود.",
      "form.ok": "درخواست شما ثبت شد؛ همکاران ما تا حداکثر ۲ ساعت تماس می‌گیرند.",
      "file_notice": "برای بارگذاری فایل‌های JSON، پروژه را با سرور محلی باز کنید:"
    }
  };

  function boot() {
    var jobs = [
      loadJSON("config.json").catch(function () { return FB_CFG; }),
      loadJSON("translations.json").catch(function () { return null; }),
      loadJSON("teeth.json").catch(function () { return { teeth: [] }; }),
      loadJSON("questions.json").catch(function () { return { questions: FB_QUESTIONS, meta: { offline: true } }; }),
      loadJSON("services.json").catch(function () { return { services: [], categories: [] }; })
    ];
    if (isFile) fileNotice();
    Promise.all(jobs).then(function (r) {
      state.cfg = r[0] || FB_CFG;
      state.tr = r[1] || FB_TR;
      if (!r[1]) state.lang = "fa";
      state.teeth = (r[2] && r[2].teeth) || [];
      state.qs = (r[3] && r[3].questions) || [];
      state.svcs = (r[4] && r[4].services) || [];
      state.cats = (r[4] && r[4].categories) || [];
      if (isFile) fileNotice();
      applyI18n();
      renderHeader(); renderFooter(); renderRail();
      startClock();
      initReveal(); initCounters(); initProgress();
      if ($("#ledger")) renderServices();
      if (PAGE === "guide") initGuide();
      if (PAGE === "quiz") initQuiz();
      if (PAGE === "contact") initContact();
    }).catch(function () { showNotice(t("file_notice") + ' <code>python -m http.server</code>'); });
  }

  /* ------------------------------ i18n ---------------------------------- */
  function applyI18n() {
    var html = document.documentElement;
    html.setAttribute("data-lang", state.lang);
    html.lang = state.lang === "fa" ? "fa" : "en";
    html.dir = state.lang === "fa" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(function (el) {
      var v = t(el.dataset.i18n);
      if (v && v !== el.dataset.i18n) el.textContent = v;
    });
    $$("[data-i18n-ph]").forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    $$(".lang-btn").forEach(function (b) { b.textContent = t("lang"); });
    if ($("#ledger")) renderServices();
    if ($("#detail")) renderDetail();
    if ($("#quiz-root") && state.qs.length) renderQuiz();
    fillServiceSelect();
    updateClock(true);
  }

  function toggleLang() {
    state.lang = state.lang === "fa" ? "en" : "fa";
    localStorage.setItem("sh_lang", state.lang);
    renderHeader(); renderFooter(); renderRail();
    applyI18n();
    initProgress();
  }

  /* --------------------------- shared chrome ---------------------------- */
  function renderRail() {
    var host = $("#site-rail");
    if (!host) return;
    host.innerHTML =
      '<div class="rail">' + MARK +
      '<div class="rail-prog"><i></i></div>' +
      '<div class="rail-txt">SHA HDA · TEHRAN · EST ' + (state.cfg.clinic.established_fa || "۱۳۹۴") + '</div>' +
      '<div class="rail-dot"></div></div>';
  }

  function renderHeader() {
    var host = $("#site-header");
    if (!host) return;
    var links = NAV.map(function (l) {
      var cur = l[0] === PAGE ? ' aria-current="page"' : "";
      return '<a href="' + l[1] + '"' + cur + '><span data-i18n="' + l[2] + '">' + t(l[2]) + '</span></a>';
    }).join("");
    host.innerHTML =
      '<header class="hdr"><div class="hdr-in">' +
      '<a class="brand" href="index.html">' + MARK +
      '<span class="brand-txt"><span class="brand-fa t-fa">' + state.cfg.clinic.name_fa + '</span>' +
      '<span class="brand-fa t-en">' + state.cfg.clinic.name_en + '</span>' +
      '<span class="brand-en">Shahda Dental</span></span></a>' +
      '<nav class="nav">' + links + '</nav>' +
      '<div class="clock-chip"><span class="c-d" data-clock="date">—</span><span class="c-t" data-clock="time">--:--:--</span></div>' +
      '<button class="lang-btn" type="button">' + t("lang") + '</button>' +
      '<a class="btn" href="contact.html"><span data-i18n="cta.book">' + t("cta.book") + '</span></a>' +
      '<button class="burger" type="button" aria-label="menu"><i></i><i></i><i></i></button>' +
      '</div>' +
      '<div class="mnav-panel">' + links +
      '<div class="clock-chip"><span class="c-d" data-clock="date">—</span><span class="c-t" data-clock="time">--:--:--</span></div>' +
      '<div class="mnav-cta">' +
      '<a class="btn" href="contact.html"><span>' + t("cta.book") + '</span></a>' +
      '<button class="lang-btn" type="button">' + t("lang") + '</button>' +
      '</div></header>';

    $(".burger", host).addEventListener("click", function () { body.classList.toggle("mnav"); });
    $$(".lang-btn", host).forEach(function (b) { b.addEventListener("click", toggleLang); });
    $$(".mnav-panel a", host).forEach(function (a) {
      a.addEventListener("click", function () { body.classList.remove("mnav"); });
    });
  }

  function renderFooter() {
    var host = $("#site-footer");
    if (!host) return;
    var c = state.cfg, hours = (c.hours || []).map(function (h) {
      return '<li>' + (state.lang === "en" ? h.day_en : h.day_fa) + ' — <span class="tabular">' +
        (state.lang === "en" ? h.time_en : h.time_fa) + '</span></li>';
    }).join("");
    var quick = LINKS.map(function (l) { return '<li><a href="' + l[0] + '">' + t(l[1]) + '</a></li>'; }).join("");
    host.innerHTML =
      '<footer class="ftr"><div class="wrap"><div class="ftr-grid">' +
      '<div><div class="brand">' + MARK + '<span class="brand-txt">' +
      '<span class="brand-fa t-fa">' + c.clinic.name_fa + '</span>' +
      '<span class="brand-fa t-en">' + (c.clinic.name_en || "Shahda Dental Clinic") + '</span>' +
      '<span class="brand-en">Shahda Dental</span></span></div>' +
      '<p class="ftr-about"><span class="t-fa">' + c.clinic.tagline_fa + ' — دندانپزشکی عمومی، زیبایی، ارتودنسی و جراحی فک و صورت، همراه با آموزش بهداشت فردی برای همه اعضای خانواده.</span>' +
      '<span class="t-en">' + (c.clinic.tagline_en || c.clinic.tagline_fa) + ' — general, cosmetic, orthodontic and oral surgery care with hygiene coaching for the whole family.</span></p></div>' +
      '<div><h5 data-i18n="footer.nav">' + t("footer.nav") + '</h5><ul>' + quick + '</ul></div>' +
      '<div><h5 data-i18n="footer.hours">' + t("footer.hours") + '</h5><ul>' + hours + '</ul>' +
      '<h5 style="margin-top:18px" data-i18n="footer.emergency">' + t("footer.emergency") + '</h5>' +
      '<a href="tel:' + c.contact.mobile.replace(/\s/g, "") + '" class="tabular" style="color:#F0C98A;font-weight:700">' + c.contact.emergency_fa + '</a></div>' +
      '<div><h5 data-i18n="footer.contact">' + t("footer.contact") + '</h5><ul>' +
      '<li class="tabular">' + c.contact.phone_fa + '</li>' +
      '<li class="tabular">' + c.contact.mobile_fa + '</li>' +
      '<li><a href="mailto:' + c.contact.email + '" dir="ltr">' + c.contact.email + '</a></li>' +
      '<li>' + c.contact.address_fa + '</li>' +
      '<li><a href="' + ((c.social && c.social.instagram) || "#") + '" dir="ltr">' + c.contact.instagram + '</a></li></ul></div>' +
      '</div><div class="ftr-bot"><span>© ' + faNum(new Date().getFullYear()) + ' Shahda-Dental. <span data-i18n="footer.rights">' + t("footer.rights") + '</span></span>' +
      '<span class="clock-inline"><span data-clock="foot-date">—</span> · <span data-clock="foot-time">--:--:--</span></span></div>' +
      '</div></footer>';
  }

  /* ------------------------------ clock --------------------------------- */
  var lastClock = {};
  function dateStr() {
    var d = new Date();
    try {
      if (state.lang === "en") {
        return d.toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
      }
      var wd = d.toLocaleDateString("fa-IR", { weekday: "long" });
      var dm = d.toLocaleDateString("fa-IR-u-ca-persian", { year: "numeric", month: "long", day: "numeric" });
      return wd + " " + dm;
    } catch (e) { return d.toLocaleDateString(); }
  }
  function timeStr() {
    var d = new Date();
    try {
      return d.toLocaleTimeString(state.lang === "en" ? "en-GB" : "fa-IR",
        { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (e) {
      var p = function (n) { return (n < 10 ? "0" : "") + n; };
      return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
    }
  }
  function setTxt(sel, val) {
    if (lastClock[sel] === val) return;
    lastClock[sel] = val;
    $$(sel).forEach(function (el) { el.textContent = val; });
  }
  function updateClock(force) {
    var ds = dateStr(), ts = timeStr();
    setTxt('[data-clock="date"]', ds);
    setTxt('[data-clock="time"]', ts);
    setTxt('[data-clock="foot-date"]', ds);
    setTxt('[data-clock="foot-time"]', ts);
    setTxt('[data-bc="date"]', ds);
    var parts = ts.split(":");
    setTxt('[data-bc="hm"]', parts[0] + ":" + parts[1]);
    setTxt('[data-bc="sec"]', ":" + (parts[2] || ""));
    setTxt('[data-bc="date2"]', ds);
    if (force) { lastClock = {}; updateClock(false); }
  }
  function startClock() {
    updateClock(true);
    setInterval(updateClock, 250);
  }

  /* --------------------------- reveal / count --------------------------- */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  function initCounters() {
    var els = $("[data-count]") ? $$("[data-count]") : [];
    if (!els.length) return;
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, target = parseInt(el.dataset.count, 10) || 0, start = null, dur = 1400;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min(1, (ts - start) / dur);
          var v = Math.round(target * (1 - Math.pow(1 - p, 3)));
          el.firstChild.nodeValue = state.lang === "en" ? String(v) :
            String(v).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[+d]; });
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        io.unobserve(el);
      });
    }, { threshold: .5 });
    els.forEach(function (e) { io.observe(e); });
  }

  function initProgress() {
    var bar = $(".rail-prog i");
    if (!bar) return;
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.height = Math.min(100, Math.max(0, p)) + "%";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------ toast --------------------------------- */
  var toastTimer;
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 5200);
  }

  /* --------------------------- services page ---------------------------- */
  var activeCat = "all";
  function renderServices() {
    var host = $("#ledger");
    if (!host) return;
    var chips = $("#chips");
    if (chips && !chips.dataset.done) {
      chips.innerHTML = state.cats.map(function (c, i) {
        return '<button class="chip' + (i === 0 ? " on" : "") + '" data-cat="' + c.id + '">' +
          (state.lang === "en" ? c.en : c.fa) + "</button>";
      }).join("");
      chips.dataset.done = "1";
      chips.addEventListener("click", function (e) {
        var b = e.target.closest(".chip"); if (!b) return;
        activeCat = b.dataset.cat;
        $$(".chip", chips).forEach(function (x) { x.classList.toggle("on", x === b); });
        renderServices();
      });
    } else if (chips) {
      $$(".chip", chips).forEach(function (x) { x.classList.toggle("on", x.dataset.cat === activeCat); });
      state.cats.forEach(function (c) {
        var b = $('.chip[data-cat="' + c.id + '"]', chips);
        if (b) b.textContent = state.lang === "en" ? c.en : c.fa;
      });
    }

    var list = state.svcs.filter(function (s) { return activeCat === "all" || s.cat === activeCat; });
    host.innerHTML = list.map(function (s, i) {
      var idx = (i + 1) < 10 ? "0" + (i + 1) : String(i + 1);
      var price = s.price === 0 ? t("svc.free") : money(s.price);
      return '<div class="led reveal" data-d="' + (i % 4) + '">' +
        '<div class="led-idx">' + idx + "</div>" +
        '<div><div class="led-name">' + (state.lang === "en" ? s.en : s.fa) + "</div>" +
        '<span class="led-tag">' + (state.lang === "en" ? s.tag_en : s.tag_fa) + "</span></div>" +
        '<div class="led-desc">' + (state.lang === "en" ? s.desc_en : s.desc_fa) + "</div>" +
        '<div class="led-dur"><span style="font-size:11.5px;letter-spacing:.08em">' + t("svc.duration") + '</span><br>' +
        (state.lang === "en" ? s.duration_en : s.duration_fa) + "</div>" +
        '<div class="led-price">' + price +
        (s.price ? "<span>" + t("svc.toman") + "</span>" : "<span>&nbsp;</span>") + "</div></div>";
    }).join("");
    if (!state.svcs.length) {
      host.innerHTML = '<div class="led"><div class="led-idx">—</div><div class="led-name">داده خدمات بارگذاری نشد</div>' +
        '<div class="led-desc">فایل services.json را بررسی کنید یا پروژه را با سرور محلی باز کنید.</div></div>';
      return;
    }
    /* ردیف‌ها با تاخیر کم وارد می‌شوند تا انیمیشن پلکانی اجرا شود */
    requestAnimationFrame(function () {
      $$(".reveal", host).forEach(function (e) { e.classList.add("in"); });
    });

    var sel = $("#f-service");
    if (sel && !sel.dataset.done) {
      sel.innerHTML = '<option value="">—</option>' + state.svcs.map(function (s) {
        return '<option value="' + (state.lang === "en" ? s.en : s.fa) + '">' + (state.lang === "en" ? s.en : s.fa) + "</option>";
      }).join("");
      sel.dataset.done = "1";
    }
  }

  function fillServiceSelect() {
    var sel = $("#f-service");
    if (!sel || !state.svcs.length) return;
    var cur = sel.value;
    sel.innerHTML = '<option value="">—</option>' + state.svcs.map(function (s) {
      var name = state.lang === "en" ? s.en : s.fa;
      return '<option value="' + name + '">' + name + "</option>";
    }).join("");
    if (cur) sel.value = cur;
  }

  /* ---------------------------- tooth guide ----------------------------- */
  var ORDER_UP = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  var ORDER_LOW = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  var selected = null;
  var timerState = { running: false, left: 120, quad: -1, tick: null };

  function toothById(id) {
    for (var i = 0; i < state.teeth.length; i++) if (state.teeth[i].id === id) return state.teeth[i];
    return null;
  }
  function quadOf(id) { return Math.floor(id / 10); } // 1..4

  function buildChart() {
    var host = $("#chart");
    if (!host || !state.teeth.length) {
      if (host) host.innerHTML = '<p class="d-empty" style="padding:30px">داده‌های دندان بارگذاری نشد؛ فایل teeth.json را بررسی کنید.</p>';
      return;
    }
    var html = '<div class="midline"></div>';
    function arc(order, arch) {
      order.forEach(function (id, i) {
        var th = toothById(id); if (!th) return;
        var p = i / (order.length - 1);
        var aDeg = 172 + (8 - 172) * p;
        var a = aDeg * Math.PI / 180;
        var x, y, rot;
        if (arch === "upper") { x = 50 + 45 * Math.cos(a); y = 47 - 41 * Math.sin(a); rot = 90 - aDeg; }
        else { x = 50 + 45 * Math.cos(a); y = 53 + 41 * Math.sin(a); rot = aDeg + 90; }
        var w = { incisor: 3.5, canine: 3.9, premolar: 4.4, molar: 5.6 }[th.type] || 4.2;
        var ar = th.type === "molar" ? "1/1" : th.type === "premolar" ? "1/1.15" : "1/1.35";
        html += '<button class="tooth" type="button" data-id="' + id + '" data-arch="' + arch + '"' +
          ' style="left:' + x.toFixed(2) + '%;top:' + y.toFixed(2) + '%;width:' + w + '%;aspect-ratio:' + ar + ';--rot:' + rot.toFixed(1) + 'deg"' +
          ' title="' + th.fa + ' (' + id + ')"><span class="t-num">' + id + "</span></button>";
      });
    }
    arc(ORDER_UP, "upper");
    arc(ORDER_LOW, "lower");
    host.innerHTML = html;
    host.addEventListener("click", function (e) {
      var b = e.target.closest(".tooth"); if (!b) return;
      selected = parseInt(b.dataset.id, 10);
      $$(".tooth", host).forEach(function (x) { x.classList.toggle("on", x === b); });
      renderDetail();
    });
  }

  function renderDetail() {
    var box = $("#detail");
    if (!box) return;
    if (!selected) {
      box.innerHTML = '<div class="d-id">32</div><h3>' + t("guide.select") + "</h3>" +
        '<p class="d-empty" style="margin-top:10px"><span class="t-fa">روی هر یک از ۳۲ دندان نمودار بزنید تا پرونده کامل آن را ببینید: نام فارسی، دسته، تعداد ریشه، سن رویش و نکته مراقبتی.</span>' +
        '<span class="t-en">Tap any of the 32 teeth to open its chart entry: Persian name, group, root count, eruption age and care note.</span></p>';
      return;
    }
    var th = toothById(selected);
    if (!th) return;
    var en = state.lang === "en";
    box.innerHTML =
      '<div class="d-id tabular">' + th.id + "</div>" +
      "<h3>" + (en ? th.en : th.fa) + "</h3>" +
      '<div class="d-sub">' + (en ? "FDI " + th.id : "FDI " + th.id + " · " + th.en) + "</div>" +
      '<div class="d-grid">' +
      '<div><div class="k">' + t("guide.number") + '</div><div class="v tabular">' + th.id + "</div></div>" +
      '<div><div class="k">' + t("guide.type") + '</div><div class="v">' + typeName(th.type, en) + "</div></div>" +
      '<div><div class="k">' + t("guide.roots") + '</div><div class="v">' + faNum(th.roots) + "</div></div>" +
      '<div><div class="k">' + t("guide.erupted") + '</div><div class="v">' + (en ? th.erupted_en : th.erupted_fa) + "</div></div>" +
      "</div>" +
      '<p class="d-desc">' + (en ? th.desc_en || th.desc_fa : th.desc_fa) + "</p>" +
      '<div class="d-care"><b>' + t("guide.care") + ":</b> " + (en ? th.care_en || th.care_fa : th.care_fa) + "</div>";
  }

  function typeName(type, en) {
    var m = {
      incisor: ["پیشین", "Incisor"],
      canine: ["نیش", "Canine"],
      premolar: ["آسیاب کوچک", "Premolar"],
      molar: ["آسیاب بزرگ", "Molar"]
    };
    return m[type] ? (en ? m[type][1] : m[type][0]) : type;
  }

  var QUADS = [
    ["ربع راست بالا", "Upper right"], ["ربع چپ بالا", "Upper left"],
    ["ربع چپ پایین", "Lower left"], ["ربع راست پایین", "Lower right"]
  ];

  function initGuide() {
    buildChart();
    renderDetail();
    var start = $("#t-start"), reset = $("#t-reset"), timeEl = $("#t-time"), ring = $("#t-ring");
    if (!start) return;
    var C = 2 * Math.PI * 76;
    if (ring) { ring.style.strokeDasharray = C; ring.style.strokeDashoffset = 0; }

    function paint() {
      var m = Math.floor(timerState.left / 60), s = timerState.left % 60;
      if (timeEl) timeEl.textContent = pad2(m) + ":" + pad2(s);
      if (ring) ring.style.strokeDashoffset = C * (1 - timerState.left / 120);
      var q = timerState.left >= 120 ? -1 : Math.min(3, Math.floor((120 - timerState.left) / 30));
      timerState.quad = q;
      $$(".quad").forEach(function (el, i) {
        el.classList.toggle("on", i === q);
        el.classList.toggle("done", q > i || timerState.left === 0);
        var label = state.lang === "en" ? QUADS[i][1] : QUADS[i][0];
        $(".ql", el).textContent = label;
      });
      $$(".tooth").forEach(function (el) {
        var lit = timerState.running && q >= 0 && quadOf(parseInt(el.dataset.id, 10)) === q + 1;
        el.classList.toggle("lit", lit);
      });
      var qlab = $("#t-quad");
      if (qlab) qlab.textContent = q >= 0 ? (state.lang === "en" ? QUADS[q][1] : QUADS[q][0]) : "—";
    }

    start.addEventListener("click", function () {
      if (timerState.left === 0) timerState.left = 120;
      timerState.running = !timerState.running;
      start.querySelector("span").textContent = timerState.running ? t("guide.pause") : t("guide.start");
      clearInterval(timerState.tick);
      if (timerState.running) {
        timerState.tick = setInterval(function () {
          timerState.left--;
          if (timerState.left <= 0) {
            timerState.left = 0; timerState.running = false;
            clearInterval(timerState.tick);
            start.querySelector("span").textContent = t("guide.start");
            toast(state.lang === "en" ? "Two minutes done — well done." : "دو دقیقه تمام شد؛ آفرین. حالا نخ دندان!");
          }
          paint();
        }, 1000);
      }
      paint();
    });
    reset.addEventListener("click", function () {
      clearInterval(timerState.tick);
      timerState.running = false; timerState.left = 120; timerState.quad = -1;
      start.querySelector("span").textContent = t("guide.start");
      paint();
    });
    paint();
  }

  /* -------------------------------- quiz -------------------------------- */
  var Q = { i: 0, score: 0, ans: [], done: false };

  function initQuiz() {
    var host = $("#quiz-root");
    if (!host) return;
    if (!state.qs.length) {
      host.innerHTML = '<div class="qz-shell"><div class="qz-body"><p class="d-empty">داده سوالات بارگذاری نشد؛ فایل questions.json را بررسی کنید.</p></div></div>';
      return;
    }
    var bp = $("#best-pill");
    if (bp) bp.innerHTML = t("quiz.best") + ": " + faNum(bestScore());
    renderQuiz();
  }

  function renderQuiz() {
    var host = $("#quiz-root");
    if (!host || !state.qs.length) return;
    if (Q.done) { renderResult(); return; }
    var q = state.qs[Q.i], en = state.lang === "en";
    var opts = (en ? q.options_en : q.options_fa) || q.options_fa;
    var picked = Q.ans[Q.i];
    var answered = picked !== undefined;

    var ticks = state.qs.map(function (qq, i) {
      if (Q.ans[i] === undefined) return '<i class="' + (i === Q.i ? "cur" : "") + '"></i>';
      return '<i class="' + (Q.ans[i] === qq.answer ? "done" : "wrong") + '"></i>';
    }).join("");

    var optHtml = opts.map(function (o, i) {
      var cls = "opt";
      if (answered) {
        if (i === q.answer) cls += " correct";
        else if (i === picked) cls += " wrong";
      }
      return '<button class="' + cls + '" type="button" data-i="' + i + '"' + (answered ? " disabled" : "") + '>' +
        '<span class="k">' + "ABCD"[i] + "</span><span>" + o + "</span></button>";
    }).join("");

    host.innerHTML =
      '<div class="qz-shell">' +
      '<div class="qz-bar"><div class="qz-ticks">' + ticks + "</div>" +
      '<div class="qz-meta">' + t("quiz.q") + " " + faNum(Q.i + 1) + " " + t("quiz.of") + " " + faNum(state.qs.length) + "</div></div>" +
      '<div class="qz-body">' +
      '<span class="qz-cat">' + q.cat + " · " + faNum(q.points) + "</span>" +
      '<h2 class="qz-q">' + (en ? q.q_en : q.q_fa) + "</h2>" +
      '<div class="opts">' + optHtml + "</div>" +
      (answered ? '<div class="explain"><b>' +
        (picked === q.answer ? "✓ " + t("quiz.correct") : "✕ " + t("quiz.wrong") + " — " + opts[q.answer]) +
        ".</b> " + (en ? q.explain_en : q.explain_fa) + "</div>" : "") +
      "</div>" +
      '<div class="qz-foot"><div class="qz-score">' + t("quiz.score") + ": <b>" + faNum(Q.score) + "</b></div>" +
      (answered
        ? '<button class="btn" id="q-next"><span>' + (Q.i + 1 >= state.qs.length ? t("quiz.done") : t("cta.next")) + "</span></button>"
        : '<span class="qz-meta">' + (en ? "Choose one answer" : "یک گزینه را انتخاب کنید") + "</span>") +
      "</div></div>";

    $$(".opt", host).forEach(function (b) {
      b.addEventListener("click", function () {
        var i = parseInt(b.dataset.i, 10);
        Q.ans[Q.i] = i;
        if (i === q.answer) Q.score += q.points;
        renderQuiz();
      });
    });
    var next = $("#q-next", host);
    if (next) next.addEventListener("click", function () {
      if (Q.i + 1 >= state.qs.length) { Q.done = true; saveBest(); renderQuiz(); }
      else { Q.i++; renderQuiz(); window.scrollTo({ top: $("#quiz").offsetTop - 60, behavior: "smooth" }); }
    });
  }

  function saveBest() {
    var best = parseInt(localStorage.getItem("sh_best") || "0", 10);
    if (Q.score > best) localStorage.setItem("sh_best", String(Q.score));
  }
  function bestScore() { return parseInt(localStorage.getItem("sh_best") || "0", 10); }

  function renderResult() {
    var host = $("#quiz-root");
    var total = state.qs.reduce(function (a, q) { return a + q.points; }, 0);
    var pct = Math.round((Q.score / total) * 100);
    var lvl = pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 60 ? 1 : 0;
    var en = state.lang === "en";
    var right = Q.ans.filter(function (a, i) { return a === state.qs[i].answer; }).length;
    var C = 2 * Math.PI * 84;

    var review = state.qs.map(function (q, i) {
      var ok = Q.ans[i] === q.answer;
      var opts = (en ? q.options_en : q.options_fa) || q.options_fa;
      return '<div class="rev-item"><div class="rev-q"><span class="badge ' + (ok ? "ok" : "no") + '">' +
        (ok ? t("quiz.correct") : t("quiz.wrong")) + "</span><span>" + faNum(i + 1) + ". " + (en ? q.q_en : q.q_fa) + "</span></div>" +
        '<div class="rev-a"><b>' + t("quiz.correct") + ": " + opts[q.answer] + "</b> — " + (en ? q.explain_en : q.explain_fa) + "</div></div>";
    }).join("");

    host.innerHTML =
      '<div class="qz-shell"><div class="result">' +
      '<div class="res-ring"><svg width="100%" height="100%" viewBox="0 0 190 190">' +
      '<circle class="rbg" cx="95" cy="95" r="84"></circle>' +
      '<circle class="rfg" cx="95" cy="95" r="84" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"></circle></svg>' +
      '<div class="res-num"><b>' + faNum(pct) + "<span style='font-size:22px'>٪</span></b><span>" + t("quiz.score") + " " + faNum(Q.score) + "/" + faNum(total) + "</span></div></div>" +
      '<h2 class="res-title">' + t("quiz.done") + " — " + t("quiz.level" + lvl) + "</h2>" +
      '<p class="res-text">' + t("quiz.level" + lvl + "s") + "</p>" +
      '<div class="res-stats">' +
      '<div>' + t("quiz.correct") + "<b>" + faNum(right) + "/" + faNum(state.qs.length) + "</b></div>" +
      '<div>' + t("quiz.score") + "<b>" + faNum(Q.score) + "/" + faNum(total) + "</b></div>" +
      '<div>' + t("quiz.best") + "<b>" + faNum(Math.max(bestScore(), Q.score)) + "</b></div>" +
      "</div>" +
      '<div class="timer-actions" style="justify-content:center">' +
      '<button class="btn" id="q-re"><span>' + t("cta.restart") + "</span></button>" +
      '<a class="btn btn-ghost" href="services.html"><span>' + t("sec.faq") + "</span></a></div>" +
      "</div>" +
      '<div class="qz-body" style="border-top:1px solid var(--line)"><h3 style="font-weight:900;font-size:20px;margin-bottom:6px">' +
      t("quiz.review") + "</h3><div class=\"review\">" + review + "</div></div></div>";

    var fg = $(".rfg", host);
    if (fg) requestAnimationFrame(function () { fg.style.strokeDashoffset = C * (1 - pct / 100); });
    var bp2 = $("#best-pill");
    if (bp2) bp2.textContent = t("quiz.best") + ": " + faNum(Math.max(bestScore(), Q.score));
    var re = $("#q-re", host);
    if (re) re.addEventListener("click", function () {
      Q = { i: 0, score: 0, ans: [], done: false };
      renderQuiz();
      window.scrollTo({ top: $("#quiz").offsetTop - 60, behavior: "smooth" });
    });
  }

  /* ------------------------------ contact ------------------------------- */
  function initContact() {
    var f = $("#book-form");
    if (!f) return;
    fillServiceSelect();
    var bestP = $("#best-pill");
    if (bestP) bestP.innerHTML = t("quiz.best") + ": " + faNum(bestScore());
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;
      function check(id, test) {
        var input = $("#" + id, f), field = input.closest(".field");
        var good = test(input.value.trim());
        field.classList.toggle("bad", !good);
        if (!good) ok = false;
        return good;
      }
      check("f-name", function (v) { return v.length >= 3; });
      check("f-phone", function (v) { return /^09\d{9}$/.test(v.replace(/[\s-]/g, "")); });
      check("f-service", function (v) { return v !== ""; });
      if (!ok) {
        toast(state.lang === "en" ? "Please fix the highlighted fields." : "لطفاً فیلدهای مشخص‌شده را درست کنید.");
        var bad = $(".field.bad input, .field.bad select", f);
        if (bad) bad.focus();
        return;
      }
      var btn = f.querySelector('button[type="submit"] span');
      var old = btn.textContent;
      btn.textContent = state.lang === "en" ? "Sending…" : "در حال ارسال…";
      setTimeout(function () {
        btn.textContent = old;
        f.reset();
        toast(t("form.ok"));
      }, 900);
    });
    $$("#book-form input, #book-form select").forEach(function (el) {
      el.addEventListener("input", function () { el.closest(".field").classList.remove("bad"); });
    });
  }

  /* ------------------------------- boot --------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    var notice = document.createElement("div");
    notice.className = "notice"; notice.id = "notice";
    body.insertBefore(notice, body.firstChild);
    var toastEl = document.createElement("div");
    toastEl.className = "toast"; toastEl.id = "toast";
    toastEl.setAttribute("role", "status");
    body.appendChild(toastEl);
    boot();
  });
})();
