(function () {
  var S = window.SITE, T = window.I18N, P = (window.PROPERTIES || []).filter(function (p) { return !p.sample; }), PR = window.PROJECTS || [];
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
  }

  function apply() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    /* one mask per headline line, so each line can rise into place on the first visit */
    $(".hero h1").innerHTML = t("hero.title").split("\n").map(function (s) { return '<span class="ln"><span>' + esc(s) + "</span></span>"; }).join(" ");
    /* the last digit of 2027 rolls over from 6; screen readers get the plain sentence */
    $("#greeting").innerHTML = '<span class="sr">' + esc(t("fest.newyear")) + '</span><span aria-hidden="true">' + esc(t("fest.newyear")).replace("2027", '202<span class="flip"><i>6</i><b>7</b></span>') + "</span>";
    $$("[data-wa]").forEach(function (el) {
      el.href = wa(t(el.getAttribute("data-wa")));
      el.target = "_blank"; el.rel = "noopener";
    });
    $("#langBtn").textContent = lang === "en" ? "தமிழ்" : "English";
    $("#cPhone").textContent = S.phoneDisplay; $("#cPhone").href = "tel:" + S.phone;
    $("#mCall").href = "tel:" + S.phone;
    $("#cEmail").textContent = S.email; $("#cEmail").href = "mailto:" + S.email;
    $("#cAddr").textContent = S.address[lang]; $("#cHoursRow").hidden = !S.hours; if (S.hours) $("#cHours").textContent = S.hours[lang];
    $("#reviews").hidden = !S.showReviews;
    $$("[data-listings]").forEach(function (el) { el.hidden = !P.length; });
    $("#yr").textContent = new Date().getFullYear();
    $$("[data-proj]").forEach(function (im) {
      var p = PR.filter(function (x) { return x.id === im.getAttribute("data-proj"); })[0];
      if (p) im.alt = p.alt[lang];
    });
    renderProps();
    $(".ribbon-x").setAttribute("aria-label", t("fest.close"));
    updateEmi();
    updateFinder();
    if (typeof renderGallery === "function") renderGallery();
    if (lb && !lb.hidden) { labelLb(); showLb(lbIdx); }
  }

  /* ---- motion ---- */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var header = $(".site-header");
  window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 24); }, { passive: true });


  /* Runs once when the element first comes into view. Without support, or with reduced motion, content is simply there. */
  function once(el, amount, clearAfter) {
    if (reduce || !("IntersectionObserver" in window)) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    el.classList.add("veil");
    var o = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      o.disconnect(); el.classList.add("open"); el.classList.remove("veil");
      setTimeout(function () { el.classList.remove("open"); }, clearAfter);
    }, { rootMargin: "0px 0px -" + amount + "% 0px" });
    o.observe(el);
  }
  once($("#gallery"), 18, 2600);
  once($(".rows"), 18, 2600);

  /* questions open and close smoothly; a second tap reverses from where it is */
  if (!reduce && Element.prototype.animate) $$(".faq details").forEach(function (d) {
    var s = $("summary", d), run = null, opening = false;
    s.addEventListener("click", function (e) {
      e.preventDefault();
      var from = d.offsetHeight;
      opening = run ? !opening : !d.open;
      if (run) run.cancel();
      d.open = true; d.classList.toggle("shut", !opening);
      var to = opening ? d.offsetHeight : s.offsetHeight + 1;
      d.style.overflow = "hidden";
      run = d.animate({ height: [from + "px", to + "px"] }, { duration: 280, easing: "cubic-bezier(.2,.7,.2,1)" });
      run.onfinish = function () { run = null; d.open = opening; d.classList.remove("shut"); d.style.overflow = ""; };
    });
  });

  /* desktop menu: mark the section being read */
  if ("IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = $('#menu a[href="#' + e.target.id + '"]');
        if (e.isIntersecting) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -54% 0px" });
    $$("#menu a").forEach(function (a) { var s = $(a.getAttribute("href")); if (s) spy.observe(s); });
  }

  /* ---- "How it works" path: a gold line drawn by scrolling ---- */
  (function () {
    var box = $("#path"); if (!box || reduce) return;
    var line = $(".path-line", box), dots = $$(".step-n", box), home = $(".path-home", box), max = 0, tick = false;
    box.classList.add("live");
    function draw() {
      tick = false;
      var wide = window.innerWidth >= 960, r = line.getBoundingClientRect(), vh = window.innerHeight, p;
      if (wide) p = (vh * 0.85 - r.top) / (vh * 0.45);      /* across, while the row rises up the screen */
      else p = (vh * 0.62 - r.top) / r.height;              /* down, following the reader */
      p = Math.max(0, Math.min(1, p));
      if (p <= max) return;                                 /* never un-draws */
      max = p;
      box.style.setProperty("--p", p.toFixed(4));
      dots.forEach(function (d, i) {
        var li = d.parentNode, at = wide ? li.offsetLeft / box.offsetWidth : (li.offsetTop - line.offsetTop + 22) / line.offsetHeight;
        if (p >= at) li.classList.add("lit");
      });
      if (p >= 0.995) home.classList.add("lit");
    }
    function queue() { if (!tick) { tick = true; requestAnimationFrame(draw); } }
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    draw();
  })();

  /* ---- New Year: a few small fireworks behind the headline, once per page load ---- */
  (function () {
    var c = $(".fireworks"), root = document.documentElement;
    if (!window.FESTIVE || root.classList.contains("no-ribbon") || reduce || !c.getContext) return;
    var g = c.getContext("2d"), W = c.clientWidth, H = Math.min(c.clientHeight, window.innerHeight), d = Math.min(2, window.devicePixelRatio || 1);
    c.width = W * d; c.height = c.clientHeight * d; g.scale(d, d); g.lineCap = "round";
    var wide = W >= 900, R = wide ? 150 : 95, GOLD = ["#d5a575", "#ffd796"], SAND = ["#ebd6bb", "#fff3d6"], GREEN = ["#4fae78", "#a5dcb9"];
    /* when (ms), where (share of the visible area), colours, size */
    var shows = (wide ? [[700, .47, .2, GOLD, 1], [1500, .05, .17, GREEN, .7], [2200, .33, .16, SAND, .85], [3100, .95, .3, GOLD, .8], [3800, .44, .62, GREEN, .75], [4600, .2, .14, GOLD, 1]]
      : [[700, .8, .1, GOLD, 1], [1600, .18, .08, GREEN, .75], [2500, .88, .34, SAND, .8], [3400, .5, .09, GOLD, .9], [4300, .84, .14, GREEN, .8]]).map(function (s) {
      var n = Math.round(34 * s[4]) + 10, sparks = [];
      for (var i = 0; i < n; i++) sparks.push({ a: i / n * 6.283 + Math.random() * .12, v: (.55 + .45 * Math.random()) * R * s[4], c: s[3][i % 2], w: i % 3 ? 1.6 : 2.4 });
      return { t: s[0], x: s[1] * W, y: s[2] * H, sparks: sparks, c: s[3][1] };
    });
    var UP = 450, LIFE = 1700, t0 = 0;
    function at(s, p, k) { var e = 1 - Math.pow(1 - k, 3); return [s.x + Math.cos(p.a) * p.v * e, s.y + Math.sin(p.a) * p.v * e + 46 * k * k]; }
    requestAnimationFrame(function frame(now) {
      if (!t0) t0 = now;
      var live = false; g.clearRect(0, 0, W, c.clientHeight);
      shows.forEach(function (s) {
        var t = now - t0 - s.t;
        if (t < LIFE) live = true;
        if (t < -UP || t > LIFE) return;
        if (t < 0) {                                   /* the spark climbing up */
          var q = 1 + t / UP, y = s.y + 130 * Math.pow(1 - q, 2);
          g.globalAlpha = .8 * q; g.strokeStyle = s.c; g.lineWidth = 2; g.beginPath(); g.moveTo(s.x, y + 16 * (1 - q) + 3); g.lineTo(s.x, y); g.stroke(); return;
        }
        var k = t / LIFE;
        s.sparks.forEach(function (p) {
          var a = at(s, p, Math.max(0, k - .07)), b = at(s, p, k);
          g.globalAlpha = Math.pow(1 - k, 1.4); g.strokeStyle = p.c; g.lineWidth = p.w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
        });
      });
      if (live) requestAnimationFrame(frame); else g.clearRect(0, 0, W, c.clientHeight);
    });
  })();

  /* ---- festive ribbon ---- */
  $(".ribbon-x").addEventListener("click", function () {
    document.documentElement.classList.add("no-ribbon");
    try { localStorage.setItem("festiveClosed", window.FESTIVE); } catch (e) {}
  });

  /* ---- project gallery + lightbox ---- */
  function renderGallery() {
    var g = $("#gallery"); if (!g) return;
    g.innerHTML = PR.map(function (p, i) {
      return '<button type="button" class="g-item" style="--i:' + i + '" data-i="' + i + '" aria-label="' + esc(p.alt[lang]) + '">' +
        '<img loading="lazy" src="' + p.thumb + '" srcset="' + p.thumb + " " + p.tw + "w, " + p.src + " " + p.w + 'w" sizes="(min-width:1000px) 590px, (min-width:640px) 48vw, 82vw" width="' + p.tw + '" height="' + p.th + '" alt="' + esc(p.alt[lang]) + '">' +
        '<span class="g-name" aria-hidden="true">' + esc(p.name[lang]) + "</span></button>";
    }).join("");
    markSlide();
  }
  /* phones: the gallery is a swipe row; highlight the photo nearest the centre */
  var slideTick = false;
  function markSlide() {
    slideTick = false;
    var g = $("#gallery"), items = $$(".g-item", g), mid = g.scrollLeft + g.clientWidth / 2, best = 0, gap = Infinity;
    items.forEach(function (el, i) {
      var d = Math.abs(el.offsetLeft - g.offsetLeft + el.offsetWidth / 2 - mid);
      if (d < gap) { gap = d; best = i; }
    });
    items.forEach(function (el, i) { el.classList.toggle("on", i === best); });
    $("#gCount").textContent = (best + 1) + " / " + items.length;
  }
  $("#gallery").addEventListener("scroll", function () {
    if (!slideTick) { slideTick = true; requestAnimationFrame(markSlide); }
  }, { passive: true });
  var lb, lbIdx = 0, lbOpener = null;
  function buildLb() {
    lb = document.createElement("div");
    lb.className = "lb"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.innerHTML = '<button type="button" class="lb-btn lb-close">&times;</button>' +
      '<button type="button" class="lb-btn lb-prev">&#8249;</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button type="button" class="lb-btn lb-next">&#8250;</button>';
    document.body.appendChild(lb);
    $(".lb-close", lb).addEventListener("click", closeLb);
    $(".lb-prev", lb).addEventListener("click", function () { step(-1); });
    $(".lb-next", lb).addEventListener("click", function () { step(1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") closeLb(); });
    var x0 = null;
    lb.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  }
  function labelLb() {
    $(".lb-close", lb).setAttribute("aria-label", t("lb.close"));
    $(".lb-prev", lb).setAttribute("aria-label", t("lb.prev"));
    $(".lb-next", lb).setAttribute("aria-label", t("lb.next"));
    lb.setAttribute("aria-label", t("projects.title"));
  }
  function step(d) {
    showLb(lbIdx + d);
    var img = $("img", lb);
    if (!reduce && img.animate) img.animate([{ opacity: 0, transform: "translateX(" + d * 48 + "px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,.7,.2,1)" });
  }
  function showLb(i) {
    lbIdx = (i + PR.length) % PR.length;
    var p = PR[lbIdx], img = $("img", lb);
    img.width = p.w; img.height = p.h; img.src = p.src; img.alt = p.alt[lang];
    $("figcaption", lb).textContent = p.alt[lang] + " (" + (lbIdx + 1) + " / " + PR.length + ")";
    var n = new Image(); n.src = PR[(lbIdx + 1) % PR.length].src;
  }
  function openLb(i, opener) {
    if (!lb) buildLb();
    lbOpener = opener; labelLb(); showLb(i);
    var from = opener.getBoundingClientRect();
    lb.hidden = false; document.body.style.overflow = "hidden";
    $(".lb-close", lb).focus();
    if (canZoom()) {
      /* the photo needs its real size before it can grow from the thumbnail; wait 600ms at most */
      var img = $("img", lb), started = false;
      img.style.visibility = "hidden";
      var go = function () {
        if (started) return; started = true;
        img.style.visibility = "";
        if (!lb.hidden && !lb.classList.contains("closing") && img.getBoundingClientRect().width) zoom(img, from, false);
      };
      img.decode().then(go, go); setTimeout(go, 600);
    }
  }
  /* wider screens: the photo grows out of its place in the gallery and back */
  function canZoom() { return !reduce && window.innerWidth >= 640 && !!Element.prototype.animate; }
  function zoom(img, r, back) {
    var b = img.getBoundingClientRect(), s = Math.max(r.width / b.width, r.height / b.height);
    /* thumbnails are cropped, so scale evenly and open the crop as it grows */
    var cx = Math.max(0, (b.width - r.width / s) / 2), cy = Math.max(0, (b.height - r.height / s) / 2);
    var small = { transform: "translate(" + (r.left + r.width / 2 - b.left - b.width / 2) + "px," + (r.top + r.height / 2 - b.top - b.height / 2) + "px) scale(" + s + ")", clipPath: "inset(" + cy + "px " + cx + "px)" };
    var full = { transform: "none", clipPath: "inset(0px 0px)" };
    return img.animate(back ? [full, small] : [small, full], { duration: back ? 320 : 460, easing: "cubic-bezier(.2,.8,.2,1)", fill: back ? "forwards" : "none" });
  }
  function closeLb() {
    if (!lb || lb.hidden) return;
    if (lb.classList.contains("closing")) return;
    var img = $("img", lb), home = $$(".g-item")[lbIdx], r = home.getBoundingClientRect();
    document.body.style.overflow = "";
    if (canZoom() && r.bottom > 0 && r.top < window.innerHeight) {
      img.getAnimations().forEach(function (a) { a.cancel(); });
      lb.classList.add("closing");
      var anim = zoom(img, r, true);
      anim.onfinish = function () { lb.hidden = true; lb.classList.remove("closing"); anim.cancel(); };
    } else lb.hidden = true;
    if (lbOpener) (lbOpener.isConnected ? lbOpener : home).focus({ preventScroll: true });
  }
  /* fetch the full photo as soon as the pointer is over its thumbnail */
  $("#gallery").addEventListener("pointerover", function (e) {
    var b = e.target.closest(".g-item"); if (b) new Image().src = PR[parseInt(b.getAttribute("data-i"), 10)].src;
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".g-item"); if (b) openLb(parseInt(b.getAttribute("data-i"), 10), b);
  });
  document.addEventListener("keydown", function (e) {
    if (!lb || lb.hidden || lb.classList.contains("closing")) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Tab") {
      var f = $$(".lb-btn", lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  /* ---- EMI calculator + requirement picker ---- */
  function rupees(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  /* the payment rolls from the old figure to the new one; screen readers get only the final figure */
  var emiNow = 0, emiRun = 0;
  function rollEmi(to) {
    var out = $("#emiOut"), from = emiNow, t0 = 0;
    cancelAnimationFrame(emiRun); $("#emiSay").textContent = rupees(to);
    if (reduce || !from || Math.round(from) === Math.round(to)) { emiNow = to; out.textContent = rupees(to); return; }
    (function frame(now) {
      if (now && !t0) t0 = now;
      var p = now ? Math.min(1, (now - t0) / 450) : 0;
      emiNow = from + (to - from) * (1 - Math.pow(1 - p, 3));
      out.textContent = rupees(emiNow);
      if (p < 1) emiRun = requestAnimationFrame(frame); else emiNow = to;
    })(0);
  }
  function updateEmi() {
    var price = +$("#emiPrice").value, down = +$("#emiDown").value, rate = +$("#emiRate").value, years = +$("#emiYears").value;
    var ok = price > 0 && down >= 20 && down <= 90 && rate >= 0 && rate <= 20 && years >= 1 && years <= 30;
    var msg = t("emi.msg");
    $("#emiHint").textContent = price > 0 ? rupees(price) : "";
    if (ok) {
      var loan = price * (1 - down / 100), r = rate / 1200, n = Math.round(years * 12);
      var emi = r ? loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : loan / n;
      rollEmi(emi);
      $("#emiShare").style.setProperty("--s", (loan / (emi * n)).toFixed(4));
      $("#emiLoan").textContent = rupees(loan);
      $("#emiInterest").textContent = rupees(emi * n - loan);
      msg += "\n" + t("emi.price") + ": " + rupees(price) + "\n" + t("emi.loan") + ": " + rupees(loan) + "\n" + t("emi.years") + ": " + years;
    } else {
      cancelAnimationFrame(emiRun); emiNow = 0; $("#emiSay").textContent = "";
      $("#emiOut").textContent = "—"; $("#emiLoan").textContent = "—"; $("#emiInterest").textContent = "—";
    }
    $(".result .note").textContent = t(ok ? "emi.note" : "emi.invalid");
    $("#emiWa").href = wa(msg);
  }
  function updateFinder() {
    var need = $('input[name="need"]:checked').value, area = $("#findArea").value.trim(), budget = $("#findBudget").value;
    var msg = t("find.msg") + ": " + t("find." + need);
    if (area) msg += "\n" + t("find.area") + ": " + area;
    msg += "\n" + t("find.budget") + ": " + t("find." + budget);
    $("#findWa").href = wa(msg);
  }
  $("#emiForm").addEventListener("input", updateEmi);
  $("#emiForm").addEventListener("submit", function (e) { e.preventDefault(); });
  $("#finder").addEventListener("input", updateFinder);
  $("#finder").addEventListener("change", updateFinder);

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
})();
