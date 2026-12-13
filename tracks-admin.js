const $ = (id) => document.getElementById(id), { esc, detail } = window.Tracks;
let data, editing;
const FIELDS = { name: "Name *", altName: "Alternative name", city: "City", country: "Country *", continent: "Continent", address: "Address", description: "Basic information", competitions: "Competitions held here (past and present, with years)", otherInfo: "Other important information", length: "Length (km)", turns: "Corners", direction: "Direction", straight: "Longest straight", lapRecord: "Lap record", lapHolder: "Record holder", lapDate: "Record date", website: "Official website", reference: "Wikipedia or reference URL", photoAlt: "Photo alt text", photoCaption: "Photo caption", layoutAlt: "Layout alt text", layoutCaption: "Layout caption" };
const LONG = ["description", "competitions", "otherInfo"];
const FLAGS = { published: "Published", featured: "Featured", recommended: "Show in recommendations" };
const say = (m) => ($("status").textContent = m);
async function api(a, body, type) {
  const r = await fetch("/api/admin?a=" + a + (type ? "&type=" + encodeURIComponent(type) : ""), body === undefined ? {} : { method: "POST", headers: { "x-admin": "1", "Content-Type": type ? "application/octet-stream" : "application/json" }, body: type ? body : JSON.stringify(body) });
  if (r.status === 401) location.href = "/admin/login";
  const j = await r.json();
  if (!r.ok) throw Error(j.error);
  return j;
}
async function save(next, message) {
  say("Saving…");
  try { data = await api("tracks-save", next); say(message); list(); return true; }
  catch (e) { say("Not saved: " + e.message); alert(e.message); return false; }
}
function list() {
  const q = $("q").value.toLowerCase(), c = $("cat").value;
  $("rows").innerHTML = data.tracks.filter((t) => (t.name + t.country).toLowerCase().includes(q) && (!c || t.categories.includes(c))).map((t) => `<tr><td>${esc(t.name)}</td><td>${esc(t.country)}</td><td>${t.published ? "Published" : "Hidden"}${t.featured ? ", featured" : ""}</td><td><button class="btn-icon" data-edit="${esc(t.id)}">Edit</button> <button class="btn-icon" data-del="${esc(t.id)}">Delete</button></td></tr>`).join("");
}
function categories() {
  $("cats").value = data.categories.join("\n");
  $("cat").length = 1;
  data.categories.forEach((c) => $("cat").add(new Option(c, c)));
}
function form() {
  const t = editing, box = (attr, label, on) => `<label><input type="checkbox" ${attr} ${on ? "checked" : ""}> ${esc(label)}</label> `;
  $("form").innerHTML = Object.entries(FIELDS).map(([k, l]) => `<label>${l}<${LONG.includes(k) ? "textarea" : "input"} class="text-input" data-k="${k}"${LONG.includes(k) ? ` rows="4">${esc(t[k])}</textarea>` : ` value="${esc(t[k])}">`}</label>`).join("")
    + ["photo", "layout"].map((k) => `<div>${k === "photo" ? "Photograph" : "Track layout"}: <input type="file" data-up="${k}" accept="image/jpeg,image/png,image/webp">${t[k] ? `<img class="track-img" src="${esc(t[k])}" alt="Preview"><button type="button" class="btn-icon" data-rm="${k}">Remove image</button>` : ""}</div>`).join("")
    + `<div><strong>Current championships</strong><br>${data.categories.map((c) => box(`data-c="${esc(c)}"`, c, t.categories.includes(c))).join("")}</div><div>${Object.entries(FLAGS).map(([k, l]) => box(`data-f="${k}"`, l, t[k])).join("")}</div>`;
  $("preview").innerHTML = "";
  $("editor").hidden = false;
  $("editor").scrollIntoView();
}
$("form").oninput = (e) => {
  const { k, f, c, up } = e.target.dataset;
  if (k) editing[k] = e.target.value;
  if (f) editing[f] = e.target.checked;
  if (c) editing.categories = e.target.checked ? [...editing.categories, c] : editing.categories.filter((x) => x !== c);
};
$("form").onchange = async (e) => {
  const key = e.target.dataset.up, file = key && e.target.files[0];
  if (!file) return;
  say("Uploading…");
  $("save").disabled = true;
  try { editing[key] = (await api("upload", file, file.type)).url; form(); say("Uploaded. Press Save to keep it."); }
  catch (err) { say(err.message); }
  $("save").disabled = false;
};
document.onclick = (e) => {
  const { edit, del, rm } = e.target.dataset;
  if (edit) { editing = structuredClone(data.tracks.find((t) => t.id === edit)); form(); }
  if (rm) { editing[rm] = ""; form(); }
  if (del && confirm("Delete this circuit and its images?")) save({ ...data, tracks: data.tracks.filter((t) => t.id !== del) }, "Deleted");
};
$("add").onclick = () => { editing = { id: crypto.randomUUID(), categories: [], published: true }; form(); };
$("cancel").onclick = () => ($("editor").hidden = true);
$("show").onclick = () => ($("preview").innerHTML = detail(editing));
$("save").onclick = async () => {
  const tracks = data.tracks.some((t) => t.id === editing.id) ? data.tracks.map((t) => (t.id === editing.id ? editing : t)) : [...data.tracks, editing];
  if (await save({ ...data, tracks }, "Saved. It is live now.")) $("editor").hidden = true;
};
$("savecats").onclick = async () => { if (await save({ ...data, categories: $("cats").value.split("\n") }, "Categories saved")) categories(); };
$("q").oninput = $("cat").onchange = list;
api("tracks-all").then((d) => { data = d; categories(); list(); }).catch((e) => say(e.message));
