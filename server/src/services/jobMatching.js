const normalize = (value) => String(value || "").toLowerCase().replace(/\b(node)\s*\.\s*js\b/g, "$1js").replace(/\breact\s*\.\s*js\b/g, "react").replace(/\\bnode\\s+js\\b/g, "nodejs").replace(/[^a-z0-9+#.]+/g, " ").trim();
const tokens = (value) => normalize(value).split(/\s+/).filter((word) => word.length > 1);
const unique = (items) => [...new Set(items)];
const remoteTerms = ["remote", "work from home", "worldwide", "anywhere"];

function experienceRequirement(job) {
  const source = [job.experience, job.experienceRequired, job.description].filter(Boolean).join(" ");
  const match = source.match(/(?:minimum|min\\.?|at least|around)\\s*(\\d{1,2})\\s*(?:years?|yrs?)(?:\\s+of\\s+experience)?/i)
    || source.match(/(\\d{1,2})\\s*\\+\\s*(?:years?|yrs?)/i)
    || source.match(/(\\d{1,2})\\s*(?:-|to)\\s*\\d{1,2}\\s*(?:years?|yrs?)/i);
  return match ? Number(match[1]) : null;
}
function locationCompatible(preferences, jobLocation) {
  const job = normalize(jobLocation);
  if (!job) return false;
  if (remoteTerms.some((term) => job.includes(normalize(term)))) return true;
  return preferences.some((item) => {
    const pref = normalize(item);
    return pref && (job.includes(pref) || pref.includes(job));
  });
}

export function scoreJob(profile = {}, job = {}) {
  const weights = { skills: 60, role: 20, location: 15, experience: 10 };
  const required = unique((Array.isArray(job.requiredSkills) ? job.requiredSkills : []).map((x) => String(x).trim()).filter(Boolean));
  const candidateSkills = new Set((profile.skills || []).map(normalize).filter(Boolean));
  const matchedSkills = required.filter((skill) => candidateSkills.has(normalize(skill)));
  const missingSkills = required.filter((skill) => !candidateSkills.has(normalize(skill)));
  const reasons = [];
  const concerns = [];
  const breakdown = {};
  let possible = 0;
  let earned = 0;

  if (required.length) {
    possible += weights.skills;
    const value = weights.skills * matchedSkills.length / required.length;
    earned += value;
    breakdown.skills = Math.round(value / weights.skills * 100);
    reasons.push(matchedSkills.length ? `Matches ${matchedSkills.length} of ${required.length} listed skills` : "No listed required skills match the saved profile");
    if (missingSkills.length) concerns.push(`Missing skills: ${missingSkills.join(", ")}`);
  }

  const roles = (profile.preferredRoles || []).filter(Boolean);
  if (roles.length) {
    possible += weights.role;
    const titleTokens = new Set(tokens(job.title));
    const roleMatch = roles.some((role) => {
      const roleTokens = tokens(role);
      return normalize(job.title).includes(normalize(role)) || (roleTokens.length > 0 && roleTokens.filter((word) => titleTokens.has(word)).length / roleTokens.length >= 0.6);
    });
    if (roleMatch) earned += weights.role;
    breakdown.role = roleMatch ? 100 : 0;
    reasons.push(roleMatch ? "Job title aligns with a preferred role" : "Job title does not clearly match preferred roles");
  }

  const locations = (profile.preferredLocations || []).filter(Boolean);
  if (locations.length) {
    possible += weights.location;
    const matched = locationCompatible(locations, job.location);
    if (matched) earned += weights.location;
    breakdown.location = matched ? 100 : 0;
    reasons.push(matched ? "Location is compatible with saved preferences or remote work" : "Location is not confirmed against preferred locations");
  }

  const requiredYears = experienceRequirement(job);
  const hasExperience = profile.experienceYears !== undefined && profile.experienceYears !== null && profile.experienceYears !== "";
  if (requiredYears !== null && hasExperience) {
    possible += weights.experience;
    const years = Number(profile.experienceYears);
    const compatible = Number.isFinite(years) && years >= requiredYears;
    if (compatible) earned += weights.experience;
    breakdown.experience = compatible ? 100 : 0;
    reasons.push(compatible ? `Experience meets the stated ${requiredYears}-year minimum` : `Experience is below the stated ${requiredYears}-year minimum`);
    if (!compatible) concerns.push(`Role asks for ${requiredYears}+ years; profile lists ${Number.isFinite(years) ? years : "unknown"}`);
  } else if (requiredYears !== null) {
    concerns.push(`Role states ${requiredYears}+ years of experience; add your experience to the profile to compare`);
  }

  const score = possible ? Math.round(earned / possible * 100) : null;
  return {
    score, matchedSkills, missingSkills, reasons, concerns, breakdown,
    experience: { candidateYears: hasExperience ? Number(profile.experienceYears) : null, requiredYears, compatible: requiredYears === null || !hasExperience ? null : Number(profile.experienceYears) >= requiredYears },
    explanation: score === null
      ? "Add skills, preferred roles or locations to your profile to calculate a match."
      : "Weighted comparison of available profile and listing data. Missing dimensions are excluded; this is guidance, not a hiring prediction."
  };
}
