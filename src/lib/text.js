import i18n from "../data/i18n.js";
import site from "../data/site.js";

/** t("key") in the page language; falls back to English if a Tamil text is missing. */
export const text = (lang) => (key) => {
  const s = i18n[lang][key] ?? i18n.en[key];
  if (s === undefined) throw new Error(`Missing text: ${key}`);
  return s;
};
export const wa = (message) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
