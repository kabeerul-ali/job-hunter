import test from "node:test";
import assert from "node:assert/strict";
import { filterDiscoveryJobs, mapRemotiveJob, mapArbeitnowJob, mapGreenhouseJob, mapLeverJob } from "../src/services/jobDiscovery.js";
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
  assert.equal(isValidExternalId("frontend-engineer-company-123"), true);
  assert.equal(isValidExternalId(42), true);
  assert.equal(isValidExternalId(""), false);
  assert.equal(isValidExternalId("42x"), true);
  assert.equal(isValidExternalId("https://remotive.com/job/42"), false);
});

test("maps Arbeitnow slug IDs, source links, tags and timestamps", () => {
  const job = mapArbeitnowJob({ slug: "frontend-engineer-example-123", title: "Frontend Engineer", company_name: "Example GmbH", location: "Berlin, Germany", remote: true, url: "https://www.arbeitnow.com/view/frontend-engineer-example-123", tags: ["React"], created_at: 1760000000, description: "<p>Build UI</p>" });
  assert.equal(job.provider, "arbeitnow");
  assert.equal(job.externalId, "frontend-engineer-example-123");
  assert.equal(job.sourceName, "Arbeitnow");
  assert.equal(job.sourceUrl, "https://www.arbeitnow.com/view/frontend-engineer-example-123");
  assert.deepEqual(job.requiredSkills, ["React"]);
  assert.equal(mapArbeitnowJob({ slug: "bad", title: "Bad", company_name: "X", url: "https://example.com/job" }), null);
});

test("maps official Greenhouse board listings with board-scoped IDs", () => {
  const job = mapGreenhouseJob({ id: 123, title: "Software Engineer", company_name: "Example Inc", absolute_url: "https://boards.greenhouse.io/example/jobs/123", location: { name: "New York" }, content: "<p>Build software</p>", updated_at: "2026-11-20T12:00:00Z" }, "example");
  assert.equal(job.provider, "greenhouse");
  assert.equal(job.externalId, "example--123");
  assert.equal(job.sourceName, "Greenhouse");
  assert.equal(job.applicationUrl, "https://boards.greenhouse.io/example/jobs/123");
  assert.equal(mapGreenhouseJob({ id: 2, title: "Bad", absolute_url: "javascript:alert(1)" }, "example"), null);
});

test("maps official Lever postings with board-scoped IDs and application links", () => {
  const job = mapLeverJob({ id: "abc-123", text: "Frontend Engineer", hostedUrl: "https://jobs.lever.co/example/abc-123", applyUrl: "https://jobs.lever.co/example/abc-123/apply", categories: { location: "Remote" }, descriptionPlain: "Build interfaces", createdAt: 1790000000000 }, "example");
  assert.equal(job.provider, "lever");
  assert.equal(job.externalId, "example--abc-123");
  assert.equal(job.sourceName, "Lever");
  assert.equal(job.applicationUrl, "https://jobs.lever.co/example/abc-123/apply");
  assert.equal(mapLeverJob({ id: "bad", text: "Bad", hostedUrl: "javascript:alert(1)" }, "example"), null);
});
