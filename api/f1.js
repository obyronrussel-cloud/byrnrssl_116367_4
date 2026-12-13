const BASE = "https://api.jolpi.ca/ergast/f1/";
async function get(path) {
  const r = await fetch(BASE + path, { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error("Jolpica " + r.status);
  return (await r.json()).MRData;
}
const races = (d) => d.RaceTable.Races;
const table = (key) => (d) => d.StandingsTable.StandingsLists[0]?.[key] || [];

module.exports = async (req, res) => {
  const { year = "current", round } = req.query;
  if (!/^(current|19[5-9]\d|20\d\d)$/.test(year) || (round && !/^\d{1,2}$/.test(round)))
    return res.status(400).json({ error: "Invalid season or round." });
  const jobs = round
    ? {
        results: get(`${year}/${round}/results.json?limit=100`).then((d) => races(d)[0]?.Results || []),
        qualifying: get(`${year}/${round}/qualifying.json?limit=100`).then((d) => races(d)[0]?.QualifyingResults || []),
        sprint: get(`${year}/${round}/sprint.json?limit=100`).then((d) => races(d)[0]?.SprintResults || []),
      }
    : {
        races: get(`${year}.json?limit=100`).then(races),
        drivers: get(`${year}/driverstandings.json?limit=100`).then(table("DriverStandings")),
        constructors: get(`${year}/constructorstandings.json?limit=100`).then(table("ConstructorStandings")),
        winners: get(`${year}/results/1.json?limit=100`).then(races),
      };
  const names = Object.keys(jobs);
  const done = await Promise.allSettled(Object.values(jobs));
  const out = { updated: new Date().toISOString(), failed: [] };
  done.forEach((r, i) => {
    if (r.status === "fulfilled") out[names[i]] = r.value;
    else { console.error(r.reason); out.failed.push(names[i]); out[names[i]] = []; }
  });
  res.setHeader("Cache-Control", out.failed.length ? "no-store" : "public, s-maxage=300, stale-while-revalidate=86400");
  res.status(out.failed.length === names.length ? 502 : 200).json(out);
};
