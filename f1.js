(function () {
  const root = document.getElementById("f1-root"), pick = document.getElementById("f1-season");
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const fmt = (d, o) => new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", ...o }).format(d);
  const colors = { mclaren: "#ff8000", ferrari: "#e8002d", red_bull: "#3671c6", mercedes: "#27f4d2", aston_martin: "#229971", alpine: "#ff87bc", williams: "#64c4ff", rb: "#6692ff", haas: "#b6babd", audi: "#f50537", cadillac: "#909090", sauber: "#52e252" };
  const SESSIONS = [["FirstPractice", "Practice 1", 60], ["SecondPractice", "Practice 2", 60], ["ThirdPractice", "Practice 3", 60], ["SprintQualifying", "Sprint Qualifying", 45], ["SprintShootout", "Sprint Shootout", 45], ["Sprint", "Sprint", 60], ["Qualifying", "Qualifying", 60], ["Race", "Race", 120]];
  let data, overrides = [], timer;

  const team = (c) => `<span class="f1-team" style="--team:${colors[c?.constructorId] || "var(--border-strong)"}">${esc(c?.name)}</span>`;
  const person = (d) => esc(d.givenName + " " + d.familyName);
  const table = (heads, rows, empty) => rows.length
    ? `<div class="f1-scroll"><table class="f1-table"><tr>${heads.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`
    : `<p class="section-subtitle">${empty}</p>`;
  const block = (title, html) => `<h2 class="section-title">${title}</h2>${html}`;

  function sessions(r) {
    return SESSIONS.map(([key, label, mins]) => {
      const s = key === "Race" ? r : r[key];
      if (!s?.date) return null;
      const start = new Date(s.time ? `${s.date}T${s.time}` : `${s.date}T12:00:00Z`);
      const end = +start + mins * 60e3, now = Date.now();
      const state = !s.time ? (now > end + 864e5 ? "Completed" : now < start - 864e5 ? "Upcoming" : "Time to be confirmed") : now > end ? "Completed" : now >= start ? "Live (by schedule)" : "Upcoming";
      return { label, start, state, when: fmt(start, s.time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }) + (s.time ? " PHT" : ", time TBC") };
    }).filter(Boolean);
  }
  function apply(r) {
    const c = { ...r, Circuit: { ...r.Circuit, Location: { ...r.Circuit.Location } }, notes: [] };
    for (const o of overrides) {
      if (o.season !== r.season || (o.round && o.round !== r.round) || !o.value) continue;
      const f = o.field;
      if (f === "note") c.notes.push(o.value);
      else if (f === "circuitName") c.Circuit.circuitName = o.value;
      else if (f === "country" || f === "locality") c.Circuit.Location[f] = o.value;
      else if (f === "raceName" || f === "trackImage") c[f] = o.value;
      else if (SESSIONS.some((s) => s[0] === f)) {
        const d = new Date(o.value);
        if (isNaN(d)) continue;
        const [date, time] = d.toISOString().split("T");
        if (f === "Race") Object.assign(c, { date, time }); else c[f] = { date, time };
      }
    }
    return c;
  }
  const where = (r) => esc(`${r.Circuit.circuitName}, ${r.Circuit.Location.locality}, ${r.Circuit.Location.country}`);
  const notes = (r) => r.notes.map((n) => `<p class="f1-note">${esc(n)}</p>`).join("");
  const schedule = (r) => table(["Session", "Philippine Time", "Status"], sessions(r).map((s) => [s.label, s.when, s.state]), "No schedule published yet.");
  const stamp = (d) => `<p class="muted">Data: <a href="https://github.com/jolpica/jolpica-f1">Jolpica F1</a>. Fetched ${fmt(new Date(d.updated), { dateStyle: "medium", timeStyle: "short" })} PHT.${d.failed.length ? " Could not load: " + d.failed.join(", ") + ". Reload to try again." : ""}</p>`;
  const classify = (list, empty) => table(["Pos", "Driver", "Team", "Time / status", "Points", "Fastest lap"], list.map((x) => [esc(x.positionText), person(x.Driver), team(x.Constructor), esc(x.Time?.time || x.status), esc(x.points), x.FastestLap ? esc(x.FastestLap.Time?.time) + (x.FastestLap.rank === "1" ? " (fastest)" : "") : ""]), empty);

  async function load(query) {
    const res = await fetch("/api/f1?" + query), body = await res.json();
    if (!res.ok) throw new Error(body.error || "Formula 1 data is unavailable right now.");
    return body;
  }
  function home() {
    const list = data.races.map(apply), now = Date.now();
    const next = list.find((r) => sessions(r).some((s) => s.state !== "Completed"));
    const lead = data.drivers[0], last = data.winners[data.winners.length - 1];
    root.innerHTML = `${next ? `<div class="f1-next"><h2>${esc(next.raceName)}</h2><p>Next Grand Prix at ${where(next)}</p><p id="f1-count" class="f1-count"></p>${notes(next)}<a class="btn-icon" href="#race-${next.round}">Weekend schedule</a></div>` : ""}
      ${lead ? `<p>Championship leader: <strong>${person(lead.Driver)}</strong>, ${esc(lead.points)} points</p>` : ""}
      ${last ? `<p>Latest result: <a href="#race-${last.round}">${esc(last.raceName)}</a>, won by ${person(last.Results[0].Driver)}</p>` : ""}
      ${block("Calendar and results", table(["Rd", "Grand Prix", "Circuit", "Race (PHT)", "Winner"], list.map((r) => {
        const w = data.winners.find((x) => x.round === r.round);
        return [r.round, `<a href="#race-${r.round}">${esc(r.raceName)}</a>${r === next ? " (next)" : ""}`, where(r), sessions(r).pop()?.when || "", w ? person(w.Results[0].Driver) : ""];
      }), "No races found for this season."))}
      ${block("Drivers’ Championship", table(["Pos", "No.", "Driver", "Nationality", "Team", "Points", "Wins"], data.drivers.map((x) => [esc(x.positionText), esc(x.Driver.permanentNumber || "–"), `<details><summary>${person(x.Driver)}</summary>Born ${esc(x.Driver.dateOfBirth || "unknown")}${x.Driver.url ? `<br><a href="${esc(x.Driver.url)}" target="_blank" rel="noopener">Biography</a>` : ""}</details>`, esc(x.Driver.nationality), team(x.Constructors.at(-1)), esc(x.points), esc(x.wins)]), "No driver standings yet."))}
      ${block("Constructors’ Championship", table(["Pos", "Constructor", "Nationality", "Points", "Wins"], data.constructors.map((x) => [esc(x.positionText), team(x.Constructor), esc(x.Constructor.nationality), esc(x.points), esc(x.wins)]), "No constructor standings for this season."))}
      ${stamp(data)}`;
    if (!next) return;
    const tick = () => {
      const s = sessions(next).find((x) => x.label === "Race"), el = document.getElementById("f1-count");
      const m = Math.floor((s.start - Date.now()) / 60e3);
      el.textContent = m > 0 ? `Race starts in ${Math.floor(m / 1440)}d ${Math.floor(m / 60) % 24}h ${m % 60}m` : "Race start time has passed";
    };
    tick(); timer = setInterval(tick, 30e3);
  }
  async function event(round) {
    const found = data.races.find((r) => r.round === round);
    if (!found) return home();
    const r = apply(found), d = await load(`year=${r.season}&round=${round}`);
    if (location.hash !== "#race-" + round) return;
    root.innerHTML = `<a class="btn-icon" href="#f1">Back to season</a>${block(esc(r.raceName), `<p>${where(r)}. Round ${esc(r.round)}, ${esc(r.season)}.</p>`)}${notes(r)}
      ${/^https:\/\//.test(r.trackImage) ? `<img class="f1-track" src="${esc(r.trackImage)}" alt="Track layout">` : ""}
      ${block("Weekend schedule", schedule(r))}
      ${block("Race classification", classify(d.results, "No race results published."))}
      ${d.sprint.length ? block("Sprint results", classify(d.sprint, "")) : ""}
      ${block("Qualifying", table(["Pos", "Driver", "Team", "Q1", "Q2", "Q3"], d.qualifying.map((x) => [esc(x.position), person(x.Driver), team(x.Constructor), esc(x.Q1), esc(x.Q2), esc(x.Q3)]), "No qualifying results published."))}
      ${stamp(d)}`;
    root.scrollIntoView();
  }
  const fail = (e) => (root.innerHTML = `<p role="alert">${esc(e.message)} Reload the page to try again.</p>`);
  function route() {
    clearInterval(timer);
    const m = /^#race-(\d+)$/.exec(location.hash);
    if (!m) return home();
    root.innerHTML = '<div class="f1-skeleton"></div>';
    event(m[1]).catch(fail);
  }
  async function season() {
    clearInterval(timer);
    root.innerHTML = '<div class="f1-skeleton"></div>';
    try { data = await load("year=" + pick.value); route(); } catch (e) { fail(e); }
  }
  for (let y = new Date().getFullYear() + 1; y >= 1950; y--) pick.add(new Option(y, y));
  pick.value = new Date().getFullYear();
  pick.onchange = () => { history.replaceState(null, "", location.pathname); season(); };
  addEventListener("hashchange", () => data && route());
  fetch("/api/admin?a=content").then((r) => r.json()).then((c) => (overrides = c.f1?.overrides || [])).catch(() => {}).then(season);
})();
