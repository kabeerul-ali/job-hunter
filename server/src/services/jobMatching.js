const normalize = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9+#.]+/g, " ").trim();
const words = (value) => normalize(value).split(/\s+/).filter(Boolean);

export function scoreJob(profile = {}, job = {}) {
  const weights = { skills: 60, role: 20, location: 15 };
  let possible = 0;
  let earned = 0;
  const reasons = [];
  const required = Array.isArray(job.requiredSkills) ? job.requiredSkills : [];
  const candidateSkills = new Set((profile.skills || []).map(normalize).filter(Boolean));
  const matchedSkills = required.filter((skill) => candidateSkills.has(normalize(skill)));
  const missingSkills = required.filter((skill) => !candidateSkills.has(normalize(skill)));

  if (required.length) {
    possible += weights.skills;
    earned += weights.skills * (matchedSkills.length / required.length);
    reasons.push({ factor: "skills", weight: weights.skills, matched: matchedSkills, missing: missingSkills });
  }

  const roles = (profile.preferredRoles || []).map(normalize).filter(Boolean);
  if (roles.length) {
    possible += weights.role;
    const title = normalize(job.title);
    const roleMatch = Boolean(title) && roles.some((role) => title.includes(role) || role.includes(title));
    if (roleMatch) earned += weights.role;
    reasons.push({ factor: "role", weight: weights.role, matched: roleMatch });
  }

  const locations = (profile.preferredLocations || []).map(normalize).filter(Boolean);
  if (locations.length) {
    possible += weights.location;
    const jobLocation = normalize(job.location);
    const locationMatch = Boolean(jobLocation) && locations.some((location) => jobLocation.includes(location) || location.includes(jobLocation));
    if (locationMatch) earned += weights.location;
    reasons.push({ factor: "location", weight: weights.location, matched: locationMatch });
  }

  const score = possible ? Math.round((earned / possible) * 100) : null;
  return {
    score,
    matchedSkills,
    missingSkills,
    reasons,
    explanation: score === null
      ? "Add preferred roles, locations or skills to your profile to calculate a match."
      : "Score is a transparent weighted comparison of the profile fields you provided; it is not a hiring prediction."
  };
}
