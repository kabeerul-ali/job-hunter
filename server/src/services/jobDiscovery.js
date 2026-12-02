const API_URL = "https://remotive.com/api/remote-jobs";
const CACHE_TTL = 6 * 60 * 60 * 1000;
let cache = { fetchedAt: 0, jobs: [] };
let pending;

const cleanText = (value = "") => String(value).replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\\s+/g, " ").trim();
const normalize = (value = "") => cleanText(value).toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();

export function mapRemotiveJob(item) {
  if (!item || !Number.isFinite(Number(item.id)) || !item.title || !item.company_name || !/^https:\/\/remotive\.com\//i.test(item.url || "")) return null;
  return {
    provider: "remotive",
    id: String(item.id),
    externalId: String(item.id),
    title: cleanText(item.title).slice(0, 180),
    company: cleanText(item.company_name).slice(0, 160),
    location: cleanText(item.candidate_required_location || "Remote").slice(0, 180),
    employmentType: cleanText(item.job_type || "").slice(0, 60),
    salary: cleanText(item.salary || "").slice(0, 120),
    requiredSkills: Array.isArray(item.tags) ? item.tags.map(cleanText).filter(Boolean).slice(0, 30) : [],
    description: cleanText(item.description || "").slice(0, 1200),
    applicationUrl: item.url,
    sourceUrl: item.url,
    sourceName: "Remotive",
    publishedAt: item.publication_date || null
  };
}

export function filterDiscoveryJobs(jobs, { query = "", location = "" } = {}) {
  const q = normalize(query);
  const loc = normalize(location);
  return jobs.filter((job) => {
    const haystack = normalize([job.title, job.company, job.location, job.description, ...(job.requiredSkills || [])].join(" "));
    return (!q || q.split(" ").every((word) => haystack.includes(word))) && (!loc || normalize(job.location).includes(loc) || normalize(job.location).includes("worldwide"));
  });
}

async function fetchRemotive() {
  if (cache.fetchedAt && Date.now() - cache.fetchedAt < CACHE_TTL) return cache.jobs;
  if (pending) return pending;
  pending = (async () => {
    const response = await fetch(`${API_URL}?category=software-dev&limit=100`, {
      headers: { Accept: "application/json", "User-Agent": "JobHunterPersonalResearch/1.0" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Object.assign(new Error("Remotive job feed is temporarily unavailable"), { status: 502 });
    const payload = await response.json();
    if (!Array.isArray(payload.jobs)) throw Object.assign(new Error("Remotive returned an unexpected response"), { status: 502 });
    cache = { fetchedAt: Date.now(), jobs: payload.jobs.map(mapRemotiveJob).filter(Boolean) };
    return cache.jobs;
  })();
  try { return await pending; } finally { pending = null; }
}

export async function discoverRemotiveJobs(filters = {}) {
  const cacheHit = Boolean(cache.fetchedAt && Date.now() - cache.fetchedAt < CACHE_TTL);
  const jobs = await fetchRemotive();
  return { jobs: filterDiscoveryJobs(jobs, filters), fetchedAt: new Date(cache.fetchedAt).toISOString(), cacheHit };
}

export function getCachedRemotiveJob(externalId) {
  if (!cache.fetchedAt || Date.now() - cache.fetchedAt >= CACHE_TTL) return null;
  return cache.jobs.find((job) => job.externalId === String(externalId)) || null;
}
