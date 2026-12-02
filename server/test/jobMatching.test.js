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
});

test("returns null when profile has no comparable preferences", () => {
  assert.equal(scoreJob({}, { title: "Developer", requiredSkills: [] }).score, null);
});

test("does not award skill points for missing requirements", () => {
  const result = scoreJob({ skills: ["React"] }, { requiredSkills: ["React", "Node.js"] });
  assert.equal(result.score, 50);
});
