(function () {
  var S = window.SITE, T = window.I18N, P = window.PROPERTIES || [];
  var lang = localStorage.getItem("lang") || "en";
  var filter = "all";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var t = function (k) { return (T[lang] && T[lang][k]) || T.en[k] || ""; };

  function wa(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }

  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  function placeholder(type) {
    var bg = { plot: "#21344e", villa: "#2d4260", house: "#27405e" }[type] || "#21344e";
    var art = {
      plot: "<path d='M70 190h260M90 190l30-40h60l30 40M200 190l25-30h50l25 30' fill='none'/><path d='M100 150v-30M135 150v-45M170 150v-25' fill='none' stroke-dasharray='4 6'/>",
      villa: "<path d='M90 190V120l110-55 110 55v70zM90 120h220' fill='none'/><rect x='185' y='145' width='30' height='45' fill='none'/><rect x='120' y='135' width='30' height='25' fill='none'/><rect x='250' y='135' width='30' height='25' fill='none'/><path d='M60 190h280' fill='none'/>",
      house: "<path d='M110 190V125l90-55 90 55v65zM60 190h280' fill='none'/><rect x='180' y='145' width='40' height='45' fill='none'/><rect x='132' y='130' width='28' height='22' fill='none'/><path d='M255 85v-25h18v38' fill='none'/>"
    }[type] || "";
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 250'><defs><pattern id='g' width='24' height='24' patternUnits='userSpaceOnUse'><path d='M24 0H0V24' fill='none' stroke='#d5a575' stroke-opacity='.10'/></pattern></defs><rect width='400' height='250' fill='" + bg + "'/><rect width='400' height='250' fill='url(#g)'/><g stroke='#d5a575' stroke-width='3' stroke-linejoin='round' stroke-linecap='round' opacity='.9'>" + art + "</g></svg>";
    return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
  }

  function renderProps() {
    var list = P.filter(function (p) { return filter === "all" || p.type === filter; });
    $("#props").innerHTML = list.map(function (p) {
      var img = p.images && p.images[0];
      var msg = t("wa.property") + p.title[lang] + " (" + p.location[lang] + ")";
      return '<article class="prop">' +
        '<div class="prop-img"><img loading="lazy" src="' + (img || placeholder(p.type)) + '" alt="' + esc(p.title[lang]) + '">' +
        (img ? "" : '<span class="badge">' + esc(t("prop.sample")) + "</span>") + "</div>" +
        '<div class="prop-body"><h3>' + esc(p.title[lang]) + "</h3>" +
        '<p class="loc"><svg class="ic"><use href="#i-pin"/></svg>' + esc(p.location[lang]) + "</p>" +
        '<p class="meta">' + esc(p.size[lang]) + "</p>" +
        '<p class="price">' + esc(p.price[lang]) + "</p>" +
        "<p>" + esc(p.desc[lang]) + "</p>" +
        '<a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="' + wa(msg) + '"><svg class="ic"><use href="#i-wa"/></svg>' + esc(t("prop.enquire")) + "</a></div></article>";
    }).join("");
    reveal(".prop");
  }

  function apply() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-wa]").forEach(function (el) {
      el.href = wa(t(el.getAttribute("data-wa")));
      el.target = "_blank"; el.rel = "noopener";
    });
    $("#langBtn").textContent = lang === "en" ? "தமிழ்" : "English";
    $("#cPhone").textContent = S.phoneDisplay; $("#cPhone").href = "tel:" + S.phone;
    $("#mCall").href = "tel:" + S.phone; $("#cCall").href = "tel:" + S.phone;
    $("#cEmail").textContent = S.email; $("#cEmail").href = "mailto:" + S.email;
    $("#cAddr").textContent = S.address[lang]; $("#cHours").textContent = S.hours[lang];
    $("#yr").textContent = new Date().getFullYear();
    renderProps();
  }


  /* ---- motion ---- */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var io = (!reduce && "IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add("in"); io.unobserve(en.target);
      var n = en.target.querySelector("[data-count]"); if (n) countUp(n);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }) : null;

  function countUp(el) {
    var end = parseInt(el.getAttribute("data-count"), 10), t0 = null;
    function step(ts) {
      t0 = t0 || ts; var k = Math.min((ts - t0) / 1300, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    }
    el.textContent = "0"; requestAnimationFrame(step);
  }

  function reveal(sel) {
    if (!io) return;
    $$(sel).forEach(function (el, i) {
      if (el.classList.contains("reveal")) return;
      el.classList.add("reveal");
      el.style.setProperty("--d", (i % 4) * 0.09 + "s");
      io.observe(el);
    });
  }
  var header = $(".site-header");
  window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 24); }, { passive: true });

  $("#langBtn").addEventListener("click", function () {
    lang = lang === "en" ? "ta" : "en"; localStorage.setItem("lang", lang); apply();
  });
  $("#filters").addEventListener("click", function (e) {
    var b = e.target.closest("[data-filter]"); if (!b) return;
    filter = b.getAttribute("data-filter");
    $$(".chip").forEach(function (c) { c.classList.toggle("active", c === b); });
    renderProps();
  });
  var burger = $("#burger"), menu = $("#menu");
  function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.addEventListener("click", function () {
    var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
  });
  $$("#menu a").forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".nav")) closeMenu(); });

  apply();
  reveal(".section h2,.section .sub,.split>*,.card,.quote,.steps li,.filters,.loan-inner>*,.loan h2");
})();
