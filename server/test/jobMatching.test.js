import test from "node:test";
import assert from "node:assert/strict";
import { scoreJob } from "../src/services/jobMatching.js";

test("scores skills, preferred role and location with explicit evidence", () => {
  const result = scoreJob(
    { skills: ["React", "Node.js"], preferredRoles: ["Full Stack Developer"], preferredLocations: ["Remote"] },
    { title: "Junior Full Stack Developer", location: "Remote - India", requiredSkills: ["React", "Node.js", "MongoDB"] }
  );
  assert.equal(result.score, 79);
  assert.deepEqual(result.matchedSkills, ["React", "Node.js"]);
  assert.deepEqual(result.missingSkills, ["MongoDB"]);
  assert.equal(result.breakdown.skills, 67);
  assert.equal(result.breakdown.role, 100);
  assert.equal(result.breakdown.location, 100);
});

test("returns null when profile has no comparable preferences", () => {
  assert.equal(scoreJob({}, { title: "Developer", requiredSkills: [] }).score, null);
});

test("does not award skill points for missing requirements", () => {
  const result = scoreJob({ skills: ["React"] }, { requiredSkills: ["React", "Node.js"] });
  assert.equal(result.score, 50);
});

test("compares stated minimum experience and reports a gap", () => {
  const match = scoreJob({ skills: ["React"], experienceYears: 1 }, { requiredSkills: ["React"], description: "Requires minimum 3 years of experience" });
  assert.equal(match.experience.requiredYears, 3);
  assert.equal(match.experience.compatible, false);
  assert.ok(match.concerns.some((item) => item.includes("3+ years")));
});

test("treats React.js and Node.js spelling variants consistently and recognizes remote locations", () => {
  const match = scoreJob({ skills: ["React.js", "Node.js"], preferredLocations: ["India"] }, { requiredSkills: ["React", "Node JS"], location: "Remote - Worldwide" });
  assert.equal(match.score, 100);
  assert.deepEqual(match.missingSkills, []);
});

test("excludes unavailable dimensions instead of inventing a score", () => {
  const match = scoreJob({ skills: ["React"] }, { requiredSkills: ["React"], description: "3+ years experience" });
  assert.equal(match.score, 100);
  assert.equal(match.experience.compatible, null);
  assert.ok(match.concerns.length);
});
