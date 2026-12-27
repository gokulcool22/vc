import site from "../data/site.js";
import { first, loan, rupees, valid } from "../lib/emi.js";

var strings = JSON.parse(document.getElementById("strings").textContent);
var t = function (k) { return strings[k]; };
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function wa(text) { return "https://wa.me/" + site.whatsapp + "?text=" + encodeURIComponent(text); }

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

/* ---- festive ribbon ---- */
$(".ribbon-x").addEventListener("click", function () {
  document.documentElement.classList.add("no-ribbon");
  try { localStorage.setItem("festiveClosed", window.FESTIVE); } catch (e) {}
});

/* ---- project gallery + lightbox ---- */
var tiles = $$(".g-item"), photos = tiles.map(function (b) { return { src: b.dataset.src, w: +b.dataset.w, h: +b.dataset.h, alt: b.getAttribute("aria-label") }; });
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
  lbIdx = (i + photos.length) % photos.length;
  var p = photos[lbIdx], img = $("img", lb);
  img.width = p.w; img.height = p.h; img.src = p.src; img.alt = p.alt;
  $("figcaption", lb).textContent = p.alt + " (" + (lbIdx + 1) + " / " + photos.length + ")";
  var n = new Image(); n.src = photos[(lbIdx + 1) % photos.length].src;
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
  if (lbOpener) lbOpener.focus({ preventScroll: true });
}
/* fetch the full photo as soon as the pointer is over its thumbnail */
$("#gallery").addEventListener("pointerover", function (e) {
  var b = e.target.closest(".g-item"); if (b) new Image().src = photos[tiles.indexOf(b)].src;
});
document.addEventListener("click", function (e) {
  var b = e.target.closest(".g-item"); if (b) openLb(tiles.indexOf(b), b);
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
/* the payment rolls from the old figure to the new one; screen readers get only the final figure */
var emiNow = loan(first).emi, emiRun = 0;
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
  var v = { price: +$("#emiPrice").value, down: +$("#emiDown").value, rate: +$("#emiRate").value, years: +$("#emiYears").value };
  var ok = valid(v), msg = t("emi.msg");
  $("#emiHint").textContent = v.price > 0 ? rupees(v.price) : "";
  if (ok) {
    var r = loan(v);
    rollEmi(r.emi);
    $("#emiShare").style.setProperty("--s", r.share);
    $("#emiLoan").textContent = rupees(r.loan);
    $("#emiInterest").textContent = rupees(r.interest);
    msg += "\n" + t("emi.price") + ": " + rupees(v.price) + "\n" + t("emi.loan") + ": " + rupees(r.loan) + "\n" + t("emi.years") + ": " + v.years;
  } else {
    cancelAnimationFrame(emiRun); emiNow = 0; $("#emiSay").textContent = "";
    $("#emiOut").textContent = "—"; $("#emiLoan").textContent = "—"; $("#emiInterest").textContent = "—";
  }
  $(".result .note").textContent = t(ok ? "emi.note" : "emi.invalid");
  $("#emiWa").href = wa(msg);
}
function updateFinder() {
  var need = $('input[name="need"]:checked').parentNode.textContent.trim(), area = $("#findArea").value.trim(), budget = $("#findBudget");
  var msg = t("find.msg") + ": " + need;
  if (area) msg += "\n" + t("find.area") + ": " + area;
  msg += "\n" + t("find.budget") + ": " + budget.options[budget.selectedIndex].text;
  $("#findWa").href = wa(msg);
}
$("#emiForm").addEventListener("input", updateEmi);
$("#emiForm").addEventListener("submit", function (e) { e.preventDefault(); });
$("#finder").addEventListener("input", updateFinder);
$("#finder").addEventListener("change", updateFinder);

/* the other language opens at the section being read, and the choice is remembered */
$("#langBtn").addEventListener("click", function () {
  try { localStorage.setItem("lang", this.lang); } catch (e) {}
  var mid = window.innerHeight / 2, now = $$("main section[id]").filter(function (s) { var r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; })[0];
  this.href = this.getAttribute("href").split(/[?#]/)[0] + location.search + (now ? "#" + now.id : "");
});
if ($("#filters")) $("#filters").addEventListener("click", function (e) {
  var b = e.target.closest("[data-filter]"); if (!b) return;
  $$(".chip").forEach(function (c) { c.classList.toggle("active", c === b); });
  $$(".prop").forEach(function (p) { p.hidden = b.dataset.filter !== "all" && p.dataset.type !== b.dataset.filter; });
});
var burger = $("#burger"), menu = $("#menu");
function closeMenu() { menu.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
burger.addEventListener("click", function () {
  var o = menu.classList.toggle("open"); burger.setAttribute("aria-expanded", o);
});
$$("#menu a").forEach(function (a) { a.addEventListener("click", closeMenu); });
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
document.addEventListener("click", function (e) { if (!e.target.closest(".nav")) closeMenu(); });

updateEmi();
updateFinder();
