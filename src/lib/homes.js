import properties from "../data/properties.js";

/** Sample entries are never shown. */
export const homes = properties.filter((p) => !p.sample);

/** Line drawing for a listing that has no photo yet. */
export function placeholder(type) {
  var bg = { plot: "#21344e", villa: "#2d4260", house: "#27405e" }[type] || "#21344e";
  var art = {
    plot: "<path d='M70 190h260M90 190l30-40h60l30 40M200 190l25-30h50l25 30' fill='none'/><path d='M100 150v-30M135 150v-45M170 150v-25' fill='none' stroke-dasharray='4 6'/>",
    villa: "<path d='M90 190V120l110-55 110 55v70zM90 120h220' fill='none'/><rect x='185' y='145' width='30' height='45' fill='none'/><rect x='120' y='135' width='30' height='25' fill='none'/><rect x='250' y='135' width='30' height='25' fill='none'/><path d='M60 190h280' fill='none'/>",
    house: "<path d='M110 190V125l90-55 90 55v65zM60 190h280' fill='none'/><rect x='180' y='145' width='40' height='45' fill='none'/><rect x='132' y='130' width='28' height='22' fill='none'/><path d='M255 85v-25h18v38' fill='none'/>"
  }[type] || "";
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 250'><defs><pattern id='g' width='24' height='24' patternUnits='userSpaceOnUse'><path d='M24 0H0V24' fill='none' stroke='#d5a575' stroke-opacity='.10'/></pattern></defs><rect width='400' height='250' fill='" + bg + "'/><rect width='400' height='250' fill='url(#g)'/><g stroke='#d5a575' stroke-width='3' stroke-linejoin='round' stroke-linecap='round' opacity='.9'>" + art + "</g></svg>";
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
