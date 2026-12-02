import { Router } from "express";
import auth from "../middleware/auth.js";
import { Job, Profile } from "../models/index.js";
import { scoreJob } from "../services/jobMatching.js";
import { discoverRemotiveJobs, discoverArbeitnowJobs, discoverAtsJobs, getCachedDiscoveryJob } from "../services/jobDiscovery.js";

const router = Router();
router.use(auth);
export const isValidExternalId = (value) => /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,179}$/.test(String(value || "").trim());
export const resolveExternalId = (body = {}) => String(body.externalId ?? body.id ?? body.job?.externalId ?? "").trim();
const duplicateKey = (job) => [job.company, job.title, job.applicationUrl || job.sourceUrl].map((value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ")).join("|");

router.get("/", async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ user: req.userId }).lean();
    const query = String(req.query.q || (profile?.preferredRoles || []).slice(0, 2).join(" ")).slice(0, 100);
    const location = String(req.query.location || "").slice(0, 80);
    const greenhouse = String(req.query.greenhouse || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 5);
    const lever = String(req.query.lever || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 5);
    const [remotive, arbeitnow, ats] = await Promise.allSettled([
      discoverRemotiveJobs({ query, location }),
      discoverArbeitnowJobs({ query, location }),
      discoverAtsJobs({ query, location, greenhouse, lever })
    ]);
    const results = [remotive, arbeitnow].filter((entry) => entry.status === "fulfilled").map((entry) => entry.value);
    if (!results.length && ats.status === "rejected") throw remotive.reason || arbeitnow.reason || ats.reason;
    const allJobs = [...results.flatMap((entry) => entry.jobs), ...(ats.status === "fulfilled" ? ats.value.jobs : [])];
    const jobs = allJobs.map((job) => ({
      ...job,
      match: profile ? scoreJob(profile, { ...job, requiredSkills: job.requiredSkills }) : null
    })).sort((a, b) => (b.match?.score ?? -1) - (a.match?.score ?? -1)).slice(0, 100);
    res.json({
      providers: [...results.map((entry) => entry === remotive.value ? "Remotive" : "Arbeitnow"), ...(ats.status === "fulfilled" ? ats.value.providers.map((p) => p === "greenhouse" ? "Greenhouse" : "Lever") : [])],
      jobs,
      count: jobs.length,
      fetchedAt: new Date(Math.max(Date.now(), ...results.map((entry) => new Date(entry.fetchedAt).getTime()))).toISOString(),
      cacheHit: results.length > 0 && results.every((entry) => entry.cacheHit),
      notice: "Sources: Remotive, Arbeitnow and any configured Greenhouse/Lever boards. ATS listings come from the public company board IDs you supplied. Open the official listing to confirm it is still accepting applications."
    });
  } catch (error) { next(error); }
});

router.post("/import", async (req, res, next) => {
  try {
    const externalId = resolveExternalId(req.body);
    if (!isValidExternalId(externalId)) return res.status(400).json({ message: "The selected listing has no valid provider ID. Refresh Job Discovery and try Save job again." });
    const provider = ["arbeitnow", "greenhouse", "lever"].includes(req.body.provider) ? req.body.provider : "remotive";
    const listing = provider === "greenhouse" || provider === "lever"
      ? (await import("../services/jobDiscovery.js")).getCachedAtsJob(provider, externalId)
      : getCachedDiscoveryJob(provider, externalId);
    if (!listing) return res.status(404).json({ message: "This listing is no longer in the current provider cache. Search again and retry." });
    const data = { ...listing, owner: req.userId, verificationStatus: "unverified", duplicateKey: duplicateKey(listing), discoveredAt: new Date() };
    const existing = await Job.findOne({ owner: req.userId, duplicateKey: data.duplicateKey });
    if (existing) return res.status(200).json({ job: existing, alreadySaved: true });
    const job = await Job.create(data);
    res.status(201).json({ job, alreadySaved: false });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "This opportunity is already saved" });
    next(error);
  }
});

export default router;
