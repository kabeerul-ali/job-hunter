import test from "node:test";
import assert from "node:assert/strict";
import { filterDiscoveryJobs, mapRemotiveJob } from "../src/services/jobDiscovery.js";
import { isValidExternalId, resolveExternalId } from "../src/routes/discovery.js";

const source = { id: 42, title: "React Developer", company_name: "Example Co", url: "https://remotive.com/remote-jobs/software-dev/react-developer-42", candidate_required_location: "Worldwide", tags: ["React", "JavaScript"], description: "<p>Build React apps</p>", job_type: "full_time" };

test("maps a public listing with provider attribution and original source link", () => {
  const job = mapRemotiveJob(source);
  assert.equal(job.provider, "remotive");
  assert.equal(job.sourceName, "Remotive");
  assert.equal(job.sourceUrl, source.url);
  assert.equal(job.title, "React Developer");
  assert.deepEqual(job.requiredSkills, ["React", "JavaScript"]);
});

test("rejects malformed or non-Remotive listing URLs", () => {
  assert.equal(mapRemotiveJob({ ...source, url: "https://example.com/job" }), null);
  assert.equal(mapRemotiveJob({ ...source, id: "bad" }), null);
});

test("filters by query and respects worldwide location listings", () => {
  const jobs = [mapRemotiveJob(source), mapRemotiveJob({ ...source, id: 43, title: "Python Engineer", tags: ["Python"], description: "<p>Build backend services</p>" })];
  assert.equal(filterDiscoveryJobs(jobs, { query: "react" }).length, 1);
  assert.equal(filterDiscoveryJobs(jobs, { location: "India" }).length, 2);
});

test("accepts numeric provider IDs and rejects invalid import IDs", () => {
  assert.equal(resolveExternalId({ externalId: "42" }), "42");
  assert.equal(resolveExternalId({ id: 42 }), "42");
  assert.equal(resolveExternalId({ job: { externalId: 42 } }), "42");
  assert.equal(isValidExternalId("42"), true);
  assert.equal(isValidExternalId(42), true);
  assert.equal(isValidExternalId(""), false);
  assert.equal(isValidExternalId("42x"), false);
  assert.equal(isValidExternalId("https://remotive.com/job/42"), false);
});
