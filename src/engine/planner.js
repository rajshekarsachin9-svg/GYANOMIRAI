import { skills, skillById, resourcesFor } from "../data/catalog.js";
export function analyze(career, levels = {}) {
  const requirements = career?.requirements || [];
  const rows = requirements
    .filter((r) => r.target > 0 && r.weight > 0)
    .map((r) => {
      const current = Math.max(0, Math.min(5, Number(levels[r.skill]) || 0));
      return {
        ...r,
        current,
        name: skillById(r.skill)?.name || "Unknown skill",
        achievement: Math.min(current / r.target, 1),
        gap: Math.max(0, r.target - current),
        priority: r.weight * Math.max(0, 1 - current / r.target),
      };
    });
  const weight = rows.reduce((s, r) => s + r.weight, 0);
  return {
    score: weight
      ? Math.round(
          (rows.reduce((s, r) => s + r.weight * r.achievement, 0) / weight) *
            100,
        )
      : null,
    rows,
    gaps: rows.filter((r) => r.gap > 0).sort((a, b) => b.priority - a.priority),
  };
}
export function generate(career, levels = {}, weekly = 8, previous = null) {
  if (!career?.requirements?.length)
    throw Error("This career has no skill requirements.");
  if (!Number.isFinite(+weekly) || +weekly < 1 || +weekly > 80)
    throw Error("Choose between 1 and 80 hours per week.");
  const result = analyze(career, levels),
    nodes = [],
    visited = new Set(),
    visiting = new Set();
  const visit = (id, target, weight, foundation = false) => {
    if (visiting.has(id)) throw Error("Circular skill prerequisite.");
    if (visited.has(id)) return;
    const s = skillById(id);
    if (!s) return;
    const requirement = career.requirements.find((r) => r.skill === id);
    target = Math.max(target, requirement?.target || 0);
    weight = Math.max(weight, requirement?.weight || 0);
    const gap = Math.max(0, target - (Number(levels[id]) || 0));
    if (!gap) {
      visited.add(id);
      return;
    }
    visiting.add(id);
    for (const name of s.prerequisites) {
      const prereq = skills.find((x) => x.name === name);
      if (prereq) visit(prereq.id, 2, 2, true);
    }
    visiting.delete(id);
    visited.add(id);
    nodes.push({
      key: `skill:${id}:${target}`,
      title: `Develop ${s.name}`,
      description: s.description,
      skill: id,
      target,
      phase: foundation ? 1 : 2,
      hours: Math.ceil(gap * s.hours * (1 + weight / 20)),
      resources: resourcesFor(id).map((r) => r.id),
      activity: `Create a small worked example of ${s.name}, explain your decisions and review it against the target proficiency ${target}/5.`,
    });
  };
  result.gaps.forEach((g) => visit(g.skill, g.target, g.weight));
  nodes.push({
    key: `project:${career.slug}`,
    title: career.project,
    description: career.activity,
    phase: 3,
    hours: 30,
    resources: [],
    activity: career.activity,
  });
  nodes.push({
    key: `prepare:${career.slug}`,
    title: "Make your work ready to share",
    description: `Prepare a ${career.title} portfolio case study and practice explaining your design decisions.`,
    phase: 4,
    hours: 12,
    resources: [],
    activity:
      "Publish a README, record a short walkthrough and ask a peer to review your work.",
  });
  const old = new Map((previous?.milestones || []).map((m) => [m.key, m]));
  const milestones = nodes.map((m) => ({
    ...m,
    status: old.get(m.key)?.status || "Not Started",
    logged: old.get(m.key)?.logged || 0,
  }));
  const obsolete = (previous?.milestones || []).filter(
    (m) => !nodes.some((n) => n.key === m.key),
  );
  const hours = milestones.reduce(
    (s, m) => s + (m.status === "Completed" ? 0 : m.hours),
    0,
  );
  return {
    id: globalThis.crypto.randomUUID(),
    career: career.slug,
    created: new Date().toISOString(),
    weekly: +weekly,
    levels: { ...levels },
    milestones,
    obsolete,
    hours,
    weeks: Math.ceil(hours / weekly),
  };
}
export const duration = (roadmap, weekly) =>
  Math.ceil(
    (roadmap?.milestones || []).reduce(
      (sum, m) =>
        sum +
        (m.status === "Completed" ? 0 : Math.max(0, m.hours - (m.logged || 0))),
      0,
    ) / Math.max(1, +weekly || 1),
  );
