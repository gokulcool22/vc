/* Visitor statistics (Vercel Web Analytics, no cookies).
   Taps on WhatsApp and Call are counted as views of "/tap/…", because the free plan has no separate tap events. */
import { inject, pageview } from "@vercel/analytics";

if (location.hostname.endsWith(".vercel.app")) {
  inject({ framework: "astro", disableAutoTrack: true });
  pageview({ route: location.pathname, path: location.pathname });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-tap]"); if (!a) return;
    var path = "/tap/" + (a.dataset.tap === "call" ? "call" : "whatsapp-" + a.dataset.tap);
    pageview({ route: path, path: path });
  });
}
