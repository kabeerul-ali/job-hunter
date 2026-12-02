const API_URL = "https://remotive.com/api/remote-jobs";
const CACHE_TTL = 6 * 60 * 60 * 1000;
let cache = { fetchedAt: 0, jobs: [] };
let pending;

const cleanText = (value = "") => String(value).replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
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


const ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api?page=1";
let arbeitnowCache = { fetchedAt: 0, jobs: [] };
let arbeitnowPending;

export function mapArbeitnowJob(item) {
  if (!item || !item.slug || !item.title || !item.company_name || !/^https:\/\/www?\.arbeitnow\.com\//i.test(item.url || "")) return null;
  const description = cleanText(item.description || "").slice(0, 1200);
  return {
    provider: "arbeitnow", id: String(item.slug), externalId: String(item.slug),
    title: cleanText(item.title).slice(0, 180), company: cleanText(item.company_name).slice(0, 160),
    location: cleanText(item.location || (item.remote ? "Remote" : "Not specified")).slice(0, 180),
    employmentType: Array.isArray(item.job_types) ? item.job_types.map(cleanText).join(", ").slice(0, 60) : "",
    salary: "", requiredSkills: Array.isArray(item.tags) ? item.tags.map(cleanText).filter(Boolean).slice(0, 30) : [],
    description, applicationUrl: item.url, sourceUrl: item.url, sourceName: "Arbeitnow",
    publishedAt: Number.isFinite(Number(item.created_at)) ? new Date(Number(item.created_at) * 1000).toISOString() : null,
    remote: Boolean(item.remote)
  };
}

async function fetchArbeitnow() {
  if (arbeitnowCache.fetchedAt && Date.now() - arbeitnowCache.fetchedAt < CACHE_TTL) return arbeitnowCache.jobs;
  if (arbeitnowPending) return arbeitnowPending;
  arbeitnowPending = (async () => {
    const response = await fetch(ARBEITNOW_URL, { headers: { Accept: "application/json", "User-Agent": "JobHunterPersonalResearch/1.0" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw Object.assign(new Error("Arbeitnow job feed is temporarily unavailable"), { status: 502 });
    const payload = await response.json();
    if (!Array.isArray(payload.data)) throw Object.assign(new Error("Arbeitnow returned an unexpected response"), { status: 502 });
    arbeitnowCache = { fetchedAt: Date.now(), jobs: payload.data.map(mapArbeitnowJob).filter(Boolean) };
    return arbeitnowCache.jobs;
  })();
  try { return await arbeitnowPending; } finally { arbeitnowPending = null; }
}

export async function discoverArbeitnowJobs(filters = {}) {
  const cacheHit = Boolean(arbeitnowCache.fetchedAt && Date.now() - arbeitnowCache.fetchedAt < CACHE_TTL);
  const jobs = await fetchArbeitnow();
  return { jobs: filterDiscoveryJobs(jobs, filters), fetchedAt: new Date(arbeitnowCache.fetchedAt).toISOString(), cacheHit };
}

export function getCachedDiscoveryJob(provider, externalId) {
  const store = provider === "arbeitnow" ? arbeitnowCache : cache;
  if (!store.fetchedAt || Date.now() - store.fetchedAt >= CACHE_TTL) return null;
  return store.jobs.find((job) => job.externalId === String(externalId)) || null;
}


// Official public ATS board APIs. Board identifiers are supplied by the user;
// no company-site crawling or guessing is performed.
const ATS_CACHE_TTL = 6 * 60 * 60 * 1000;
const atsCache = new Map();
const atsPending = new Map();
const validBoard = (value) => /^[a-zA-Z0-9_-]{1,80}$/.test(String(value || ""));
const safeDate = (value) => { const d = value ? new Date(value) : null; return d && Number.isFinite(d.getTime()) ? d.toISOString() : null; };

export function mapGreenhouseJob(item, board) {
  if (!item || !Number.isFinite(Number(item.id)) || !item.title || !item.absolute_url || !/^https:\/\//i.test(item.absolute_url)) return null;
  const content = item.content || "";
  return {
    provider: "greenhouse", id: String(item.id), externalId: `${board}--${item.id}`, boardSlug: board,
    title: cleanText(item.title).slice(0, 180), company: cleanText(item.company_name || board).slice(0, 160),
    location: cleanText(item.location?.name || "Not specified").slice(0, 180),
    employmentType: Array.isArray(item.metadata) ? item.metadata.map((x) => cleanText(x.value)).filter(Boolean).join(", ").slice(0, 80) : "",
    salary: "", requiredSkills: [], description: cleanText(content).slice(0, 1200),
    applicationUrl: item.absolute_url, sourceUrl: item.absolute_url, sourceName: "Greenhouse",
    publishedAt: safeDate(item.updated_at || item.created_at)
  };
}

export function mapLeverJob(item, board) {
  if (!item || !item.id || !item.text || !item.hostedUrl || !/^https:\/\//i.test(item.hostedUrl)) return null;
  const categories = item.categories || {};
  const description = [item.descriptionPlain, item.additionalPlain].filter(Boolean).join(" ");
  const lists = [item.lists].flat().filter(Boolean).map((x) => x.text || "").join(" ");
  return {
    provider: "lever", id: String(item.id), externalId: `${board}--${item.id}`, boardSlug: board,
    title: cleanText(item.text).slice(0, 180), company: cleanText(item.company || board).slice(0, 160),
    location: cleanText(categories.location || (categories.allLocations ? "Multiple locations" : "Not specified")).slice(0, 180),
    employmentType: cleanText(categories.commitment || "").slice(0, 80),
    salary: "", requiredSkills: [], description: cleanText([description, lists].join(" ")).slice(0, 1200),
    applicationUrl: item.applyUrl || item.hostedUrl, sourceUrl: item.hostedUrl, sourceName: "Lever",
    publishedAt: safeDate(item.createdAt)
  };
}

async function fetchAtsBoard(provider, board) {
  if (!validBoard(board)) return [];
  const key = `${provider}:${board}`;
  const cached = atsCache.get(key);
  if (cached && Date.now() - cached.fetchedAt < ATS_CACHE_TTL) return cached.jobs;
  if (atsPending.has(key)) return atsPending.get(key);
  const task = (async () => {
    const url = provider === "greenhouse"
      ? `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(board)}/jobs?content=true`
      : `https://api.lever.co/v0/postings/${encodeURIComponent(board)}?mode=json`;
    const response = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "JobHunterPersonalResearch/1.0" }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) {
      if (response.status === 404) return [];
      throw Object.assign(new Error(`${provider === "greenhouse" ? "Greenhouse" : "Lever"} board "${board}" is unavailable (${response.status})`), { status: 502 });
    }
    const payload = await response.json();
    const raw = provider === "greenhouse" ? payload.jobs : payload;
    if (!Array.isArray(raw)) throw Object.assign(new Error(`Unexpected response from ${provider} board "${board}"`), { status: 502 });
    const jobs = raw.map((item) => provider === "greenhouse" ? mapGreenhouseJob(item, board) : mapLeverJob(item, board)).filter(Boolean);
    atsCache.set(key, { fetchedAt: Date.now(), jobs });
    return jobs;
  })();
  atsPending.set(key, task);
  try { return await task; } finally { atsPending.delete(key); }
}

export async function discoverAtsJobs({ greenhouse = [], lever = [], query = "", location = "" } = {}) {
  const requests = [
    ...greenhouse.filter(validBoard).slice(0, 5).map((board) => ["greenhouse", board]),
    ...lever.filter(validBoard).slice(0, 5).map((board) => ["lever", board])
  ];
  const settled = await Promise.allSettled(requests.map(([provider, board]) => fetchAtsBoard(provider, board)));
  const jobs = settled.flatMap((entry) => entry.status === "fulfilled" ? entry.value : []);
  const errors = settled.filter((entry) => entry.status === "rejected").map((entry) => entry.reason?.message || "ATS provider unavailable");
  return { jobs: filterDiscoveryJobs(jobs, { query, location }), errors, providers: [...new Set(requests.map(([provider]) => provider))] };
}

export function getCachedAtsJob(provider, externalId) {
  const prefix = `${provider}:`;
  for (const [key, entry] of atsCache.entries()) {
    if (!key.startsWith(prefix) || Date.now() - entry.fetchedAt >= ATS_CACHE_TTL) continue;
    const job = entry.jobs.find((item) => item.externalId === String(externalId));
    if (job) return job;
  }
  return null;
}
