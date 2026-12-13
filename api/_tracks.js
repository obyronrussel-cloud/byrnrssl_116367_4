const F = "Formula 1", F2 = "Formula 2", F3 = "Formula 3", W = "World Endurance Championship (WEC)", SBK = "WorldSBK", GP = ["MotoGP", "Moto2", "Moto3"];
const categories = [F, F2, F3, "F1 Academy", ...GP, SBK, W, "IMSA", "IndyCar", "NASCAR", "World Rally Championship (WRC)", "Formula E", "Super GT", "Other Motorsports"];
const E = "Europe", A = "Asia", N = "North America";
// name, city, country, continent, km, turns, direction, series
const rows = [
  ["Circuit de Monaco", "Monte Carlo", "Monaco", E, 3.337, 19, "Clockwise", [F, F2, F3, "Formula E"]],
  ["Silverstone Circuit", "Silverstone", "United Kingdom", E, 5.891, 18, "Clockwise", [F, F2, F3, ...GP]],
  ["Circuit de Spa-Francorchamps", "Stavelot", "Belgium", E, 7.004, 19, "Clockwise", [F, F2, F3, W]],
  ["Suzuka International Racing Course", "Suzuka", "Japan", A, 5.807, 18, "", [F, "Super GT"]],
  ["Circuit de Barcelona-Catalunya", "Montmeló", "Spain", E, 4.657, 14, "Clockwise", [F, F2, F3, ...GP]],
  ["Monza Circuit", "Monza", "Italy", E, 5.793, 11, "Clockwise", [F, F2, F3]],
  ["Circuit of the Americas", "Austin", "United States", N, 5.513, 20, "Anticlockwise", [F, ...GP, W]],
  ["Marina Bay Street Circuit", "Singapore", "Singapore", A, 4.927, 19, "Anticlockwise", [F]],
  ["Lusail International Circuit", "Lusail", "Qatar", A, 5.419, 16, "Clockwise", [F, ...GP, W]],
  ["Circuit Gilles-Villeneuve", "Montreal", "Canada", N, 4.361, 14, "Clockwise", [F]],
  ["Red Bull Ring", "Spielberg", "Austria", E, 4.318, 10, "Clockwise", [F, F2, F3, ...GP]],
  ["Interlagos", "São Paulo", "Brazil", "South America", 4.309, 15, "Anticlockwise", [F, W]],
  ["Circuit de la Sarthe", "Le Mans", "France", E, 13.626, 38, "Clockwise", [W]],
  ["Mugello Circuit", "Scarperia", "Italy", E, 5.245, 15, "Clockwise", GP],
  ["TT Circuit Assen", "Assen", "Netherlands", E, 4.542, 18, "Clockwise", [...GP, SBK]],
  ["Phillip Island Circuit", "Phillip Island", "Australia", "Oceania", 4.448, 12, "Anticlockwise", [...GP, SBK]],
];
module.exports = { categories, tracks: rows.map(([name, city, country, continent, length, turns, direction, cats], i) => ({ id: "seed" + i, name, city, country, continent, length, turns, direction, categories: cats, featured: i < 12, recommended: true, published: true })) };

const TEXT = ["id", "name", "altName", "city", "country", "continent", "address", "description", "direction", "straight", "lapRecord", "lapHolder", "lapDate", "photoAlt", "photoCaption", "layoutAlt", "layoutCaption", "competitions", "otherInfo"];
module.exports.clean = (body) => {
  if (!body || !Array.isArray(body.tracks) || !Array.isArray(body.categories) || JSON.stringify(body).length > 500000) throw new Error("Invalid data.");
  const cats = [...new Set(body.categories.map((c) => String(c).trim()).filter(Boolean))], seen = new Set();
  const tracks = body.tracks.map((t) => {
    const o = {};
    TEXT.forEach((k) => (o[k] = String(t[k] || "").trim().slice(0, 3000)));
    if (!o.id || !o.name || !o.country) throw new Error("Every circuit needs a name and a country.");
    const key = o.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    if (seen.has(key)) throw new Error("Duplicate circuit: " + o.name);
    seen.add(key);
    for (const k of ["website", "reference", "photo", "layout"]) {
      o[k] = String(t[k] || "").trim();
      if (o[k] && !/^https:\/\/\S+$/.test(o[k])) throw new Error(o.name + ": links must start with https://");
    }
    for (const k of ["length", "turns"]) {
      o[k] = t[k] === "" || t[k] == null ? "" : Number(t[k]);
      if (o[k] !== "" && !(o[k] > 0 && o[k] < 1000)) throw new Error(o.name + ": check the " + k + " value.");
    }
    for (const k of ["featured", "recommended", "published"]) o[k] = !!t[k];
    o.categories = cats.filter((c) => [].concat(t.categories || []).includes(c));
    return o;
  });
  return { categories: cats, tracks };
};
