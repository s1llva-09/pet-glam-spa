// Google reviews for Pet Glam Spa Tampa Heights.
// Source 1: the Google Business reviews feed the current GoDaddy site (petglamspa.com) already uses. No key needed.
// Source 2 (backup): Google Places API (New), used only if GOOGLE_PLACES_API_KEY is set in Vercel.
// Cached on Vercel's CDN for 6 hours.
const GODADDY = 'https://proxy.apps-api.instantpage.secureserver.net/v1/proxy/stats?id=471c6b57-bf27-4cde-a5f1-ddda68f9030e&source=gmb';
const GOOGLE_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Pet Glam Spa, 2307 N Florida Ave, Tampa, FL 33602');
const SHOW = 12;

async function fromGoDaddy() {
  const r = await fetch(GODADDY, { headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error('feed ' + r.status);
  const j = await r.json();
  const all = (j.reviews || []).filter(v => v && v.rating).sort((a, b) => new Date(b.date) - new Date(a.date));
  if (!all.length || !j.overallRating) throw new Error('feed empty');
  const monthAgo = Date.now() - 30 * 864e5;
  return {
    rating: Math.round(j.overallRating * 10) / 10,
    count: j.totalReviews,
    lastMonth: all.filter(v => new Date(v.date) > monthAgo).length,
    faces: all.filter(v => v.photo).slice(0, 5).map(v => ({ name: v.name, photo: v.photo })),
    reviews: all.filter(v => v.body && v.body.trim()).slice(0, SHOW).map(v => ({
      author: v.name, photo: v.photo, rating: v.rating, date: v.date, text: v.body.trim()
    }))
  };
}

async function fromPlaces(key) {
  const r = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: { 'X-Goog-Api-Key': key, 'Content-Type': 'application/json', 'X-Goog-FieldMask': 'places.rating,places.userRatingCount,places.googleMapsUri,places.reviews' },
    body: JSON.stringify({ textQuery: 'Pet Glam Spa, 2307 N Florida Ave, Tampa, FL 33602', maxResultCount: 1 })
  });
  if (!r.ok) throw new Error('places ' + r.status);
  const p = ((await r.json()).places || [])[0];
  if (!p) throw new Error('place not found');
  return {
    rating: p.rating, count: p.userRatingCount, url: p.googleMapsUri, lastMonth: null, faces: [],
    reviews: (p.reviews || []).map(v => ({
      author: v.authorAttribution && v.authorAttribution.displayName,
      photo: v.authorAttribution && v.authorAttribution.photoUri,
      rating: v.rating, date: v.publishTime,
      text: (v.text && v.text.text) || (v.originalText && v.originalText.text) || ''
    })).filter(v => v.text)
  };
}

module.exports = async (req, res) => {
  let data = null;
  try { data = await fromGoDaddy(); } catch (err) { console.error('reviews feed', err.message); }
  if (!data && process.env.GOOGLE_PLACES_API_KEY) {
    try { data = await fromPlaces(process.env.GOOGLE_PLACES_API_KEY); } catch (err) { console.error('reviews places', err.message); }
  }
  if (!data) {
    res.setHeader('Cache-Control', 's-maxage=300');
    return res.status(200).json({ ok: false, url: GOOGLE_URL });
  }
  res.setHeader('Cache-Control', 's-maxage=21600, stale-while-revalidate=86400');
  return res.status(200).json({ ok: true, url: data.url || GOOGLE_URL, ...data });
};
