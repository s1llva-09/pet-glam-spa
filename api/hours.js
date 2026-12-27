// Opening hours of both spas, read from their Google Business Profiles (Places API, New).
// When John changes hours or adds a holiday on Google, the site follows on its own within a few hours.
// Needs GOOGLE_PLACES_API_KEY in Vercel. Without it, or if Google fails, the site keeps the hours in dist/services.js.
const PLACES = { tampa: 'ChIJ9bSetDjFwogRil_-5jjPXV4', largo: 'ChIJPw7xvfr7wogR0I345nPCw3A' };
const CACHE = 4 * 3600; // seconds. 2 calls per refresh, far below Google's free 1,000 a month

const hour = (t) => (t.hour || 0) + (t.minute || 0) / 60;
const iso = (d) => `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
// A closing time that is missing, on another day or before opening is a typo on Google ("9 am – 6 am"): skip that day.
const valid = (p) => p.open && p.close && p.open.day === p.close.day && hour(p.close) > hour(p.open);

function parse(place) {
  const usual = place.regularOpeningHours && place.regularOpeningHours.periods, now = place.currentOpeningHours;
  if (!usual || !usual.length) throw new Error('no hours');
  const week = {}, typo = [];
  for (let d = 0; d < 7; d++) {
    const p = usual.filter(x => x.open && x.open.day === d);
    if (!p.length) week[d] = null; // closed every week on this day
    else if (p.every(valid)) week[d] = [Math.min(...p.map(x => hour(x.open))), Math.max(...p.map(x => hour(x.close)))];
    else typo.push(d); // left out: the site keeps its own hours for this day
  }
  const special = {};
  for (const s of (now && now.specialDays) || []) {
    if (!s.date) continue;
    const day = iso(s.date), p = ((now && now.periods) || []).filter(x => x.open && x.open.date && iso(x.open.date) === day);
    if (!p.length) special[day] = null;
    else if (p.every(valid)) special[day] = [Math.min(...p.map(x => hour(x.open))), Math.max(...p.map(x => hour(x.close)))];
  }
  return { week, special, typo };
}

async function read(id, key) {
  const r = await fetch('https://places.googleapis.com/v1/places/' + id, { headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'regularOpeningHours,currentOpeningHours' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('places ' + r.status);
  return parse(await r.json());
}

module.exports = async (req, res) => {
  const key = process.env.GOOGLE_PLACES_API_KEY, salons = {};
  if (key) await Promise.all(Object.entries(PLACES).map(async ([name, id]) => {
    try { salons[name] = await read(id, key); if (salons[name].typo.length) console.warn('hours typo on Google', name, salons[name].typo); } catch (err) { console.error('hours', name, err.message); }
  }));
  const ok = Object.keys(salons).length > 0;
  res.setHeader('Cache-Control', ok ? `s-maxage=${CACHE}, stale-while-revalidate=86400` : 's-maxage=1800');
  return res.status(200).json({ ok, salons });
};
module.exports.parse = parse;
